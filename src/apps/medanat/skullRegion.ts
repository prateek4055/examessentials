export type SkullDifficulty = "easy" | "medium" | "hard";

export type SkullCameraPreset = {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  note: string;
};

export type SkullLevel = {
  difficulty: SkullDifficulty;
  title: string;
  objective: string;
  groups: Array<{ title: string; parts: string[] }>;
  cameraPresetIds: string[];
};

export type SkullModule = {
  id: "bones" | "muscles" | "nerves" | "arteries" | "veins" | "organs";
  title: string;
  shortTitle: string;
  description: string;
  color: string;
  modelUrl?: string;
  contextModelUrl?: string;
  explorePath: string;
  levels: SkullLevel[];
};

export const SKULL_CAMERA_PRESETS: SkullCameraPreset[] = [
  { id: "anterior", label: "Anterior", position: [0, -7.2, 0.15], target: [0, 0.1, 0], note: "Face, orbit, nasal aperture and mandible" },
  { id: "lateral-left", label: "Left lateral", position: [6.6, -1.2, 0.15], target: [0, 0.1, 0], note: "Cranial vault, temporal region, TMJ and facial layers" },
  { id: "lateral-right", label: "Right lateral", position: [-6.6, -1.2, 0.15], target: [0, 0.1, 0], note: "Contralateral paired structures" },
  { id: "inferior", label: "Inferior base", position: [0, -0.6, 7.1], target: [0, 0, 0], note: "Cranial base foramina, palate and vessels" },
  { id: "superior", label: "Superior vault", position: [0, -0.5, -7.1], target: [0, 0.15, 0], note: "Calvaria, sutures and dural relationships" },
  { id: "medial", label: "Medial cut", position: [6.5, 0, 0.15], target: [0, 0.1, 0], note: "Nasal cavity, cranial fossae and brain relationships" },
  { id: "orbit", label: "Orbit close-up", position: [2.5, -6.1, 0.55], target: [0.7, 0.55, 0.25], note: "Extraocular muscles, orbital nerves and vessels" },
  { id: "oral", label: "Oral cavity", position: [0, -6.2, -0.85], target: [0, -0.7, 0.45], note: "Tongue, palate, teeth and salivary anatomy" },
];

export const SKULL_MODULES: SkullModule[] = [
  {
    id: "bones",
    title: "Bones of the skull",
    shortTitle: "Bones",
    description: "Cranial vault, facial skeleton, cranial base, ossicles and clinically important openings.",
    color: "#d79b43",
    modelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/explore/skull",
    levels: [
      {
        difficulty: "easy",
        title: "Major cranial and facial bones",
        objective: "Build a reliable external map of the skull before entering the cranial base.",
        groups: [
          { title: "Cranial bones", parts: ["Frontal bone", "Parietal bone", "Temporal bone", "Occipital bone"] },
          { title: "Facial framework", parts: ["Maxilla", "Zygomatic bone", "Nasal bone", "Mandible"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left", "lateral-right"],
      },
      {
        difficulty: "medium",
        title: "Deep facial and cranial-base bones",
        objective: "Recognise the bones that form the orbit, nasal cavity, palate and central cranial floor.",
        groups: [
          { title: "Cranial base", parts: ["Sphenoid bone", "Ethmoid bone"] },
          { title: "Deep facial bones", parts: ["Lacrimal bone", "Palatine bone", "Vomer", "Inferior nasal concha"] },
        ],
        cameraPresetIds: ["anterior", "inferior", "medial", "orbit"],
      },
      {
        difficulty: "hard",
        title: "Ossicles, sutures and foramina",
        objective: "Master small structures and the passageways used in clinical localisation.",
        groups: [
          { title: "Auditory ossicles", parts: ["Malleus", "Incus", "Stapes"] },
          { title: "Sutures", parts: ["Coronal suture", "Sagittal suture", "Lambdoid suture", "Squamous suture"] },
          { title: "Key openings", parts: ["Foramen magnum", "Optic canal", "Superior orbital fissure", "Foramen rotundum", "Foramen ovale", "Jugular foramen", "Carotid canal"] },
        ],
        cameraPresetIds: ["inferior", "superior", "medial", "orbit"],
      },
    ],
  },
  {
    id: "muscles",
    title: "Muscles of the head",
    shortTitle: "Muscles",
    description: "Mastication, facial expression, scalp, orbit, tongue and palate—without unrelated cervical muscles.",
    color: "#c94b48",
    modelUrl: "/models/medanat/skull/muscles.glb",
    contextModelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/explore/muscular-head-neck?region=skull",
    levels: [
      {
        difficulty: "easy",
        title: "Mastication and major facial muscles",
        objective: "Learn the muscles that move the jaw and the most recognisable muscles of facial expression.",
        groups: [
          { title: "Mastication", parts: ["Temporalis", "Masseter", "Medial pterygoid", "Lateral pterygoid"] },
          { title: "Major facial muscles", parts: ["Orbicularis oculi", "Orbicularis oris", "Buccinator", "Occipitofrontalis"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left", "lateral-right"],
      },
      {
        difficulty: "medium",
        title: "Facial expression by region",
        objective: "Organise facial muscles around the orbit, nose and mouth instead of memorising a flat list.",
        groups: [
          { title: "Orbit and brow", parts: ["Corrugator supercilii", "Procerus", "Depressor supercilii"] },
          { title: "Nose", parts: ["Nasalis", "Depressor septi nasi", "Levator labii superioris alaeque nasi"] },
          { title: "Mouth and cheek", parts: ["Zygomaticus major", "Zygomaticus minor", "Levator anguli oris", "Depressor anguli oris", "Depressor labii inferioris", "Mentalis", "Risorius"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left"],
      },
      {
        difficulty: "hard",
        title: "Orbit, tongue, palate and ear",
        objective: "Finish the deep functional groups used for eye movement, speech, swallowing and hearing.",
        groups: [
          { title: "Extraocular", parts: ["Superior rectus", "Inferior rectus", "Medial rectus", "Lateral rectus", "Superior oblique", "Inferior oblique", "Levator palpebrae superioris"] },
          { title: "Tongue", parts: ["Genioglossus", "Hyoglossus", "Styloglossus", "Palatoglossus", "Intrinsic muscles of tongue"] },
          { title: "Palate and middle ear", parts: ["Tensor veli palatini", "Levator veli palatini", "Tensor tympani", "Stapedius"] },
        ],
        cameraPresetIds: ["orbit", "oral", "medial"],
      },
    ],
  },
  {
    id: "nerves",
    title: "Nerves of the head",
    shortTitle: "Nerves",
    description: "Cranial nerves, sensory territories, motor branches and autonomic ganglia with the skull as transparent context.",
    color: "#e6bd34",
    modelUrl: "/models/medanat/skull/nerves.glb",
    contextModelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/explore/nervous-cranial?region=skull",
    levels: [
      {
        difficulty: "easy",
        title: "The twelve cranial nerves",
        objective: "Identify each cranial nerve by number, name and broad function.",
        groups: [{ title: "Cranial nerves", parts: ["Olfactory nerve (I)", "Optic nerve (II)", "Oculomotor nerve (III)", "Trochlear nerve (IV)", "Trigeminal nerve (V)", "Abducens nerve (VI)", "Facial nerve (VII)", "Vestibulocochlear nerve (VIII)", "Glossopharyngeal nerve (IX)", "Vagus nerve (X)", "Accessory nerve (XI)", "Hypoglossal nerve (XII)"] }],
        cameraPresetIds: ["inferior", "medial"],
      },
      {
        difficulty: "medium",
        title: "Major divisions and terminal branches",
        objective: "Follow the clinically tested branches that leave the skull and supply the face, orbit and oral cavity.",
        groups: [
          { title: "Trigeminal divisions", parts: ["Ophthalmic nerve (V1)", "Maxillary nerve (V2)", "Mandibular nerve (V3)", "Supraorbital nerve", "Infraorbital nerve", "Mental nerve", "Lingual nerve", "Inferior alveolar nerve"] },
          { title: "Facial nerve", parts: ["Temporal branch", "Zygomatic branch", "Buccal branch", "Marginal mandibular branch", "Cervical branch"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left", "orbit", "oral"],
      },
      {
        difficulty: "hard",
        title: "Ganglia and deep pathways",
        objective: "Connect deep cranial pathways with foramina, target organs and autonomic function.",
        groups: [
          { title: "Parasympathetic ganglia", parts: ["Ciliary ganglion", "Pterygopalatine ganglion", "Submandibular ganglion", "Otic ganglion"] },
          { title: "Deep sensory and motor pathways", parts: ["Trigeminal ganglion", "Chorda tympani", "Greater petrosal nerve", "Lesser petrosal nerve", "Nerve of pterygoid canal", "Cavernous sinus cranial nerves"] },
        ],
        cameraPresetIds: ["inferior", "medial", "orbit"],
      },
    ],
  },
  {
    id: "arteries",
    title: "Arteries of the head",
    shortTitle: "Arteries",
    description: "Cerebral, meningeal, orbital, facial and scalp supply with parent vessels shown only as faded context.",
    color: "#d93f45",
    modelUrl: "/models/medanat/skull/arteries.glb",
    contextModelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/explore/cardio-head-neck?region=skull&layer=arterial",
    levels: [
      {
        difficulty: "easy",
        title: "Primary routes to the head",
        objective: "Understand the carotid and vertebrobasilar routes before learning their branches.",
        groups: [
          { title: "Carotid routes", parts: ["Internal carotid artery", "External carotid artery", "Facial artery", "Maxillary artery", "Superficial temporal artery"] },
          { title: "Posterior circulation", parts: ["Vertebral artery", "Basilar artery", "Posterior cerebral artery"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left", "inferior"],
      },
      {
        difficulty: "medium",
        title: "Cerebral, meningeal and orbital supply",
        objective: "Relate intracranial territories and clinically vulnerable arteries to the skull base.",
        groups: [
          { title: "Cerebral", parts: ["Anterior cerebral artery", "Middle cerebral artery", "Posterior cerebral artery", "Anterior communicating artery", "Posterior communicating artery"] },
          { title: "Meninges and orbit", parts: ["Middle meningeal artery", "Ophthalmic artery", "Central retinal artery", "Lacrimal artery", "Supraorbital artery"] },
        ],
        cameraPresetIds: ["superior", "inferior", "medial", "orbit"],
      },
      {
        difficulty: "hard",
        title: "Deep facial and terminal branches",
        objective: "Trace named branches through the orbit, nasal cavity, palate, teeth, tongue and scalp.",
        groups: [
          { title: "Deep face", parts: ["Inferior alveolar artery", "Infraorbital artery", "Sphenopalatine artery", "Descending palatine artery", "Deep temporal arteries", "Masseteric artery", "Buccal artery"] },
          { title: "Surface and oral", parts: ["Angular artery", "Superior labial artery", "Inferior labial artery", "Lingual artery", "Occipital artery", "Posterior auricular artery"] },
        ],
        cameraPresetIds: ["lateral-left", "orbit", "oral", "medial"],
      },
    ],
  },
  {
    id: "veins",
    title: "Veins and dural sinuses",
    shortTitle: "Veins",
    description: "Superficial and deep drainage, emissary pathways and intracranial venous sinuses.",
    color: "#3c78c9",
    modelUrl: "/models/medanat/skull/veins.glb",
    contextModelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/explore/cardio-head-neck?region=skull&layer=venous",
    levels: [
      {
        difficulty: "easy",
        title: "Major superficial and deep drainage",
        objective: "Recognise the main venous routes from face and scalp.",
        groups: [{ title: "Major veins", parts: ["Facial vein", "Superficial temporal vein", "Retromandibular vein", "Maxillary vein", "Internal jugular vein"] }],
        cameraPresetIds: ["anterior", "lateral-left"],
      },
      {
        difficulty: "medium",
        title: "Dural venous sinuses",
        objective: "Map the major sinuses and their route toward the internal jugular vein.",
        groups: [{ title: "Dural sinuses", parts: ["Superior sagittal sinus", "Inferior sagittal sinus", "Straight sinus", "Transverse sinus", "Sigmoid sinus", "Cavernous sinus", "Superior petrosal sinus", "Inferior petrosal sinus"] }],
        cameraPresetIds: ["superior", "medial", "inferior"],
      },
      {
        difficulty: "hard",
        title: "Cerebral, orbital and emissary drainage",
        objective: "Understand routes through which infection and pressure can spread.",
        groups: [
          { title: "Cerebral and orbital", parts: ["Great cerebral vein", "Basal vein", "Superior ophthalmic vein", "Inferior ophthalmic vein", "Central retinal vein"] },
          { title: "Communicating channels", parts: ["Pterygoid venous plexus", "Diploic veins", "Emissary veins", "Sphenoparietal sinus"] },
        ],
        cameraPresetIds: ["orbit", "inferior", "medial"],
      },
    ],
  },
  {
    id: "organs",
    title: "Head organs and special senses",
    shortTitle: "Organs",
    description: "Complete regional anatomy of the brain, eye, ear, nose, oral cavity and associated glands.",
    color: "#6b63c7",
    modelUrl: "/models/medanat/skull/organs.glb",
    contextModelUrl: "/models/medanat/skull/bones.glb",
    explorePath: "/medanat/region/skull#organs",
    levels: [
      {
        difficulty: "easy",
        title: "Major organs and orientation",
        objective: "Identify each organ and its principal external divisions.",
        groups: [
          { title: "Brain", parts: ["Cerebrum", "Cerebellum", "Brainstem"] },
          { title: "Special senses", parts: ["Eye", "External ear", "Nose", "Tongue"] },
        ],
        cameraPresetIds: ["anterior", "lateral-left", "medial"],
      },
      {
        difficulty: "medium",
        title: "Internal compartments",
        objective: "Learn the major subdivisions that explain function and common clinical findings.",
        groups: [
          { title: "Brain divisions", parts: ["Cerebral lobes", "Diencephalon", "Ventricular system", "Cerebellar hemispheres"] },
          { title: "Eye, ear and nose", parts: ["Fibrous, vascular and neural coats of eye", "Middle ear", "Inner ear", "Nasal cavity", "Paranasal sinuses"] },
        ],
        cameraPresetIds: ["medial", "orbit", "inferior"],
      },
      {
        difficulty: "hard",
        title: "Functional micro-regions and relations",
        objective: "Connect internal anatomy to pathways, spaces, membranes and regional clinical anatomy.",
        groups: [
          { title: "Brain detail", parts: ["Basal nuclei", "Limbic structures", "Major white-matter tracts", "Meninges and cisterns"] },
          { title: "Special-sense detail", parts: ["Extraocular apparatus", "Cochlea", "Vestibular apparatus", "Olfactory region", "Lacrimal apparatus", "Major salivary glands"] },
        ],
        cameraPresetIds: ["medial", "orbit", "oral", "inferior"],
      },
    ],
  },
];

export const skullPartCount = (module: SkullModule, difficulty?: SkullDifficulty) =>
  module.levels
    .filter((level) => !difficulty || level.difficulty === difficulty)
    .flatMap((level) => level.groups)
    .reduce((total, group) => total + group.parts.length, 0);

