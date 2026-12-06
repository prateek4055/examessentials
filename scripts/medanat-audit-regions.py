"""Create a read-only anatomy and regional-splitting audit for MedAnat.

Run with Blender:
  Blender --background SOURCE.blend --python scripts/medanat-audit-regions.py -- OUTPUT_DIR

The source .blend is never saved. Outputs are a machine-readable object catalog,
a compact regional summary, and a CSV that can be reviewed by an anatomist.
"""

from __future__ import annotations

import csv
import json
import os
import sys
from collections import Counter, defaultdict

import bpy
from mathutils import Vector


OUTPUT_DIR = os.path.abspath(sys.argv[sys.argv.index("--") + 1])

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


def descendants(collection):
    yield collection
    for child in collection.children:
        yield from descendants(child)


def collection_objects(collection):
    return {obj for branch in descendants(collection) for obj in branch.objects}


def canonical_system(obj):
    for key, root_name in SYSTEM_ROOTS.items():
        root = bpy.data.collections.get(root_name)
        if root and obj in collection_objects(root):
            return key
    return None


def authored_regions(obj, system):
    parent_name = REGION_PARENTS.get(system)
    if not parent_name:
        return []
    parent = bpy.data.collections.get(parent_name)
    if not parent:
        return []
    return sorted(child.name for child in parent.children if child.objects.get(obj.name))


def vec(values):
    return [round(float(value), 6) for value in values]


def world_bounds(obj):
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    minimum = [min(corner[index] for corner in corners) for index in range(3)]
    maximum = [max(corner[index] for corner in corners) for index in range(3)]
    center = [(minimum[index] + maximum[index]) / 2 for index in range(3)]
    return vec(minimum), vec(maximum), vec(center)


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    root_members = {
        key: collection_objects(bpy.data.collections[name])
        for key, name in SYSTEM_ROOTS.items()
        if bpy.data.collections.get(name)
    }

    rows = []
    system_counts = Counter()
    region_counts = defaultdict(Counter)
    for obj in bpy.data.objects:
        system = next((key for key, members in root_members.items() if obj in members), None)
        if not system:
            continue
        regions = authored_regions(obj, system)
        materials = [slot.material.name for slot in obj.material_slots if slot.material]
        collections = sorted(collection.name for collection in obj.users_collection)
        dimensions = vec(obj.dimensions)
        location = vec(obj.location)
        bounds_min, bounds_max, bounds_center = world_bounds(obj)
        row = {
            "name": obj.name,
            "type": obj.type,
            "system": system,
            "authored_regions": regions,
            "collections": collections,
            "materials": materials,
            "dimensions": dimensions,
            "location": location,
            "bounds_min": bounds_min,
            "bounds_max": bounds_max,
            "bounds_center": bounds_center,
            "vertices": len(obj.data.vertices) if obj.type == "MESH" else 0,
            "polygons": len(obj.data.polygons) if obj.type == "MESH" else 0,
            "armatures": [mod.object.name for mod in obj.modifiers if mod.type == "ARMATURE" and mod.object],
        }
        rows.append(row)
        system_counts[system] += 1
        for region in regions:
            region_counts[system][region] += 1

    rows.sort(key=lambda item: (item["system"], item["authored_regions"], item["name"]))
    summary = {
        "source": bpy.data.filepath,
        "blender": bpy.app.version_string,
        "objects": len(rows),
        "meshes": sum(row["type"] == "MESH" for row in rows),
        "materials": len(bpy.data.materials),
        "armatures": [
            {"name": armature.name, "bones": len(armature.bones)}
            for armature in bpy.data.armatures
        ],
        "systems": dict(sorted(system_counts.items())),
        "authored_regions": {
            system: dict(sorted(counts.items()))
            for system, counts in sorted(region_counts.items())
        },
    }

    with open(os.path.join(OUTPUT_DIR, "model-summary.json"), "w", encoding="utf-8") as handle:
        json.dump(summary, handle, indent=2)
    with open(os.path.join(OUTPUT_DIR, "part-catalog.json"), "w", encoding="utf-8") as handle:
        json.dump(rows, handle, indent=2)
    with open(os.path.join(OUTPUT_DIR, "part-catalog.csv"), "w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=[
            "system", "authored_regions", "name", "type", "materials", "collections",
            "vertices", "polygons", "dimensions", "location", "bounds_min",
            "bounds_max", "bounds_center", "armatures",
        ])
        writer.writeheader()
        for row in rows:
            writer.writerow({
                **row,
                "authored_regions": " | ".join(row["authored_regions"]),
                "materials": " | ".join(row["materials"]),
                "collections": " | ".join(row["collections"]),
                "dimensions": json.dumps(row["dimensions"]),
                "location": json.dumps(row["location"]),
                "bounds_min": json.dumps(row["bounds_min"]),
                "bounds_max": json.dumps(row["bounds_max"]),
                "bounds_center": json.dumps(row["bounds_center"]),
                "armatures": " | ".join(row["armatures"]),
            })
    print(json.dumps(summary, indent=2))


main()
