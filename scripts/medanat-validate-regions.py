"""Re-import and independently validate every MedAnat regional GLB."""

from __future__ import annotations

import json
import math
import os
import sys

import bpy


ROOT = os.path.abspath(sys.argv[sys.argv.index("--") + 1])


def clear_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for block in list(bpy.data.meshes):
        if block.users == 0:
            bpy.data.meshes.remove(block)
    for block in list(bpy.data.materials):
        if block.users == 0:
            bpy.data.materials.remove(block)
    for block in list(bpy.data.images):
        if block.users == 0:
            bpy.data.images.remove(block)
    for collection in list(bpy.data.collections):
        if collection.users == 0:
            bpy.data.collections.remove(collection)


def finite_bounds(obj):
    return all(math.isfinite(value) for corner in obj.bound_box for value in corner)


with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as handle:
    manifest = json.load(handle)

results = []
for expected in manifest["exports"]:
    clear_scene()
    path = os.path.join(ROOT, expected["file"])
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    failures = []
    imported_vertices = sum(len(obj.data.vertices) for obj in meshes)
    # Draco may weld duplicate seam vertices while preserving every primitive,
    # face and anatomical node. More than 3% reduction indicates real loss.
    if imported_vertices < expected["vertices"] * 0.97:
        failures.append(f"vertices lost beyond Draco tolerance: {imported_vertices} < {expected['vertices']}")
    if any(len(obj.data.vertices) == 0 or len(obj.data.polygons) == 0 for obj in meshes):
        failures.append("empty mesh")
    if any(not finite_bounds(obj) for obj in meshes):
        failures.append("non-finite bounds")
    if any(not obj.material_slots for obj in meshes):
        failures.append("mesh without material")
    metadata_nodes = [obj for obj in bpy.context.scene.objects if obj.get("medanat_system")]
    if len(metadata_nodes) != expected["objects"]:
        failures.append(f"anatomical nodes {len(metadata_nodes)} != {expected['objects']}")
    wrong_system = [obj.name for obj in metadata_nodes if obj.get("medanat_system") != expected["system"]]
    wrong_region = [obj.name for obj in metadata_nodes if obj.get("medanat_region") != expected["region"]]
    missing_layer = [obj.name for obj in metadata_nodes if not obj.get("medanat_layer")]
    if not metadata_nodes:
        failures.append("missing MedAnat metadata nodes")
    if wrong_system:
        failures.append(f"wrong system metadata: {wrong_system[:3]}")
    if wrong_region:
        failures.append(f"wrong region metadata: {wrong_region[:3]}")
    if missing_layer:
        failures.append(f"missing layer metadata: {missing_layer[:3]}")
    results.append({"file": expected["file"], "meshes": len(meshes), "ok": not failures, "failures": failures})
    print(f"{'PASS' if not failures else 'FAIL'} {expected['file']} ({len(meshes)} imported meshes){': ' + '; '.join(failures) if failures else ''}")

report = {"files": len(results), "passed": sum(item["ok"] for item in results), "failed": sum(not item["ok"] for item in results), "results": results}
with open(os.path.join(ROOT, "validation.json"), "w", encoding="utf-8") as handle:
    json.dump(report, handle, indent=2)
if report["failed"]:
    raise SystemExit(1)
print(f"MEDANAT_VALIDATION_COMPLETE {report['passed']}/{report['files']} passed")
