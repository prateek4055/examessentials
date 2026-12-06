"""Independently re-import and verify every Skull regional GLB."""

import json
import math
import os
import sys

import bpy

ROOT = os.path.abspath(sys.argv[sys.argv.index("--") + 1])


def clear():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for block in list(bpy.data.meshes):
        if not block.users:
            bpy.data.meshes.remove(block)


with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as handle:
    manifest = json.load(handle)

results = []
for expected in manifest["exports"]:
    clear()
    path = os.path.join(ROOT, expected["file"])
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    tagged = [obj for obj in meshes if obj.get("medanat_region") == "skull" and obj.get("medanat_skull_layer") == expected["layer"]]
    failures = []
    if len(tagged) != expected["objects"]:
        failures.append(f"tagged objects {len(tagged)} != {expected['objects']}")
    if not meshes or any(not obj.data.polygons for obj in meshes):
        failures.append("empty geometry")
    if any(not all(math.isfinite(value) for corner in obj.bound_box for value in corner) for obj in meshes):
        failures.append("non-finite bounds")
    if any(not obj.get("medanat_display_name") for obj in tagged):
        failures.append("missing display name")
    results.append({"layer": expected["layer"], "objects": len(meshes), "ok": not failures, "failures": failures})
    print(("PASS" if not failures else "FAIL"), expected["layer"], len(meshes), failures)

report = {"passed": sum(item["ok"] for item in results), "files": len(results), "results": results}
with open(os.path.join(ROOT, "validation.json"), "w", encoding="utf-8") as handle:
    json.dump(report, handle, indent=2)
if report["passed"] != report["files"]:
    raise SystemExit(1)
print(f"MEDANAT_SKULL_VALIDATION_COMPLETE {report['passed']}/{report['files']}")
