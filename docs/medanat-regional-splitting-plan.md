# MedAnat regional anatomy and layer architecture

## Skull production package

The Skull region now uses six independently loadable, Draco-compressed GLBs in `public/models/medanat/skull/`. Selection combines source-system membership, anatomical naming and a strict head-space bound because the supplied Head/Neck collections contain several incorrectly assigned distant-body objects.

| Layer | Objects | Web file |
| --- | ---: | --- |
| Bones | 61 | `bones.glb` |
| Muscles | 176 | `muscles.glb` |
| Nerves | 489 | `nerves.glb` |
| Arteries | 344 | `arteries.glb` |
| Veins and sinuses | 230 | `veins.glb` |
| Brain, eye, ear, nose and oral organs | 206 | `organs.glb` |

Every exported node carries `medanat_region`, `medanat_skull_layer`, and `medanat_display_name`. `scripts/medanat-validate-skull.py` independently re-imports every file and checks object counts, geometry, finite bounds and metadata. Current validation: **6/6 passed**.

## Outcome

MedAnat should not treat a region as a single exported model. A region is a
learning context that composes independently switchable anatomical systems.

For example, the **Skull & head** unit should resolve to a region manifest with
separate selections for bones, connective tissue, muscles, arteries, veins,
nerves, lymphatics, respiratory structures, digestive structures, endocrine
structures, and skin. The viewer can then load, hide, isolate, fade, or quiz
each system without accidentally loading the neck, thorax, or another body
region.

The current MedAnat export is system-first. It has valid per-system GLBs, but
its regions do not share one canonical regional vocabulary. Skeletal uses
`head-neck`, muscular uses `head-and-neck`, nervous uses
`cranial-and-cervical`, and the vascular systems use similarly broad
head-and-neck groups. Those files cannot produce a medically strict Skull view
because each contains adjacent cervical anatomy.

## Evidence and scope

### Complete Anatomy application

The installed Complete Anatomy 11.5.0 macOS bundle was inspected read-only.
The following shipped-artifact evidence was observed:

- App identity and version: REA evidence
  `ev_3d69396cfc67f968dc3ad8fd6ed198adf875bf2b79ece080d323e21754d70df2`.
- Complete bundle inventory: 1,289 files, 27 directories, no integrity
  contradictions. REA evidence
  `ev_d2105f9d3378de3fd72c688b111eb204260495c515f13734bb6e833e585a484b`.
- Native renderer dependencies include Metal, Metal Performance Shaders,
  QuartzCore, CoreGraphics, OpenGL, and WebKit. REA evidence
  `ev_6d28dc51d73a80d0a7785937d9891127c362ffb2d2475b3c5f4235644cc434d4`.
- The packaged web interface is a large modular bundle: 442 recovered static
  modules and 1,384 findings from the selected bundle. Static semantic
  coverage was partial because the bundle exceeded the retained graph budget.
  REA evidence
  `ev_273d34aee538925080abb2a16fa6bc5726a2159a24a48318998a2593a8e342f9`.
- Packaged interface vocabulary separates model detail from educational
  overlays such as landmarks, sutures, origins, insertions, arterial supply,
  venous drainage, and innervation. This supports a region × system × feature
  model instead of a flat list.

Runtime accessibility inspection was attempted against the open application,
but macOS denied Accessibility access to the REA host. Therefore, this report
does not claim that runtime screens or interactions were exhaustively observed.
It uses shipped application structure and the user's prior visual references.

This analysis is used only to understand organizational patterns. MedAnat must
not copy or redistribute Complete Anatomy's models, textures, labels,
descriptions, databases, screenshots, or other proprietary assets.

### Supplied MedPhysio Blender model

The source `.blend` was opened read-only in Blender 5.1.2 and was not saved.
The audit found:

| Metric | Observed |
| --- | ---: |
| Objects assigned to the 12 anatomy roots | 6,760 |
| Meshes in those roots | 6,759 |
| Materials in the file | 672 |
| Armatures | 3 |
| MedPhysio master-rig bones | 153 |

System inventory:

| System | Objects |
| --- | ---: |
| Skeletal | 643 |
| Connective | 951 |
| Muscular | 646 |
| Arterial | 1,201 |
| Venous | 748 |
| Nervous | 1,654 |
| Respiratory | 124 |
| Digestive | 219 |
| Urogenital | 153 |
| Endocrine | 4 |
| Lymphatic | 351 |
| Integumentary | 66 |

The detailed model-derived files are:

- `docs/medanat-model-audit/model-summary.json` — counts, rigs, and authored
  region totals.
- `docs/medanat-model-audit/part-catalog.csv` — one reviewable row per part,
  including system, authored region, collections, materials, geometry counts,
  world bounds, and rig association.
- `docs/medanat-model-audit/part-catalog.json` — the same 6,760-part inventory
  for tooling and manifest generation.

## Correct data model

Every renderable part should have stable metadata independent of its Blender
object name:

```text
part_id                 Stable MedAnat identifier
preferred_name          Original MedAnat label
synonyms                Search and quiz aliases
system                  Skeletal, muscular, arterial, etc.
body_region             Head, neck, thorax, abdomen, pelvis, upper limb, lower limb
subregion               Skull, orbit, oral cavity, cervical spine, shoulder, etc.
structure_group         Cranial bones, muscles of mastication, cranial nerves, etc.
laterality              Midline, left, right, paired
depth                   Superficial, intermediate, deep, cavity
parent_part_id          Hierarchical parent
related_part_ids        Attachments, supply, drainage, innervation, articulation
source_object_name      Exact Blender object provenance
review_status           Auto-tagged, anatomist-reviewed, approved
```

The runtime manifest should use this hierarchy:

```text
Learning unit (Skull)
  -> spatial context (Head / Skull)
    -> system layer (Muscular)
      -> structure group (Muscles of mastication)
        -> parts (masseter, temporalis, medial pterygoid, lateral pterygoid)
```

Do not encode the hierarchy only in filenames. Filenames are delivery bundles;
the part manifest is the medical source of truth.

## Skull & head inclusion specification

The user-facing unit may be titled **Skull**, but its cross-system scope should
be labeled internally as `skull-head` to avoid implying that nerves and muscles
are bones. The initial medical scope is:

| Layer | Include | Exclude by default |
| --- | --- | --- |
| Skeletal | Cranial bones, facial bones, mandible, auditory ossicles, teeth | Cervical vertebrae, atlas, axis, hyoid |
| Connective | Cranial sutures, TMJ capsule/disc, orbital and craniofacial ligaments, relevant fascia | Cervical fascia and cervical spine ligaments |
| Muscular | Facial expression, mastication, scalp, auricular, extraocular, tongue and selected soft-palate muscles | Sternocleidomastoid, scalenes, longus colli/capitis, cervical intertransversarii and other neck-only groups |
| Arterial | Intracranial, meningeal, orbital, facial, scalp, maxillary and oral branches | Cervical root vessels and thoracic source segments unless used as a faded supply-path context |
| Venous | Dural sinuses, cerebral, orbital, facial, scalp, pterygoid and diploic drainage | Cervical-only plexuses and long jugular segments unless shown as drainage-path context |
| Nervous | Brain when enabled, cranial nerves, cranial sensory/autonomic ganglia and head branches | Cervical spinal roots, cervical plexus, brachial plexus and thoracic autonomics |
| Respiratory | Nasal cavity, paranasal sinus and nasopharyngeal structures | Larynx, trachea, bronchi, lungs |
| Digestive | Oral cavity, teeth-associated soft tissue, tongue, salivary structures and oropharyngeal structures selected for the lesson | Esophagus and abdominal digestive organs |
| Endocrine | Pituitary and pineal only when present in the owned model | Thyroid, parathyroids and abdominal endocrine organs |
| Lymphatic | Scalp, face, oral, parotid, submandibular and retropharyngeal nodes/vessels | Lower cervical chains unless the lesson is drainage-focused |
| Integumentary | Head skin and sensory structures | Neck and trunk skin |

Supply-path and drainage-path modes may temporarily display an excluded parent
vessel as a low-opacity contextual structure. That is different from making it
a quiz target or a normal visible part of the region.

## Why automatic geometric cutting is insufficient

World-space bounds are useful as a QA signal but cannot be the medical rule.
The mandible, facial vessels, cranial nerves, atlas, hyoid, and cervical
structures overlap spatially. Several vessels and nerves cross a regional
boundary. A simple horizontal clipping plane would either remove clinically
important head structures or include unrelated neck anatomy.

The safe process is:

1. Use the supplied authored system collections as the first broad filter.
2. Apply semantic name rules to generate candidates.
3. Review ambiguous crossing structures in Blender with the full model visible.
4. Assign stable `part_id`, region, subregion, and relationship metadata.
5. Export from the approved membership list, never from a bounding box alone.
6. Validate that every exported object belongs to exactly the intended system
   and approved regional scope.

## Regional vocabulary for the whole body

Use one canonical vocabulary across all systems:

1. Head
   - Skull and cranial cavity
   - Face and scalp
   - Orbit and visual apparatus
   - Ear and vestibular apparatus
   - Nasal cavity and paranasal sinuses
   - Oral cavity, tongue and salivary region
2. Neck
   - Anterior triangle
   - Posterior triangle
   - Cervical viscera
   - Cervical spine and deep neck
3. Thorax
   - Thoracic wall
   - Mediastinum and heart
   - Lungs and pleura
4. Abdomen
   - Abdominal wall
   - Peritoneal cavity
   - Retroperitoneum
5. Pelvis and perineum
   - Pelvic walls and floor
   - Pelvic viscera
   - Perineum and external genitalia
6. Upper limb
   - Shoulder and axilla
   - Arm
   - Elbow
   - Forearm
   - Wrist and hand
7. Lower limb
   - Hip and gluteal region
   - Thigh
   - Knee
   - Leg
   - Ankle and foot
8. Back and vertebral column
   - Cervical, thoracic, lumbar and sacral spine
   - Superficial, intermediate and deep back

Every system maps into this same tree. If a system has no structure in a
subregion, its list is empty; it does not fall back to a broader full-system
file.

## Export and loading architecture

Recommended web delivery:

- Keep geometry in GLB/glTF 2.0.
- Use one canonical object/part manifest with stable IDs.
- Bundle by region and system for first load; optionally split very large
  bundles by depth or structure group.
- Use Draco or Meshopt for geometry, KTX2/Basis Universal for texture delivery,
  and deterministic LODs for mobile.
- Keep quiz target metadata outside the GLB so educational copy can change
  without re-exporting geometry.
- Preserve original rigging in separate movement bundles; do not embed the
  complete 153-bone rig in every static exploration bundle.

Example delivery set for Skull:

```text
skull/skeletal.glb
skull/connective.glb
skull/muscular.glb
skull/arterial.glb
skull/venous.glb
skull/nervous.glb
skull/respiratory.glb
skull/digestive.glb
skull/endocrine.glb
skull/lymphatic.glb
skull/integumentary.glb
skull/manifest.json
```

The loader should request only the default layer first. Other systems load on
demand and remain cached. Mobile should use lower LOD and texture resolution.

## Muscle material and texture plan

The current exporter intentionally replaces source node materials with flat
web materials. That is why muscle texture is not reaching MedAnat even though
the source model has many materials.

Create an original MedAnat muscle material rather than extracting Complete
Anatomy's texture:

- Base color: warm clinical red with subtle per-muscle variation.
- Fiber normal: fine directional striation aligned to a dedicated fiber-flow UV
  or tangent attribute.
- Macro normal: low-frequency fascicle breakup, much weaker than the fiber
  normal.
- Roughness: approximately 0.48–0.65 with mild variation; avoid a plastic or
  wet look.
- Tendon transition: separate pale collagen material or vertex-mask blend.
- Selection state: emissive/gradient overlay in the renderer, not baked into
  the texture.
- Transparency: opaque for the selected system; contextual systems use
  renderer-controlled opacity and depth-aware dithering.

For best web quality, author/bake a reusable 1K tileable fiber normal plus a
small roughness map, then deliver them as KTX2. For muscles with visibly
different fiber direction, supply a second UV channel or per-vertex tangent
direction. A generic world-space stripe texture will look wrong when the muscle
curves.

## Validation gates

An export is approved only when all checks pass:

- Every object has a stable ID and exactly one system.
- Every visible object is explicitly included by the selected region manifest.
- No full-system fallback is used for a missing regional bundle.
- Left/right and midline metadata are correct.
- No duplicate meshes are loaded through two bundles.
- Transparent context anatomy is never selectable as the quiz answer.
- Materials, normals, UVs, and texture color spaces validate in glTF.
- Desktop, tablet, and phone stay within defined triangle, texture-memory, and
  first-load budgets.
- A qualified anatomy reviewer signs off each region before publication.

## Recommended implementation sequence

1. Approve the canonical regional vocabulary.
2. Build and review `skull-head` first as the reference-quality unit.
3. Add stable IDs and relationships to the Blender source or a sidecar manifest.
4. Export per-region, per-system GLBs from approved memberships.
5. Update the MedAnat viewer to load the region manifest and lazy-load layers.
6. Add original muscle fiber materials and KTX2 delivery.
7. Repeat the same process for neck, thorax, abdomen, pelvis, limbs, and back.

The existing 79 GLBs remain useful as broad exploration fallbacks during
development, but they should not be treated as the final medically precise
regional split.
