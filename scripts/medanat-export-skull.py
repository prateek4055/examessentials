"""Export contamination-resistant Skull-region GLBs from the MedPhysio master file.

Usage:
  Blender --background SOURCE.blend --python scripts/medanat-export-skull.py -- OUTPUT_DIR

The source's authored Head/Neck collections contain a few foreign objects. This
exporter therefore combines system membership, anatomical names and head-space
bounds. The result is six independently loadable web layers plus a manifest.
"""

from __future__ import annotations

import json
import os
import re
import sys

import bpy
from mathutils import Vector


OUTPUT = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
ROOTS = {
    "bones": "01_MedPhysio_Skeletal",
    "muscles": "03_MedPhysio_Muscular",
    "arteries": "04_MedPhysio_Arterial",
    "veins": "05_MedPhysio_Venous",
    "nerves": "06_MedPhysio_Nervous",
}
HEAD_MIN_Y = 13.25

BONE_INCLUDE = re.compile(
    r"Skull|Cranial|Facial|Mandible|Maxilla|Zygomatic|Nasal|Lacrimal|Palatine|Vomer|Concha|Ethmoid|Sphenoid|Temporal|Parietal|Occipital|Frontal|Malleus|Incus|Stapes|Tooth|Teeth",
    re.I,
)
BONE_EXCLUDE = re.compile(r"Cervical|Atlas|Axis|Dens|Hyoid", re.I)
NECK_EXCLUDE = re.compile(
    r"Cervical|Colli|Sternocleidomastoid|Omohyoid|Sternohyoid|Sternothyroid|Thyrohyoid|Scalene|Trapezius|Levator_Scapulae|Spinal_Cord|Thoracic|Lumbar|Sacral|Coccygeal",
    re.I,
)
ORGAN_INCLUDE = re.compile(
    r"Brain_|CNS_(?!.*Spinal)|Eye_|Cornea|Iris|Pupil|Sclera|Retina|Lens|Lacrimal_Gland|Bony_Labyrinth|Membranous|Cochlea|Vestibul|Tympan|External_Acoustic|Nasal_Cavity|Nasal_Septum|Ethmoidal|Frontal_Sinus|Maxillary_Sinus|Sphenoidal_Sinus|Agger_Nasi|Tongue|Oral_Cavity|Salivary_Gland|Parotid|Sublingual|Submandibular",
    re.I,
)


def descendants(collection):
    yield collection
    for child in collection.children:
        yield from descendants(child)


def meshes(collection_name):
    root = bpy.data.collections.get(collection_name)
    if not root:
        return set()
    return {obj for branch in descendants(root) for obj in branch.objects if obj.type == "MESH"}


def center_y(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return sum(point.y for point in corners) / len(corners)


def head_space(obj):
    return center_y(obj) >= HEAD_MIN_Y


def set_web_materials(objects):
    cache = {}
    for obj in objects:
        for modifier in [item for item in obj.modifiers if item.type == "ARMATURE"]:
            obj.modifiers.remove(modifier)
        for slot in obj.material_slots:
            source = slot.material
            if not source:
                continue
            if source.name not in cache:
                material = bpy.data.materials.new("MedAnat_Skull_" + source.name)
                material.diffuse_color = source.diffuse_color
                material.metallic = getattr(source, "metallic", 0.0)
                material.roughness = max(0.35, getattr(source, "roughness", 0.55))
                material.use_nodes = False
                cache[source.name] = material
            slot.material = cache[source.name]


def select_layers():
    bones = {obj for obj in meshes(ROOTS["bones"]) if BONE_INCLUDE.search(obj.name) and not BONE_EXCLUDE.search(obj.name) and head_space(obj)}
    muscles = {obj for obj in meshes(ROOTS["muscles"]) if head_space(obj) and not NECK_EXCLUDE.search(obj.name) and ("Muscle_" in obj.name or "Tendon_" in obj.name)}
    nerves = {obj for obj in meshes(ROOTS["nerves"]) if head_space(obj) and not NECK_EXCLUDE.search(obj.name) and not obj.name.startswith(("MedPhysio_Brain_", "MedPhysio_CNS_"))}
    arteries = {obj for obj in meshes(ROOTS["arteries"]) if head_space(obj) and not NECK_EXCLUDE.search(obj.name)}
    veins = {obj for obj in meshes(ROOTS["veins"]) if head_space(obj) and not NECK_EXCLUDE.search(obj.name)}
    organ_sources = set().union(
        meshes("06_MedPhysio_Nervous"), meshes("07_MedPhysio_Respiratory"),
        meshes("08_MedPhysio_Digestive"), meshes("12_MedPhysio_Integumentary"),
        meshes("03_MedPhysio_Muscular"),
    )
    organs = {obj for obj in organ_sources if head_space(obj) and ORGAN_INCLUDE.search(obj.name) and not NECK_EXCLUDE.search(obj.name)}
    return {"bones": bones, "muscles": muscles, "nerves": nerves, "arteries": arteries, "veins": veins, "organs": organs}


def export_layer(layer, objects):
    if not objects:
        raise RuntimeError(f"Skull layer {layer} is empty")
    collection = bpy.data.collections.new(f"__MEDANAT_SKULL_{layer.upper()}")
    bpy.context.scene.collection.children.link(collection)
    for obj in sorted(objects, key=lambda item: item.name):
        collection.objects.link(obj)
        obj["medanat_region"] = "skull"
        obj["medanat_skull_layer"] = layer
        obj["medanat_display_name"] = re.sub(r"^MedPhysio_(Bone_|Muscle_|Nerve_|Artery_|Vein_|Brain_|CNS_)?", "", obj.name).replace("_", " ")
    path = os.path.join(OUTPUT, f"{layer}.glb")
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=False,
        collection=collection.name, export_hierarchy_full_collections=False,
        export_animations=False, export_skins=False, export_morph=False,
        export_materials="EXPORT", export_extras=True, export_yup=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14, export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )
    stats = {
        "layer": layer, "file": os.path.basename(path), "objects": len(objects),
        "vertices": sum(len(obj.data.vertices) for obj in objects),
        "polygons": sum(len(obj.data.polygons) for obj in objects),
        "bytes": os.path.getsize(path),
        "bounds_center_y": [round(min(center_y(obj) for obj in objects), 4), round(max(center_y(obj) for obj in objects), 4)],
        "names": sorted(obj.name for obj in objects),
    }
    bpy.context.scene.collection.children.unlink(collection)
    bpy.data.collections.remove(collection)
    return stats


def main():
    os.makedirs(OUTPUT, exist_ok=True)
    layers = select_layers()
    all_objects = set().union(*layers.values())
    set_web_materials(all_objects)
    report = [export_layer(layer, objects) for layer, objects in layers.items()]
    manifest = {
        "source": bpy.data.filepath,
        "region": "skull",
        "head_space_min_y": HEAD_MIN_Y,
        "exports": report,
        "total_unique_objects": len(all_objects),
    }
    with open(os.path.join(OUTPUT, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
    print("MEDANAT_SKULL_EXPORT_COMPLETE", json.dumps({item["layer"]: item["objects"] for item in report}))


if __name__ == "__main__":
    main()
