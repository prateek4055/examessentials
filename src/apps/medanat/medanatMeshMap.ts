// AUTO-GENERATED & VERIFIED EXACT GLB MESH IDENTIFIER MAP
// Maps (unitId, curriculumTarget) -> exact sorted GLB mesh node names.
// Eliminates partial substring leaks (e.g. Occipital_Artery vs Medial_Occipital_Artery,
// Femoral_Artery vs Circumflex_Femoral_Artery) and groups divided organ halves cleanly.

/** Sanitizes a glTF node name identically to Three.js PropertyBinding.sanitizeNodeName (strips . / : [ ] whitespace). */
const sanitizeThreeName = (name: string) => name.replace(/[\s./:\[\]]+/g, "");

export const UNIT_TARGET_MESH_MAP: Record<string, Record<string, readonly string[]>> = {
  "skull": {
    "Frontal_Bone": [
      "MedPhysio_Bone_Frontal_Bone_R"
    ],
    "Parietal_Bone": [
      "MedPhysio_Bone_Parietal_Bone_L",
      "MedPhysio_Bone_Parietal_Bone_R"
    ],
    "Temporal_Bone": [
      "MedPhysio_Bone_Temporal_Bone_L",
      "MedPhysio_Bone_Temporal_Bone_R"
    ],
    "Occipital_Bone": [
      "MedPhysio_Bone_Occipital_Bone_R"
    ],
    "Nasal_Bone": [
      "MedPhysio_Bone_Nasal_Bone_L",
      "MedPhysio_Bone_Nasal_Bone_R"
    ],
    "Zygomatic_Bone": [
      "MedPhysio_Bone_Zygomatic_Bone_L",
      "MedPhysio_Bone_Zygomatic_Bone_R"
    ],
    "Maxilla": [
      "MedPhysio_Bone_Maxilla_L",
      "MedPhysio_Bone_Maxilla_R"
    ],
    "Mandible": [
      "MedPhysio_Bone_Mandible_R"
    ],
    "Sphenoid_Bone": [
      "MedPhysio_Bone_Sphenoid_Bone_R"
    ],
    "Ethmoid_Bone": [
      "MedPhysio_Bone_Ethmoid_Bone_R"
    ],
    "Lacrimal_Bone": [
      "MedPhysio_Bone_Lacrimal_Bone_L",
      "MedPhysio_Bone_Lacrimal_Bone_R"
    ],
    "Palatine_Bone": [
      "MedPhysio_Bone_Palatine_Bone_L",
      "MedPhysio_Bone_Palatine_Bone_R"
    ],
    "Vomer": [
      "MedPhysio_Bone_Vomer_R"
    ],
    "Inferior_Nasal_Concha_Bone": [
      "MedPhysio_Bone_Inferior_Nasal_Concha_Bone_L",
      "MedPhysio_Bone_Inferior_Nasal_Concha_Bone_R"
    ],
    "Malleus": [
      "MedPhysio_Bone_Malleus_L",
      "MedPhysio_Bone_Malleus_R"
    ],
    "Incus": [
      "MedPhysio_Bone_Incus_L",
      "MedPhysio_Bone_Incus_R"
    ],
    "Stapes": [
      "MedPhysio_Bone_Stapes_L",
      "MedPhysio_Bone_Stapes_R"
    ],
    "Hyoid_Bone": [
      "MedPhysio_Bone_Hyoid_Bone_R"
    ],
    "Maxillary_Central_Incisor_Tooth": [
      "MedPhysio_Bone_Maxillary_Central_Incisor_Tooth_L",
      "MedPhysio_Bone_Maxillary_Central_Incisor_Tooth_R"
    ],
    "Maxillary_Canine_Tooth": [
      "MedPhysio_Bone_Maxillary_Canine_Tooth_L",
      "MedPhysio_Bone_Maxillary_Canine_Tooth_R"
    ],
    "Mandibular_First_Molar_Tooth": [
      "MedPhysio_Bone_Mandibular_First_Molar_Tooth_L",
      "MedPhysio_Bone_Mandibular_First_Molar_Tooth_R"
    ]
  },
  "skull-muscles": {
    "Frontalis_Muscle": [
      "MedPhysio_Muscle_Frontalis_Muscle.001"
    ],
    "Occipitalis_Muscle": [
      "MedPhysio_Muscle_Occipitalis_Muscle.001",
      "MedPhysio_Muscle_Occipitalis_Muscle_R.001"
    ],
    "Temporalis_Muscle": [
      "MedPhysio_Muscle_Temporalis_Muscle.001",
      "MedPhysio_Muscle_Temporalis_Muscle_R.001"
    ],
    "Orbicularis_Oculi": [
      "MedPhysio_Muscle_Lacrimal_Part_of_Orbicularis_Oculi.001",
      "MedPhysio_Muscle_Lacrimal_Part_of_Orbicularis_Oculi_R.001",
      "MedPhysio_Muscle_Orbital_Part_of_Orbicularis_Oculi.001",
      "MedPhysio_Muscle_Orbital_Part_of_Orbicularis_Oculi_R.001",
      "MedPhysio_Muscle_Palpebral_Part_of_Orbicularis_Oculi.001",
      "MedPhysio_Muscle_Palpebral_Part_of_Orbicularis_Oculi_R.001"
    ],
    "Orbicularis_Oris": [
      "MedPhysio_Muscle_Labial_Part_of_Orbicularis_Oris_Muscle.001",
      "MedPhysio_Muscle_Marginal_Part_of_Orbicularis_Oris_Muscle.001"
    ],
    "Masseter": [
      "MedPhysio_Muscle_Deep_Part_of_Masseter.001",
      "MedPhysio_Muscle_Deep_Part_of_Masseter_R.001",
      "MedPhysio_Muscle_Intermediate_Part_of_Masseter.001",
      "MedPhysio_Muscle_Intermediate_Part_of_Masseter_R.001",
      "MedPhysio_Muscle_Superficial_Part_of_Masseter.001",
      "MedPhysio_Muscle_Superficial_Part_of_Masseter_R.001"
    ],
    "Zygomaticus_Major": [
      "MedPhysio_Muscle_Zygomaticus_Major_Muscle.001",
      "MedPhysio_Muscle_Zygomaticus_Major_Muscle_R.001"
    ],
    "Bucinator": [
      "MedPhysio_Muscle_Bucinator.001",
      "MedPhysio_Muscle_Bucinator_R.001"
    ],
    "Mentalis_Muscle": [
      "MedPhysio_Muscle_Mentalis_Muscle.001",
      "MedPhysio_Muscle_Mentalis_Muscle_R.001"
    ],
    "Corrugator_Supercilii": [
      "MedPhysio_Muscle_Corrugator_Supercilii.001",
      "MedPhysio_Muscle_Corrugator_Supercilii_R.001"
    ],
    "Depressor_Anguli_Oris": [
      "MedPhysio_Muscle_Depressor_Anguli_Oris.001",
      "MedPhysio_Muscle_Depressor_Anguli_Oris_R.001"
    ],
    "Procerus_Muscle": [
      "MedPhysio_Muscle_Procerus_Muscle.001"
    ],
    "Risorius_Muscle": [
      "MedPhysio_Muscle_Risorius_Muscle.001",
      "MedPhysio_Muscle_Risorius_Muscle_R.001"
    ],
    "Anterior_Belly_of_Digastric_Muscle": [
      "MedPhysio_Muscle_Anterior_Belly_of_Digastric_Muscle.001",
      "MedPhysio_Muscle_Anterior_Belly_of_Digastric_Muscle_R.001"
    ],
    "Medial_Pterygoid_Muscle": [
      "MedPhysio_Muscle_Deep_Head_of_Medial_Pterygoid_Muscle.001",
      "MedPhysio_Muscle_Deep_Head_of_Medial_Pterygoid_Muscle_R.001",
      "MedPhysio_Muscle_Superficial_Head_of_Medial_Pterygoid_Muscle.001",
      "MedPhysio_Muscle_Superficial_Head_of_Medial_Pterygoid_Muscle_R.001"
    ],
    "Lateral_Pterygoid_Muscle": [
      "MedPhysio_Muscle_Inferior_Head_of_Lateral_Pterygoid_Muscle.001",
      "MedPhysio_Muscle_Inferior_Head_of_Lateral_Pterygoid_Muscle_R.001",
      "MedPhysio_Muscle_Superior_Head_of_Lateral_Pterygoid_Muscle.001",
      "MedPhysio_Muscle_Superior_Head_of_Lateral_Pterygoid_Muscle_R.001"
    ],
    "Genioglossus_Muscle": [
      "MedPhysio_Muscle_Genioglossus_Muscle.001",
      "MedPhysio_Muscle_Genioglossus_Muscle_R.001"
    ],
    "Mylohyoid_Muscle": [
      "MedPhysio_Muscle_Mylohyoid_Muscle.001"
    ],
    "Lateral_Rectus_Muscle": [
      "MedPhysio_Muscle_Lateral_Rectus_Muscle.001",
      "MedPhysio_Muscle_Lateral_Rectus_Muscle_R.001"
    ],
    "Superior_Oblique_Muscle": [
      "MedPhysio_Muscle_Superior_Oblique_Muscle.001",
      "MedPhysio_Muscle_Superior_Oblique_Muscle_R.001"
    ],
    "Stapedius_Muscle": [
      "MedPhysio_Muscle_Stapedius_Muscle.001",
      "MedPhysio_Muscle_Stapedius_Muscle_R.001"
    ]
  },
  "skull-nerves": {
    "Olfactory_Bulb": [
      "MedPhysio_Nerve_Olfactory_Bulb",
      "MedPhysio_Nerve_Olfactory_Bulb_R"
    ],
    "Optic_Nerve": [
      "MedPhysio_Nerve_Optic_Nerve",
      "MedPhysio_Nerve_Optic_Nerve_R"
    ],
    "Trigeminal_Ganglion": [
      "MedPhysio_Ganglion_Trigeminal_Ganglion",
      "MedPhysio_Ganglion_Trigeminal_Ganglion_R"
    ],
    "Facial_Nerve": [
      "MedPhysio_Nerve_Facial_Nerve",
      "MedPhysio_Nerve_Facial_Nerve_R"
    ],
    "Vestibulocochlear_Nerve": [
      "MedPhysio_Nerve_Vestibulocochlear_Nerve",
      "MedPhysio_Nerve_Vestibulocochlear_Nerve_R"
    ],
    "Abducens_Nerve": [
      "MedPhysio_Nerve_Abducens_Nerve",
      "MedPhysio_Nerve_Abducens_Nerve_R"
    ],
    "Oculomotor_Nerve": [
      "MedPhysio_Nerve_Oculomotor_Nerve",
      "MedPhysio_Nerve_Oculomotor_Nerve_R"
    ],
    "Supratrochlear_Nerve": [
      "MedPhysio_Nerve_Supratrochlear_Nerve",
      "MedPhysio_Nerve_Supratrochlear_Nerve_R"
    ],
    "Glossopharyngeal_Nerve": [
      "MedPhysio_Nerve_Glossopharyngeal_Nerve",
      "MedPhysio_Nerve_Glossopharyngeal_Nerve_R"
    ],
    "Auricular_Branch_of_Vagus_Nerve": [
      "MedPhysio_Nerve_Auricular_Branch_of_Vagus_Nerve",
      "MedPhysio_Nerve_Auricular_Branch_of_Vagus_Nerve_R"
    ],
    "Accessory_Nerve": [
      "MedPhysio_Nerve_Accessory_Nerve",
      "MedPhysio_Nerve_Accessory_Nerve_R"
    ],
    "Ciliary_Ganglion": [
      "MedPhysio_Ganglion_Ciliary_Ganglion",
      "MedPhysio_Ganglion_Ciliary_Ganglion_R"
    ],
    "Chorda_Tympani": [
      "MedPhysio_Nerve_Chorda_Tympani",
      "MedPhysio_Nerve_Chorda_Tympani_R"
    ],
    "Auriculotemporal_Nerve": [
      "MedPhysio_Nerve_Auriculotemporal_Nerve",
      "MedPhysio_Nerve_Auriculotemporal_Nerve_R"
    ],
    "Anterior_Ethmoidal_Nerve": [
      "MedPhysio_Nerve_Anterior_Ethmoidal_Nerve",
      "MedPhysio_Nerve_Anterior_Ethmoidal_Nerve_R"
    ],
    "Buccal_Nerve": [
      "MedPhysio_Nerve_Buccal_Nerve",
      "MedPhysio_Nerve_Buccal_Nerve_R"
    ],
    "Hypoglossal_Nerve": [
      "MedPhysio_Nerve_Hypoglossal_Nerve",
      "MedPhysio_Nerve_Hypoglossal_Nerve_R"
    ]
  },
  "skull-arteries": {
    "External_Carotid_Artery": [
      "MedPhysio_Artery_External_Carotid_Artery",
      "MedPhysio_Artery_External_Carotid_Artery_R"
    ],
    "Facial_Artery": [
      "MedPhysio_Artery_Facial_Artery",
      "MedPhysio_Artery_Facial_Artery_R"
    ],
    "Middle_Meningeal_Artery": [
      "MedPhysio_Artery_Middle_Meningeal_Artery",
      "MedPhysio_Artery_Middle_Meningeal_Artery_R"
    ],
    "Superficial_Temporal_Artery": [
      "MedPhysio_Artery_Superficial_Temporal_Artery",
      "MedPhysio_Artery_Superficial_Temporal_Artery_R"
    ],
    "Middle_Cerebral_Artery": [
      "MedPhysio_Artery_Middle_Cerebral_Artery",
      "MedPhysio_Artery_Middle_Cerebral_Artery_R"
    ],
    "Basilar_Artery": [
      "MedPhysio_Artery_Basilar_Artery"
    ],
    "Anterior_Cerebral_Artery": [
      "MedPhysio_Artery_Anterior_Cerebral_Artery",
      "MedPhysio_Artery_Anterior_Cerebral_Artery_R"
    ],
    "Posterior_Cerebral_Artery": [
      "MedPhysio_Artery_Posterior_Cerebral_Artery_Left",
      "MedPhysio_Artery_Posterior_Cerebral_Artery_Right"
    ],
    "Maxillary_Artery": [
      "MedPhysio_Artery_Maxillary_Artery",
      "MedPhysio_Artery_Maxillary_Artery_R"
    ],
    "Ophthalmic_Artery": [
      "MedPhysio_Artery_Ophthalmic_Artery",
      "MedPhysio_Artery_Ophthalmic_Artery_R"
    ],
    "Lingual_Artery": [
      "MedPhysio_Artery_Lingual_Artery",
      "MedPhysio_Artery_Lingual_Artery_R"
    ],
    "Occipital_Artery": [
      "MedPhysio_Artery_Occipital_Artery",
      "MedPhysio_Artery_Occipital_Artery_R"
    ],
    "Anterior_Communicating_Artery": [
      "MedPhysio_Artery_Anterior_Communicating_Artery"
    ],
    "Anterior_Inferior_Cerebellar_Artery": [
      "MedPhysio_Artery_Anterior_Inferior_Cerebellar_Artery",
      "MedPhysio_Artery_Anterior_Inferior_Cerebellar_Artery_R"
    ],
    "Ascending_Pharyngeal_Artery": [
      "MedPhysio_Artery_Ascending_Pharyngeal_Artery",
      "MedPhysio_Artery_Ascending_Pharyngeal_Artery_R"
    ],
    "Anterior_Ethmoidal_Artery": [
      "MedPhysio_Artery_Anterior_Ethmoidal_Artery",
      "MedPhysio_Artery_Anterior_Ethmoidal_Artery_R"
    ],
    "Angular_Artery": [
      "MedPhysio_Artery_Angular_Artery",
      "MedPhysio_Artery_Angular_Artery_R"
    ]
  },
  "skull-veins": {
    "Superior_Sagittal_Sinus": [
      "MedPhysio_Sinus_Superior_Sagittal_Sinus"
    ],
    "Cavernous_Sinus": [
      "MedPhysio_Sinus_Cavernous_Sinus",
      "MedPhysio_Sinus_Cavernous_Sinus_R"
    ],
    "Transverse_Sinus": [
      "MedPhysio_Sinus_Transverse_Sinus",
      "MedPhysio_Sinus_Transverse_Sinus_R"
    ],
    "Sigmoid_Sinus": [
      "MedPhysio_Sinus_Sigmoid_Sinus",
      "MedPhysio_Sinus_Sigmoid_Sinus_R"
    ],
    "Internal_Jugular_Vein": [
      "MedPhysio_Vein_Internal_Jugular_Vein",
      "MedPhysio_Vein_Internal_Jugular_Vein_R"
    ],
    "Facial_Vein": [
      "MedPhysio_Vein_Facial_Vein",
      "MedPhysio_Vein_Facial_Vein_R"
    ],
    "Angular_Vein": [
      "MedPhysio_Vein_Angular_Vein",
      "MedPhysio_Vein_Angular_Vein_R"
    ],
    "Straight_Sinus": [
      "MedPhysio_Sinus_Straight_Sinus"
    ],
    "Great_Cerebral_Vein": [
      "MedPhysio_Vein_Great_Cerebral_Vein"
    ],
    "Pterygoid_Venous_Plexus": [
      "MedPhysio_Vein_Pterygoid_Venous_Plexus",
      "MedPhysio_Vein_Pterygoid_Venous_Plexus_R"
    ],
    "Superior_Petrosal_Sinus": [
      "MedPhysio_Sinus_Superior_Petrosal_Sinus",
      "MedPhysio_Sinus_Superior_Petrosal_Sinus_R"
    ],
    "Inferior_Petrosal_Sinus": [
      "MedPhysio_Sinus_Inferior_Petrosal_Sinus",
      "MedPhysio_Sinus_Inferior_Petrosal_Sinus_R"
    ],
    "Superior_Ophthalmic_Vein": [
      "MedPhysio_Vein_Superior_Ophthalmic_Vein",
      "MedPhysio_Vein_Superior_Ophthalmic_Vein_R"
    ],
    "Retromandibular_Vein": [
      "MedPhysio_Vein_Retromandibular_Vein",
      "MedPhysio_Vein_Retromandibular_Vein_R"
    ],
    "Basal_Vein": [
      "MedPhysio_Vein_Basal_Vein",
      "MedPhysio_Vein_Basal_Vein_R"
    ],
    "Occipital_Sinus": [
      "MedPhysio_Sinus_Occipital_Sinus"
    ]
  },
  "skull-organs": {
    "Frontal_Lobe": [
      "MedPhysio_Brain_Frontal_Lobe",
      "MedPhysio_Brain_Frontal_Lobe_R"
    ],
    "Parietal_Lobe": [
      "MedPhysio_Brain_Parietal_Lobe",
      "MedPhysio_Brain_Parietal_Lobe_R"
    ],
    "Temporal_Lobe": [
      "MedPhysio_Brain_Temporal_Lobe",
      "MedPhysio_Brain_Temporal_Lobe_R"
    ],
    "Occipital_Lobe": [
      "MedPhysio_Brain_Occipital_Lobe",
      "MedPhysio_Brain_Occipital_Lobe_R"
    ],
    "Corpus_Callosum": [
      "MedPhysio_CNS_Corpus_Callosum",
      "MedPhysio_CNS_Corpus_Callosum_R"
    ],
    "Precentral_Gyrus": [
      "MedPhysio_Brain_Precentral_Gyrus",
      "MedPhysio_Brain_Precentral_Gyrus_R"
    ],
    "Postcentral_Gyrus": [
      "MedPhysio_Brain_Postcentral_Gyrus",
      "MedPhysio_Brain_Postcentral_Gyrus_R"
    ],
    "Anterior_Lobe_of_Cerebellum": [
      "MedPhysio_Brain_Anterior_Lobe_of_Cerebellum",
      "MedPhysio_Brain_Anterior_Lobe_of_Cerebellum_R"
    ],
    "Posterior_Lobe_of_Cerebellum": [
      "MedPhysio_Brain_Posterior_Lobe_of_Cerebellum",
      "MedPhysio_Brain_Posterior_Lobe_of_Cerebellum_R"
    ],
    "Vermis_of_Cerebellum": [
      "MedPhysio_Brain_Vermis_of_Cerebellum",
      "MedPhysio_Brain_Vermis_of_Cerebellum_R"
    ],
    "Cerebral_Peduncle": [
      "MedPhysio_Brain_Cerebral_Peduncle",
      "MedPhysio_Brain_Cerebral_Peduncle_R"
    ],
    "Pons": [
      "MedPhysio_CNS_Pons",
      "MedPhysio_CNS_Pons_R"
    ],
    "Medulla_Oblongata": [
      "MedPhysio_CNS_Medulla_Oblongata",
      "MedPhysio_CNS_Medulla_Oblongata_R"
    ],
    "Cingulate_Gyrus": [
      "MedPhysio_Brain_Cingulate_Gyrus",
      "MedPhysio_Brain_Cingulate_Gyrus_R"
    ],
    "Hypothalamus": [
      "MedPhysio_CNS_Hypothalamus",
      "MedPhysio_CNS_Hypothalamus_R"
    ],
    "Anterior_Nuclei_of_Thalamus": [
      "MedPhysio_CNS_Anterior_Nuclei_of_Thalamus",
      "MedPhysio_CNS_Anterior_Nuclei_of_Thalamus_R"
    ],
    "Pineal_Gland": [
      "MedPhysio_Nerve_Pineal_Gland",
      "MedPhysio_Nerve_Pineal_Gland_R"
    ],
    "Hippocampus": [
      "MedPhysio_Brain_Hippocampus",
      "MedPhysio_Brain_Hippocampus_R"
    ],
    "Amygdaloid_Body": [
      "MedPhysio_Brain_Amygdaloid_Body",
      "MedPhysio_Brain_Amygdaloid_Body_R"
    ],
    "Caudate_Nucleus": [
      "MedPhysio_Nerve_Caudate_Nucleus",
      "MedPhysio_Nerve_Caudate_Nucleus_R"
    ],
    "Body_of_Fornix": [
      "MedPhysio_Nerve_Body_of_Fornix",
      "MedPhysio_Nerve_Body_of_Fornix_R"
    ],
    "Central_Part_of_Lateral_Ventricle": [
      "MedPhysio_Nerve_Central_Part_of_Lateral_Ventricle",
      "MedPhysio_Nerve_Central_Part_of_Lateral_Ventricle_R"
    ],
    "Fourth_Ventricle": [
      "MedPhysio_Nerve_Fourth_Ventricle",
      "MedPhysio_Nerve_Fourth_Ventricle_R"
    ],
    "Superior_Colliculus": [
      "MedPhysio_CNS_Superior_Colliculus",
      "MedPhysio_CNS_Superior_Colliculus_R"
    ],
    "Inferior_Colliculus": [
      "MedPhysio_CNS_Inferior_Colliculus",
      "MedPhysio_CNS_Inferior_Colliculus_R"
    ]
  },
  "skull-eyes": {
    "Integumentary_Sclera": [
      "MedPhysio_Integumentary_Sclera_Left",
      "MedPhysio_Integumentary_Sclera_Right"
    ],
    "Integumentary_Cornea": [
      "MedPhysio_Integumentary_Cornea_Left",
      "MedPhysio_Integumentary_Cornea_Right"
    ],
    "Integumentary_Iris": [
      "MedPhysio_Integumentary_Iris_Left",
      "MedPhysio_Integumentary_Iris_Right"
    ],
    "Integumentary_Pupil": [
      "MedPhysio_Integumentary_Pupil_Left",
      "MedPhysio_Integumentary_Pupil_Right"
    ],
    "Integumentary_Lacrimal_Gland": [
      "MedPhysio_Integumentary_Lacrimal_Gland_Left",
      "MedPhysio_Integumentary_Lacrimal_Gland_Right"
    ],
    "Lacrimal_Caruncle": [
      "MedPhysio_Integumentary_Lacrimal_Caruncle_Left",
      "MedPhysio_Integumentary_Lacrimal_Caruncle_Right"
    ],
    "Upper_Eyelid": [
      "MedPhysio_Integumentary_Upper_Eyelid_Left",
      "MedPhysio_Integumentary_Upper_Eyelid_Right"
    ],
    "Lower_Eyelid": [
      "MedPhysio_Integumentary_Lower_Eyelid_Left",
      "MedPhysio_Integumentary_Lower_Eyelid_Right"
    ]
  },
  "skull-ear": {
    "Bony_Labyrinth": [
      "MedPhysio_Nerve_Bony_Labyrinth",
      "MedPhysio_Nerve_Bony_Labyrinth_R"
    ],
    "Cochlear_Duct": [
      "MedPhysio_Nerve_Cochlear_Duct",
      "MedPhysio_Nerve_Cochlear_Duct_R"
    ],
    "Vestibulocochlear_Nerve": [
      "MedPhysio_Nerve_Vestibulocochlear_Nerve",
      "MedPhysio_Nerve_Vestibulocochlear_Nerve_R"
    ],
    "Tensor_Tympani": [
      "MedPhysio_Muscle_Tensor_Tympani",
      "MedPhysio_Muscle_Tensor_Tympani_R"
    ],
    "Chorda_Tympani": [
      "MedPhysio_Nerve_Chorda_Tympani",
      "MedPhysio_Nerve_Chorda_Tympani_R"
    ],
    "Cochlear_Nerve": [
      "MedPhysio_Nerve_Cochlear_Nerve",
      "MedPhysio_Nerve_Cochlear_Nerve_R"
    ],
    "Vestibular_Nerve": [
      "MedPhysio_Nerve_Vestibular_Nerve",
      "MedPhysio_Nerve_Vestibular_Nerve_R"
    ],
    "Vestibular_Ganglion": [
      "MedPhysio_Ganglion_Vestibular_Ganglion",
      "MedPhysio_Ganglion_Vestibular_Ganglion_R"
    ],
    "Anterior_Membranous_Ampulla": [
      "MedPhysio_Nerve_Anterior_Membranous_Ampulla",
      "MedPhysio_Nerve_Anterior_Membranous_Ampulla_R"
    ],
    "Lateral_Membranous_Ampulla": [
      "MedPhysio_Nerve_Lateral_Membranous_Ampulla",
      "MedPhysio_Nerve_Lateral_Membranous_Ampulla_R"
    ],
    "Posterior_Membranous_Ampulla": [
      "MedPhysio_Nerve_Posterior_Membranous_Ampulla",
      "MedPhysio_Nerve_Posterior_Membranous_Ampulla_R"
    ],
    "Common_Membranous_Limb": [
      "MedPhysio_Nerve_Common_Membranous_Limb",
      "MedPhysio_Nerve_Common_Membranous_Limb_R"
    ],
    "Tympanic_Nerve": [
      "MedPhysio_Nerve_Tympanic_Nerve",
      "MedPhysio_Nerve_Tympanic_Nerve_R"
    ],
    "Tympanic_Plexus": [
      "MedPhysio_Nerve_Tympanic_Plexus",
      "MedPhysio_Nerve_Tympanic_Plexus_R"
    ],
    "Nerve_to_External_Acoustic_Meatus": [
      "MedPhysio_Nerve_Nerve_to_External_Acoustic_Meatus",
      "MedPhysio_Nerve_Nerve_to_External_Acoustic_Meatus_R"
    ]
  },
  "skull-nose": {
    "Nasal_Septal_Cartilage": [
      "MedPhysio_Respiratory_Nasal_Septal_Cartilage"
    ],
    "Lateral_Nasal_Cartilage": [
      "MedPhysio_Cartilage_Lateral_Nasal_Cartilage_R",
      "MedPhysio_Respiratory_Lateral_Nasal_Cartilage"
    ],
    "Major_Alar_Cartilage": [
      "MedPhysio_Cartilage_Major_Alar_Cartilage_R",
      "MedPhysio_Respiratory_Major_Alar_Cartilage"
    ],
    "Minor_Alar_Cartilages": [
      "MedPhysio_Cartilage_Minor_Alar_Cartilages_R",
      "MedPhysio_Respiratory_Minor_Alar_Cartilages"
    ],
    "Accessory_Nasal_Cartilages": [
      "MedPhysio_Cartilage_Accessory_Nasal_Cartilages_R",
      "MedPhysio_Respiratory_Accessory_Nasal_Cartilages"
    ],
    "Frontal_Sinus": [
      "MedPhysio_Respiratory_Frontal_Sinus",
      "MedPhysio_Respiratory_Frontal_Sinus_R"
    ],
    "Maxillary_Sinus": [
      "MedPhysio_Respiratory_Maxillary_Sinus",
      "MedPhysio_Respiratory_Maxillary_Sinus_R"
    ],
    "Sphenoidal_Sinus": [
      "MedPhysio_Respiratory_Sphenoidal_Sinus",
      "MedPhysio_Respiratory_Sphenoidal_Sinus_R"
    ],
    "Posterior_Ethmoidal_Cells": [
      "MedPhysio_Respiratory_Posterior_Ethmoidal_Cells",
      "MedPhysio_Respiratory_Posterior_Ethmoidal_Cells_R"
    ],
    "Frontonasal_Duct": [
      "MedPhysio_Respiratory_Frontonasal_Duct",
      "MedPhysio_Respiratory_Frontonasal_Duct_R"
    ],
    "Lateral_Wall_of_Nasal_Cavity": [
      "MedPhysio_Respiratory_Lateral_Wall_of_Nasal_Cavity",
      "MedPhysio_Respiratory_Lateral_Wall_of_Nasal_Cavity_R"
    ],
    "Medial_Wall_of_Nasal_Cavity": [
      "MedPhysio_Respiratory_Medial_Wall_of_Nasal_Cavity"
    ],
    "Ethmoidal_Bulla": [
      "MedPhysio_Respiratory_Ethmoidal_Bulla",
      "MedPhysio_Respiratory_Ethmoidal_Bulla_R"
    ],
    "Agger_Nasi": [
      "MedPhysio_Respiratory_Agger_Nasi",
      "MedPhysio_Respiratory_Agger_Nasi_R"
    ],
    "Alar_Fibrofatty_Tissue": [
      "MedPhysio_Ligament_Alar_Fibrofatty_Tissue_R",
      "MedPhysio_Respiratory_Alar_Fibrofatty_Tissue"
    ]
  },
  "skull-tongue": {
    "Mucosa_of_Tongue": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Tongue"
    ],
    "Parotid_Gland": [
      "MedPhysio_Salivary_Gland_Parotid_Gland",
      "MedPhysio_Salivary_Gland_Parotid_Gland_R"
    ],
    "Submandibular_Gland": [
      "MedPhysio_Salivary_Gland_Submandibular_Gland",
      "MedPhysio_Salivary_Gland_Submandibular_Gland_R"
    ],
    "Sublingual_Gland": [
      "MedPhysio_Salivary_Gland_Sublingual_Gland",
      "MedPhysio_Salivary_Gland_Sublingual_Gland_R"
    ],
    "Mucosa_of_Hard_Palate": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Hard_Palate",
      "MedPhysio_Oral_Cavity_Mucosa_of_Hard_Palate_R"
    ],
    "Mucosa_of_Soft_Palate": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Soft_Palate",
      "MedPhysio_Oral_Cavity_Mucosa_of_Soft_Palate_R"
    ],
    "Uvula_of_Palate": [
      "MedPhysio_Oral_Cavity_Uvula_of_Palate",
      "MedPhysio_Oral_Cavity_Uvula_of_Palate_R"
    ],
    "Buccal_Mucosa": [
      "MedPhysio_Oral_Cavity_Buccal_Mucosa",
      "MedPhysio_Oral_Cavity_Buccal_Mucosa_R"
    ],
    "Maxillary_Gingiva": [
      "MedPhysio_Oral_Cavity_Maxillary_Gingiva",
      "MedPhysio_Oral_Cavity_Maxillary_Gingiva_R"
    ],
    "Mandibular_Gingiva": [
      "MedPhysio_Oral_Cavity_Mandibular_Gingiva",
      "MedPhysio_Oral_Cavity_Mandibular_Gingiva_R"
    ],
    "Parotid_Duct": [
      "MedPhysio_Salivary_Gland_Parotid_Duct",
      "MedPhysio_Salivary_Gland_Parotid_Duct_R"
    ],
    "Submandibular_Duct": [
      "MedPhysio_Salivary_Gland_Submandibular_Duct",
      "MedPhysio_Salivary_Gland_Submandibular_Duct_R"
    ],
    "Major_Sublingual_Duct": [
      "MedPhysio_Salivary_Gland_Major_Sublingual_Duct",
      "MedPhysio_Salivary_Gland_Major_Sublingual_Duct_R"
    ],
    "Accessory_Parotid_Gland": [
      "MedPhysio_Salivary_Gland_Accessory_Parotid_Gland",
      "MedPhysio_Salivary_Gland_Accessory_Parotid_Gland_R"
    ],
    "Palatoglossal_Arch": [
      "MedPhysio_Oral_Cavity_Palatoglossal_Arch",
      "MedPhysio_Oral_Cavity_Palatoglossal_Arch_R"
    ]
  },
  "vertebral-column": {
    "Sternum": [
      "MedPhysio_Bone_Sternum_R"
    ],
    "First_Rib": [
      "MedPhysio_Bone_First_Rib_L",
      "MedPhysio_Bone_First_Rib_R"
    ],
    "Third_Cervical_Vertebra": [
      "MedPhysio_Bone_Third_Cervical_Vertebra_R"
    ],
    "First_Thoracic_Vertebra": [
      "MedPhysio_Bone_First_Thoracic_Vertebra_R"
    ],
    "First_Lumbar_Vertebra": [
      "MedPhysio_Bone_First_Lumbar_Vertebra_R"
    ],
    "Sacrum": [
      "MedPhysio_Bone_Sacrum_R"
    ],
    "Second_Rib": [
      "MedPhysio_Bone_Second_Rib_L",
      "MedPhysio_Bone_Second_Rib_R"
    ],
    "Seventh_Rib": [
      "MedPhysio_Bone_Seventh_Rib_L",
      "MedPhysio_Bone_Seventh_Rib_R"
    ],
    "Eighth_Rib": [
      "MedPhysio_Bone_Eighth_Rib_L",
      "MedPhysio_Bone_Eighth_Rib_R"
    ],
    "Eleventh_Rib": [
      "MedPhysio_Bone_Eleventh_Rib_L",
      "MedPhysio_Bone_Eleventh_Rib_R"
    ],
    "Twelfth_Rib": [
      "MedPhysio_Bone_Twelfth_Rib_L",
      "MedPhysio_Bone_Twelfth_Rib_R"
    ],
    "Coccyx": [
      "MedPhysio_Bone_Coccyx_R"
    ],
    "Seventh_Cervical_Vertebra": [
      "MedPhysio_Bone_Seventh_Cervical_Vertebra_R"
    ],
    "Sixth_Thoracic_Vertebra": [
      "MedPhysio_Bone_Sixth_Thoracic_Vertebra_R"
    ],
    "Twelfth_Thoracic_Vertebra": [
      "MedPhysio_Bone_Twelfth_Thoracic_Vertebra_R"
    ],
    "Third_Lumbar_Vertebra": [
      "MedPhysio_Bone_Third_Lumbar_Vertebra_R"
    ],
    "Fifth_Lumbar_Vertebra": [
      "MedPhysio_Bone_Fifth_Lumbar_Vertebra_R"
    ]
  },
  "spine-back-muscles": {
    "Descending_Part_of_Trapezius_Muscle": [
      "MedPhysio_Muscle_Descending_Part_of_Trapezius_Muscle.001",
      "MedPhysio_Muscle_Descending_Part_of_Trapezius_Muscle_R.001"
    ],
    "Ascending_Part_of_Trapezius_Muscle": [
      "MedPhysio_Muscle_Ascending_Part_of_Trapezius_Muscle.001",
      "MedPhysio_Muscle_Ascending_Part_of_Trapezius_Muscle_R.001"
    ],
    "Latissimus_Dorsi_Muscle": [
      "MedPhysio_Muscle_Latissimus_Dorsi_Muscle.001",
      "MedPhysio_Muscle_Latissimus_Dorsi_Muscle_R.001"
    ],
    "Rhomboid_Major_Muscle": [
      "MedPhysio_Muscle_Rhomboid_Major_Muscle.001",
      "MedPhysio_Muscle_Rhomboid_Major_Muscle_R.001"
    ],
    "Rhomboid_Minor_Muscle": [
      "MedPhysio_Muscle_Rhomboid_Minor_Muscle.001",
      "MedPhysio_Muscle_Rhomboid_Minor_Muscle_R.001"
    ],
    "Levator_Scapulae": [
      "MedPhysio_Muscle_Levator_Scapulae.001",
      "MedPhysio_Muscle_Levator_Scapulae_R.001"
    ],
    "Iliocostalis_Thoracis_Muscle": [
      "MedPhysio_Muscle_Iliocostalis_Thoracis_Muscle.001",
      "MedPhysio_Muscle_Iliocostalis_Thoracis_Muscle_R.001"
    ],
    "Iliocostalis_Lumborum_Muscle": [
      "MedPhysio_Muscle_Iliocostalis_Lumborum_Muscle.001",
      "MedPhysio_Muscle_Iliocostalis_Lumborum_Muscle_R.001"
    ],
    "Longissimus_Thoracis_Muscle": [
      "MedPhysio_Muscle_Longissimus_Thoracis_Muscle.001",
      "MedPhysio_Muscle_Longissimus_Thoracis_Muscle_R.001"
    ],
    "Spinalis_Thoracis_Muscle": [
      "MedPhysio_Muscle_Spinalis_Thoracis_Muscle.001",
      "MedPhysio_Muscle_Spinalis_Thoracis_Muscle_R.001"
    ],
    "Serratus_Posterior_Superior_Muscle": [
      "MedPhysio_Muscle_Serratus_Posterior_Superior_Muscle.001",
      "MedPhysio_Muscle_Serratus_Posterior_Superior_Muscle_R.001"
    ],
    "Serratus_Posterior_Inferior_Muscle": [
      "MedPhysio_Muscle_Serratus_Posterior_Inferior_Muscle.001",
      "MedPhysio_Muscle_Serratus_Posterior_Inferior_Muscle_R.001"
    ],
    "Multifidus_Muscles": [
      "MedPhysio_Muscle_Multifidus_Muscles.001",
      "MedPhysio_Muscle_Multifidus_Muscles_R.001"
    ],
    "Semispinalis_Thoracis_Muscle": [
      "MedPhysio_Muscle_Semispinalis_Thoracis_Muscle.001",
      "MedPhysio_Muscle_Semispinalis_Thoracis_Muscle_R.001"
    ],
    "Quadratus_Lumborum_Muscle": [
      "MedPhysio_Muscle_Quadratus_Lumborum_Muscle.001",
      "MedPhysio_Muscle_Quadratus_Lumborum_Muscle_R.001"
    ],
    "Transversus_Thoracis_Muscle": [
      "MedPhysio_Muscle_Transversus_Thoracis_Muscle.001",
      "MedPhysio_Muscle_Transversus_Thoracis_Muscle_R.001"
    ],
    "Levatores_Longi_Costarum": [
      "MedPhysio_Muscle_Levatores_Longi_Costarum.001",
      "MedPhysio_Muscle_Levatores_Longi_Costarum_R.001"
    ],
    "Posterior_Layer_of_Thoracolumbar_Fascia": [
      "MedPhysio_Tendon_Posterior_Layer_of_Thoracolumbar_Fascia.001",
      "MedPhysio_Tendon_Posterior_Layer_of_Thoracolumbar_Fascia_R.001"
    ]
  },
  "thorax-muscles": {
    "Diaphragm": [
      "MedPhysio_Muscle_Diaphragm.001"
    ],
    "External_Intercostal_Muscles": [
      "MedPhysio_Muscle_External_Intercostal_Muscles.001",
      "MedPhysio_Muscle_External_Intercostal_Muscles_R.001"
    ],
    "Internal_Intercostal_Muscles": [
      "MedPhysio_Muscle_Internal_Intercostal_Muscles.001",
      "MedPhysio_Muscle_Internal_Intercostal_Muscles_R.001"
    ],
    "Serratus_Anterior_Muscle": [
      "MedPhysio_Muscle_Serratus_Anterior_Muscle.001",
      "MedPhysio_Muscle_Serratus_Anterior_Muscle_R.001"
    ],
    "Rectus_Abdominis_Muscle": [
      "MedPhysio_Muscle_Rectus_Abdominis_Muscle.001",
      "MedPhysio_Muscle_Rectus_Abdominis_Muscle_R.001"
    ],
    "Innermost_Intercostal_Muscles": [
      "MedPhysio_Muscle_Innermost_Intercostal_Muscles.001",
      "MedPhysio_Muscle_Innermost_Intercostal_Muscles_R.001"
    ],
    "Subcostal_Muscles": [
      "MedPhysio_Muscle_Subcostal_Muscles.001",
      "MedPhysio_Muscle_Subcostal_Muscles_R.001"
    ],
    "External_Intercostal_Membrane": [
      "MedPhysio_Muscle_External_Intercostal_Membrane.001",
      "MedPhysio_Muscle_External_Intercostal_Membrane_R.001"
    ],
    "Internal_Intercostal_Membrane": [
      "MedPhysio_Muscle_Internal_Intercostal_Membrane.001",
      "MedPhysio_Muscle_Internal_Intercostal_Membrane_R.001"
    ],
    "Transversus_Abdominis_Muscle": [
      "MedPhysio_Muscle_Transversus_Abdominis_Muscle.001",
      "MedPhysio_Muscle_Transversus_Abdominis_Muscle_R.001"
    ],
    "Median_Arcuate_Ligament": [
      "MedPhysio_Tendon_Median_Arcuate_Ligament.001"
    ],
    "Linea_Alba": [
      "MedPhysio_Tendon_Linea_Alba.001"
    ],
    "Rectus_Sheath": [
      "MedPhysio_Tendon_Rectus_Sheath.001",
      "MedPhysio_Tendon_Rectus_Sheath_R.001"
    ],
    "Pyramidalis_Muscle": [
      "MedPhysio_Muscle_Pyramidalis_Muscle.001",
      "MedPhysio_Muscle_Pyramidalis_Muscle_R.001"
    ],
    "Inguinal_Ligament": [
      "MedPhysio_Tendon_Inguinal_Ligament.001",
      "MedPhysio_Tendon_Inguinal_Ligament_R.001"
    ]
  },
  "thorax-nerves": {
    "Thoracic_Ganglia": [
      "MedPhysio_Ganglion_Thoracic_Ganglia",
      "MedPhysio_Ganglion_Thoracic_Ganglia_R"
    ],
    "Thoracic_Cardiac_Branches_of_Vagus_Nerve": [
      "MedPhysio_Nerve_Thoracic_Cardiac_Branches_of_Vagus_Nerve",
      "MedPhysio_Nerve_Thoracic_Cardiac_Branches_of_Vagus_Nerve_R"
    ],
    "Long_Thoracic_Nerve": [
      "MedPhysio_Nerve_Long_Thoracic_Nerve",
      "MedPhysio_Nerve_Long_Thoracic_Nerve_R"
    ],
    "First_Intercostal_Nerve": [
      "MedPhysio_Nerve_First_Intercostal_Nerve",
      "MedPhysio_Nerve_First_Intercostal_Nerve_R"
    ],
    "Greater_Thoracic_Splanchnic_Nerve": [
      "MedPhysio_Nerve_Greater_Thoracic_Splanchnic_Nerve",
      "MedPhysio_Nerve_Greater_Thoracic_Splanchnic_Nerve_R"
    ],
    "Fifth_Intercostal_Nerve": [
      "MedPhysio_Nerve_Fifth_Intercostal_Nerve",
      "MedPhysio_Nerve_Fifth_Intercostal_Nerve_R"
    ],
    "Subcostal_Nerve": [
      "MedPhysio_Nerve_Subcostal_Nerve",
      "MedPhysio_Nerve_Subcostal_Nerve_R"
    ],
    "Deep_Cardiac_Plexus": [
      "MedPhysio_Nerve_Deep_Cardiac_Plexus"
    ],
    "Anterior_Pulmonary_Plexus": [
      "MedPhysio_Nerve_Anterior_Pulmonary_Plexus",
      "MedPhysio_Nerve_Anterior_Pulmonary_Plexus_R"
    ],
    "Lesser_Thoracic_Splanchnic_Nerve": [
      "MedPhysio_Nerve_Lesser_Thoracic_Splanchnic_Nerve",
      "MedPhysio_Nerve_Lesser_Thoracic_Splanchnic_Nerve_R"
    ],
    "Superficial_Cardiac_Plexus": [
      "MedPhysio_Nerve_Superficial_Cardiac_Plexus"
    ],
    "Posterior_Pulmonary_Plexus": [
      "MedPhysio_Nerve_Posterior_Pulmonary_Plexus",
      "MedPhysio_Nerve_Posterior_Pulmonary_Plexus_R"
    ],
    "Least_Thoracic_Splanchnic_Nerve": [
      "MedPhysio_Nerve_Least_Thoracic_Splanchnic_Nerve",
      "MedPhysio_Nerve_Least_Thoracic_Splanchnic_Nerve_R"
    ],
    "Thoracic_Aortic_Plexus": [
      "MedPhysio_Nerve_Thoracic_Aortic_Plexus"
    ]
  },
  "thorax-arteries": {
    "Ascending_Aorta": [
      "MedPhysio_Artery_Ascending_Aorta"
    ],
    "Aortic_Arch": [
      "MedPhysio_Artery_Aortic_Arch"
    ],
    "Brachiocephalic_Trunk": [
      "MedPhysio_Artery_Brachiocephalic_Trunk"
    ],
    "Pulmonary_Trunk": [
      "MedPhysio_Artery_Pulmonary_Trunk"
    ],
    "Anterior_Interventricular_Artery": [
      "MedPhysio_Artery_Anterior_Interventricular_Artery"
    ],
    "Right_Coronary_Artery": [
      "MedPhysio_Artery_Right_Coronary_Artery"
    ],
    "Thoracic_Aorta": [
      "MedPhysio_Artery_Thoracic_Aorta"
    ],
    "Left_Coronary_Artery": [
      "MedPhysio_Artery_Left_Coronary_Artery"
    ],
    "Circumflex_Artery_of_Heart": [
      "MedPhysio_Artery_Circumflex_Artery_of_Heart"
    ],
    "Left_Pulmonary_Artery": [
      "MedPhysio_Artery_Left_Pulmonary_Artery"
    ],
    "Internal_Thoracic_Artery": [
      "MedPhysio_Artery_Internal_Thoracic_Artery",
      "MedPhysio_Artery_Internal_Thoracic_Artery_R"
    ],
    "Right_Pulmonary_Artery": [
      "MedPhysio_Artery_Right_Pulmonary_Artery"
    ],
    "Right_Marginal_Branch_of_Right_Coronary_Artery": [
      "MedPhysio_Artery_Right_Marginal_Branch_of_Right_Coronary_Artery"
    ],
    "Sinuatrial_Nodal_Branch_of_Right_Coronary_Artery": [
      "MedPhysio_Artery_Sinuatrial_Nodal_Branch_of_Right_Coronary_Artery"
    ],
    "Atrioventricular_Nodal_Branch_of_Right_Coronary_Artery": [
      "MedPhysio_Artery_Atrioventricular_Nodal_Branch_of_Right_Coronary_Artery"
    ],
    "Great_Radicular_Artery": [
      "MedPhysio_Artery_Great_Radicular_Artery"
    ]
  },
  "thorax-veins": {
    "Azygos_Vein": [
      "MedPhysio_Vein_Azygos_Vein"
    ],
    "Coronary_Sinus": [
      "MedPhysio_Vein_Coronary_Sinus"
    ],
    "Right_Atrium": [
      "MedPhysio_Heart_Right_Atrium"
    ],
    "Left_Atrium": [
      "MedPhysio_Heart_Left_Atrium"
    ],
    "Wall_of_Left_Ventricle": [
      "MedPhysio_Heart_Wall_of_Left_Ventricle"
    ],
    "Wall_of_Right_Ventricle": [
      "MedPhysio_Heart_Wall_of_Right_Ventricle"
    ],
    "Hemiazygos_Vein": [
      "MedPhysio_Vein_Hemiazygos_Vein"
    ],
    "Accessory_Hemiazygos_Vein": [
      "MedPhysio_Vein_Accessory_Hemiazygos_Vein"
    ],
    "Great_Cardiac_Vein": [
      "MedPhysio_Vein_Great_Cardiac_Vein"
    ],
    "Internal_Thoracic_Veins": [
      "MedPhysio_Vein_Internal_Thoracic_Veins",
      "MedPhysio_Vein_Internal_Thoracic_Veins_R"
    ],
    "Interventricular_Septum": [
      "MedPhysio_Heart_Interventricular_Septum"
    ],
    "Fossa_Ovalis_of_Right_Atrium": [
      "MedPhysio_Heart_Fossa_Ovalis_of_Right_Atrium"
    ],
    "Pectinate_Muscles": [
      "MedPhysio_Heart_Pectinate_Muscles"
    ],
    "Conus_Arteriosus": [
      "MedPhysio_Heart_Conus_Arteriosus"
    ],
    "Anterior_Interventricular_Vein": [
      "MedPhysio_Vein_Anterior_Interventricular_Vein"
    ],
    "Fibrous_Pericardium": [
      "MedPhysio_Heart_Fibrous_Fibrous_Pericardium"
    ]
  },
  "upper-limb-bones": {
    "Clavicle": [
      "MedPhysio_Bone_Clavicle_L",
      "MedPhysio_Bone_Clavicle_R"
    ],
    "Scapula": [
      "MedPhysio_Bone_Scapula_L",
      "MedPhysio_Bone_Scapula_R"
    ],
    "Humerus": [
      "MedPhysio_Bone_Humerus_L",
      "MedPhysio_Bone_Humerus_R"
    ],
    "Radius": [
      "MedPhysio_Bone_Radius_L",
      "MedPhysio_Bone_Radius_R"
    ],
    "Ulna": [
      "MedPhysio_Bone_Ulna_L",
      "MedPhysio_Bone_Ulna_R"
    ],
    "Scaphoid_Bone": [
      "MedPhysio_Bone_Scaphoid_Bone_L",
      "MedPhysio_Bone_Scaphoid_Bone_R"
    ],
    "Lunate_Bone": [
      "MedPhysio_Bone_Lunate_Bone_L",
      "MedPhysio_Bone_Lunate_Bone_R"
    ],
    "Triquetrum_Bone": [
      "MedPhysio_Bone_Triquetrum_Bone_L",
      "MedPhysio_Bone_Triquetrum_Bone_R"
    ],
    "Pisiform_Bone": [
      "MedPhysio_Bone_Pisiform_Bone_L",
      "MedPhysio_Bone_Pisiform_Bone_R"
    ],
    "Trapezium_Bone": [
      "MedPhysio_Bone_Trapezium_Bone_L",
      "MedPhysio_Bone_Trapezium_Bone_R"
    ],
    "Trapezoid_Bone": [
      "MedPhysio_Bone_Trapezoid_Bone_L",
      "MedPhysio_Bone_Trapezoid_Bone_R"
    ],
    "Capitate_Bone": [
      "MedPhysio_Bone_Capitate_Bone_L",
      "MedPhysio_Bone_Capitate_Bone_R"
    ],
    "Hamate_Bone": [
      "MedPhysio_Bone_Hamate_Bone_L",
      "MedPhysio_Bone_Hamate_Bone_R"
    ],
    "First_Metacarpal_Bone": [
      "MedPhysio_Bone_First_Metacarpal_Bone_L",
      "MedPhysio_Bone_First_Metacarpal_Bone_R"
    ],
    "Second_Metacarpal_Bone": [
      "MedPhysio_Bone_Second_Metacarpal_Bone_L",
      "MedPhysio_Bone_Second_Metacarpal_Bone_R"
    ],
    "Fifth_Metacarpal_Bone": [
      "MedPhysio_Bone_Fifth_Metacarpal_Bone_L",
      "MedPhysio_Bone_Fifth_Metacarpal_Bone_R"
    ],
    "Proximal_Phalanx_of_Thumb": [
      "MedPhysio_Bone_Proximal_Phalanx_of_Thumb_L",
      "MedPhysio_Bone_Proximal_Phalanx_of_Thumb_R"
    ],
    "Distal_Phalanx_of_Index_Finger": [
      "MedPhysio_Bone_Distal_Phalanx_of_Index_Finger_L",
      "MedPhysio_Bone_Distal_Phalanx_of_Index_Finger_R"
    ]
  },
  "upper-limb-muscles": {
    "Acromial_Part_of_Deltoid_Muscle": [
      "MedPhysio_Muscle_Acromial_Part_of_Deltoid_Muscle.001",
      "MedPhysio_Muscle_Acromial_Part_of_Deltoid_Muscle_R.001"
    ],
    "Pectoralis_Major_Muscle": [
      "MedPhysio_Muscle_Pectoralis_Major_Muscle.001",
      "MedPhysio_Muscle_Pectoralis_Major_Muscle_R.001"
    ],
    "Long_Head_of_Biceps_Brachii": [
      "MedPhysio_Muscle_Long_Head_of_Biceps_Brachii.001",
      "MedPhysio_Muscle_Long_Head_of_Biceps_Brachii_R.001"
    ],
    "Long_Head_of_Triceps_Brachii": [
      "MedPhysio_Muscle_Long_Head_of_Triceps_Brachii.001",
      "MedPhysio_Muscle_Long_Head_of_Triceps_Brachii_R.001"
    ],
    "Brachialis_Muscle": [
      "MedPhysio_Muscle_Brachialis_Muscle.001",
      "MedPhysio_Muscle_Brachialis_Muscle_R.001"
    ],
    "Brachioradialis_Muscle": [
      "MedPhysio_Muscle_Brachioradialis_Muscle.001",
      "MedPhysio_Muscle_Brachioradialis_Muscle_R.001"
    ],
    "Supraspinatus_Muscle": [
      "MedPhysio_Muscle_Supraspinatus_Muscle.001",
      "MedPhysio_Muscle_Supraspinatus_Muscle_R.001"
    ],
    "Infraspinatus_Muscle": [
      "MedPhysio_Muscle_Infraspinatus_Muscle.001",
      "MedPhysio_Muscle_Infraspinatus_Muscle_R.001"
    ],
    "Teres_Minor_Muscle": [
      "MedPhysio_Muscle_Teres_Minor_Muscle.001",
      "MedPhysio_Muscle_Teres_Minor_Muscle_R.001"
    ],
    "Subscapularis_Muscle": [
      "MedPhysio_Muscle_Subscapularis_Muscle.001",
      "MedPhysio_Muscle_Subscapularis_Muscle_R.001"
    ],
    "Teres_Major_Muscle": [
      "MedPhysio_Muscle_Teres_Major_Muscle.001",
      "MedPhysio_Muscle_Teres_Major_Muscle_R.001"
    ],
    "Pectoralis_Minor_Muscle": [
      "MedPhysio_Muscle_Pectoralis_Minor_Muscle.001",
      "MedPhysio_Muscle_Pectoralis_Minor_Muscle_R.001"
    ],
    "Coracobrachialis_Muscle": [
      "MedPhysio_Muscle_Coracobrachialis_Muscle.001",
      "MedPhysio_Muscle_Coracobrachialis_Muscle_R.001"
    ],
    "Pronator_Teres": [
      "MedPhysio_Muscle_Pronator_Teres.001",
      "MedPhysio_Muscle_Pronator_Teres_R.001"
    ],
    "Flexor_Carpi_Radialis": [
      "MedPhysio_Muscle_Flexor_Carpi_Radialis.001",
      "MedPhysio_Muscle_Flexor_Carpi_Radialis_R.001"
    ],
    "Flexor_Carpi_Ulnaris": [
      "MedPhysio_Muscle_Flexor_Carpi_Ulnaris.001",
      "MedPhysio_Muscle_Flexor_Carpi_Ulnaris_R.001"
    ],
    "Palmaris_Longus_Muscle": [
      "MedPhysio_Muscle_Palmaris_Longus_Muscle.001",
      "MedPhysio_Muscle_Palmaris_Longus_Muscle_R.001"
    ],
    "Extensor_Carpi_Radialis_Longus": [
      "MedPhysio_Muscle_Extensor_Carpi_Radialis_Longus.001",
      "MedPhysio_Muscle_Extensor_Carpi_Radialis_Longus_R.001"
    ],
    "Extensor_Digitorum": [
      "MedPhysio_Muscle_Extensor_Digitorum.001",
      "MedPhysio_Muscle_Extensor_Digitorum_R.001"
    ],
    "Flexor_Digitorum_Superficialis": [
      "MedPhysio_Muscle_Flexor_Digitorum_Superficialis.001",
      "MedPhysio_Muscle_Flexor_Digitorum_Superficialis_R.001"
    ],
    "Flexor_Digitorum_Profundus": [
      "MedPhysio_Muscle_Flexor_Digitorum_Profundus.001",
      "MedPhysio_Muscle_Flexor_Digitorum_Profundus_R.001"
    ],
    "Abductor_Pollicis_Brevis": [
      "MedPhysio_Muscle_Abductor_Pollicis_Brevis.001",
      "MedPhysio_Muscle_Abductor_Pollicis_Brevis_R.001"
    ],
    "Opponens_Pollicis_Muscle": [
      "MedPhysio_Muscle_Opponens_Pollicis_Muscle.001",
      "MedPhysio_Muscle_Opponens_Pollicis_Muscle_R.001"
    ],
    "First_Dorsal_Interosseous_Muscle_of_Hand": [
      "MedPhysio_Muscle_First_Dorsal_Interosseous_Muscle_of_Hand.001",
      "MedPhysio_Muscle_First_Dorsal_Interosseous_Muscle_of_Hand_R.001"
    ]
  },
  "upper-limb-nerves": {
    "Axillary_Nerve": [
      "MedPhysio_Nerve_Axillary_Nerve.001",
      "MedPhysio_Nerve_Axillary_Nerve_L",
      "MedPhysio_Nerve_Axillary_Nerve_L.001",
      "MedPhysio_Nerve_Axillary_Nerve_R.001"
    ],
    "Musculocutaneous_Nerve_to_Brachialis": [
      "MedPhysio_Nerve_Muscular_Branch_of_Musculocutaneous_Nerve_to_Brachialis.001",
      "MedPhysio_Nerve_Muscular_Branch_of_Musculocutaneous_Nerve_to_Brachialis_L",
      "MedPhysio_Nerve_Muscular_Branch_of_Musculocutaneous_Nerve_to_Brachialis_L.001",
      "MedPhysio_Nerve_Muscular_Branch_of_Musculocutaneous_Nerve_to_Brachialis_R.001"
    ],
    "Median_Nerve": [
      "MedPhysio_Nerve_Median_Nerve.001",
      "MedPhysio_Nerve_Median_Nerve_L"
    ],
    "Ulnar_Nerve": [
      "MedPhysio_Nerve_Ulnar_Nerve.001",
      "MedPhysio_Nerve_Ulnar_Nerve_L"
    ],
    "Deep_Branch_of_Radial_Nerve": [
      "MedPhysio_Nerve_Deep_Branch_of_Radial_Nerve.001",
      "MedPhysio_Nerve_Deep_Branch_of_Radial_Nerve_L",
      "MedPhysio_Nerve_Deep_Branch_of_Radial_Nerve_L.001",
      "MedPhysio_Nerve_Deep_Branch_of_Radial_Nerve_R.001"
    ],
    "Middle_Trunk_of_Brachial_Plexus": [
      "MedPhysio_Nerve_Middle_Trunk_of_Brachial_Plexus.001",
      "MedPhysio_Nerve_Middle_Trunk_of_Brachial_Plexus_R.001"
    ],
    "Lateral_Cord_of_Brachial_Plexus": [
      "MedPhysio_Nerve_Lateral_Cord_of_Brachial_Plexus.001",
      "MedPhysio_Nerve_Lateral_Cord_of_Brachial_Plexus_L",
      "MedPhysio_Nerve_Lateral_Cord_of_Brachial_Plexus_L.001",
      "MedPhysio_Nerve_Lateral_Cord_of_Brachial_Plexus_R.001"
    ],
    "Medial_Cord_of_Brachial_Plexus": [
      "MedPhysio_Nerve_Medial_Cord_of_Brachial_Plexus.001",
      "MedPhysio_Nerve_Medial_Cord_of_Brachial_Plexus_L"
    ],
    "Dorsal_Scapular_Nerve": [
      "MedPhysio_Nerve_Dorsal_Scapular_Nerve.001",
      "MedPhysio_Nerve_Dorsal_Scapular_Nerve_R.001"
    ],
    "Lateral_Pectoral_Nerve": [
      "MedPhysio_Nerve_Lateral_Pectoral_Nerve.001",
      "MedPhysio_Nerve_Lateral_Pectoral_Nerve_L",
      "MedPhysio_Nerve_Lateral_Pectoral_Nerve_L.001",
      "MedPhysio_Nerve_Lateral_Pectoral_Nerve_R.001"
    ],
    "Anterior_Interosseous_Nerve_of_Forearm": [
      "MedPhysio_Nerve_Anterior_Interosseous_Nerve_of_Forearm.001",
      "MedPhysio_Nerve_Anterior_Interosseous_Nerve_of_Forearm_L",
      "MedPhysio_Nerve_Anterior_Interosseous_Nerve_of_Forearm_L.001",
      "MedPhysio_Nerve_Anterior_Interosseous_Nerve_of_Forearm_R.001"
    ],
    "Deep_Branch_of_Ulnar_Nerve": [
      "MedPhysio_Nerve_Deep_Branch_of_Ulnar_Nerve.001",
      "MedPhysio_Nerve_Deep_Branch_of_Ulnar_Nerve_L",
      "MedPhysio_Nerve_Deep_Branch_of_Ulnar_Nerve_L.001",
      "MedPhysio_Nerve_Deep_Branch_of_Ulnar_Nerve_R.001"
    ],
    "Medial_Pectoral_Nerve": [
      "MedPhysio_Nerve_Medial_Pectoral_Nerve.001",
      "MedPhysio_Nerve_Medial_Pectoral_Nerve_L",
      "MedPhysio_Nerve_Medial_Pectoral_Nerve_L.001",
      "MedPhysio_Nerve_Medial_Pectoral_Nerve_R.001"
    ],
    "Common_Palmar_Digital_Branches_of_Median_Nerve": [
      "MedPhysio_Nerve_Common_Palmar_Digital_Branches_of_Median_Nerve.001",
      "MedPhysio_Nerve_Common_Palmar_Digital_Branches_of_Median_Nerve_L",
      "MedPhysio_Nerve_Common_Palmar_Digital_Branches_of_Median_Nerve_L.001",
      "MedPhysio_Nerve_Common_Palmar_Digital_Branches_of_Median_Nerve_R.001"
    ],
    "Dorsal_Digital_Branches_of_Radial_Nerve": [
      "MedPhysio_Nerve_Dorsal_Digital_Branches_of_Radial_Nerve_L",
      "MedPhysio_Nerve_Dorsal_Digital_Branches_of_Radial_Nerve_R.001"
    ]
  },
  "upper-limb-arteries": {
    "Subclavian_Artery": [
      "MedPhysio_Artery_Subclavian_Artery.001",
      "MedPhysio_Artery_Subclavian_Artery_R.001"
    ],
    "Axillary_Artery": [
      "MedPhysio_Artery_Axillary_Artery_L",
      "MedPhysio_Artery_Axillary_Artery_R.001"
    ],
    "Brachial_Artery": [
      "MedPhysio_Artery_Brachial_Artery.001",
      "MedPhysio_Artery_Brachial_Artery_L",
      "MedPhysio_Artery_Brachial_Artery_L.001",
      "MedPhysio_Artery_Brachial_Artery_R.001"
    ],
    "Radial_Artery": [
      "MedPhysio_Artery_Radial_Artery.001",
      "MedPhysio_Artery_Radial_Artery_L",
      "MedPhysio_Artery_Radial_Artery_L.001",
      "MedPhysio_Artery_Radial_Artery_R.001"
    ],
    "Ulnar_Artery": [
      "MedPhysio_Artery_Ulnar_Artery.001",
      "MedPhysio_Artery_Ulnar_Artery_L",
      "MedPhysio_Artery_Ulnar_Artery_L.001",
      "MedPhysio_Artery_Ulnar_Artery_R.001"
    ],
    "Deep_Brachial_Artery": [
      "MedPhysio_Artery_Deep_Brachial_Artery.001",
      "MedPhysio_Artery_Deep_Brachial_Artery_L",
      "MedPhysio_Artery_Deep_Brachial_Artery_L.001",
      "MedPhysio_Artery_Deep_Brachial_Artery_R.001"
    ],
    "Superficial_Palmar_Arch": [
      "MedPhysio_Artery_Superficial_Palmar_Arch.001",
      "MedPhysio_Artery_Superficial_Palmar_Arch_L",
      "MedPhysio_Artery_Superficial_Palmar_Arch_L.001",
      "MedPhysio_Artery_Superficial_Palmar_Arch_R.001"
    ],
    "Deep_Palmar_Arch": [
      "MedPhysio_Artery_Deep_Palmar_Arch.001",
      "MedPhysio_Artery_Deep_Palmar_Arch_L",
      "MedPhysio_Artery_Deep_Palmar_Arch_L.001",
      "MedPhysio_Artery_Deep_Palmar_Arch_R.001"
    ],
    "Thoracoacromial_Artery": [
      "MedPhysio_Artery_Thoracoacromial_Artery_L",
      "MedPhysio_Artery_Thoracoacromial_Artery_R.001"
    ],
    "Suprascapular_Artery": [
      "MedPhysio_Artery_Suprascapular_Artery_L",
      "MedPhysio_Artery_Suprascapular_Artery_R.001"
    ],
    "Posterior_Circumflex_Humeral_Artery": [
      "MedPhysio_Artery_Posterior_Circumflex_Humeral_Artery_L",
      "MedPhysio_Artery_Posterior_Circumflex_Humeral_Artery_R.001"
    ],
    "Anterior_Interosseous_Artery": [
      "MedPhysio_Artery_Anterior_Interosseous_Artery.001",
      "MedPhysio_Artery_Anterior_Interosseous_Artery_L",
      "MedPhysio_Artery_Anterior_Interosseous_Artery_L.001",
      "MedPhysio_Artery_Anterior_Interosseous_Artery_R.001"
    ],
    "Thoracodorsal_Artery": [
      "MedPhysio_Artery_Thoracodorsal_Artery_L",
      "MedPhysio_Artery_Thoracodorsal_Artery_R.001"
    ],
    "Princeps_Pollicis_Artery": [
      "MedPhysio_Artery_Princeps_Pollicis_Artery.001",
      "MedPhysio_Artery_Princeps_Pollicis_Artery_L",
      "MedPhysio_Artery_Princeps_Pollicis_Artery_L.001",
      "MedPhysio_Artery_Princeps_Pollicis_Artery_R.001"
    ],
    "Radialis_Indicis_Artery": [
      "MedPhysio_Artery_Radialis_Indicis_Artery.001",
      "MedPhysio_Artery_Radialis_Indicis_Artery_L",
      "MedPhysio_Artery_Radialis_Indicis_Artery_L.001",
      "MedPhysio_Artery_Radialis_Indicis_Artery_R.001"
    ]
  },
  "upper-limb-veins": {
    "Cephalic_Vein": [
      "MedPhysio_Vein_Cephalic_Vein.001",
      "MedPhysio_Vein_Cephalic_Vein_L"
    ],
    "Basilic_Vein": [
      "MedPhysio_Vein_Basilic_Vein_L",
      "MedPhysio_Vein_Basilic_Vein_R.001"
    ],
    "Median_Cubital_Vein": [
      "MedPhysio_Vein_Median_Cubital_Vein.001",
      "MedPhysio_Vein_Median_Cubital_Vein_L",
      "MedPhysio_Vein_Median_Cubital_Vein_L.001",
      "MedPhysio_Vein_Median_Cubital_Vein_R.001"
    ],
    "Axillary_Vein": [
      "MedPhysio_Vein_Axillary_Vein.001",
      "MedPhysio_Vein_Axillary_Vein_L"
    ],
    "Subclavian_Vein": [
      "MedPhysio_Vein_Subclavian_Vein.001",
      "MedPhysio_Vein_Subclavian_Vein_R.001"
    ],
    "Brachial_Veins": [
      "MedPhysio_Vein_Brachial_Veins.001",
      "MedPhysio_Vein_Brachial_Veins_L",
      "MedPhysio_Vein_Brachial_Veins_L.001",
      "MedPhysio_Vein_Brachial_Veins_R.001"
    ],
    "Median_Antebrachial_Vein": [
      "MedPhysio_Vein_Median_Antebrachial_Vein_L",
      "MedPhysio_Vein_Median_Antebrachial_Vein_R.001"
    ],
    "Radial_Veins": [
      "MedPhysio_Vein_Radial_Veins.001",
      "MedPhysio_Vein_Radial_Veins_L",
      "MedPhysio_Vein_Radial_Veins_L.001",
      "MedPhysio_Vein_Radial_Veins_R.001"
    ],
    "Ulnar_Veins": [
      "MedPhysio_Vein_Ulnar_Veins.001",
      "MedPhysio_Vein_Ulnar_Veins_L",
      "MedPhysio_Vein_Ulnar_Veins_L.001",
      "MedPhysio_Vein_Ulnar_Veins_R.001"
    ],
    "Deep_Brachial_Vein": [
      "MedPhysio_Vein_Deep_Brachial_Vein.001",
      "MedPhysio_Vein_Deep_Brachial_Vein_L",
      "MedPhysio_Vein_Deep_Brachial_Vein_L.001",
      "MedPhysio_Vein_Deep_Brachial_Vein_R.001"
    ],
    "Dorsal_Venous_Network_of_Hand": [
      "MedPhysio_Vein_Dorsal_Venous_Network_of_Hand.001",
      "MedPhysio_Vein_Dorsal_Venous_Network_of_Hand_L"
    ],
    "Deep_Venous_Palmar_Arch": [
      "MedPhysio_Vein_Deep_Venous_Palmar_Arch.001",
      "MedPhysio_Vein_Deep_Venous_Palmar_Arch_L",
      "MedPhysio_Vein_Deep_Venous_Palmar_Arch_L.001",
      "MedPhysio_Vein_Deep_Venous_Palmar_Arch_R.001"
    ],
    "Superficial_Venous_Palmar_Arch": [
      "MedPhysio_Vein_Superficial_Venous_Palmar_Arch.001",
      "MedPhysio_Vein_Superficial_Venous_Palmar_Arch_L",
      "MedPhysio_Vein_Superficial_Venous_Palmar_Arch_L.001",
      "MedPhysio_Vein_Superficial_Venous_Palmar_Arch_R.001"
    ]
  },
  "pelvis": {
    "Ilium": [
      "MedPhysio_Bone_Ilium_L.001",
      "MedPhysio_Bone_Ilium_R.001"
    ],
    "Ischium": [
      "MedPhysio_Bone_Ischium_L.001",
      "MedPhysio_Bone_Ischium_R.001"
    ],
    "Pubis": [
      "MedPhysio_Bone_Pubis_L.001",
      "MedPhysio_Bone_Pubis_R.001"
    ],
    "Sacrum": [
      "MedPhysio_Bone_Sacrum_R.001"
    ],
    "Coccyx": [
      "MedPhysio_Bone_Coccyx_R.001"
    ]
  },
  "pelvis-muscles": {
    "Pubococcygeus_Muscle": [
      "MedPhysio_Muscle_Pubococcygeus_Muscle.001",
      "MedPhysio_Muscle_Pubococcygeus_Muscle_R.001"
    ],
    "Iliococcygeus_Muscle": [
      "MedPhysio_Muscle_Iliococcygeus_Muscle.001",
      "MedPhysio_Muscle_Iliococcygeus_Muscle_R.001"
    ],
    "Coccygeus_Muscle": [
      "MedPhysio_Muscle_Coccygeus_Muscle.001",
      "MedPhysio_Muscle_Coccygeus_Muscle_R.001"
    ],
    "Bulbospongiosus_Muscle": [
      "MedPhysio_Muscle_Bulbospongiosus_Muscle.001",
      "MedPhysio_Muscle_Bulbospongiosus_Muscle_R.001"
    ],
    "Ischiocavernosus_Muscle": [
      "MedPhysio_Muscle_Ischiocavernosus_Muscle.001",
      "MedPhysio_Muscle_Ischiocavernosus_Muscle_R.001"
    ],
    "Superficial_Part_of_External_Anal_Sphincter": [
      "MedPhysio_Muscle_Superficial_Part_of_External_Anal_Sphincter.001",
      "MedPhysio_Muscle_Superficial_Part_of_External_Anal_Sphincter_R.001"
    ],
    "Puboanalis_Muscle": [
      "MedPhysio_Muscle_Puboanalis_Muscle.001",
      "MedPhysio_Muscle_Puboanalis_Muscle_R.001"
    ],
    "Superficial_Transverse_Perineal_Muscle": [
      "MedPhysio_Muscle_Superficial_Transverse_Perineal_Muscle.001",
      "MedPhysio_Muscle_Superficial_Transverse_Perineal_Muscle_R.001"
    ],
    "Deep_Transverse_Perineal_Muscle": [
      "MedPhysio_Muscle_Deep_Transverse_Perineal_Muscle.001",
      "MedPhysio_Muscle_Deep_Transverse_Perineal_Muscle_R.001"
    ],
    "Deep_Part_of_External_Anal_Sphincter": [
      "MedPhysio_Muscle_Deep_Part_of_External_Anal_Sphincter.001",
      "MedPhysio_Muscle_Deep_Part_of_External_Anal_Sphincter_R.001"
    ],
    "Perineal_Body": [
      "MedPhysio_Muscle_Perineal_Body.001"
    ],
    "Anococcygeal_Ligament": [
      "MedPhysio_Tendon_Anococcygeal_Ligament.001"
    ]
  },
  "abdomen-pelvis-nerves": {
    "Celiac_Plexus": [
      "MedPhysio_Nerve_Celiac_Plexus"
    ],
    "Superior_Mesenteric_Plexus": [
      "MedPhysio_Nerve_Superior_Mesenteric_Plexus"
    ],
    "Inferior_Mesenteric_Plexus": [
      "MedPhysio_Nerve_Inferior_Mesenteric_Plexus"
    ],
    "Ilioinguinal_Nerve": [
      "MedPhysio_Nerve_Ilioinguinal_Nerve",
      "MedPhysio_Nerve_Ilioinguinal_Nerve_R"
    ],
    "Pudendal_Nerve": [
      "MedPhysio_Nerve_Pudendal_Nerve",
      "MedPhysio_Nerve_Pudendal_Nerve_R"
    ],
    "Celiac_Ganglia": [
      "MedPhysio_Ganglion_Celiac_Ganglia"
    ],
    "Aorticorenal_Ganglia": [
      "MedPhysio_Ganglion_Aorticorenal_Ganglia",
      "MedPhysio_Ganglion_Aorticorenal_Ganglia_R"
    ],
    "Superior_Hypogastric_Plexus": [
      "MedPhysio_Nerve_Superior_Hypogastric_Plexus"
    ],
    "Iliohypogastric_Nerve": [
      "MedPhysio_Nerve_Iliohypogastric_Nerve",
      "MedPhysio_Nerve_Iliohypogastric_Nerve_R"
    ],
    "Hypogastric_Nerve": [
      "MedPhysio_Nerve_Hypogastric_Nerve",
      "MedPhysio_Nerve_Hypogastric_Nerve_R"
    ],
    "Inferior_Hypogastric_Plexus": [
      "MedPhysio_Nerve_Inferior_Hypogastric_Plexus",
      "MedPhysio_Nerve_Inferior_Hypogastric_Plexus_R"
    ],
    "Lumbar_Ganglia": [
      "MedPhysio_Ganglion_Lumbar_Ganglia",
      "MedPhysio_Ganglion_Lumbar_Ganglia_R"
    ],
    "Sacral_Ganglia": [
      "MedPhysio_Ganglion_Sacral_Ganglia",
      "MedPhysio_Ganglion_Sacral_Ganglia_R"
    ]
  },
  "abdomen-pelvis-arteries": {
    "Celiac_Trunk": [
      "MedPhysio_Artery_Celiac_Trunk"
    ],
    "Superior_Mesenteric_Artery": [
      "MedPhysio_Artery_Superior_Mesenteric_Artery"
    ],
    "Inferior_Mesenteric_Artery": [
      "MedPhysio_Artery_Inferior_Mesenteric_Artery"
    ],
    "Renal_Artery_Left": [
      "MedPhysio_Artery_Renal_Artery_Left"
    ],
    "Common_Iliac_Artery": [
      "MedPhysio_Artery_Common_Iliac_Artery",
      "MedPhysio_Artery_Common_Iliac_Artery_R"
    ],
    "Left_Gastric_Artery": [
      "MedPhysio_Artery_Left_Gastric_Artery"
    ],
    "Splenic_Artery": [
      "MedPhysio_Artery_Splenic_Artery"
    ],
    "Common_Hepatic_Artery": [
      "MedPhysio_Artery_Common_Hepatic_Artery"
    ],
    "External_Iliac_Artery": [
      "MedPhysio_Artery_External_Iliac_Artery",
      "MedPhysio_Artery_External_Iliac_Artery_R"
    ],
    "Internal_Iliac_Artery": [
      "MedPhysio_Artery_Internal_Iliac_Artery",
      "MedPhysio_Artery_Internal_Iliac_Artery_R"
    ],
    "Gastroduodenal_Artery": [
      "MedPhysio_Artery_Gastroduodenal_Artery"
    ],
    "Proper_Hepatic_Artery": [
      "MedPhysio_Artery_Proper_Hepatic_Artery"
    ],
    "Cystic_Artery": [
      "MedPhysio_Artery_Cystic_Artery"
    ],
    "Internal_Pudendal_Artery": [
      "MedPhysio_Artery_Internal_Pudendal_Artery",
      "MedPhysio_Artery_Internal_Pudendal_Artery_R"
    ],
    "Testicular_Artery": [
      "MedPhysio_Artery_Testicular_Artery",
      "MedPhysio_Artery_Testicular_Artery_R"
    ],
    "Appendicular_Artery": [
      "MedPhysio_Artery_Appendicular_Artery"
    ]
  },
  "abdomen-pelvis-veins": {
    "Inferior_Vena_Cava": [
      "MedPhysio_Vein_Inferior_Vena_Cava"
    ],
    "Hepatic_Portal_Vein": [
      "MedPhysio_Vein_Hepatic_Portal_Vein"
    ],
    "Superior_Mesenteric_Vein": [
      "MedPhysio_Vein_Superior_Mesenteric_Vein"
    ],
    "Splenic_Vein": [
      "MedPhysio_Vein_Splenic_Vein"
    ],
    "Left_Renal_Vein": [
      "MedPhysio_Vein_Left_Renal_Vein"
    ],
    "Inferior_Mesenteric_Vein": [
      "MedPhysio_Vein_Inferior_Mesenteric_Vein"
    ],
    "Left_Hepatic_Vein": [
      "MedPhysio_Vein_Left_Hepatic_Vein"
    ],
    "Right_Hepatic_Vein": [
      "MedPhysio_Vein_Right_Hepatic_Vein"
    ],
    "Common_Iliac_Vein": [
      "MedPhysio_Vein_Common_Iliac_Vein",
      "MedPhysio_Vein_Common_Iliac_Vein_R"
    ],
    "External_Iliac_Vein": [
      "MedPhysio_Vein_External_Iliac_Vein",
      "MedPhysio_Vein_External_Iliac_Vein_R"
    ],
    "Intermediate_Hepatic_Vein": [
      "MedPhysio_Vein_Intermediate_Hepatic_Vein"
    ],
    "Right_Renal_Vein": [
      "MedPhysio_Vein_Right_Renal_Vein"
    ],
    "Internal_Iliac_Vein": [
      "MedPhysio_Vein_Internal_Iliac_Vein",
      "MedPhysio_Vein_Internal_Iliac_Vein_R"
    ],
    "Left_Testicular_Vein": [
      "MedPhysio_Vein_Left_Testicular_Vein"
    ],
    "Internal_Pudendal_Vein": [
      "MedPhysio_Vein_Internal_Pudendal_Vein",
      "MedPhysio_Vein_Internal_Pudendal_Vein_R"
    ]
  },
  "lower-limb-bones": {
    "Femur": [
      "MedPhysio_Bone_Femur_L",
      "MedPhysio_Bone_Femur_R"
    ],
    "Patella": [
      "MedPhysio_Bone_Patella_L",
      "MedPhysio_Bone_Patella_R"
    ],
    "Tibia": [
      "MedPhysio_Bone_Tibia_L",
      "MedPhysio_Bone_Tibia_R"
    ],
    "Fibula": [
      "MedPhysio_Bone_Fibula_L",
      "MedPhysio_Bone_Fibula_R"
    ],
    "Calcaneus": [
      "MedPhysio_Bone_Calcaneus_L",
      "MedPhysio_Bone_Calcaneus_R"
    ],
    "Talus": [
      "MedPhysio_Bone_Talus_L",
      "MedPhysio_Bone_Talus_R"
    ],
    "Navicular_Bone": [
      "MedPhysio_Bone_Navicular_Bone_L",
      "MedPhysio_Bone_Navicular_Bone_R"
    ],
    "Cuboid_Bone": [
      "MedPhysio_Bone_Cuboid_Bone_L",
      "MedPhysio_Bone_Cuboid_Bone_R"
    ],
    "Medial_Cuneiform_Bone": [
      "MedPhysio_Bone_Medial_Cuneiform_Bone_L",
      "MedPhysio_Bone_Medial_Cuneiform_Bone_R"
    ],
    "Intermediate_Cuneiform_Bone": [
      "MedPhysio_Bone_Intermediate_Cuneiform_Bone_L",
      "MedPhysio_Bone_Intermediate_Cuneiform_Bone_R"
    ],
    "Lateral_Cuneiform_Bone": [
      "MedPhysio_Bone_Lateral_Cuneiform_Bone_L",
      "MedPhysio_Bone_Lateral_Cuneiform_Bone_R"
    ],
    "First_Metatarsal_Bone": [
      "MedPhysio_Bone_First_Metatarsal_Bone_L",
      "MedPhysio_Bone_First_Metatarsal_Bone_R"
    ],
    "Second_Metatarsal_Bone": [
      "MedPhysio_Bone_Second_Metatarsal_Bone_L",
      "MedPhysio_Bone_Second_Metatarsal_Bone_R"
    ],
    "Fifth_Metatarsal_Bone": [
      "MedPhysio_Bone_Fifth_Metatarsal_Bone_L",
      "MedPhysio_Bone_Fifth_Metatarsal_Bone_R"
    ],
    "Proximal_Phalanx_of_Great_Toe": [
      "MedPhysio_Bone_Proximal_Phalanx_of_Great_Toe_L",
      "MedPhysio_Bone_Proximal_Phalanx_of_Great_Toe_R"
    ],
    "Distal_Phalanx_of_Great_Toe": [
      "MedPhysio_Bone_Distal_Phalanx_of_Great_Toe_L",
      "MedPhysio_Bone_Distal_Phalanx_of_Great_Toe_R"
    ]
  },
  "lower-limb-muscles": {
    "Gluteus_Maximus_Muscle": [
      "MedPhysio_Muscle_Gluteus_Maximus_Muscle.001",
      "MedPhysio_Muscle_Gluteus_Maximus_Muscle_R.001"
    ],
    "Gluteus_Medius_Muscle": [
      "MedPhysio_Muscle_Gluteus_Medius_Muscle.001",
      "MedPhysio_Muscle_Gluteus_Medius_Muscle_R.001"
    ],
    "Sartorius_Muscle": [
      "MedPhysio_Muscle_Sartorius_Muscle.001",
      "MedPhysio_Muscle_Sartorius_Muscle_R.001"
    ],
    "Vastus_Lateralis_Muscle": [
      "MedPhysio_Muscle_Vastus_Lateralis_Muscle.001",
      "MedPhysio_Muscle_Vastus_Lateralis_Muscle_R.001"
    ],
    "Tibialis_Anterior_Muscle": [
      "MedPhysio_Muscle_Tibialis_Anterior_Muscle.001",
      "MedPhysio_Muscle_Tibialis_Anterior_Muscle_R.001"
    ],
    "Gastrocnemius": [
      "MedPhysio_Muscle_Lateral_Head_of_Gastrocnemius.001",
      "MedPhysio_Muscle_Lateral_Head_of_Gastrocnemius_R.001",
      "MedPhysio_Muscle_Medial_Head_of_Gastrocnemius.001",
      "MedPhysio_Muscle_Medial_Head_of_Gastrocnemius_R.001"
    ],
    "Vastus_Medialis_Muscle": [
      "MedPhysio_Muscle_Vastus_Medialis_Muscle.001",
      "MedPhysio_Muscle_Vastus_Medialis_Muscle_R.001"
    ],
    "Semitendinosus_Muscle": [
      "MedPhysio_Muscle_Semitendinosus_Muscle.001",
      "MedPhysio_Muscle_Semitendinosus_Muscle_R.001"
    ],
    "Semimembranosus_Muscle": [
      "MedPhysio_Muscle_Semimembranosus_Muscle.001",
      "MedPhysio_Muscle_Semimembranosus_Muscle_R.001"
    ],
    "Adductor_Longus": [
      "MedPhysio_Muscle_Adductor_Longus.001",
      "MedPhysio_Muscle_Adductor_Longus_R.001"
    ],
    "Adductor_Magnus": [
      "MedPhysio_Muscle_Adductor_Magnus.001",
      "MedPhysio_Muscle_Adductor_Magnus_R.001"
    ],
    "Gracilis_Muscle": [
      "MedPhysio_Muscle_Gracilis_Muscle.001",
      "MedPhysio_Muscle_Gracilis_Muscle_R.001"
    ],
    "Psoas_Major": [
      "MedPhysio_Muscle_Psoas_Major.001",
      "MedPhysio_Muscle_Psoas_Major_R.001"
    ],
    "Soleus_Muscle": [
      "MedPhysio_Muscle_Soleus_Muscle.001",
      "MedPhysio_Muscle_Soleus_Muscle_R.001"
    ],
    "Piriformis_Muscle": [
      "MedPhysio_Muscle_Piriformis_Muscle.001",
      "MedPhysio_Muscle_Piriformis_Muscle_R.001"
    ],
    "Iliacus_Muscle": [
      "MedPhysio_Muscle_Iliacus_Muscle.001",
      "MedPhysio_Muscle_Iliacus_Muscle_R.001"
    ],
    "Pectineus_Muscle": [
      "MedPhysio_Muscle_Pectineus_Muscle.001",
      "MedPhysio_Muscle_Pectineus_Muscle_R.001"
    ],
    "Tibialis_Posterior_Muscle": [
      "MedPhysio_Muscle_Tibialis_Posterior_Muscle.001",
      "MedPhysio_Muscle_Tibialis_Posterior_Muscle_R.001"
    ],
    "Fibularis_Longus_Muscle": [
      "MedPhysio_Muscle_Fibularis_Longus_Muscle.001",
      "MedPhysio_Muscle_Fibularis_Longus_Muscle_R.001"
    ],
    "Fibularis_Brevis_Muscle": [
      "MedPhysio_Muscle_Fibularis_Brevis_Muscle.001",
      "MedPhysio_Muscle_Fibularis_Brevis_Muscle_R.001"
    ],
    "Popliteus_Muscle": [
      "MedPhysio_Muscle_Popliteus_Muscle.001",
      "MedPhysio_Muscle_Popliteus_Muscle_R.001"
    ],
    "Calcaneal_Tendon": [
      "MedPhysio_Tendon_Calcaneal_Tendon.001",
      "MedPhysio_Tendon_Calcaneal_Tendon_R.001"
    ],
    "Iliotibial_Tract": [
      "MedPhysio_Muscle_Iliotibial_Tract.001",
      "MedPhysio_Muscle_Iliotibial_Tract_R.001"
    ]
  },
  "lower-limb-nerves": {
    "Sciatic_Nerve": [
      "MedPhysio_Nerve_Sciatic_Nerve",
      "MedPhysio_Nerve_Sciatic_Nerve_R"
    ],
    "Femoral_Nerve": [
      "MedPhysio_Nerve_Femoral_Nerve",
      "MedPhysio_Nerve_Femoral_Nerve_R"
    ],
    "Obturator_Nerve": [
      "MedPhysio_Nerve_Obturator_Nerve",
      "MedPhysio_Nerve_Obturator_Nerve_R"
    ],
    "Tibial_Nerve": [
      "MedPhysio_Nerve_Tibial_Nerve",
      "MedPhysio_Nerve_Tibial_Nerve_R"
    ],
    "Common_Fibular_Nerve": [
      "MedPhysio_Nerve_Common_Fibular_Nerve",
      "MedPhysio_Nerve_Common_Fibular_Nerve_R"
    ],
    "Superior_Gluteal_Nerve": [
      "MedPhysio_Nerve_Superior_Gluteal_Nerve",
      "MedPhysio_Nerve_Superior_Gluteal_Nerve_R"
    ],
    "Inferior_Gluteal_Nerve": [
      "MedPhysio_Nerve_Inferior_Gluteal_Nerve",
      "MedPhysio_Nerve_Inferior_Gluteal_Nerve_R"
    ],
    "Saphenous_Nerve": [
      "MedPhysio_Nerve_Saphenous_Nerve",
      "MedPhysio_Nerve_Saphenous_Nerve_R"
    ],
    "Sural_Nerve": [
      "MedPhysio_Nerve_Sural_Nerve",
      "MedPhysio_Nerve_Sural_Nerve_R"
    ],
    "Genitofemoral_Nerve": [
      "MedPhysio_Nerve_Genitofemoral_Nerve",
      "MedPhysio_Nerve_Genitofemoral_Nerve_R"
    ],
    "Medial_Plantar_Nerve": [
      "MedPhysio_Nerve_Medial_Plantar_Nerve",
      "MedPhysio_Nerve_Medial_Plantar_Nerve_R"
    ],
    "Lateral_Plantar_Nerve": [
      "MedPhysio_Nerve_Lateral_Plantar_Nerve",
      "MedPhysio_Nerve_Lateral_Plantar_Nerve_R"
    ]
  },
  "lower-limb-arteries": {
    "Femoral_Artery": [
      "MedPhysio_Artery_Femoral_Artery",
      "MedPhysio_Artery_Femoral_Artery_R"
    ],
    "Deep_Femoral_Artery": [
      "MedPhysio_Artery_Deep_Femoral_Artery",
      "MedPhysio_Artery_Deep_Femoral_Artery_R"
    ],
    "Popliteal_Artery": [
      "MedPhysio_Artery_Popliteal_Artery",
      "MedPhysio_Artery_Popliteal_Artery_R"
    ],
    "Anterior_Tibial_Artery": [
      "MedPhysio_Artery_Anterior_Tibial_Artery",
      "MedPhysio_Artery_Anterior_Tibial_Artery_R"
    ],
    "Posterior_Tibial_Artery": [
      "MedPhysio_Artery_Posterior_Tibial_Artery",
      "MedPhysio_Artery_Posterior_Tibial_Artery_R"
    ],
    "Dorsalis_Pedis_Artery": [
      "MedPhysio_Artery_Dorsalis_Pedis_Artery",
      "MedPhysio_Artery_Dorsalis_Pedis_Artery_R"
    ],
    "Medial_Circumflex_Femoral_Artery": [
      "MedPhysio_Artery_Medial_Circumflex_Femoral_Artery",
      "MedPhysio_Artery_Medial_Circumflex_Femoral_Artery_R"
    ],
    "Lateral_Circumflex_Femoral_Artery": [
      "MedPhysio_Artery_Lateral_Circumflex_Femoral_Artery",
      "MedPhysio_Artery_Lateral_Circumflex_Femoral_Artery_R"
    ],
    "Obturator_Artery": [
      "MedPhysio_Artery_Obturator_Artery",
      "MedPhysio_Artery_Obturator_Artery_R"
    ],
    "Fibular_Artery": [
      "MedPhysio_Artery_Fibular_Artery",
      "MedPhysio_Artery_Fibular_Artery_R"
    ],
    "Medial_Plantar_Artery": [
      "MedPhysio_Artery_Medial_Plantar_Artery",
      "MedPhysio_Artery_Medial_Plantar_Artery_R"
    ],
    "Lateral_Plantar_Artery": [
      "MedPhysio_Artery_Lateral_Plantar_Artery",
      "MedPhysio_Artery_Lateral_Plantar_Artery_R"
    ],
    "Arcuate_Artery_of_Foot": [
      "MedPhysio_Artery_Arcuate_Artery_of_Foot",
      "MedPhysio_Artery_Arcuate_Artery_of_Foot_R"
    ],
    "Superior_Medial_Genicular_Artery": [
      "MedPhysio_Artery_Superior_Medial_Genicular_Artery",
      "MedPhysio_Artery_Superior_Medial_Genicular_Artery_R"
    ]
  },
  "lower-limb-veins": {
    "Great_Saphenous_Vein": [
      "MedPhysio_Vein_Great_Saphenous_Vein",
      "MedPhysio_Vein_Great_Saphenous_Vein_R"
    ],
    "Small_Saphenous_Vein": [
      "MedPhysio_Vein_Small_Saphenous_Vein",
      "MedPhysio_Vein_Small_Saphenous_Vein_R"
    ],
    "Femoral_Vein": [
      "MedPhysio_Vein_Femoral_Vein",
      "MedPhysio_Vein_Femoral_Vein_R"
    ],
    "Popliteal_Vein": [
      "MedPhysio_Vein_Popliteal_Vein",
      "MedPhysio_Vein_Popliteal_Vein_R"
    ],
    "Deep_Femoral_Vein": [
      "MedPhysio_Vein_Deep_Femoral_Vein",
      "MedPhysio_Vein_Deep_Femoral_Vein_R"
    ],
    "Anterior_Tibial_Veins": [
      "MedPhysio_Vein_Anterior_Tibial_Veins",
      "MedPhysio_Vein_Anterior_Tibial_Veins_R"
    ],
    "Posterior_Tibial_Veins": [
      "MedPhysio_Vein_Posterior_Tibial_Veins",
      "MedPhysio_Vein_Posterior_Tibial_Veins_R"
    ],
    "Fibular_Veins": [
      "MedPhysio_Vein_Fibular_Veins",
      "MedPhysio_Vein_Fibular_Veins_R"
    ],
    "Dorsal_Venous_Arch_of_Foot": [
      "MedPhysio_Vein_Dorsal_Venous_Arch_of_Foot",
      "MedPhysio_Vein_Dorsal_Venous_Arch_of_Foot_R"
    ],
    "Dorsalis_Pedis_Veins": [
      "MedPhysio_Vein_Dorsalis_Pedis_Veins",
      "MedPhysio_Vein_Dorsalis_Pedis_Veins_R"
    ],
    "Plantar_Venous_Arch": [
      "MedPhysio_Vein_Plantar_Venous_Arch",
      "MedPhysio_Vein_Plantar_Venous_Arch_R"
    ],
    "Posterior_Arch_Vein": [
      "MedPhysio_Vein_Posterior_Arch_Vein",
      "MedPhysio_Vein_Posterior_Arch_Vein_R"
    ]
  },
  "muscular": {
    "Deltoid": [
      "MedPhysio_Muscle_Acromial_Part_of_Deltoid_Muscle.001",
      "MedPhysio_Muscle_Acromial_Part_of_Deltoid_Muscle_R.001",
      "MedPhysio_Muscle_Clavicular_Part_of_Deltoid_Muscle.001",
      "MedPhysio_Muscle_Clavicular_Part_of_Deltoid_Muscle_R.001",
      "MedPhysio_Muscle_Scapular_Spinal_Part_of_Deltoid_Muscle.001",
      "MedPhysio_Muscle_Scapular_Spinal_Part_of_Deltoid_Muscle_R.001"
    ],
    "Pectoralis_Major": [
      "MedPhysio_Muscle_Pectoralis_Major_Muscle.001",
      "MedPhysio_Muscle_Pectoralis_Major_Muscle_R.001"
    ],
    "Biceps_Brachii": [
      "MedPhysio_Muscle_Long_Head_of_Biceps_Brachii.001",
      "MedPhysio_Muscle_Long_Head_of_Biceps_Brachii_R.001",
      "MedPhysio_Muscle_Short_Head_of_Biceps_Brachii.001",
      "MedPhysio_Muscle_Short_Head_of_Biceps_Brachii_R.001",
      "MedPhysio_Tendon_Biceps_Brachii_Tendon.001",
      "MedPhysio_Tendon_Biceps_Brachii_Tendon_R.001"
    ],
    "Rectus_Abdominis": [
      "MedPhysio_Muscle_Rectus_Abdominis_Muscle.001",
      "MedPhysio_Muscle_Rectus_Abdominis_Muscle_R.001"
    ],
    "Rectus_Femoris": [
      "MedPhysio_Muscle_Rectus_Femoris_Muscle.001",
      "MedPhysio_Muscle_Rectus_Femoris_Muscle_R.001"
    ],
    "Gastrocnemius": [
      "MedPhysio_Muscle_Lateral_Head_of_Gastrocnemius.001",
      "MedPhysio_Muscle_Lateral_Head_of_Gastrocnemius_R.001",
      "MedPhysio_Muscle_Medial_Head_of_Gastrocnemius.001",
      "MedPhysio_Muscle_Medial_Head_of_Gastrocnemius_R.001"
    ]
  },
  "digestive": {
    "Esophagus_Thoracic_Part": [
      "MedPhysio_Esophagus_Circular_Muscular_Layer_of_Esophagus_Thoracic_Part__Anterior",
      "MedPhysio_Esophagus_Circular_Muscular_Layer_of_Esophagus_Thoracic_Part__Posterior",
      "MedPhysio_Esophagus_Longitudinal_Muscular_Layer_of_Esophagus_Thoracic_Part__Anterior",
      "MedPhysio_Esophagus_Longitudinal_Muscular_Layer_of_Esophagus_Thoracic_Part__Posterior",
      "MedPhysio_Esophagus_Mucosa_of_Esophagus_Thoracic_Part__Anterior",
      "MedPhysio_Esophagus_Mucosa_of_Esophagus_Thoracic_Part__Posterior"
    ],
    "Stomach": [
      "MedPhysio_Stomach_Circular_Muscular_Layer_of_Stomach_Anterior",
      "MedPhysio_Stomach_Circular_Muscular_Layer_of_Stomach_Posterior",
      "MedPhysio_Stomach_Longitudinal_Muscular_Layer_of_Stomach_Anterior",
      "MedPhysio_Stomach_Longitudinal_Muscular_Layer_of_Stomach_Posterior",
      "MedPhysio_Stomach_Mucosa_Mucosa_of_Stomach_Anterior",
      "MedPhysio_Stomach_Mucosa_Mucosa_of_Stomach_Posterior",
      "MedPhysio_Stomach_Oblique_Muscle_Fibers_of_Stomach_Anterior",
      "MedPhysio_Stomach_Oblique_Muscle_Fibers_of_Stomach_Posterior",
      "MedPhysio_Stomach_Serosa_of_Stomach"
    ],
    "Duodenum": [
      "MedPhysio_Duodenum_Circular_Muscular_Layer_of_Small_intestine_Duodenum__Anterior",
      "MedPhysio_Duodenum_Circular_Muscular_Layer_of_Small_intestine_Duodenum__Posterior",
      "MedPhysio_Duodenum_Longitudinal_Muscular_Layer_of_Small_intestine_Duodenum__Anterior",
      "MedPhysio_Duodenum_Longitudinal_Muscular_Layer_of_Small_intestine_Duodenum__Posterior",
      "MedPhysio_Duodenum_Mucosa_of_Small_intestine_Duodenum__Anterior",
      "MedPhysio_Duodenum_Mucosa_of_Small_intestine_Duodenum__Posterior"
    ],
    "Mucosa_of_Small_intestine_Jejunum": [
      "MedPhysio_Small_Intestine_Mucosa_of_Small_intestine_Jejunum"
    ],
    "Vermiform_Appendix": [
      "MedPhysio_Appendix_Vermiform_Appendix"
    ],
    "Mucosa_of_Small_intestine_Ileum": [
      "MedPhysio_Small_Intestine_Mucosa_of_Small_intestine_Ileum"
    ],
    "Cecum": [
      "MedPhysio_Large_Intestine_Cecum_Anterior",
      "MedPhysio_Large_Intestine_Cecum_Posterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Cecum_Anterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Cecum_Posterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Cecum__Anterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Cecum__Posterior",
      "MedPhysio_Peritoneum_Omental_Appendices_Cecum__Anterior",
      "MedPhysio_Peritoneum_Omental_Appendices_Cecum__Posterior"
    ],
    "Ascending_Colon": [
      "MedPhysio_Large_Intestine_Ascending_Colon_Anterior",
      "MedPhysio_Large_Intestine_Ascending_Colon_Posterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Ascending_Colon__Anterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Ascending_Colon__Posterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Ascending_Colon__Anterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Ascending_Colon__Posterior"
    ],
    "Transverse_Colon": [
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Transverse_Colon__Anterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Transverse_Colon__Posterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Transverse_Colon__Anterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Transverse_Colon__Posterior",
      "MedPhysio_Large_Intestine_Transverse_Colon_Anterior",
      "MedPhysio_Large_Intestine_Transverse_Colon_Posterior"
    ],
    "Descending_Colon": [
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Descending_Colon__Anterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Descending_Colon__Posterior",
      "MedPhysio_Large_Intestine_Descending_Colon_Anterior",
      "MedPhysio_Large_Intestine_Descending_Colon_Posterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Descending_Colon__Anterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Descending_Colon__Posterior"
    ],
    "Sigmoid_Colon": [
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Sigmoid_Colon__Anterior",
      "MedPhysio_Large_Intestine_Circular_Muscular_Layer_of_Colon_Sigmoid_Colon__Posterior",
      "MedPhysio_Large_Intestine_Longitudinal_Muscular_Layer_of_Colon_Sigmoid_Colon__Anterior",
      "MedPhysio_Large_Intestine_Longitudinal_Muscular_Layer_of_Colon_Sigmoid_Colon__Posterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Sigmoid_Colon__Anterior",
      "MedPhysio_Large_Intestine_Mucosa_of_Large_Intestine_Sigmoid_Colon__Posterior",
      "MedPhysio_Large_Intestine_Sigmoid_Colon_Anterior",
      "MedPhysio_Large_Intestine_Sigmoid_Colon_Posterior"
    ],
    "Major_Duodenal_Papilla": [
      "MedPhysio_Duodenum_Major_Duodenal_Papilla"
    ],
    "Hepatogastric_Ligament": [
      "MedPhysio_Stomach_Hepatogastric_Ligament"
    ],
    "Esophagus_Abdominal_Part": [
      "MedPhysio_Esophagus_Circular_Muscular_Layer_of_Esophagus_Abdominal_Part__Anterior",
      "MedPhysio_Esophagus_Circular_Muscular_Layer_of_Esophagus_Abdominal_Part__Posterior",
      "MedPhysio_Esophagus_Longitudinal_Muscular_Layer_of_Esophagus_Abdominal_Part__Anterior",
      "MedPhysio_Esophagus_Longitudinal_Muscular_Layer_of_Esophagus_Abdominal_Part__Posterior",
      "MedPhysio_Esophagus_Mucosa_of_Esophagus_Abdominal_Part__Anterior",
      "MedPhysio_Esophagus_Mucosa_of_Esophagus_Abdominal_Part__Posterior"
    ]
  },
  "abdomen-liver-pancreas": {
    "Liver_Liver": [
      "MedPhysio_Liver_Liver"
    ],
    "Gallbladder": [
      "MedPhysio_Gallbladder_Gallbladder_Anterior_Part",
      "MedPhysio_Gallbladder_Gallbladder_Posterior_Part",
      "MedPhysio_Gallbladder_Serosa_of_Gallbladder"
    ],
    "Pancreas": [
      "MedPhysio_Pancreas_Pancreas_Anterior_Part",
      "MedPhysio_Pancreas_Pancreas_Posterior_Part"
    ],
    "Bile_Duct": [
      "MedPhysio_Biliary_Bile_Duct"
    ],
    "Pancreatic_Duct": [
      "MedPhysio_Pancreas_Duct_Pancreatic_Duct"
    ],
    "Cystic_Duct": [
      "MedPhysio_Biliary_Cystic_Duct_Anterior_Part",
      "MedPhysio_Biliary_Cystic_Duct_Posterior_Part"
    ],
    "Common_Hepatic_Duct": [
      "MedPhysio_Biliary_Common_Hepatic_Duct"
    ],
    "Right_Hepatic_Duct": [
      "MedPhysio_Biliary_Right_Hepatic_Duct"
    ],
    "Left_Hepatic_Duct": [
      "MedPhysio_Biliary_Left_Hepatic_Duct"
    ],
    "Falciform_Ligament": [
      "MedPhysio_Liver_Ligament_Falciform_Ligament"
    ],
    "Round_Ligament_of_Liver": [
      "MedPhysio_Liver_Round_Ligament_of_Liver"
    ],
    "Coronary_Ligament": [
      "MedPhysio_Liver_Ligament_Coronary_Ligament"
    ],
    "Left_Triangular_Ligament": [
      "MedPhysio_Liver_Ligament_Left_Triangular_Ligament"
    ],
    "Right_Triangular_Ligament": [
      "MedPhysio_Liver_Ligament_Right_Triangular_Ligament"
    ],
    "Hepatoduodenal_Ligament": [
      "MedPhysio_Duodenum_Hepatoduodenal_Ligament"
    ]
  },
  "urogenital-organs": {
    "Renal_Cortex": [
      "MedPhysio_Kidney_Cortex_Renal_Cortex_Anterior_Part__Left",
      "MedPhysio_Kidney_Cortex_Renal_Cortex_Anterior_Part__Right",
      "MedPhysio_Kidney_Cortex_Renal_Cortex_Posterior_Part__Left",
      "MedPhysio_Kidney_Cortex_Renal_Cortex_Posterior_Part__Right"
    ],
    "Renal_Pyramid": [
      "MedPhysio_Kidney_Medulla_Renal_Pyramid_Anterior_Part__Left",
      "MedPhysio_Kidney_Medulla_Renal_Pyramid_Anterior_Part__Right",
      "MedPhysio_Kidney_Medulla_Renal_Pyramid_Posterior_Part__Left",
      "MedPhysio_Kidney_Medulla_Renal_Pyramid_Posterior_Part__Right"
    ],
    "Urinary_Bladder": [
      "MedPhysio_Bladder_Urinary_Bladder_Left_Part",
      "MedPhysio_Bladder_Urinary_Bladder_Posterior",
      "MedPhysio_Bladder_Urinary_Bladder_Right_Part"
    ],
    "Trigone_of_Bladder": [
      "MedPhysio_Bladder_Mucosa_Trigone_of_Bladder"
    ],
    "Prostate_Gland": [
      "MedPhysio_Prostate_Prostate_Inferior__Left",
      "MedPhysio_Prostate_Prostate_Inferior__Right",
      "MedPhysio_Prostate_Prostate_Superior__Left",
      "MedPhysio_Prostate_Prostate_Superior__Right"
    ],
    "Fibrous_Capsule_of_Kidney": [
      "MedPhysio_Kidney_Capsule_Fibrous_Capsule_of_Kidney_Anterior__Left",
      "MedPhysio_Kidney_Capsule_Fibrous_Capsule_of_Kidney_Anterior__Right",
      "MedPhysio_Kidney_Capsule_Fibrous_Capsule_of_Kidney_Posterior__Left",
      "MedPhysio_Kidney_Capsule_Fibrous_Capsule_of_Kidney_Posterior__Right"
    ],
    "Renal_Columns": [
      "MedPhysio_Kidney_Cortex_Renal_Columns_Anterior_Part__Left",
      "MedPhysio_Kidney_Cortex_Renal_Columns_Anterior_Part__Right",
      "MedPhysio_Kidney_Cortex_Renal_Columns_Posterior_Part__Left",
      "MedPhysio_Kidney_Cortex_Renal_Columns_Posterior_Part__Right"
    ],
    "Detrusor_Vesicae": [
      "MedPhysio_Bladder_Detrusor_Vesicae",
      "MedPhysio_Bladder_Detrusor_Vesicae_R"
    ],
    "Median_Umbilical_Ligament": [
      "MedPhysio_Bladder_Median_Umbilical_Ligament"
    ],
    "Ductus_Deferens": [
      "MedPhysio_Epididymis_Vas_Ductus_Deferens",
      "MedPhysio_Epididymis_Vas_Ductus_Deferens_R"
    ],
    "Ampulla_of_Ductus_Deferens": [
      "MedPhysio_Epididymis_Vas_Ampulla_of_Ductus_Deferens",
      "MedPhysio_Epididymis_Vas_Ampulla_of_Ductus_Deferens_R"
    ],
    "Vas_Epididymis": [
      "MedPhysio_Epididymis_Vas_Epididymis",
      "MedPhysio_Epididymis_Vas_Epididymis_R"
    ],
    "Corpus_Cavernosum_of_Penis": [
      "MedPhysio_Penis_Cavernosum_Corpus_Cavernosum_of_Penis_Left_Half",
      "MedPhysio_Penis_Cavernosum_Corpus_Cavernosum_of_Penis_Right_Half"
    ],
    "Corpus_Spongiosum_of_Penis": [
      "MedPhysio_Penis_Spongiosum_Corpus_Spongiosum_of_Penis_Left_Half",
      "MedPhysio_Penis_Spongiosum_Corpus_Spongiosum_of_Penis_Right_Half"
    ]
  },
  "endocrine-glands": {
    "Thyroid_Gland": [
      "MedPhysio_Endocrine_Thyroid_Gland"
    ],
    "Parathyroid_Glands": [
      "MedPhysio_Endocrine_Parathyroid_Glands"
    ],
    "Suprarenal_Gland": [
      "MedPhysio_Endocrine_Suprarenal_Gland_L",
      "MedPhysio_Endocrine_Suprarenal_Gland_R"
    ],
    "Pituitary_Gland": [
      "MedPhysio_Nerve_Pituitary_Gland",
      "MedPhysio_Nerve_Pituitary_Gland_R"
    ],
    "Pineal_Gland": [
      "MedPhysio_Nerve_Pineal_Gland",
      "MedPhysio_Nerve_Pineal_Gland_R"
    ],
    "Pancreas": [
      "MedPhysio_Pancreas_Pancreas_Anterior_Part",
      "MedPhysio_Pancreas_Pancreas_Posterior_Part"
    ],
    "Pancreatic_Duct": [
      "MedPhysio_Pancreas_Duct_Pancreatic_Duct"
    ],
    "Testis_Lobules": [
      "MedPhysio_Testis_Lobule_Lobules_of_Testis_Lateral_Part__Left",
      "MedPhysio_Testis_Lobule_Lobules_of_Testis_Lateral_Part__Right",
      "MedPhysio_Testis_Lobule_Lobules_of_Testis_Medial_Part__Left",
      "MedPhysio_Testis_Lobule_Lobules_of_Testis_Medial_Part__Right"
    ],
    "Vas_Epididymis": [
      "MedPhysio_Epididymis_Vas_Epididymis",
      "MedPhysio_Epididymis_Vas_Epididymis_R"
    ]
  },
  "lymphatic-spleen": {
    "Lymph_Organ_Spleen": [
      "MedPhysio_Lymph_Organ_Spleen"
    ],
    "Lymph_Organ_Thymus": [
      "MedPhysio_Lymph_Organ_Thymus"
    ],
    "Thoracic_Duct": [
      "MedPhysio_Lymph_Duct_Thoracic_Duct"
    ],
    "Cisterna_Chyli": [
      "MedPhysio_Lymph_Duct_Cisterna_Chyli"
    ],
    "Celiac_Nodes": [
      "MedPhysio_Lymph_Node_Celiac_Nodes"
    ],
    "Central_Superior_Mesenteric_Nodes": [
      "MedPhysio_Lymph_Node_Central_Superior_Mesenteric_Nodes"
    ],
    "Central_Axillary_Nodes": [
      "MedPhysio_Lymph_Node_Central_Axillary_Nodes",
      "MedPhysio_Lymph_Node_Central_Axillary_Nodes_R"
    ],
    "Deep_Inguinal_Nodes": [
      "MedPhysio_Lymph_Node_Deep_Inguinal_Nodes",
      "MedPhysio_Lymph_Node_Deep_Inguinal_Nodes_R"
    ],
    "Jugulodigastric_Node": [
      "MedPhysio_Lymph_Node_Jugulodigastric_Node",
      "MedPhysio_Lymph_Node_Jugulodigastric_Node_R"
    ],
    "Hepatic_Nodes": [
      "MedPhysio_Lymph_Node_Hepatic_Nodes"
    ],
    "Bronchopulmonary_Nodes": [
      "MedPhysio_Lymph_Node_Bronchopulmonary_Nodes",
      "MedPhysio_Lymph_Node_Bronchopulmonary_Nodes_R"
    ],
    "Inferior_Mesenteric_Nodes": [
      "MedPhysio_Lymph_Node_Inferior_Mesenteric_Nodes"
    ]
  },
  "respiratory": {
    "Annular_Ligaments_of_Trachea": [
      "MedPhysio_Bronchus_Annular_Ligaments_of_Trachea"
    ],
    "Superior_Lobe_of_Right_Lung": [
      "MedPhysio_Lung_Superior_Lobe_of_Right_Lung"
    ],
    "Middle_Lobe_of_Right_Lung": [
      "MedPhysio_Lung_Middle_Lobe_of_Right_Lung"
    ],
    "Superior_Lobe_of_Left_Lung": [
      "MedPhysio_Lung_Superior_Lobe_of_Left_Lung"
    ],
    "Left_Main_Bronchus": [
      "MedPhysio_Bronchus_Left_Main_Bronchus"
    ],
    "Inferior_Lobe_of_Right_Lung": [
      "MedPhysio_Lung_Inferior_Lobe_of_Right_Lung"
    ],
    "Inferior_Lobe_of_Left_Lung": [
      "MedPhysio_Lung_Inferior_Lobe_of_Left_Lung"
    ],
    "Right_Main_Bronchus": [
      "MedPhysio_Bronchus_Right_Main_Bronchus"
    ],
    "Thyroid_Cartilage": [
      "MedPhysio_Cartilage_Thyroid_Cartilage"
    ],
    "Cricoid_Cartilage": [
      "MedPhysio_Cartilage_Cricoid_Cartilage"
    ],
    "Epiglottic_Cartilage": [
      "MedPhysio_Cartilage_Epiglottic_Cartilage"
    ],
    "Vocal_Fold": [
      "MedPhysio_Larynx_Vocal_Fold",
      "MedPhysio_Larynx_Vocal_Fold_R"
    ],
    "Lingular_Bronchus_of_Left_Lung": [
      "MedPhysio_Bronchus_Lingular_Bronchus_of_Left_Lung"
    ],
    "Visceral_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Visceral_Pleura_Right_Lung"
    ],
    "Diaphragmatic_Part_of_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Diaphragmatic_Part_of_Pleura_Right_Lung"
    ]
  },
  "neck-pharynx-muscles": {
    "Platysma": [
      "MedPhysio_Muscle_Platysma.001",
      "MedPhysio_Muscle_Platysma_R.001"
    ],
    "Sternal_Head_of_Sternocleidomastoid_Muscle": [
      "MedPhysio_Muscle_Sternal_Head_of_Sternocleidomastoid_Muscle.001",
      "MedPhysio_Muscle_Sternal_Head_of_Sternocleidomastoid_Muscle_R.001"
    ],
    "Clavicular_Head_of_Sternocleidomastoid_Muscle": [
      "MedPhysio_Muscle_Clavicular_Head_of_Sternocleidomastoid_Muscle.001",
      "MedPhysio_Muscle_Clavicular_Head_of_Sternocleidomastoid_Muscle_R.001"
    ],
    "Sternohyoid_Muscle": [
      "MedPhysio_Muscle_Sternohyoid_Muscle.001",
      "MedPhysio_Muscle_Sternohyoid_Muscle_R.001"
    ],
    "Sternothyroid_Muscle": [
      "MedPhysio_Muscle_Sternothyroid_Muscle.001",
      "MedPhysio_Muscle_Sternothyroid_Muscle_R.001"
    ],
    "Anterior_Belly_of_Digastric_Muscle": [
      "MedPhysio_Muscle_Anterior_Belly_of_Digastric_Muscle.001",
      "MedPhysio_Muscle_Anterior_Belly_of_Digastric_Muscle_R.001"
    ],
    "Posterior_Belly_of_Digastric_Muscle": [
      "MedPhysio_Muscle_Posterior_Belly_of_Digastric_Muscle.001",
      "MedPhysio_Muscle_Posterior_Belly_of_Digastric_Muscle_R.001"
    ],
    "Mylohyoid_Muscle": [
      "MedPhysio_Muscle_Mylohyoid_Muscle.001"
    ],
    "Geniohyoid_Muscle": [
      "MedPhysio_Muscle_Geniohyoid_Muscle.001",
      "MedPhysio_Muscle_Geniohyoid_Muscle_R.001"
    ],
    "Superior_Belly_of_Omohyoid_Muscle": [
      "MedPhysio_Muscle_Superior_Belly_of_Omohyoid_Muscle.001",
      "MedPhysio_Muscle_Superior_Belly_of_Omohyoid_Muscle_R.001"
    ],
    "Thyrohyoid_Muscle": [
      "MedPhysio_Muscle_Thyrohyoid_Muscle.001",
      "MedPhysio_Muscle_Thyrohyoid_Muscle_R.001"
    ],
    "Superior_Pharyngeal_Constrictor": [
      "MedPhysio_Muscle_Superior_Pharyngeal_Constrictor.001",
      "MedPhysio_Muscle_Superior_Pharyngeal_Constrictor_R.001"
    ],
    "Middle_Pharyngeal_Constrictor": [
      "MedPhysio_Muscle_Middle_Pharyngeal_Constrictor.001",
      "MedPhysio_Muscle_Middle_Pharyngeal_Constrictor_R.001"
    ],
    "Cricopharyngeal_Part_of_Inferior_Pharyngeal_Constrictor": [
      "MedPhysio_Muscle_Cricopharyngeal_Part_of_Inferior_Pharyngeal_Constrictor.001",
      "MedPhysio_Muscle_Cricopharyngeal_Part_of_Inferior_Pharyngeal_Constrictor_R.001"
    ],
    "Posterior_Cricoarytenoid_Muscle": [
      "MedPhysio_Muscle_Posterior_Cricoarytenoid_Muscle.001",
      "MedPhysio_Muscle_Posterior_Cricoarytenoid_Muscle_R.001"
    ],
    "Tensor_Veli_Palatini": [
      "MedPhysio_Muscle_Tensor_Veli_Palatini.001",
      "MedPhysio_Muscle_Tensor_Veli_Palatini_R.001"
    ],
    "Levator_Veli_Palatini": [
      "MedPhysio_Muscle_Levator_Veli_Palatini.001",
      "MedPhysio_Muscle_Levator_Veli_Palatini_R.001"
    ]
  },
  "larynx-vocal": {
    "Thyroid_Cartilage": [
      "MedPhysio_Cartilage_Thyroid_Cartilage"
    ],
    "Cricoid_Cartilage": [
      "MedPhysio_Cartilage_Cricoid_Cartilage"
    ],
    "Epiglottic_Cartilage": [
      "MedPhysio_Cartilage_Epiglottic_Cartilage"
    ],
    "Vocal_Fold": [
      "MedPhysio_Larynx_Vocal_Fold",
      "MedPhysio_Larynx_Vocal_Fold_R"
    ],
    "Vocal_Ligament": [
      "MedPhysio_Larynx_Vocal_Ligament",
      "MedPhysio_Larynx_Vocal_Ligament_R"
    ],
    "Arytenoid_Cartilage": [
      "MedPhysio_Cartilage_Arytenoid_Cartilage",
      "MedPhysio_Cartilage_Arytenoid_Cartilage_R"
    ],
    "Vestibular_Fold": [
      "MedPhysio_Respiratory_Vestibular_Fold",
      "MedPhysio_Respiratory_Vestibular_Fold_R"
    ],
    "Vestibular_Ligament": [
      "MedPhysio_Respiratory_Vestibular_Ligament",
      "MedPhysio_Respiratory_Vestibular_Ligament_R"
    ],
    "Median_Cricothyroid_Ligament": [
      "MedPhysio_Larynx_Median_Cricothyroid_Ligament"
    ],
    "Thyrohyoid_Membrane": [
      "MedPhysio_Respiratory_Thyrohyoid_Membrane",
      "MedPhysio_Respiratory_Thyrohyoid_Membrane_R"
    ],
    "Conus_Elasticus": [
      "MedPhysio_Larynx_Conus_Elasticus",
      "MedPhysio_Larynx_Conus_Elasticus_R"
    ],
    "Quadrangular_Membrane": [
      "MedPhysio_Respiratory_Quadrangular_Membrane",
      "MedPhysio_Respiratory_Quadrangular_Membrane_R"
    ],
    "Corniculate_Cartilage": [
      "MedPhysio_Cartilage_Corniculate_Cartilage",
      "MedPhysio_Cartilage_Corniculate_Cartilage_R"
    ],
    "Cuneiform_Cartilage": [
      "MedPhysio_Cartilage_Cuneiform_Cartilage",
      "MedPhysio_Cartilage_Cuneiform_Cartilage_R"
    ],
    "Piriform_Recess": [
      "MedPhysio_Respiratory_Piriform_Recess",
      "MedPhysio_Respiratory_Piriform_Recess_R"
    ]
  },
  "thorax-pleura": {
    "Visceral_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Visceral_Pleura_Right_Lung"
    ],
    "Visceral_Pleura_Left_Lung": [
      "MedPhysio_Pleura_Visceral_Pleura_Left_Lung"
    ],
    "Costal_Part_of_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Costal_Part_of_Pleura_Right_Lung"
    ],
    "Costal_Part_of_Pleura_Left_Lung": [
      "MedPhysio_Pleura_Costal_Part_of_Pleura_Left_Lung"
    ],
    "Diaphragmatic_Part_of_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Diaphragmatic_Part_of_Pleura_Right_Lung"
    ],
    "Diaphragmatic_Part_of_Pleura_Left_Lung": [
      "MedPhysio_Pleura_Diaphragmatic_Part_of_Pleura_Left_Lung"
    ],
    "Mediastinal_Part_of_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Mediastinal_Part_of_Pleura_Right_Lung"
    ],
    "Mediastinal_Part_of_Pleura_Left_Lung": [
      "MedPhysio_Pleura_Mediastinal_Part_of_Pleura_Left_Lung"
    ],
    "Cervical_Pleura_Right_Lung": [
      "MedPhysio_Pleura_Cervical_Pleura_Right_Lung"
    ],
    "Cervical_Pleura_Left_Lung": [
      "MedPhysio_Pleura_Cervical_Pleura_Left_Lung"
    ],
    "Pulmonary_Ligament_Right_Lung": [
      "MedPhysio_Pleura_Pulmonary_Ligament_Right_Lung"
    ],
    "Pulmonary_Ligament_Left_Lung": [
      "MedPhysio_Pleura_Pulmonary_Ligament_Left_Lung"
    ]
  },
  "oral-salivary-pharynx": {
    "Parotid_Gland": [
      "MedPhysio_Salivary_Gland_Parotid_Gland",
      "MedPhysio_Salivary_Gland_Parotid_Gland_R"
    ],
    "Submandibular_Gland": [
      "MedPhysio_Salivary_Gland_Submandibular_Gland",
      "MedPhysio_Salivary_Gland_Submandibular_Gland_R"
    ],
    "Sublingual_Gland": [
      "MedPhysio_Salivary_Gland_Sublingual_Gland",
      "MedPhysio_Salivary_Gland_Sublingual_Gland_R"
    ],
    "Mucosa_of_Hard_Palate": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Hard_Palate",
      "MedPhysio_Oral_Cavity_Mucosa_of_Hard_Palate_R"
    ],
    "Mucosa_of_Soft_Palate": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Soft_Palate",
      "MedPhysio_Oral_Cavity_Mucosa_of_Soft_Palate_R"
    ],
    "Parotid_Duct": [
      "MedPhysio_Salivary_Gland_Parotid_Duct",
      "MedPhysio_Salivary_Gland_Parotid_Duct_R"
    ],
    "Submandibular_Duct": [
      "MedPhysio_Salivary_Gland_Submandibular_Duct",
      "MedPhysio_Salivary_Gland_Submandibular_Duct_R"
    ],
    "Uvula_of_Palate": [
      "MedPhysio_Oral_Cavity_Uvula_of_Palate",
      "MedPhysio_Oral_Cavity_Uvula_of_Palate_R"
    ],
    "Maxillary_Gingiva": [
      "MedPhysio_Oral_Cavity_Maxillary_Gingiva",
      "MedPhysio_Oral_Cavity_Maxillary_Gingiva_R"
    ],
    "Mandibular_Gingiva": [
      "MedPhysio_Oral_Cavity_Mandibular_Gingiva",
      "MedPhysio_Oral_Cavity_Mandibular_Gingiva_R"
    ],
    "Palatoglossal_Arch": [
      "MedPhysio_Oral_Cavity_Palatoglossal_Arch",
      "MedPhysio_Oral_Cavity_Palatoglossal_Arch_R"
    ],
    "Palatopharyngeal_Arch": [
      "MedPhysio_Oral_Cavity_Palatopharyngeal_Arch",
      "MedPhysio_Oral_Cavity_Palatopharyngeal_Arch_R"
    ],
    "Mucosa_of_Oropharynx": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Oropharynx",
      "MedPhysio_Oral_Cavity_Mucosa_of_Oropharynx_R"
    ],
    "Mucosa_of_Laryngopharynx": [
      "MedPhysio_Oral_Cavity_Mucosa_of_Laryngopharynx",
      "MedPhysio_Oral_Cavity_Mucosa_of_Laryngopharynx_R"
    ],
    "Buccal_Mucosa": [
      "MedPhysio_Oral_Cavity_Buccal_Mucosa",
      "MedPhysio_Oral_Cavity_Buccal_Mucosa_R"
    ]
  },
  "abdomen-peritoneum": {
    "Mesentery": [
      "MedPhysio_Peritoneum_Mesentery"
    ],
    "Omental_Apron": [
      "MedPhysio_Peritoneum_Omental_Apron"
    ],
    "Transverse_Mesocolon": [
      "MedPhysio_Peritoneum_Transverse_Mesocolon"
    ],
    "Sigmoid_Mesocolon": [
      "MedPhysio_Peritoneum_Sigmoid_Mesocolon"
    ],
    "Root_of_Mesentery": [
      "MedPhysio_Peritoneum_Root_of_Mesentery"
    ],
    "Mesoappendix": [
      "MedPhysio_Peritoneum_Mesoappendix"
    ],
    "Gastrocolic_Ligament": [
      "MedPhysio_Peritoneum_Gastrocolic_Ligament"
    ],
    "Gastrosplenic_Ligament": [
      "MedPhysio_Peritoneum_Gastrosplenic_Ligament"
    ],
    "Splenorenal_Ligament": [
      "MedPhysio_Peritoneum_Splenorenal_Ligament"
    ],
    "Phrenicocolic_Ligament": [
      "MedPhysio_Peritoneum_Phrenicocolic_Ligament"
    ],
    "Rectovesical_Pouch": [
      "MedPhysio_Peritoneum_Rectovesical_Pouch"
    ],
    "Pararectal_Fossa": [
      "MedPhysio_Peritoneum_Pararectal_Fossa",
      "MedPhysio_Peritoneum_Pararectal_Fossa_R"
    ],
    "Paravesical_Fossa": [
      "MedPhysio_Peritoneum_Paravesical_Fossa",
      "MedPhysio_Peritoneum_Paravesical_Fossa_R"
    ],
    "Ileocecal_Fold": [
      "MedPhysio_Peritoneum_Ileocecal_Fold"
    ],
    "Diaphragmatic_Part_of_Peritoneum": [
      "MedPhysio_Peritoneum_Diaphragmatic_Part_of_Peritoneum"
    ]
  },
  "spinal-cord": {
    "White_Matter_of_Spinal_Cord_Cervical": [
      "MedPhysio_CNS_White_Matter_of_Spinal_Cord_Cervical"
    ],
    "White_Matter_of_Spinal_Cord_Thoracic": [
      "MedPhysio_CNS_White_Matter_of_Spinal_Cord_Thoracic"
    ],
    "White_Matter_of_Spinal_Cord_Lumbar": [
      "MedPhysio_CNS_White_Matter_of_Spinal_Cord_Lumbar"
    ],
    "White_Matter_of_Spinal_Cord_Sacral": [
      "MedPhysio_CNS_White_Matter_of_Spinal_Cord_Sacral"
    ],
    "Filum_Terminale_Internum": [
      "MedPhysio_Nerve_Filum_Terminale_Internum"
    ],
    "Gray_Matter_of_Spinal_Cord_Cervical": [
      "MedPhysio_CNS_Gray_Matter_of_Spinal_Cord_Cervical"
    ],
    "Gray_Matter_of_Spinal_Cord_Thoracic": [
      "MedPhysio_CNS_Gray_Matter_of_Spinal_Cord_Thoracic"
    ],
    "Gray_Matter_of_Spinal_Cord_Lumbar": [
      "MedPhysio_CNS_Gray_Matter_of_Spinal_Cord_Lumbar"
    ],
    "Gray_Matter_of_Spinal_Cord_Sacral": [
      "MedPhysio_CNS_Gray_Matter_of_Spinal_Cord_Sacral"
    ],
    "Filum_Terminale_Externum": [
      "MedPhysio_Nerve_Filum_Terminale_Externum"
    ],
    "Central_Canal_of_Spinal_Cord_Cervical": [
      "MedPhysio_CNS_Central_Canal_of_Spinal_Cord_Cervical"
    ],
    "Hypothalamus": [
      "MedPhysio_CNS_Hypothalamus",
      "MedPhysio_CNS_Hypothalamus_R"
    ],
    "Substantia_Nigra": [
      "MedPhysio_Nerve_Substantia_Nigra",
      "MedPhysio_Nerve_Substantia_Nigra_R"
    ],
    "Pyramid_of_Medulla_Oblongata": [
      "MedPhysio_CNS_Pyramid_of_Medulla_Oblongata",
      "MedPhysio_CNS_Pyramid_of_Medulla_Oblongata_R"
    ]
  },
  "heart-valves-chambers": {
    "Anterior_Leaflet_of_Left_Atrioventricular_Valve": [
      "MedPhysio_Heart_Valve_Anterior_Leaflet_of_Left_Atrioventricular_Valve"
    ],
    "Posterior_Leaflet_of_Left_Atrioventricular_Valve": [
      "MedPhysio_Heart_Valve_Posterior_Leaflet_of_Left_Atrioventricular_Valve"
    ],
    "Septal_Leaflet_of_Right_Atrioventricular_Valve": [
      "MedPhysio_Heart_Valve_Septal_Leaflet_of_Right_Atrioventricular_Valve"
    ],
    "Anterior_Papillary_Muscle_of_Right_Ventricle": [
      "MedPhysio_Heart_Anterior_Papillary_Muscle_of_Right_Ventricle"
    ],
    "Fossa_Ovalis_of_Right_Atrium": [
      "MedPhysio_Heart_Fossa_Ovalis_of_Right_Atrium"
    ],
    "Chordae_Tendineae_of_Left_Atrioventricular_Valve": [
      "MedPhysio_Heart_Valve_Chordae_Tendineae_of_Left_Atrioventricular_Valve"
    ],
    "Chordae_Tendineae_of_Right_Atrioventricular_Valve": [
      "MedPhysio_Heart_Valve_Chordae_Tendineae_of_Right_Atrioventricular_Valve"
    ],
    "Anterior_Semilunar_Leaflet_of_Pulmonary_Valve": [
      "MedPhysio_Heart_Valve_Anterior_Semilunar_Leaflet_of_Pulmonary_Valve"
    ],
    "Septomarginal_Trabecula": [
      "MedPhysio_Heart_Septomarginal_Trabecula"
    ],
    "Pectinate_Muscles": [
      "MedPhysio_Heart_Pectinate_Muscles"
    ],
    "Great_Cardiac_Vein": [
      "MedPhysio_Vein_Great_Cardiac_Vein"
    ],
    "Middle_Cardiac_Vein": [
      "MedPhysio_Vein_Middle_Cardiac_Vein"
    ],
    "Small_Cardiac_Vein": [
      "MedPhysio_Vein_Small_Cardiac_Vein"
    ],
    "Conus_Arteriosus": [
      "MedPhysio_Heart_Conus_Arteriosus"
    ],
    "Inferior_Papillary_Muscle_of_Left_Ventricle": [
      "MedPhysio_Heart_Inferior_Papillary_Muscle_of_Left_Ventricle"
    ]
  },
  "hepatic-portal-veins": {
    "Hepatic_Portal_Vein": [
      "MedPhysio_Vein_Hepatic_Portal_Vein"
    ],
    "Superior_Mesenteric_Vein": [
      "MedPhysio_Vein_Superior_Mesenteric_Vein"
    ],
    "Inferior_Mesenteric_Vein": [
      "MedPhysio_Vein_Inferior_Mesenteric_Vein"
    ],
    "Splenic_Vein": [
      "MedPhysio_Vein_Splenic_Vein"
    ],
    "Right_Hepatic_Vein": [
      "MedPhysio_Vein_Right_Hepatic_Vein"
    ],
    "Intermediate_Hepatic_Vein": [
      "MedPhysio_Vein_Intermediate_Hepatic_Vein"
    ],
    "Left_Hepatic_Vein": [
      "MedPhysio_Vein_Left_Hepatic_Vein"
    ],
    "Left_Gastric_Vein": [
      "MedPhysio_Vein_Left_Gastric_Vein"
    ],
    "Right_Gastric_Vein": [
      "MedPhysio_Vein_Right_Gastric_Vein"
    ],
    "Right_Branch_of_Hepatic_Portal_Vein": [
      "MedPhysio_Vein_Right_Branch_of_Hepatic_Portal_Vein"
    ],
    "Transverse_Part_of_Left_Branch_of_Hepatic_Portal_Vein": [
      "MedPhysio_Vein_Transverse_Part_of_Left_Branch_of_Hepatic_Portal_Vein"
    ],
    "Short_Gastric_Veins": [
      "MedPhysio_Vein_Short_Gastric_Veins"
    ],
    "Inferior_Epigastric_Vein": [
      "MedPhysio_Vein_Inferior_Epigastric_Vein",
      "MedPhysio_Vein_Inferior_Epigastric_Vein_R"
    ]
  },
  "cartilages-discs": {
    "Costal_Cartilages": [
      "MedPhysio_Cartilage_Costal_Cartilages_L",
      "MedPhysio_Cartilage_Costal_Cartilages_R"
    ],
    "Tracheal_Cartilages": [
      "MedPhysio_Cartilage_Tracheal_Cartilages"
    ],
    "Thyroid_Cartilage": [
      "MedPhysio_Cartilage_Thyroid_Cartilage"
    ],
    "Cricoid_Cartilage": [
      "MedPhysio_Cartilage_Cricoid_Cartilage"
    ],
    "Epiglottic_Cartilage": [
      "MedPhysio_Cartilage_Epiglottic_Cartilage"
    ],
    "Medial_Meniscus_of_Knee_Joint": [
      "MedPhysio_Disc_Medial_Meniscus_of_Knee_Joint_L",
      "MedPhysio_Disc_Medial_Meniscus_of_Knee_Joint_R"
    ],
    "Lateral_Meniscus_of_Knee_Joint": [
      "MedPhysio_Disc_Lateral_Meniscus_of_Knee_Joint_L",
      "MedPhysio_Disc_Lateral_Meniscus_of_Knee_Joint_R"
    ],
    "Acetabular_Labrum": [
      "MedPhysio_Disc_Acetabular_Labrum_L",
      "MedPhysio_Disc_Acetabular_Labrum_R"
    ],
    "Interpubic_Disc": [
      "MedPhysio_Ligament_Interpubic_Disc_R"
    ],
    "Articular_Disc_of_Temporomandibular_Joint": [
      "MedPhysio_Disc_Articular_Disc_of_Temporomandibular_Joint_L",
      "MedPhysio_Disc_Articular_Disc_of_Temporomandibular_Joint_R"
    ],
    "Nucleus_Pulposus_L4_L5": [
      "MedPhysio_Disc_Nucleus_Pulposus_L4_L5_R"
    ],
    "Nucleus_Pulposus_C5_C6": [
      "MedPhysio_Disc_Nucleus_Pulposus_C5_C6_R"
    ],
    "Articular_Disc_of_Sternoclavicular_Joint": [
      "MedPhysio_Disc_Articular_Disc_of_Sternoclavicular_Joint_L",
      "MedPhysio_Disc_Articular_Disc_of_Sternoclavicular_Joint_R"
    ],
    "Articular_Disc_of_Acromioclavicular_Joint": [
      "MedPhysio_Disc_Articular_Disc_of_Acromioclavicular_Joint_L",
      "MedPhysio_Disc_Articular_Disc_of_Acromioclavicular_Joint_R"
    ],
    "Nasal_Septal_Cartilage": [
      "MedPhysio_Ligament_Nasal_Septal_Cartilage_R",
      "MedPhysio_Respiratory_Nasal_Septal_Cartilage"
    ]
  },
  "joints-upper-limb": {
    "Superior_Glenohumeral_Ligament": [
      "MedPhysio_Ligament_Superior_Glenohumeral_Ligament_L",
      "MedPhysio_Ligament_Superior_Glenohumeral_Ligament_R"
    ],
    "Middle_Glenohumeral_Ligament": [
      "MedPhysio_Ligament_Middle_Glenohumeral_Ligament_L",
      "MedPhysio_Ligament_Middle_Glenohumeral_Ligament_R"
    ],
    "Inferior_Glenohumeral_Ligament": [
      "MedPhysio_Ligament_Inferior_Glenohumeral_Ligament_L",
      "MedPhysio_Ligament_Inferior_Glenohumeral_Ligament_R"
    ],
    "Coracoacromial_Ligament": [
      "MedPhysio_Ligament_Coracoacromial_Ligament_L",
      "MedPhysio_Ligament_Coracoacromial_Ligament_R"
    ],
    "Transverse_Humeral_Ligament": [
      "MedPhysio_Ligament_Transverse_Humeral_Ligament_L",
      "MedPhysio_Ligament_Transverse_Humeral_Ligament_R"
    ],
    "Annular_Ligament_of_Radius": [
      "MedPhysio_Ligament_Annular_Ligament_of_Radius_L",
      "MedPhysio_Ligament_Annular_Ligament_of_Radius_R"
    ],
    "Ulnar_Collateral_Ligament": [
      "MedPhysio_Ligament_Ulnar_Collateral_Ligament_L",
      "MedPhysio_Ligament_Ulnar_Collateral_Ligament_R"
    ],
    "Radial_Collateral_Ligament": [
      "MedPhysio_Ligament_Radial_Collateral_Ligament_L",
      "MedPhysio_Ligament_Radial_Collateral_Ligament_R"
    ],
    "Fibrous_Layer_of_Articular_Capsule_of_Glenohumeral_Joint": [
      "MedPhysio_Capsule_Fibrous_Layer_of_Articular_Capsule_of_Glenohumeral_Joint_L",
      "MedPhysio_Capsule_Fibrous_Layer_of_Articular_Capsule_of_Glenohumeral_Joint_R"
    ],
    "Flexor_Retinaculum_of_Wrist": [
      "MedPhysio_Retinaculum_Flexor_Retinaculum_of_Wrist_L",
      "MedPhysio_Retinaculum_Flexor_Retinaculum_of_Wrist_R"
    ],
    "Ulnar_Collateral_Ligament_of_Wrist_Joint": [
      "MedPhysio_Ligament_Ulnar_Collateral_Ligament_of_Wrist_Joint_L",
      "MedPhysio_Ligament_Ulnar_Collateral_Ligament_of_Wrist_Joint_R"
    ],
    "Radial_Collateral_Ligament_of_Wrist_Joint": [
      "MedPhysio_Ligament_Radial_Collateral_Ligament_of_Wrist_Joint_L",
      "MedPhysio_Ligament_Radial_Collateral_Ligament_of_Wrist_Joint_R"
    ],
    "Dorsal_Radiocarpal_Ligament": [
      "MedPhysio_Ligament_Dorsal_Radiocarpal_Ligament_L",
      "MedPhysio_Ligament_Dorsal_Radiocarpal_Ligament_R"
    ],
    "Palmar_Carpal_Ligament": [
      "MedPhysio_Ligament_Palmar_Carpal_Ligament_L",
      "MedPhysio_Ligament_Palmar_Carpal_Ligament_R"
    ]
  },
  "joints-lower-limb": {
    "Anterior_Cruciate_Ligament": [
      "MedPhysio_Ligament_Anterior_Cruciate_Ligament_L",
      "MedPhysio_Ligament_Anterior_Cruciate_Ligament_R"
    ],
    "Posterior_Cruciate_Ligament": [
      "MedPhysio_Ligament_Posterior_Cruciate_Ligament_L",
      "MedPhysio_Ligament_Posterior_Cruciate_Ligament_R"
    ],
    "Tibial_Collateral_Ligament": [
      "MedPhysio_Ligament_Tibial_Collateral_Ligament_L",
      "MedPhysio_Ligament_Tibial_Collateral_Ligament_R"
    ],
    "Fibular_Collateral_Ligament": [
      "MedPhysio_Ligament_Fibular_Collateral_Ligament_L",
      "MedPhysio_Ligament_Fibular_Collateral_Ligament_R"
    ],
    "Medial_Patellar_Retinaculum": [
      "MedPhysio_Retinaculum_Medial_Patellar_Retinaculum_L",
      "MedPhysio_Retinaculum_Medial_Patellar_Retinaculum_R"
    ],
    "Iliofemoral_Ligament": [
      "MedPhysio_Ligament_Iliofemoral_Ligament_L",
      "MedPhysio_Ligament_Iliofemoral_Ligament_R"
    ],
    "Pubofemoral_Ligament": [
      "MedPhysio_Ligament_Pubofemoral_Ligament_L",
      "MedPhysio_Ligament_Pubofemoral_Ligament_R"
    ],
    "Ischiofemoral_Ligament": [
      "MedPhysio_Ligament_Ischiofemoral_Ligament_L",
      "MedPhysio_Ligament_Ischiofemoral_Ligament_R"
    ],
    "Transverse_Acetabular_Ligament": [
      "MedPhysio_Ligament_Transverse_Acetabular_Ligament_L",
      "MedPhysio_Ligament_Transverse_Acetabular_Ligament_R"
    ],
    "Fibrous_Layer_of_Articular_Capsule_of_Hip_Joint": [
      "MedPhysio_Capsule_Fibrous_Layer_of_Articular_Capsule_of_Hip_Joint_L",
      "MedPhysio_Capsule_Fibrous_Layer_of_Articular_Capsule_of_Hip_Joint_R"
    ],
    "Anterior_Talofibular_Ligament": [
      "MedPhysio_Ligament_Anterior_Talofibular_Ligament_L",
      "MedPhysio_Ligament_Anterior_Talofibular_Ligament_R"
    ],
    "Calcaneofibular_Ligament": [
      "MedPhysio_Ligament_Calcaneofibular_Ligament_L",
      "MedPhysio_Ligament_Calcaneofibular_Ligament_R"
    ],
    "Posterior_Talofibular_Ligament": [
      "MedPhysio_Ligament_Posterior_Talofibular_Ligament_L",
      "MedPhysio_Ligament_Posterior_Talofibular_Ligament_R"
    ],
    "Anterior_Tibiotalar_Ligament": [
      "MedPhysio_Ligament_Anterior_Tibiotalar_Ligament_L",
      "MedPhysio_Ligament_Anterior_Tibiotalar_Ligament_R"
    ],
    "Anterolateral_Ligament_of_Knee": [
      "MedPhysio_Ligament_Anterolateral_Ligament_of_Knee_L",
      "MedPhysio_Ligament_Anterolateral_Ligament_of_Knee_R"
    ]
  },
  "lymphatic-head-neck": {
    "Submental_Nodes": [
      "MedPhysio_Lymph_Node_Submental_Nodes",
      "MedPhysio_Lymph_Node_Submental_Nodes_R"
    ],
    "Palatine_Tonsil": [
      "MedPhysio_Lymph_Organ_Palatine_Tonsil",
      "MedPhysio_Lymph_Organ_Palatine_Tonsil_R"
    ],
    "Pharyngeal_Tonsil": [
      "MedPhysio_Lymph_Organ_Pharyngeal_Tonsil"
    ],
    "Supraclavicular_Nodes": [
      "MedPhysio_Lymph_Node_Supraclavicular_Nodes",
      "MedPhysio_Lymph_Node_Supraclavicular_Nodes_R"
    ],
    "Preglandular_Submandibular_Nodes": [
      "MedPhysio_Lymph_Node_Preglandular_Submandibular_Nodes",
      "MedPhysio_Lymph_Node_Preglandular_Submandibular_Nodes_R"
    ],
    "Juguloomohyoid_Node": [
      "MedPhysio_Lymph_Node_Juguloomohyoid_Node",
      "MedPhysio_Lymph_Node_Juguloomohyoid_Node_R"
    ],
    "Pretracheal_Nodes": [
      "MedPhysio_Lymph_Node_Pretracheal_Nodes",
      "MedPhysio_Lymph_Node_Pretracheal_Nodes_R"
    ],
    "Preauricular_Nodes": [
      "MedPhysio_Lymph_Node_Preauricular_Nodes",
      "MedPhysio_Lymph_Node_Preauricular_Nodes_R"
    ],
    "Superficial_Occipital_Nodes": [
      "MedPhysio_Lymph_Node_Superficial_Occipital_Nodes",
      "MedPhysio_Lymph_Node_Superficial_Occipital_Nodes_R"
    ],
    "Retropharyngeal_Nodes": [
      "MedPhysio_Lymph_Node_Retropharyngeal_Nodes",
      "MedPhysio_Lymph_Node_Retropharyngeal_Nodes_R"
    ],
    "Lateral_Internal_Jugular_Nodes": [
      "MedPhysio_Lymph_Node_Lateral_Internal_Jugular_Nodes",
      "MedPhysio_Lymph_Node_Lateral_Internal_Jugular_Nodes_R"
    ],
    "Paratracheal_Nodes": [
      "MedPhysio_Lymph_Node_Paratracheal_Nodes",
      "MedPhysio_Lymph_Node_Paratracheal_Nodes_R"
    ],
    "Right_Jugular_Lymphatic_Trunk": [
      "MedPhysio_Lymph_Vessel_Right_Jugular_Lymphatic_Trunk"
    ]
  },
  "renal-calyces-ureters": {
    "Minor_Calices_Left": [
      "MedPhysio_Renal_Pelvis_Minor_Calices_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Minor_Calices_Posterior_Part__Left"
    ],
    "Major_Calices_Left": [
      "MedPhysio_Renal_Pelvis_Major_Calices_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Major_Calices_Posterior_Part__Left"
    ],
    "Renal_Pelvis_Left": [
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Posterior_Part__Left"
    ],
    "Minor_Calices_Right": [
      "MedPhysio_Renal_Pelvis_Minor_Calices_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Minor_Calices_Posterior_Part__Right"
    ],
    "Major_Calices_Right": [
      "MedPhysio_Renal_Pelvis_Major_Calices_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Major_Calices_Posterior_Part__Right"
    ],
    "Renal_Pelvis_Right": [
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Posterior_Part__Right"
    ],
    "Ureter": [
      "MedPhysio_Ureter_Ureter",
      "MedPhysio_Ureter_Ureter_R"
    ],
    "Minor_Calices": [
      "MedPhysio_Renal_Pelvis_Minor_Calices_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Minor_Calices_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Minor_Calices_Posterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Minor_Calices_Posterior_Part__Right"
    ],
    "Major_Calices": [
      "MedPhysio_Renal_Pelvis_Major_Calices_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Major_Calices_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Major_Calices_Posterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Major_Calices_Posterior_Part__Right"
    ],
    "Renal_Pelvis": [
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Anterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Anterior_Part__Right",
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Posterior_Part__Left",
      "MedPhysio_Renal_Pelvis_Renal_Pelvis_Posterior_Part__Right"
    ]
  },
  "skin-integumentary": {
    "Skin_Head": [
      "MedPhysio_Integumentary_Skin_Head_Left",
      "MedPhysio_Integumentary_Skin_Head_Right"
    ],
    "Skin_Neck": [
      "MedPhysio_Integumentary_Skin_Neck_Left",
      "MedPhysio_Integumentary_Skin_Neck_Right"
    ],
    "Skin_Thorax": [
      "MedPhysio_Integumentary_Skin_Thorax_Left",
      "MedPhysio_Integumentary_Skin_Thorax_Right"
    ],
    "Skin_Abdomen": [
      "MedPhysio_Integumentary_Skin_Abdomen_Left",
      "MedPhysio_Integumentary_Skin_Abdomen_Right"
    ],
    "Skin_Back": [
      "MedPhysio_Integumentary_Skin_Back_Left",
      "MedPhysio_Integumentary_Skin_Back_Right"
    ],
    "Skin_Shoulder": [
      "MedPhysio_Integumentary_Skin_Shoulder_Left",
      "MedPhysio_Integumentary_Skin_Shoulder_Right"
    ],
    "Skin_Arm": [
      "MedPhysio_Integumentary_Skin_Arm_Left",
      "MedPhysio_Integumentary_Skin_Arm_Right"
    ],
    "Skin_Forearm": [
      "MedPhysio_Integumentary_Skin_Forearm_Left",
      "MedPhysio_Integumentary_Skin_Forearm_Right"
    ],
    "Skin_Hand": [
      "MedPhysio_Integumentary_Skin_Hand_Left",
      "MedPhysio_Integumentary_Skin_Hand_Right"
    ],
    "Skin_Gluteal": [
      "MedPhysio_Integumentary_Skin_Gluteal_Left",
      "MedPhysio_Integumentary_Skin_Gluteal_Right"
    ],
    "Skin_Thigh": [
      "MedPhysio_Integumentary_Skin_Thigh_Left",
      "MedPhysio_Integumentary_Skin_Thigh_Right"
    ],
    "Skin_Knee": [
      "MedPhysio_Integumentary_Skin_Knee_Left",
      "MedPhysio_Integumentary_Skin_Knee_Right"
    ],
    "Skin_Leg": [
      "MedPhysio_Integumentary_Skin_Leg_Left",
      "MedPhysio_Integumentary_Skin_Leg_Right"
    ],
    "Skin_Foot": [
      "MedPhysio_Integumentary_Skin_Foot_Left",
      "MedPhysio_Integumentary_Skin_Foot_Right"
    ],
    "Skin_Auricle": [
      "MedPhysio_Integumentary_Skin_Auricle_Left",
      "MedPhysio_Integumentary_Skin_Auricle_Right"
    ]
  }
};

const UNIT_MESH_INDEX = new Map<string, { allowed: Set<string>; sanitizedTargets: Map<string, Set<string>>; meshToTarget: Map<string, string> }>();

function getUnitIndex(unitId: string) {
  let cached = UNIT_MESH_INDEX.get(unitId);
  if (cached) return cached;
  const record = UNIT_TARGET_MESH_MAP[unitId];
  if (!record) return undefined;
  const allowed = new Set<string>();
  const sanitizedTargets = new Map<string, Set<string>>();
  const meshToTarget = new Map<string, string>();
  for (const [target, meshes] of Object.entries(record)) {
    const sSet = new Set<string>();
    for (const m of meshes) {
      const san = sanitizeThreeName(m);
      allowed.add(m);
      allowed.add(san);
      sSet.add(m);
      sSet.add(san);
      meshToTarget.set(m, target);
      meshToTarget.set(san, target);
    }
    sanitizedTargets.set(target, sSet);
  }
  cached = { allowed, sanitizedTargets, meshToTarget };
  UNIT_MESH_INDEX.set(unitId, cached);
  return cached;
}

/** Exact target-to-mesh match; handles both raw glTF names and Three.js PropertyBinding-sanitized names (.001 -> 001). */
export function doesMeshMatchTarget(meshName: string, target: string, unitId?: string): boolean {
  if (!meshName || !target) return false;
  if (unitId) {
    const tSet = getUnitIndex(unitId)?.sanitizedTargets.get(target);
    if (tSet) return tSet.has(meshName) || tSet.has(sanitizeThreeName(meshName));
  }
  const san = sanitizeThreeName(meshName);
  const noInst = san.replace(/\d{3}(?:_\d+)?$/, "");
  const noSide = noInst.replace(/_(L|R|Left|Right)$/i, "");
  return noSide === target || noSide === `MedPhysio_${target}`;
}

/** Resolves a clicked GLB mesh name back to its exact curriculum target ID inside a unit.
 *  When preferTargets is supplied (e.g. current tier targets), matches within that list first. */
export function findTargetForMesh(
  meshName: string,
  unitId?: string,
  preferTargets?: readonly string[],
): string | undefined {
  if (!meshName || !unitId) return undefined;
  const idx = getUnitIndex(unitId);
  if (!idx) return undefined;
  const san = sanitizeThreeName(meshName);
  if (preferTargets) {
    for (const t of preferTargets) {
      const s = idx.sanitizedTargets.get(t);
      if (s && (s.has(meshName) || s.has(san))) return t;
    }
  }
  return idx.meshToTarget.get(meshName) ?? idx.meshToTarget.get(san);
}

/** Returns exact Set of allowed GLB mesh names (raw + Three.js sanitized) for whitelisted units. */
export function getAllowedMeshSetForUnit(unitId: string): Set<string> | undefined {
  return getUnitIndex(unitId)?.allowed;
}
