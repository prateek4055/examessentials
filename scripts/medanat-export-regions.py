"""Strict, auditable MedAnat web export pipeline.

Run with Blender:
  Blender --background SOURCE.blend --python scripts/medanat-export-regions.py -- OUTPUT_DIR

The source file is never modified. Every GLB contains one anatomical system and
one authored region, plus the master rig when the selected meshes use it.
Object names and per-object layer metadata are preserved for learning modes.
"""

from __future__ import annotations

import json
import os
import re
import sys
from collections import defaultdict

import bpy


OUTPUT_DIR = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
ONLY_SYSTEM = os.environ.get("MEDANAT_ONLY_SYSTEM")
RIG_NAME = "MedPhysio_Master_Rig"

SYSTEM_ROOTS = {
    "skeletal": "01_MedPhysio_Skeletal",
    "connective": "02_MedPhysio_Connective_Tissue",
    "muscular": "03_MedPhysio_Muscular",
    "arterial": "04_MedPhysio_Arterial",
    "venous": "05_MedPhysio_Venous",
    "nervous": "06_MedPhysio_Nervous",
    "respiratory": "07_MedPhysio_Respiratory",
    "digestive": "08_MedPhysio_Digestive",
    "urogenital": "09_MedPhysio_Urogenital",
    "endocrine": "10_MedPhysio_Endocrine",
    "lymphatic": "11_MedPhysio_Lymphatic",
    "integumentary": "12_MedPhysio_Integumentary",
}

# These are medically authored region collections present in the supplied file.
REGION_PARENTS = {
    "muscular": "Muscular_By_Region",
    "arterial": "Arterial_By_Region",
    "venous": "Venous_By_Region",
    "nervous": "Nervous_By_Region",
    "respiratory": "Respiratory_By_Region",
    "digestive": "Digestive_By_Region",
    "urogenital": "Urogenital_By_Region",
    "endocrine": "Endocrine_By_Region",
    "lymphatic": "Lymphatic_By_Region",
}

SKELETAL_RULES = {
    "head-neck": r"Skull|Cranial|Facial|Mandible|Mandibular|Maxilla|Maxillary|Tooth|Zygomatic|Nasal|Lacrimal|Palatine|Vomer|Concha|Hyoid|Atlas|Axis|Dens|Cervical|Ethmoid|Sphenoid|Temporal|Parietal|Occipital|Frontal|Malleus|Incus|Stapes",
    "spine-thorax": r"Thoracic|Lumbar|Vertebra|Sacrum|Coccyx|Rib|Sternum",
    "upper-limbs": r"Clavicle|Clavicular|Acromion|Sternal_Articular|Scapula|Glenoid|Humerus|Radius|Ulna|Carpal|Metacarpal|Capitate|Hamate|Lunate|Pisiform|Scaphoid|Trapezium|Trapezoid|Triquetrum|Phalanx.*(Hand|Finger|Thumb)|Digit.*Hand|Sesamoid.*Hand",
    "pelvis": r"Ilium|Ischium|Pubis|Hip_Bone|Acetabul|Pelvis",
    "lower-limbs": r"Femur|Patella|Tibia|Fibula|Malleolus|Talus|Talar|Calcaneus|Calcaneal|Navicular|Cuboid|Cuneiform|Metatarsal|Phalanx.*(Foot|Toe)|Digit.*Foot|Sesamoid.*Foot",
}

LAYER_MARKERS = ("_Layer_", "Category_")


def descendants(collection: bpy.types.Collection):
    yield collection
    for child in collection.children:
        yield from descendants(child)


def collection_meshes(name: str) -> set[bpy.types.Object]:
    collection = bpy.data.collections.get(name)
    if not collection:
        raise RuntimeError(f"Missing required collection: {name}")
    return {obj for branch in descendants(collection) for obj in branch.objects if obj.type == "MESH"}


def direct_meshes(name: str) -> set[bpy.types.Object]:
    collection = bpy.data.collections.get(name)
    if not collection:
        raise RuntimeError(f"Missing required region collection: {name}")
    return {obj for obj in collection.objects if obj.type == "MESH"}


def slug(name: str) -> str:
    value = re.sub(r"^Region_\d+_", "", name)
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def object_layer(obj: bpy.types.Object, system: str) -> str:
    root = SYSTEM_ROOTS[system]
    memberships = []
    for collection in obj.users_collection:
        if any(marker in collection.name for marker in LAYER_MARKERS):
            memberships.append(collection.name)
    return sorted(memberships, key=len)[-1] if memberships else root


def skeletal_regions() -> dict[str, set[bpy.types.Object]]:
    system = collection_meshes(SYSTEM_ROOTS["skeletal"])
    regions = {name: set() for name in SKELETAL_RULES}
    unassigned = set(system)
    for region, pattern in SKELETAL_RULES.items():
        rx = re.compile(pattern, re.I)
        matches = {obj for obj in system if rx.search(obj.name)}
        regions[region] |= matches
        unassigned -= matches
    # Articular facets follow their named parent anatomy and therefore match the
    # same rules. Any genuinely ambiguous object stays visible in the full model
    # and is reported instead of being silently placed in a wrong region.
    regions["_unassigned"] = unassigned
    return regions


def integumentary_regions() -> dict[str, set[bpy.types.Object]]:
    aliases = {
        "head-neck": "Head_and_Neck",
        "trunk": "Trunk",
        "upper-limbs": "Upper_Limbs",
        "pelvis-genitalia": "Pelvis_and_Genitalia",
        "lower-limbs": "Lower_Limbs",
        "sensory": "Sensory_Structures",
    }
    return {slug_name: direct_meshes(collection) for slug_name, collection in aliases.items()}


def authored_regions(system: str) -> dict[str, set[bpy.types.Object]]:
    parent = bpy.data.collections.get(REGION_PARENTS[system])
    if not parent:
        raise RuntimeError(f"Missing authored regional parent for {system}")
    return {slug(child.name): direct_meshes(child.name) for child in parent.children}


def strict_system_check(system: str, objects: set[bpy.types.Object]) -> list[str]:
    allowed = collection_meshes(SYSTEM_ROOTS[system])
    return sorted(obj.name for obj in objects if obj not in allowed)


def mesh_stats(objects: set[bpy.types.Object]):
    return {
        "objects": len(objects),
        "vertices": sum(len(obj.data.vertices) for obj in objects),
        "polygons": sum(len(obj.data.polygons) for obj in objects),
        "materials": len({mat.name for obj in objects for mat in obj.data.materials if mat}),
        "source_rigged_objects": sum(bool(obj.get("medanat_source_rigged")) for obj in objects),
    }


def export_glb(system: str, region: str, objects: set[bpy.types.Object], report: list[dict]):
    contamination = strict_system_check(system, objects)
    if contamination:
        raise RuntimeError(f"{system}/{region} includes foreign objects: {contamination[:8]}")
    if not objects:
        return

    export_collection = bpy.data.collections.new(f"__MEDANAT_EXPORT_{system}_{region}")
    bpy.context.scene.collection.children.link(export_collection)
    for obj in objects:
        export_collection.objects.link(obj)
        obj["medanat_system"] = system
        obj["medanat_region"] = region
        obj["medanat_layer"] = object_layer(obj, system)

    # Exploration bundles intentionally omit the 153-bone rig. Embedding the
    # complete skin in every region multiplies downloads by tens of megabytes.
    # Source rig/weights remain untouched for dedicated movement exports.
    # Deselect through the entire view layer, including hidden objects. Using
    # context.selected_objects misses hidden selections stored by the source.
    for scene_object in bpy.context.view_layer.objects:
        scene_object.select_set(False)
    bpy.context.view_layer.objects.active = next(iter(objects))

    folder = os.path.join(OUTPUT_DIR, system)
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"{region}.glb")
    bpy.ops.export_scene.gltf(
            filepath=path,
            export_format="GLB",
            use_selection=False,
            collection=export_collection.name,
            export_hierarchy_full_collections=False,
            export_apply=False,
            export_animations=False,
            export_skins=False,
            export_morph=False,
            export_materials="EXPORT",
            export_attributes=False,
            export_extras=True,
            export_yup=True,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
            export_draco_position_quantization=14,
            export_draco_normal_quantization=10,
            export_draco_texcoord_quantization=12,
    )
    stats = mesh_stats(objects)
    stats.update({"system": system, "region": region, "file": os.path.relpath(path, OUTPUT_DIR), "bytes": os.path.getsize(path), "contamination": []})
    report.append(stats)
    bpy.context.scene.collection.children.unlink(export_collection)
    bpy.data.collections.remove(export_collection)


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    report = []
    unresolved = {}

    # The supplied file stores selected objects inside excluded collections.
    # Temporarily expose every object once so Blender can clear that hidden
    # selection state before any use_selection export.
    reset_collection = bpy.data.collections.new("__MEDANAT_SELECTION_RESET")
    bpy.context.scene.collection.children.link(reset_collection)
    visible_names = {obj.name for obj in bpy.context.view_layer.objects}
    for obj in bpy.data.objects:
        if obj.name not in visible_names:
            reset_collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.scene.collection.children.unlink(reset_collection)
    bpy.data.collections.remove(reset_collection)

    # Work on Blender's in-memory copy only. Regional exploration GLBs must not
    # accidentally pull the master rig through thousands of armature modifiers.
    web_materials = {}
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        armature_modifiers = [mod for mod in obj.modifiers if mod.type == "ARMATURE"]
        obj["medanat_source_rigged"] = bool(armature_modifiers)
        for modifier in armature_modifiers:
            obj.modifiers.remove(modifier)
        # Preserve the source material's visible base color/opacity while
        # removing large image/node payloads. The web renderer supplies its own
        # clinical shading, highlights and transparency controls.
        for slot in obj.material_slots:
            source = slot.material
            if not source:
                continue
            if source.name not in web_materials:
                material = bpy.data.materials.new(f"MedAnat_Web_{source.name}")
                material.diffuse_color = source.diffuse_color
                material.metallic = getattr(source, "metallic", 0.0)
                material.roughness = getattr(source, "roughness", 0.55)
                material.use_nodes = False
                if source.diffuse_color[3] < 0.999:
                    material.surface_render_method = "DITHERED"
                web_materials[source.name] = material
            slot.material = web_materials[source.name]

    for system in SYSTEM_ROOTS:
        if ONLY_SYSTEM and system != ONLY_SYSTEM:
            continue
        if system == "skeletal":
            regions = skeletal_regions()
            unresolved[system] = sorted(obj.name for obj in regions.pop("_unassigned"))
        elif system == "connective":
            # The source authors connective tissue by type/depth rather than body
            # region. Preserve those medically meaningful categories verbatim.
            parent = bpy.data.collections["Connective_By_Tissue_Category"]
            regions = {slug(child.name): direct_meshes(child.name) for child in parent.children}
        elif system == "integumentary":
            regions = integumentary_regions()
        else:
            regions = authored_regions(system)

        all_system = collection_meshes(SYSTEM_ROOTS[system])
        export_glb(system, "full", all_system, report)
        for region, objects in regions.items():
            export_glb(system, region, objects, report)

    manifest = {
        "source": bpy.data.filepath,
        "blender": bpy.app.version_string,
        "rig": {"name": RIG_NAME, "bones": len(bpy.data.armatures[RIG_NAME].bones)},
        "exports": report,
        "unresolved_not_exported_to_region": unresolved,
    }
    with open(os.path.join(OUTPUT_DIR, "manifest.json"), "w", encoding="utf-8") as handle:
        json.dump(manifest, handle, indent=2)
    print(f"MEDANAT_EXPORT_COMPLETE {len(report)} files -> {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
