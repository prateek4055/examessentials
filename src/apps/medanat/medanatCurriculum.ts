export type QuizMode = "type" | "find" | "test";
import { evaluateUnlockedBadges } from "./medanatBadges";

export type DifficultyTier = "easy" | "medium" | "hard";

export type QuizQuestion = {
  target: string;
  answer: string;
  aliases: string[];
  clue: string;
};

export type TierPack = {
  label: "Easy" | "Medium" | "Hard";
  subtitle: string;
  questions: QuizQuestion[];
};

export type StoryHook = {
  lead: string;
  subtext: string;
  checkQuestion: string;
  options: [string, string];
  correctIndex: 0 | 1;
  explanation: string;
};

export type VivaQuestion = {
  prompt: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  rationale: string;
};

export type ClinicalPearl = {
  title: string;
  note: string;
};

export type AnatomyUnit = {
  id: string;
  title: string;
  system: string;
  systemColor: string;
  level: number;
  levelLabel: string;
  difficulty: "Easy" | "Medium" | "Hard";
  free: boolean;
  modelUrl: string;
  ghostSkeletonUrl?: string;
  explorePath: string;
  storyHook?: StoryHook;
  clinicalPearls?: ClinicalPearl[];
  vivaQuestions?: VivaQuestion[];
  questions: QuizQuestion[];
  tiers?: Partial<Record<DifficultyTier, TierPack>>;
};

export const ANATOMY_UNITS: AnatomyUnit[] = [
  {
    id: "skull",
    title: "Skull",
    system: "Skeletal",
    systemColor: "#f7a21a",
    level: 1,
    levelLabel: "Level 1 · Skeletal",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull",
    storyHook: {
      lead: "Put your palm on your forehead and slide it back over the top of your head. It feels like one helmet — it's actually interlocking bones locked by zigzag sutures.",
      subtext: "Your skull has 22 bones in total. Master the major cranial vault & facial bones first, then unlock the deep orbit and ear ossicles.",
      checkQuestion: "Open and close your mouth. Of all the skull bones, which one moves at a true synovial joint?",
      options: ["Mandible", "Maxilla"],
      correctIndex: 0,
      explanation: "The mandible (lower jaw) articulates at the temporomandibular joint (TMJ) — the only freely mobile skull bone.",
    },
    clinicalPearls: [
      { title: "Pterion & Epidural Hematoma", note: "Where frontal, parietal, temporal, and sphenoid meet, the bone is thin — trauma here can lacerate the middle meningeal artery." },
      { title: "Nasal & Zygomatic Fractures", note: "Zygomatic arch fractures can trap the temporalis or cause infraorbital nerve paresthesia; Le Fort patterns classify maxillary fractures." },
      { title: "Foramen Magnum (Occipital)", note: "Transmits the brainstem/spinal cord, vertebral arteries, and spinal accessory nerve (CN XI)." },
    ],
    vivaQuestions: [
      {
        prompt: "A blow to the pterion risks lacerating which vessel, causing an epidural hematoma?",
        options: ["Middle meningeal artery", "Internal jugular vein", "Facial artery"],
        correctIndex: 0,
        rationale: "The anterior division of the middle meningeal artery runs directly beneath the thin pterion.",
      },
      {
        prompt: "Which skull bone forms the posterior cranial fossa around the foramen magnum?",
        options: ["Temporal bone", "Occipital bone", "Sphenoid bone"],
        correctIndex: 1,
        rationale: "The occipital bone surrounds the foramen magnum and articulates with C1 (atlas) via occipital condyles.",
      },
    ],
    questions: [
      { target: "Frontal_Bone", answer: "frontal bone", aliases: ["frontal"], clue: "Forms the forehead and superior orbital margins" },
      { target: "Parietal_Bone", answer: "parietal bone", aliases: ["parietal"], clue: "Forms the superior and lateral sides of the cranium" },
      { target: "Temporal_Bone", answer: "temporal bone", aliases: ["temporal"], clue: "Houses the ear canal and middle/inner ear structures" },
      { target: "Occipital_Bone", answer: "occipital bone", aliases: ["occipital"], clue: "Posterior cranial base surrounding the foramen magnum" },
      { target: "Nasal_Bone", answer: "nasal bone", aliases: ["nasal"], clue: "Paired small oblong bones forming the bridge of the nose" },
      { target: "Zygomatic_Bone", answer: "zygomatic bone", aliases: ["zygomatic", "cheekbone", "cheek bone"], clue: "The cheekbone forming the lateral orbital rim" },
      { target: "Maxilla", answer: "maxilla", aliases: ["maxillary bone"], clue: "Forms the upper jaw and central facial skeleton" },
      { target: "Mandible", answer: "mandible", aliases: ["lower jaw", "jaw bone"], clue: "The largest, strongest bone of the face forming the lower jaw" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "8 touchable cranial & facial bones",
        questions: [
          { target: "Frontal_Bone", answer: "frontal bone", aliases: ["frontal"], clue: "Forms the forehead and superior orbital margins" },
          { target: "Parietal_Bone", answer: "parietal bone", aliases: ["parietal"], clue: "Forms the superior and lateral sides of the cranium" },
          { target: "Temporal_Bone", answer: "temporal bone", aliases: ["temporal"], clue: "Houses the ear canal and middle/inner ear structures" },
          { target: "Occipital_Bone", answer: "occipital bone", aliases: ["occipital"], clue: "Posterior cranial base surrounding the foramen magnum" },
          { target: "Nasal_Bone", answer: "nasal bone", aliases: ["nasal"], clue: "Paired small oblong bones forming the bridge of the nose" },
          { target: "Zygomatic_Bone", answer: "zygomatic bone", aliases: ["zygomatic", "cheekbone", "cheek bone"], clue: "The cheekbone forming the lateral orbital rim" },
          { target: "Maxilla", answer: "maxilla", aliases: ["maxillary bone"], clue: "Forms the upper jaw and central facial skeleton" },
          { target: "Mandible", answer: "mandible", aliases: ["lower jaw", "jaw bone"], clue: "The largest, strongest bone of the face forming the lower jaw" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "6 deep & hidden skull bones",
        questions: [
          { target: "Sphenoid_Bone", answer: "sphenoid bone", aliases: ["sphenoid"], clue: "Butterfly-shaped keystone bone of the cranial floor" },
          { target: "Ethmoid_Bone", answer: "ethmoid bone", aliases: ["ethmoid"], clue: "Spongy bone between the orbits forming the nasal roof" },
          { target: "Lacrimal_Bone", answer: "lacrimal bone", aliases: ["lacrimal"], clue: "Smallest facial bone at the medial orbital wall" },
          { target: "Palatine_Bone", answer: "palatine bone", aliases: ["palatine"], clue: "L-shaped bone forming the posterior hard palate" },
          { target: "Vomer", answer: "vomer", aliases: [], clue: "Plow-shaped bone forming the inferior nasal septum" },
          { target: "Inferior_Nasal_Concha_Bone", answer: "inferior nasal concha", aliases: ["nasal concha", "concha"], clue: "Scroll-shaped bone along the lateral nasal wall" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Ear ossicles, hyoid & dentition",
        questions: [
          { target: "Malleus", answer: "malleus", aliases: ["hammer"], clue: "Hammer-shaped outer auditory ossicle attached to eardrum" },
          { target: "Incus", answer: "incus", aliases: ["anvil"], clue: "Anvil-shaped middle auditory ossicle" },
          { target: "Stapes", answer: "stapes", aliases: ["stirrup"], clue: "Smallest bone in the human body, stirrup-shaped" },
          { target: "Hyoid_Bone", answer: "hyoid bone", aliases: ["hyoid"], clue: "U-shaped bone suspended below mandible anchoring the tongue" },
          { target: "Maxillary_Central_Incisor_Tooth", answer: "central incisor", aliases: ["incisor"], clue: "Chisel-shaped anterior tooth for cutting food" },
          { target: "Maxillary_Canine_Tooth", answer: "canine tooth", aliases: ["canine"], clue: "Longest-rooted pointed corner tooth for tearing" },
          { target: "Mandibular_First_Molar_Tooth", answer: "first molar", aliases: ["molar"], clue: "Broad multi-cusped posterior grinding tooth" },
        ],
      },
    },
  },
  {
    id: "skull-muscles",
    title: "Skull & Face Muscles",
    system: "Muscular",
    systemColor: "#df3a22",
    level: 3,
    levelLabel: "Level 3 · Skull Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/head-and-neck.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-muscles",
    storyHook: {
      lead: "Raise your eyebrows, squint your eyes, clench your jaw, and smile. Every expression and bite is driven by two distinct muscle groups on the skull.",
      subtext: "Facial expression muscles (CN VII) insert into skin; muscles of mastication (CN V3) insert onto the mandible.",
      checkQuestion: "Which cranial nerve innervates the muscles of facial expression (frontalis, orbicularis oculi, buccinator)?",
      options: ["Facial nerve (CN VII)", "Trigeminal nerve (CN V3)"],
      correctIndex: 0,
      explanation: "CN VII supplies all muscles of facial expression; CN V3 (mandibular) supplies the muscles of mastication.",
    },
    clinicalPearls: [
      { title: "Bell's Palsy (LMN CN VII)", note: "Causes ipsilateral paralysis of both upper (frontalis) and lower face, inability to close the eye (orbicularis oculi), and food pocketing (buccinator)." },
      { title: "Temporalis & Masseter", note: "Both elevate the mandible to close the jaw; temporalis also retracts it." },
    ],
    vivaQuestions: [
      {
        prompt: "Which nerve supplies the Masseter and Temporalis muscles?",
        options: ["Mandibular nerve (CN V3)", "Facial nerve (CN VII)", "Hypoglossal nerve (CN XII)"],
        correctIndex: 0,
        rationale: "All four muscles of mastication (masseter, temporalis, medial & lateral pterygoids) are innervated by CN V3.",
      },
      {
        prompt: "Inability to keep food out of the cheek while chewing suggests weakness of which muscle?",
        options: ["Bucinator", "Frontalis", "Mentalis"],
        correctIndex: 0,
        rationale: "The buccinator compresses the cheek against the teeth during mastication (supplied by CN VII).",
      },
    ],
    questions: [
      { target: "Frontalis_Muscle", answer: "frontalis", aliases: ["frontalis muscle"], clue: "Raises the eyebrows and wrinkles the forehead (CN VII)" },
      { target: "Temporalis_Muscle", answer: "temporalis", aliases: ["temporalis muscle"], clue: "Fan-shaped mastication muscle elevating and retracting the mandible (CN V3)" },
      { target: "Orbicularis_Oculi", answer: "orbicularis oculi", aliases: [], clue: "Sphincter muscle closing the eyelids tightly and blinking (CN VII)" },
      { target: "Orbicularis_Oris", answer: "orbicularis oris", aliases: [], clue: "Circular muscle puckering and closing the lips (CN VII)" },
      { target: "Masseter", answer: "masseter", aliases: ["masseter muscle"], clue: "Powerful quadrilateral jaw closer elevating the mandible (CN V3)" },
      { target: "Zygomaticus_Major", answer: "zygomaticus major", aliases: ["zygomaticus"], clue: "Draws the angle of the mouth superolaterally when smiling (CN VII)" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "7 major facial & scalp muscles",
        questions: [
          { target: "Frontalis_Muscle", answer: "frontalis", aliases: ["frontalis muscle"], clue: "Raises the eyebrows and wrinkles the forehead (CN VII)" },
          { target: "Occipitalis_Muscle", answer: "occipitalis", aliases: ["occipitalis muscle"], clue: "Draws the scalp posteriorly via epicranial aponeurosis (CN VII)" },
          { target: "Temporalis_Muscle", answer: "temporalis", aliases: ["temporalis muscle"], clue: "Fan-shaped mastication muscle elevating and retracting the mandible (CN V3)" },
          { target: "Orbicularis_Oculi", answer: "orbicularis oculi", aliases: [], clue: "Sphincter muscle closing the eyelids tightly and blinking (CN VII)" },
          { target: "Orbicularis_Oris", answer: "orbicularis oris", aliases: [], clue: "Circular muscle puckering and closing the lips (CN VII)" },
          { target: "Masseter", answer: "masseter", aliases: ["masseter muscle"], clue: "Powerful quadrilateral jaw closer elevating the mandible (CN V3)" },
          { target: "Zygomaticus_Major", answer: "zygomaticus major", aliases: ["zygomaticus"], clue: "Draws the angle of the mouth superolaterally when smiling (CN VII)" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Buccinator, smile, chin & suprahyoid muscles",
        questions: [
          { target: "Bucinator", answer: "buccinator", aliases: ["bucinator"], clue: "Compresses the cheek against the molar teeth while chewing" },
          { target: "Mentalis_Muscle", answer: "mentalis", aliases: ["mentalis muscle"], clue: "Elevates and protrudes the lower lip, wrinkling the chin" },
          { target: "Corrugator_Supercilii", answer: "corrugator supercilii", aliases: [], clue: "Draws eyebrows medially and downward when frowning" },
          { target: "Depressor_Anguli_Oris", answer: "depressor anguli oris", aliases: [], clue: "Pulls the corner of the mouth downward" },
          { target: "Procerus_Muscle", answer: "procerus", aliases: ["procerus muscle"], clue: "Draws medial eyebrow down, creating transverse nasal bridge wrinkles" },
          { target: "Risorius_Muscle", answer: "risorius", aliases: ["risorius muscle"], clue: "Draws mouth angle laterally during a grin or grimace (CN VII)" },
          { target: "Anterior_Belly_of_Digastric_Muscle", answer: "anterior belly of digastric", aliases: ["digastric"], clue: "Depresses the mandible and elevates the hyoid bone" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Pterygoids, tongue, extraocular & middle ear",
        questions: [
          { target: "Medial_Pterygoid_Muscle", answer: "medial pterygoid", aliases: ["deep head of medial pterygoid muscle"], clue: "Elevates the mandible and assists in side-to-side grinding" },
          { target: "Lateral_Pterygoid_Muscle", answer: "lateral pterygoid", aliases: ["inferior head of lateral pterygoid muscle"], clue: "Only mastication muscle that opens (depresses) and protrudes the mandible" },
          { target: "Genioglossus_Muscle", answer: "genioglossus", aliases: ["genioglossus muscle"], clue: "Protrudes the tongue; tested by asking the patient to stick out their tongue (CN XII)" },
          { target: "Mylohyoid_Muscle", answer: "mylohyoid", aliases: ["mylohyoid muscle"], clue: "Forms the muscular floor of the oral cavity" },
          { target: "Lateral_Rectus_Muscle", answer: "lateral rectus", aliases: ["lateral rectus muscle"], clue: "Abducts the eye; exclusively innervated by Abducens nerve (CN VI)" },
          { target: "Superior_Oblique_Muscle", answer: "superior oblique", aliases: ["superior oblique muscle"], clue: "Intorts and depresses eye in adduction via trochlea (CN IV)" },
          { target: "Stapedius_Muscle", answer: "stapedius", aliases: ["stapedius muscle"], clue: "Smallest skeletal muscle; dampens stapes vibration (CN VII)" },
        ],
      },
    },
  },
  {
    id: "skull-nerves",
    title: "Cranial Nerves & Head",
    system: "Nervous",
    systemColor: "#7247f5",
    level: 4,
    levelLabel: "Level 4 · Skull Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/skull/nerves.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-nerves",
    storyHook: {
      lead: "Twelve pairs of cranial nerves exit the skull base through tiny foramina to carry sight, smell, facial sensation, expression, hearing, and swallow.",
      subtext: "Trace each nerve from the brainstem through its bony exit.",
      checkQuestion: "Which cranial nerve carries general sensation from the face via V1, V2, and V3?",
      options: ["Trigeminal nerve (CN V)", "Facial nerve (CN VII)"],
      correctIndex: 0,
      explanation: "CN V (Trigeminal) provides facial sensation via ophthalmic (V1), maxillary (V2), and mandibular (V3) divisions.",
    },
    clinicalPearls: [
      { title: "Corneal Blink Reflex", note: "Afferent limb = V1 (Nasociliary); Efferent limb = CN VII (Orbicularis oculi)." },
      { title: "CN VI Palsy", note: "Long intracranial course makes the Abducens nerve vulnerable to raised ICP, causing lateral rectus palsy (medial strabismus)." },
    ],
    vivaQuestions: [
      {
        prompt: "Which cranial nerve is purely sensory for vision and exits via the optic canal?",
        options: ["Optic nerve (CN II)", "Oculomotor nerve (CN III)", "Trochlear nerve (CN IV)"],
        correctIndex: 0,
        rationale: "CN II exits the orbit through the optic canal alongside the ophthalmic artery.",
      },
      {
        prompt: "A lesion of the Abducens nerve (CN VI) prevents which eye movement?",
        options: ["Abduction (lateral gaze)", "Adduction", "Elevation"],
        correctIndex: 0,
        rationale: "CN VI innervates the lateral rectus muscle, which abducts the eye.",
      },
    ],
    questions: [
      { target: "Optic_Nerve", answer: "optic nerve", aliases: ["cn ii", "cn 2"], clue: "CN II — transmits visual signals from retina via the optic canal" },
      { target: "Trigeminal_Ganglion", answer: "trigeminal ganglion", aliases: ["gasserian ganglion", "semilunar ganglion"], clue: "Sensory ganglion of CN V (trigeminal nerve) giving rise to V1, V2, and V3" },
      { target: "Facial_Nerve", answer: "facial nerve", aliases: ["cn vii", "cn 7"], clue: "CN VII — exits internal acoustic meatus and stylomastoid foramen to supply facial expression muscles" },
      { target: "Vestibulocochlear_Nerve", answer: "vestibulocochlear nerve", aliases: ["cn viii", "cn 8"], clue: "CN VIII — hearing and balance through the internal acoustic meatus" },
      { target: "Abducens_Nerve", answer: "abducens nerve", aliases: ["cn vi", "cn 6"], clue: "CN VI — innervates the lateral rectus muscle to abduct the eye" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 core cranial nerves & relays",
        questions: [
          { target: "Olfactory_Bulb", answer: "olfactory bulb", aliases: [], clue: "Paired forebrain relay sitting on the cribriform plate receiving olfactory nerve (CN I) axons" },
          { target: "Optic_Nerve", answer: "optic nerve", aliases: ["cn ii", "cn 2"], clue: "CN II — transmits visual signals from retina via the optic canal" },
          { target: "Trigeminal_Ganglion", answer: "trigeminal ganglion", aliases: ["gasserian ganglion", "semilunar ganglion"], clue: "Sensory ganglion of CN V (trigeminal nerve) giving rise to V1, V2, and V3" },
          { target: "Facial_Nerve", answer: "facial nerve", aliases: ["cn vii", "cn 7"], clue: "CN VII — innervates muscles of facial expression" },
          { target: "Vestibulocochlear_Nerve", answer: "vestibulocochlear nerve", aliases: ["cn viii", "cn 8"], clue: "CN VIII — hearing and balance through the internal acoustic meatus" },
          { target: "Abducens_Nerve", answer: "abducens nerve", aliases: ["cn vi", "cn 6"], clue: "CN VI — innervates the lateral rectus muscle to abduct the eye" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Oculomotor, glossopharyngeal, vagus & accessory",
        questions: [
          { target: "Oculomotor_Nerve", answer: "oculomotor nerve", aliases: ["cn iii", "cn 3"], clue: "CN III — supplies most extraocular muscles and parasympathetic pupillary constriction" },
          { target: "Supratrochlear_Nerve", answer: "supratrochlear nerve", aliases: [], clue: "V1 branch innervating medial forehead and upper eyelid" },
          { target: "Glossopharyngeal_Nerve", answer: "glossopharyngeal nerve", aliases: ["cn ix", "cn 9"], clue: "CN IX — sensory limb of gag reflex, stylopharyngeus motor, and posterior 1/3 tongue taste" },
          { target: "Auricular_Branch_of_Vagus_Nerve", answer: "auricular branch of vagus nerve", aliases: ["arnolds nerve", "arnold nerve"], clue: "CN X cutaneous branch (Arnold's nerve) innervating external acoustic meatus and tympanic membrane" },
          { target: "Accessory_Nerve", answer: "accessory nerve", aliases: ["cn xi", "cn 11"], clue: "CN XI — motor supply to sternocleidomastoid and trapezius" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Cranial ganglia, chorda tympani & hypoglossal",
        questions: [
          { target: "Ciliary_Ganglion", answer: "ciliary ganglion", aliases: [], clue: "Parasympathetic orbital ganglion synapsing CN III fibers for pupil constriction" },
          { target: "Chorda_Tympani", answer: "chorda tympani", aliases: [], clue: "CN VII branch carrying taste from anterior 2/3 of tongue" },
          { target: "Auriculotemporal_Nerve", answer: "auriculotemporal nerve", aliases: [], clue: "CN V3 branch carrying parotid secretomotor fibers and temple sensation" },
          { target: "Anterior_Ethmoidal_Nerve", answer: "anterior ethmoidal nerve", aliases: [], clue: "CN V1 branch supplying nasal cavity and nasal tip" },
          { target: "Buccal_Nerve", answer: "buccal nerve", aliases: [], clue: "CN V3 sensory branch to cheek mucosa (distinct from motor buccal CN VII)" },
          { target: "Hypoglossal_Nerve", answer: "hypoglossal nerve", aliases: ["cn xii", "cn 12"], clue: "CN XII — motor supply to intrinsic and extrinsic tongue muscles (except palatoglossus)" },
        ],
      },
    },
  },
  {
    id: "skull-arteries",
    title: "Head & Brain Arteries",
    system: "Cardiovascular",
    systemColor: "#df2941",
    level: 5,
    levelLabel: "Level 5 · Skull Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/skull/arteries.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-arteries",
    storyHook: {
      lead: "Your brain consumes ~20% of your body's oxygen. Dual carotid and vertebrobasilar highways ascend into the skull to form the Circle of Willis.",
      subtext: "External carotid branches supply the face and scalp; internal carotid & basilar branches perfuse the brain.",
      checkQuestion: "Which artery is classically lacerated by a fracture at the pterion?",
      options: ["Middle meningeal artery", "Facial artery"],
      correctIndex: 0,
      explanation: "The middle meningeal artery (branch of maxillary artery) enters via foramen spinosum and runs beneath the pterion.",
    },
    clinicalPearls: [
      { title: "MCA Stroke Territory", note: "Occlusion of the middle cerebral artery causes contralateral face/arm weakness and aphasia (dominant hemisphere)." },
      { title: "Dangerous Triangle of the Face", note: "Facial vessels communicate with the ophthalmic vein and cavernous sinus, risking septic thrombosis." },
    ],
    vivaQuestions: [
      {
        prompt: "Which artery ascends through the carotid canal to supply the anterior and middle cerebral arteries?",
        options: ["Internal carotid artery", "External carotid artery", "Middle meningeal artery"],
        correctIndex: 0,
        rationale: "The internal carotid artery enters the skull via the carotid canal and bifurcates into ACA and MCA.",
      },
    ],
    questions: [
      { target: "External_Carotid_Artery", answer: "external carotid artery", aliases: ["external carotid"], clue: "Supplies the face, scalp, and neck structures outside the cranium" },
      { target: "Facial_Artery", answer: "facial artery", aliases: [], clue: "Tortuous branch of external carotid pulsing at the inferior mandible border" },
      { target: "Middle_Meningeal_Artery", answer: "middle meningeal artery", aliases: [], clue: "Runs beneath the pterion; rupture produces an epidural hematoma" },
      { target: "Middle_Cerebral_Artery", answer: "middle cerebral artery", aliases: ["mca"], clue: "Largest terminal branch of ICA supplying lateral cerebral cortex" },
      { target: "Basilar_Artery", answer: "basilar artery", aliases: [], clue: "Formed by union of vertebral arteries along the ventral pons" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 essential head & cerebral arteries",
        questions: [
          { target: "External_Carotid_Artery", answer: "external carotid artery", aliases: ["external carotid"], clue: "Supplies the face, scalp, and neck structures outside the cranium" },
          { target: "Facial_Artery", answer: "facial artery", aliases: [], clue: "Tortuous branch of external carotid pulsing at the inferior mandible border" },
          { target: "Middle_Meningeal_Artery", answer: "middle meningeal artery", aliases: [], clue: "Runs beneath the pterion; rupture produces an epidural hematoma" },
          { target: "Superficial_Temporal_Artery", answer: "superficial temporal artery", aliases: [], clue: "Palpable terminal branch of ECA biopsied in giant cell arteritis" },
          { target: "Middle_Cerebral_Artery", answer: "middle cerebral artery", aliases: ["mca"], clue: "Largest terminal branch of ICA supplying lateral cerebral cortex" },
          { target: "Basilar_Artery", answer: "basilar artery", aliases: [], clue: "Formed by union of vertebral arteries along the ventral pons" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Circle of Willis, maxillary & scalp arteries",
        questions: [
          { target: "Anterior_Cerebral_Artery", answer: "anterior cerebral artery", aliases: ["aca"], clue: "Supplies medial frontal and parietal lobes (lower limb motor cortex)" },
          { target: "Posterior_Cerebral_Artery", answer: "posterior cerebral artery", aliases: ["pca"], clue: "Supplies occipital lobe (visual cortex) and inferior temporal lobe" },
          { target: "Maxillary_Artery", answer: "maxillary artery", aliases: [], clue: "Deep terminal branch of external carotid giving off middle meningeal artery" },
          { target: "Ophthalmic_Artery", answer: "ophthalmic artery", aliases: [], clue: "First major ICA branch entering the orbit via the optic canal" },
          { target: "Lingual_Artery", answer: "lingual artery", aliases: [], clue: "External carotid branch supplying the tongue and floor of mouth" },
          { target: "Occipital_Artery", answer: "occipital artery", aliases: [], clue: "Posterior external carotid branch supplying the occipital scalp" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Communicating, ethmoidal & cerebellar branches",
        questions: [
          { target: "Anterior_Communicating_Artery", answer: "anterior communicating artery", aliases: ["acom"], clue: "Bridges left and right ACAs; most common site of berry aneurysm" },
          { target: "Anterior_Inferior_Cerebellar_Artery", answer: "anterior inferior cerebellar artery", aliases: ["aica"], clue: "Basilar branch supplying lateral pons and anterior cerebellum" },
          { target: "Ascending_Pharyngeal_Artery", answer: "ascending pharyngeal artery", aliases: [], clue: "Smallest medial branch of external carotid ascending along pharynx" },
          { target: "Anterior_Ethmoidal_Artery", answer: "anterior ethmoidal artery", aliases: [], clue: "Ophthalmic branch contributing to Kiesselbach's plexus (epistaxis)" },
          { target: "Angular_Artery", answer: "angular artery", aliases: [], clue: "Terminal facial artery beside medial eye angle anastomosing with ICA" },
        ],
      },
    },
  },
  {
    id: "skull-veins",
    title: "Dural Sinuses & Veins",
    system: "Cardiovascular",
    systemColor: "#2563eb",
    level: 5,
    levelLabel: "Level 5 · Skull Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/skull/veins.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-veins",
    storyHook: {
      lead: "Unlike typical veins with valves, the brain drains into rigid endothelial channels tucked between layers of dura mater — the dural venous sinuses.",
      subtext: "Blood collects into the confluence of sinuses and exits the skull through the jugular foramen.",
      checkQuestion: "Which dural venous sinus surrounds the pituitary fossa and transmits CN III, IV, V1, V2, and VI?",
      options: ["Cavernous sinus", "Superior sagittal sinus"],
      correctIndex: 0,
      explanation: "The cavernous sinus sits lateral to the sella turcica and houses the ICA and cranial nerves III, IV, V1, V2, and VI.",
    },
    clinicalPearls: [
      { title: "Subdural Hematoma", note: "Tearing of bridging veins entering the superior sagittal sinus causes a crescent-shaped subdural bleed." },
    ],
    vivaQuestions: [
      {
        prompt: "Which large vein exits the jugular foramen as the continuation of the sigmoid sinus?",
        options: ["Internal jugular vein", "Facial vein", "Angular vein"],
        correctIndex: 0,
        rationale: "The sigmoid sinus passes through the jugular foramen to become the internal jugular vein.",
      },
    ],
    questions: [
      { target: "Superior_Sagittal_Sinus", answer: "superior sagittal sinus", aliases: [], clue: "Midline dural sinus running along the attached falx cerebri" },
      { target: "Cavernous_Sinus", answer: "cavernous sinus", aliases: [], clue: "Paired venous plexus lateral to sella turcica housing ICA & CN VI" },
      { target: "Transverse_Sinus", answer: "transverse sinus", aliases: [], clue: "Carries venous blood laterally from the confluence of sinuses" },
      { target: "Sigmoid_Sinus", answer: "sigmoid sinus", aliases: [], clue: "S-shaped continuation of transverse sinus draining to jugular foramen" },
      { target: "Internal_Jugular_Vein", answer: "internal jugular vein", aliases: ["ijv"], clue: "Primary venous drainage of the brain exiting the jugular foramen" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary dural sinuses & IJV",
        questions: [
          { target: "Superior_Sagittal_Sinus", answer: "superior sagittal sinus", aliases: [], clue: "Midline dural sinus running along the attached falx cerebri" },
          { target: "Cavernous_Sinus", answer: "cavernous sinus", aliases: [], clue: "Paired venous plexus lateral to sella turcica housing ICA & CN VI" },
          { target: "Transverse_Sinus", answer: "transverse sinus", aliases: [], clue: "Carries venous blood laterally from the confluence of sinuses" },
          { target: "Sigmoid_Sinus", answer: "sigmoid sinus", aliases: [], clue: "S-shaped continuation of transverse sinus draining to jugular foramen" },
          { target: "Internal_Jugular_Vein", answer: "internal jugular vein", aliases: ["ijv"], clue: "Primary venous drainage of the brain exiting the jugular foramen" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Facial, angular & deep cerebral veins",
        questions: [
          { target: "Facial_Vein", answer: "facial vein", aliases: [], clue: "Major facial vein communicating via angular and ophthalmic veins with cavernous sinus; contains variable regional valves" },
          { target: "Angular_Vein", answer: "angular vein", aliases: [], clue: "Formed at medial eye corner; connects facial vein to superior ophthalmic vein" },
          { target: "Straight_Sinus", answer: "straight sinus", aliases: [], clue: "Runs along junction of falx cerebri and tentorium cerebelli" },
          { target: "Great_Cerebral_Vein", answer: "great cerebral vein", aliases: ["vein of galen"], clue: "Short midline vein (of Galen) joining inferior sagittal sinus" },
          { target: "Pterygoid_Venous_Plexus", answer: "pterygoid venous plexus", aliases: [], clue: "Infratemporal venous network communicating with cavernous sinus via emissary veins" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Petrosal, ophthalmic & deep veins",
        questions: [
          { target: "Superior_Petrosal_Sinus", answer: "superior petrosal sinus", aliases: [], clue: "Drains cavernous sinus into transverse sinus along petrous ridge" },
          { target: "Inferior_Petrosal_Sinus", answer: "inferior petrosal sinus", aliases: [], clue: "Drains cavernous sinus directly into internal jugular vein" },
          { target: "Superior_Ophthalmic_Vein", answer: "superior ophthalmic vein", aliases: [], clue: "Drains orbit directly into cavernous sinus (infection pathway)" },
          { target: "Retromandibular_Vein", answer: "retromandibular vein", aliases: ["anterior division of retromandibular vein"], clue: "Descends within the parotid gland lateral to external carotid artery" },
          { target: "Basal_Vein", answer: "basal vein", aliases: ["basal vein of rosenthal"], clue: "Deep cerebral vein curving around midbrain to great cerebral vein" },
          { target: "Occipital_Sinus", answer: "occipital sinus", aliases: [], clue: "Smallest dural sinus along internal occipital crest" },
        ],
      },
    },
  },
  {
    id: "skull-organs",
    title: "Brain — Lobes, Deep Nuclei & Stem",
    system: "Nervous",
    systemColor: "#9333ea",
    level: 6,
    levelLabel: "Level 6 · Skull Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/central-nervous-system.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-organs",
    storyHook: {
      lead: "Inside the cranial vault sits the 1.4 kg command center — folded cerebral lobes, white-matter tracts, fluid-filled ventricles, deep limbic circuits, cerebellum, and brainstem.",
      subtext: "Master the cerebral cortex lobes and major commissures first, then explore the thalamus, basal ganglia, ventricles, and brainstem.",
      checkQuestion: "Which cerebral lobe houses the primary visual cortex along the calcarine sulcus?",
      options: ["Occipital lobe", "Temporal lobe"],
      correctIndex: 0,
      explanation: "The occipital lobe processes visual information; the temporal lobe processes audition and memory.",
    },
    clinicalPearls: [
      { title: "Hippocampus & Memory", note: "Bilateral hippocampal damage (or thiamine deficiency in Wernicke-Korsakoff) causes severe anterograde amnesia." },
      { title: "Caudate, Substantia & Ventricles", note: "Caudate atrophy in Huntington disease widens the frontal horns of the lateral ventricles ('boxcar ventricles')." },
    ],
    vivaQuestions: [
      {
        prompt: "Which thick white-matter commissure bridges the left and right cerebral hemispheres?",
        options: ["Corpus callosum", "Cingulate gyrus", "Vermis"],
        correctIndex: 0,
        rationale: "The corpus callosum is the largest commissural tract coordinating both hemispheres.",
      },
      {
        prompt: "Damage to which cerebellar midline structure causes truncal ataxia (wide-based staggering gait)?",
        options: ["Vermis of cerebellum", "Hippocampus", "Amygdala"],
        correctIndex: 0,
        rationale: "The cerebellar vermis coordinates axial/truncal posture and proximal gait stability.",
      },
    ],
    questions: [
      { target: "Frontal_Lobe", answer: "frontal lobe", aliases: [], clue: "Executive function, personality, Broca area, and primary motor cortex" },
      { target: "Parietal_Lobe", answer: "parietal lobe", aliases: [], clue: "Primary somatosensory cortex and spatial body orientation" },
      { target: "Temporal_Lobe", answer: "temporal lobe", aliases: [], clue: "Auditory cortex, Wernicke language comprehension, and memory" },
      { target: "Occipital_Lobe", answer: "occipital lobe", aliases: [], clue: "Posterior lobe housing the primary visual cortex" },
      { target: "Corpus_Callosum", answer: "corpus callosum", aliases: [], clue: "Massive white-matter arch bridging left and right cerebral hemispheres" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "8 major lobes, gyri, cerebellum & callosum",
        questions: [
          { target: "Frontal_Lobe", answer: "frontal lobe", aliases: [], clue: "Executive function, personality, Broca area, and primary motor cortex" },
          { target: "Parietal_Lobe", answer: "parietal lobe", aliases: [], clue: "Primary somatosensory cortex and spatial body orientation" },
          { target: "Temporal_Lobe", answer: "temporal lobe", aliases: [], clue: "Auditory cortex, Wernicke language comprehension, and memory" },
          { target: "Occipital_Lobe", answer: "occipital lobe", aliases: [], clue: "Posterior lobe housing the primary visual cortex" },
          { target: "Corpus_Callosum", answer: "corpus callosum", aliases: [], clue: "Massive white-matter arch bridging left and right cerebral hemispheres" },
          { target: "Precentral_Gyrus", answer: "precentral gyrus", aliases: ["motor strip"], clue: "Primary motor cortex (M1) immediately anterior to central sulcus" },
          { target: "Postcentral_Gyrus", answer: "postcentral gyrus", aliases: ["sensory strip"], clue: "Primary somatosensory cortex (S1) posterior to central sulcus" },
          { target: "Anterior_Lobe_of_Cerebellum", answer: "cerebellum", aliases: ["anterior lobe of cerebellum"], clue: "Anterior cerebellar hemisphere coordinating limb precision and tone" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Brainstem, cerebellar vermis, cingulate & diencephalon",
        questions: [
          { target: "Posterior_Lobe_of_Cerebellum", answer: "posterior lobe of cerebellum", aliases: ["neocerebellum"], clue: "Largest cerebellar division planning fine skilled motor sequences" },
          { target: "Vermis_of_Cerebellum", answer: "vermis", aliases: ["vermis of cerebellum"], clue: "Midline worm-like cerebellar ridge controlling truncal posture" },
          { target: "Cerebral_Peduncle", answer: "midbrain cerebral peduncle", aliases: ["cerebral peduncle", "midbrain"], clue: "Ventral midbrain pillars carrying descending corticospinal tracts" },
          { target: "Pons", answer: "pons", aliases: [], clue: "Bulging brainstem bridge relaying corticopontocerebellar fibers & CN V–VIII" },
          { target: "Medulla_Oblongata", answer: "medulla oblongata", aliases: ["medulla"], clue: "Lowest brainstem segment housing cardiac, vasomotor & respiratory centers" },
          { target: "Cingulate_Gyrus", answer: "cingulate gyrus", aliases: [], clue: "Medial limbic arch hugging superior aspect of corpus callosum" },
          { target: "Hypothalamus", answer: "hypothalamus", aliases: [], clue: "Master autonomic, endocrine, circadian, and temperature control hub" },
          { target: "Anterior_Nuclei_of_Thalamus", answer: "thalamus", aliases: ["anterior nuclei of thalamus"], clue: "Egg-shaped diencephalic sensory and Papez-circuit relay station" },
          { target: "Pineal_Gland", answer: "pineal gland", aliases: ["epiphysis"], clue: "Midline dorsal midbrain gland secreting melatonin for circadian rhythm" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Limbic, basal ganglia, ventricles & tectum",
        questions: [
          { target: "Hippocampus", answer: "hippocampus", aliases: [], clue: "Seahorse-shaped medial temporal arch essential for episodic memory" },
          { target: "Amygdaloid_Body", answer: "amygdala", aliases: ["amygdaloid body"], clue: "Almond-shaped limbic nucleus anterior to hippocampus driving fear & salience" },
          { target: "Caudate_Nucleus", answer: "caudate nucleus", aliases: ["caudate"], clue: "C-shaped striatum component bordering the lateral ventricle wall" },
          { target: "Body_of_Fornix", answer: "fornix", aliases: ["body of fornix"], clue: "C-shaped hippocampal output tract arching to mammillary bodies" },
          { target: "Central_Part_of_Lateral_Ventricle", answer: "lateral ventricle", aliases: ["central part of lateral ventricle"], clue: "Paired C-shaped CSF cavity beneath corpus callosum" },
          { target: "Fourth_Ventricle", answer: "fourth ventricle", aliases: [], clue: "Tent-shaped CSF chamber bounded by pons and cerebellum" },
          { target: "Superior_Colliculus", answer: "superior colliculus", aliases: [], clue: "Rostral midbrain tectal mound mediating visual saccades" },
          { target: "Inferior_Colliculus", answer: "inferior colliculus", aliases: [], clue: "Caudal midbrain tectal relay station in the ascending auditory pathway" },
        ],
      },
    },
  },
  {
    id: "skull-eyes",
    title: "Eyes & Orbit Apparatus",
    system: "Sensory",
    systemColor: "#0284c7",
    level: 6,
    levelLabel: "Level 6 · Skull Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-integumentary.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-eyes",
    storyHook: {
      lead: "Blink and focus across the room. Within the bony orbit, transparent refractive coats, a pigmented muscular diaphragm, and the lacrimal tear factory work together.",
      subtext: "Trace the fibrous sclera and cornea first, then examine the iris, pupil, lacrimal gland, and eyelids.",
      checkQuestion: "Which cranial nerve mediates the efferent (tear secretion) limb to the Lacrimal Gland?",
      options: ["Facial nerve (CN VII)", "Optic nerve (CN II)"],
      correctIndex: 0,
      explanation: "Greater petrosal parasympathetic fibers of CN VII synapse in the pterygopalatine ganglion before reaching the lacrimal gland.",
    },
    clinicalPearls: [
      { title: "Corneal vs Pupillary Light Reflex", note: "Corneal blink reflex tests CN V1 (afferent) -> CN VII; pupillary constriction tests CN II -> CN III (Edinger-Westphal)." },
      { title: "Lacrimal Apparatus Flow", note: "Tears produced superolaterally by the lacrimal gland sweep medially toward the lacrimal caruncle and puncta into the nasolacrimal duct." },
    ],
    vivaQuestions: [
      {
        prompt: "Which structure controls the diameter of the pupil using sphincter (parasympathetic) and dilator (sympathetic) smooth muscle?",
        options: ["Iris", "Sclera", "Lacrimal caruncle"],
        correctIndex: 0,
        rationale: "The pigmented iris contains sphincter pupillae (CN III) and dilator pupillae (T1 sympathetic).",
      },
    ],
    questions: [
      { target: "Integumentary_Sclera", answer: "sclera", aliases: ["white of eye"], clue: "Tough opaque fibrous outer coat maintaining globe shape" },
      { target: "Integumentary_Cornea", answer: "cornea", aliases: [], clue: "Transparent avascular anterior dome providing ~70% of ocular refraction" },
      { target: "Integumentary_Iris", answer: "iris", aliases: [], clue: "Pigmented contractile diaphragm regulating light entry" },
      { target: "Integumentary_Pupil", answer: "pupil", aliases: [], clue: "Central circular aperture adjusting diameter for accommodation & brightness" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "4 core globe & optical structures",
        questions: [
          { target: "Integumentary_Sclera", answer: "sclera", aliases: ["white of eye"], clue: "Tough opaque fibrous outer coat maintaining globe shape" },
          { target: "Integumentary_Cornea", answer: "cornea", aliases: [], clue: "Transparent avascular anterior dome providing ~70% of ocular refraction" },
          { target: "Integumentary_Iris", answer: "iris", aliases: [], clue: "Pigmented contractile diaphragm regulating light entry" },
          { target: "Integumentary_Pupil", answer: "pupil", aliases: [], clue: "Central circular aperture adjusting diameter for accommodation & brightness" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Lacrimal apparatus & protective eyelids",
        questions: [
          { target: "Integumentary_Lacrimal_Gland", answer: "lacrimal gland", aliases: ["tear gland"], clue: "Exocrine gland in superolateral orbit secreting aqueous tear film (CN VII)" },
          { target: "Lacrimal_Caruncle", answer: "lacrimal caruncle", aliases: [], clue: "Pinkish nodule at medial eye canthus bordering the lacrimal lake" },
          { target: "Upper_Eyelid", answer: "upper eyelid", aliases: ["superior palpebra"], clue: "Mobile fold elevated by levator palpebrae superioris (CN III)" },
          { target: "Lower_Eyelid", answer: "lower eyelid", aliases: ["inferior palpebra"], clue: "Inferior palpebral fold housing Meibomian tarsal glands" },
        ],
      },
    },
  },
  {
    id: "skull-ear",
    title: "Ear & Auditory Labyrinth",
    system: "Sensory",
    systemColor: "#d97706",
    level: 6,
    levelLabel: "Level 6 · Skull Organs",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/skull/organs.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-ear",
    storyHook: {
      lead: "Deep inside the petrous temporal bone hides the body's tiniest mechanical orchestra: a snail-shaped cochlea for hearing and three orthogonal semicircular canals for balance.",
      subtext: "Trace the cochlear spiral and vestibular nerve first, then uncover the three ampullae, tensor tympani, and middle-ear neural branches.",
      checkQuestion: "Which inner-ear receptor houses the hair cells (organ of Corti) that transduce sound waves?",
      options: ["Cochlear duct", "Anterior ampulla"],
      correctIndex: 0,
      explanation: "Endolymph vibrations along the basilar membrane stimulate hair cells inside the cochlear duct; the ampullae sense head rotation.",
    },
    clinicalPearls: [
      { title: "BPPV & Semicircular Ampullae", note: "Dislodged otoconia drifting into the posterior semicircular canal/ampulla trigger brief rotational vertigo on head turning." },
      { title: "Tensor Tympani vs Stapedius", note: "Tensor tympani (CN V3) dampens the malleus; stapedius (CN VII) dampens the stapes — CN VII palsy causes hyperacusis." },
    ],
    vivaQuestions: [
      {
        prompt: "Which nerve runs directly across the middle-ear cavity between the malleus and incus to carry taste from the anterior 2/3 of the tongue?",
        options: ["Chorda tympani", "Tympanic nerve", "Vestibular nerve"],
        correctIndex: 0,
        rationale: "Chorda tympani (branch of CN VII) traverses the tympanic cavity and joins the lingual nerve.",
      },
    ],
    questions: [
      { target: "Bony_Labyrinth", answer: "bony labyrinth", aliases: ["osseous labyrinth"], clue: "Dense petrous bone shell enclosing vestibule, semicircular canals & cochlea" },
      { target: "Cochlear_Duct", answer: "cochlear duct", aliases: ["scala media"], clue: "Endolymph-filled spiral membrane compartment (scala media) inside cochlea housing organ of Corti" },
      { target: "Vestibulocochlear_Nerve", answer: "vestibulocochlear nerve", aliases: ["cn viii", "cn 8"], clue: "CN VIII trunk carrying equilibrium & hearing through internal acoustic meatus" },
      { target: "Tensor_Tympani", answer: "tensor tympani", aliases: ["tensor tympani muscle"], clue: "Middle-ear muscle pulling malleus medially to tense eardrum (CN V3)" },
      { target: "Anterior_Membranous_Ampulla", answer: "anterior semicircular ampulla", aliases: ["anterior membranous ampulla"], clue: "Sensory dilation containing crista ampullaris for pitch rotation" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary inner & middle ear structures",
        questions: [
          { target: "Bony_Labyrinth", answer: "bony labyrinth", aliases: ["osseous labyrinth"], clue: "Dense petrous bone shell enclosing vestibule, semicircular canals & cochlea" },
          { target: "Cochlear_Duct", answer: "cochlear duct", aliases: ["scala media"], clue: "Endolymph-filled spiral membrane compartment (scala media) inside cochlea housing organ of Corti" },
          { target: "Vestibulocochlear_Nerve", answer: "vestibulocochlear nerve", aliases: ["cn viii", "cn 8"], clue: "CN VIII trunk carrying equilibrium & hearing through internal acoustic meatus" },
          { target: "Tensor_Tympani", answer: "tensor tympani", aliases: ["tensor tympani muscle"], clue: "Middle-ear muscle pulling malleus medially to tense eardrum (CN V3)" },
          { target: "Chorda_Tympani", answer: "chorda tympani", aliases: [], clue: "CN VII branch arching across middle ear to anterior 2/3 tongue taste" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Cochlear, vestibular divisions & equilibrium ampullae",
        questions: [
          { target: "Cochlear_Nerve", answer: "cochlear nerve", aliases: [], clue: "Auditory division of CN VIII arising from spiral ganglion" },
          { target: "Vestibular_Nerve", answer: "vestibular nerve", aliases: [], clue: "Balance division of CN VIII from utricle, saccule & semicircular ducts" },
          { target: "Vestibular_Ganglion", answer: "vestibular ganglion", aliases: ["scarpas ganglion"], clue: "Bipolar sensory ganglion (Scarpa's) in internal acoustic meatus" },
          { target: "Anterior_Membranous_Ampulla", answer: "anterior membranous ampulla", aliases: ["anterior ampulla"], clue: "Vertical canal expansion sensing forward-backward head pitching" },
          { target: "Lateral_Membranous_Ampulla", answer: "lateral membranous ampulla", aliases: ["lateral ampulla"], clue: "Horizontal canal sensor stimulated in caloric reflex testing" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Posterior ampulla, crus commune & tympanic plexus",
        questions: [
          { target: "Posterior_Membranous_Ampulla", answer: "posterior membranous ampulla", aliases: ["posterior ampulla"], clue: "Most commonly affected canal sensor in BPPV vertigo" },
          { target: "Common_Membranous_Limb", answer: "common membranous limb", aliases: ["crus commune"], clue: "Shared stem where non-ampullated anterior and posterior ducts unite" },
          { target: "Tympanic_Nerve", answer: "tympanic nerve", aliases: ["jacobsons nerve"], clue: "CN IX branch (Jacobson's) entering middle ear for parotid parasympathetics" },
          { target: "Tympanic_Plexus", answer: "tympanic plexus", aliases: [], clue: "Mucosal nerve network over cochlear promontory giving lesser petrosal nerve" },
          { target: "Nerve_to_External_Acoustic_Meatus", answer: "nerve to external acoustic meatus", aliases: ["external ear canal nerve"], clue: "Auriculotemporal CN V3 sensory twig to ear canal and eardrum" },
        ],
      },
    },
  },
  {
    id: "skull-nose",
    title: "Nose & Paranasal Sinuses",
    system: "Sensory",
    systemColor: "#0891b2",
    level: 6,
    levelLabel: "Level 6 · Skull Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-respiratory.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-nose",
    storyHook: {
      lead: "Pinch the soft lower tip of your nose and feel it flex — hyaline cartilages sculpt the airway opening, while four paired air-filled sinuses lighten the skull and warm inhaled air.",
      subtext: "Trace the septal and alar cartilages first, then inspect the frontal, maxillary, sphenoidal, and ethmoidal sinuses inside.",
      checkQuestion: "Why is the Maxillary Sinus most prone to fluid stasis and sinusitis?",
      options: ["Drainage ostium is high near its roof", "It drains straight down by gravity"],
      correctIndex: 0,
      explanation: "Because the maxillary ostium opens high on its superomedial wall into the hiatus semilunaris, mucociliary cilia must pump secretions uphill.",
    },
    clinicalPearls: [
      { title: "Kiesselbach's Plexus & Septal Hematoma", note: "Anterior nasal septum cartilage relies on perichondrium for blood supply; an undrained septal hematoma causes saddle-nose necrosis." },
      { title: "Sphenoidal Sinus & Pituitary Surgery", note: "Endoscopic transsphenoidal pituitary surgery approaches the sella turcica directly through the sphenoidal sinus." },
    ],
    vivaQuestions: [
      {
        prompt: "Which structure drains the frontal, anterior ethmoidal, and maxillary sinuses beneath the middle nasal concha?",
        options: ["Hiatus semilunaris (middle meatus)", "Inferior meatus", "Sphenoethmoidal recess"],
        correctIndex: 0,
        rationale: "Frontal, maxillary, and anterior ethmoidal sinuses open into the middle meatus; posterior ethmoidal opens into superior meatus and sphenoidal into sphenoethmoidal recess.",
      },
    ],
    questions: [
      { target: "Nasal_Septal_Cartilage", answer: "nasal septal cartilage", aliases: ["nasal septum", "septal cartilage"], clue: "Quadrangular midline hyaline plate dividing left and right nasal cavities" },
      { target: "Lateral_Nasal_Cartilage", answer: "lateral nasal cartilage", aliases: [], clue: "Triangular cartilage below nasal bone supporting the middle nasal dorsum" },
      { target: "Major_Alar_Cartilage", answer: "major alar cartilage", aliases: ["alar cartilage"], clue: "U-shaped mobile cartilage shaping the nasal tip and nostrils" },
      { target: "Frontal_Sinus", answer: "frontal sinus", aliases: [], clue: "Asymmetric paired air sinus inside frontal bone above the brow ridge" },
      { target: "Maxillary_Sinus", answer: "maxillary sinus", aliases: ["antrum of highmore"], clue: "Largest pyramidal sinus occupying the maxilla body behind cheeks" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 external nasal cartilages & tip framework",
        questions: [
          { target: "Nasal_Septal_Cartilage", answer: "nasal septal cartilage", aliases: ["nasal septum", "septal cartilage"], clue: "Quadrangular midline hyaline plate dividing left and right nasal cavities" },
          { target: "Lateral_Nasal_Cartilage", answer: "lateral nasal cartilage", aliases: [], clue: "Triangular cartilage below nasal bone supporting the middle nasal dorsum" },
          { target: "Major_Alar_Cartilage", answer: "major alar cartilage", aliases: ["alar cartilage"], clue: "U-shaped mobile cartilage shaping the nasal tip and nostrils" },
          { target: "Minor_Alar_Cartilages", answer: "minor alar cartilages", aliases: [], clue: "Small sesamoid plates laterally reinforcing the nasal ala" },
          { target: "Accessory_Nasal_Cartilages", answer: "accessory nasal cartilages", aliases: [], clue: "Small hyaline islands bridging lateral and major alar cartilages" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "4 paranasal sinus groups & frontonasal duct",
        questions: [
          { target: "Frontal_Sinus", answer: "frontal sinus", aliases: [], clue: "Paired sinus inside frontal bone draining via frontonasal duct" },
          { target: "Maxillary_Sinus", answer: "maxillary sinus", aliases: [], clue: "Largest paranasal sinus draining uphill into the middle meatus" },
          { target: "Sphenoidal_Sinus", answer: "sphenoidal sinus", aliases: ["sphenoid sinus"], clue: "Posterior sinus directly inferior to the pituitary sella turcica" },
          { target: "Posterior_Ethmoidal_Cells", answer: "posterior ethmoidal cells", aliases: ["ethmoid sinus"], clue: "Superior air cells draining into the superior nasal meatus" },
          { target: "Frontonasal_Duct", answer: "frontonasal duct", aliases: [], clue: "Channel draining the frontal sinus downward to the middle meatus" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Nasal mucosa walls, ethmoidal bulla & agger nasi",
        questions: [
          { target: "Lateral_Wall_of_Nasal_Cavity", answer: "lateral nasal wall", aliases: ["lateral wall of nasal cavity"], clue: "Scroll-bearing mucoperiosteal wall housing superior/middle/inferior meatuses" },
          { target: "Medial_Wall_of_Nasal_Cavity", answer: "medial nasal wall", aliases: ["medial wall of nasal cavity"], clue: "Mucosal lining over septal cartilage, perpendicular plate & vomer" },
          { target: "Ethmoidal_Bulla", answer: "ethmoidal bulla", aliases: [], clue: "Rounded middle ethmoid elevation overhanging the hiatus semilunaris" },
          { target: "Agger_Nasi", answer: "agger nasi", aliases: [], clue: "Anterior-most ethmoidal air mound bordering the frontal recess" },
          { target: "Alar_Fibrofatty_Tissue", answer: "alar fibrofatty tissue", aliases: [], clue: "Lateral fibro-adipose wing forming the flared lower nostril margin" },
        ],
      },
    },
  },
  {
    id: "skull-tongue",
    title: "Tongue, Salivary Glands & Oral Cavity",
    system: "Digestive",
    systemColor: "#e11d48",
    level: 6,
    levelLabel: "Level 6 · Skull Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-digestive.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/skull-tongue",
    storyHook: {
      lead: "Push your tongue against the ridged roof of your mouth, then feel below your jawline. Three paired salivary glands bathe the mucosa while tongue, palates, and arches shape speech and swallowing.",
      subtext: "Start with the tongue dorsum, hard palate, and three salivary glands, then trace Stensen's, Wharton's, and sublingual ducts.",
      checkQuestion: "Which salivary gland duct pierces the buccinator muscle opposite the upper 2nd molar tooth?",
      options: ["Parotid duct (Stensen's)", "Submandibular duct (Wharton's)"],
      correctIndex: 0,
      explanation: "Stensen's (parotid) duct crosses the masseter and pierces buccinator opposite the maxillary 2nd molar; Wharton's duct opens at the sublingual caruncle.",
    },
    clinicalPearls: [
      { title: "Sialolithiasis & Wharton's Duct", note: "~80% of salivary stones occur in the submandibular gland/Wharton's duct due to uphill antigravity drainage and mucinous secretions." },
      { title: "CN V vs CN VII vs CN IX vs CN XII on Tongue", note: "Anterior 2/3: general sensation = V3 (lingual nerve), taste = VII (chorda tympani). Posterior 1/3: IX. Motor = XII." },
    ],
    vivaQuestions: [
      {
        prompt: "A painful swelling below the mandible that worsens when eating sour foods is most commonly caused by a stone in which duct?",
        options: ["Submandibular (Wharton's) duct", "Parotid (Stensen's) duct", "Major sublingual duct"],
        correctIndex: 0,
        rationale: "Wharton's duct drains upward and forward against gravity from the submandibular gland, predisposing it to salivary calculi.",
      },
    ],
    questions: [
      { target: "Mucosa_of_Tongue", answer: "tongue", aliases: ["mucosa of tongue"], clue: "Muscular taste, articulation, and deglutition organ lining oral floor" },
      { target: "Parotid_Gland", answer: "parotid gland", aliases: ["parotid"], clue: "Largest serous salivary gland wrapped around the mandibular ramus" },
      { target: "Submandibular_Gland", answer: "submandibular gland", aliases: [], clue: "Mixed serous-mucous gland tucked against submandibular fossa" },
      { target: "Sublingual_Gland", answer: "sublingual gland", aliases: [], clue: "Smallest mucous salivary gland beneath anterior floor of mouth" },
      { target: "Mucosa_of_Hard_Palate", answer: "hard palate", aliases: ["mucosa of hard palate"], clue: "Rigid palatine rugae vault separating oral and nasal cavities" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 core tongue, palate & salivary gland organs",
        questions: [
          { target: "Mucosa_of_Tongue", answer: "tongue", aliases: ["mucosa of tongue"], clue: "Muscular taste, articulation, and deglutition organ lining oral floor" },
          { target: "Parotid_Gland", answer: "parotid gland", aliases: ["parotid"], clue: "Largest serous salivary gland wrapped around the mandibular ramus" },
          { target: "Submandibular_Gland", answer: "submandibular gland", aliases: [], clue: "Mixed serous-mucous gland tucked against submandibular fossa" },
          { target: "Sublingual_Gland", answer: "sublingual gland", aliases: [], clue: "Smallest mucous salivary gland beneath anterior floor of mouth" },
          { target: "Mucosa_of_Hard_Palate", answer: "hard palate", aliases: ["mucosa of hard palate"], clue: "Rigid palatine rugae vault separating oral and nasal cavities" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Soft palate, uvula, cheek mucosa & gingiva",
        questions: [
          { target: "Mucosa_of_Soft_Palate", answer: "soft palate", aliases: ["mucosa of soft palate"], clue: "Mobile fibromuscular shelf elevating to close nasopharynx on swallow" },
          { target: "Uvula_of_Palate", answer: "uvula", aliases: ["uvula of palate"], clue: "Midline conical projection testing vagal palate elevation ('Say Ahh')" },
          { target: "Buccal_Mucosa", answer: "buccal mucosa", aliases: [], clue: "Inner cheek mucosal lining pierced opposite upper 2nd molar by parotid duct" },
          { target: "Maxillary_Gingiva", answer: "maxillary gingiva", aliases: ["upper gums"], clue: "Keratinized gum tissue anchored to upper alveolar arch" },
          { target: "Mandibular_Gingiva", answer: "mandibular gingiva", aliases: ["lower gums"], clue: "Keratinized gum collar anchored around lower teeth" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Salivary ducts, accessory parotid & palatoglossal arch",
        questions: [
          { target: "Parotid_Duct", answer: "parotid duct", aliases: ["stensens duct"], clue: "Stensen's duct piercing buccinator opposite the maxillary 2nd molar" },
          { target: "Submandibular_Duct", answer: "submandibular duct", aliases: ["whartons duct"], clue: "Wharton's duct opening beside lingual frenulum at sublingual caruncle" },
          { target: "Major_Sublingual_Duct", answer: "major sublingual duct", aliases: ["bartholins duct"], clue: "Bartholin's duct joining submandibular duct beneath the tongue" },
          { target: "Accessory_Parotid_Gland", answer: "accessory parotid gland", aliases: [], clue: "Anterior detached serous lobule riding along superior parotid duct" },
          { target: "Palatoglossal_Arch", answer: "palatoglossal arch", aliases: ["anterior tonsillar pillar"], clue: "Anterior tonsillar pillar framing the palatine tonsil from tongue" },
        ],
      },
    },
  },
  {
    id: "vertebral-column",
    title: "Spine & Thorax",
    system: "Skeletal",
    systemColor: "#f7a21a",
    level: 1,
    levelLabel: "Level 1 · Skeletal",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/skeletal/spine-thorax.glb",
    explorePath: "/medanat/explore/vertebral-column",
    storyHook: {
      lead: "Run your fingers down the center of your chest, then feel the prominent bump at the back of your neck (C7). You're tracing the axial scaffold.",
      subtext: "The sternum, ribs, and 24 movable vertebrae protect the heart, lungs, and spinal cord while letting you twist and breathe.",
      checkQuestion: "Which vertebral segment typically terminates the spinal cord (conus medullaris) in adults?",
      options: ["L1–L2", "S1–S2"],
      correctIndex: 0,
      explanation: "The spinal cord ends around L1–L2, which is why lumbar punctures are safely performed below at L3–L4 or L4–L5.",
    },
    clinicalPearls: [
      { title: "Sternal Angle (Angle of Louis)", note: "Marks the 2nd costal cartilage anteriorly and T4–T5 posteriorly — the classic landmark for counting ribs." },
      { title: "First Rib & Thoracic Outlet", note: "Subclavian vessels and the brachial plexus pass right over the 1st rib, making it key in thoracic outlet syndrome." },
    ],
    vivaQuestions: [
      {
        prompt: "Which rib attaches directly at the sternal angle (Angle of Louis) and serves as the clinical rib-counting landmark?",
        options: ["First rib", "Second rib", "Seventh rib"],
        correctIndex: 1,
        rationale: "The 2nd costal cartilage articulates at the manubriosternal junction (sternal angle), opposite T4–T5.",
      },
      {
        prompt: "Which ribs are 'floating' ribs with no anterior cartilaginous connection to the sternum?",
        options: ["Ribs 8–10", "Ribs 11–12", "Ribs 1–2"],
        correctIndex: 1,
        rationale: "Ribs 11 and 12 terminate in the posterior abdominal musculature without an anterior sternal attachment.",
      },
    ],
    questions: [
      { target: "Sternum", answer: "sternum", aliases: ["breastbone"], clue: "Flat anterior chest bone anchoring the costal cartilages" },
      { target: "First_Rib", answer: "first rib", aliases: ["rib 1", "1st rib"], clue: "Broad, flat superior-most rib beneath the clavicle" },
      { target: "Third_Cervical_Vertebra", answer: "third cervical vertebra", aliases: ["c3", "cervical vertebra"], clue: "Typical cervical vertebra with transverse foramina" },
      { target: "First_Thoracic_Vertebra", answer: "first thoracic vertebra", aliases: ["t1", "thoracic vertebra"], clue: "Superior-most thoracic vertebra articulating with the 1st rib" },
      { target: "First_Lumbar_Vertebra", answer: "first lumbar vertebra", aliases: ["l1", "lumbar vertebra"], clue: "Large weight-bearing vertebra at the thoracolumbar junction" },
      { target: "Sacrum", answer: "sacrum", aliases: [], clue: "Triangular bone of five fused sacral vertebrae" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 key spine & thorax landmarks",
        questions: [
          { target: "Sternum", answer: "sternum", aliases: ["breastbone"], clue: "Flat anterior chest bone anchoring the costal cartilages" },
          { target: "First_Rib", answer: "first rib", aliases: ["rib 1", "1st rib"], clue: "Broad, flat superior-most rib beneath the clavicle" },
          { target: "Third_Cervical_Vertebra", answer: "third cervical vertebra", aliases: ["c3", "cervical vertebra"], clue: "Typical cervical vertebra with transverse foramina" },
          { target: "First_Thoracic_Vertebra", answer: "first thoracic vertebra", aliases: ["t1", "thoracic vertebra"], clue: "Superior-most thoracic vertebra articulating with the 1st rib" },
          { target: "First_Lumbar_Vertebra", answer: "first lumbar vertebra", aliases: ["l1", "lumbar vertebra"], clue: "Large weight-bearing vertebra at the thoracolumbar junction" },
          { target: "Sacrum", answer: "sacrum", aliases: [], clue: "Triangular bone of five fused sacral vertebrae" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "True, false & floating ribs + coccyx",
        questions: [
          { target: "Second_Rib", answer: "second rib", aliases: ["rib 2"], clue: "Thin, curved true rib twice the length of the 1st rib" },
          { target: "Seventh_Rib", answer: "seventh rib", aliases: ["rib 7"], clue: "Last true rib attaching directly to the sternum" },
          { target: "Eighth_Rib", answer: "eighth rib", aliases: ["rib 8"], clue: "First false rib attaching via the costal margin" },
          { target: "Eleventh_Rib", answer: "eleventh rib", aliases: ["rib 11"], clue: "First floating rib with no anterior sternal attachment" },
          { target: "Twelfth_Rib", answer: "twelfth rib", aliases: ["rib 12"], clue: "Shortest floating rib at the posterior inferior thorax" },
          { target: "Coccyx", answer: "coccyx", aliases: ["tailbone"], clue: "Terminal tailbone inferior to the sacrum" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Specific cervical, thoracic & lumbar levels",
        questions: [
          { target: "Seventh_Cervical_Vertebra", answer: "seventh cervical vertebra", aliases: ["c7", "vertebra prominens"], clue: "Vertebra prominens with a long non-bifid spinous process" },
          { target: "Sixth_Thoracic_Vertebra", answer: "sixth thoracic vertebra", aliases: ["t6"], clue: "Mid-thoracic vertebra with steeply angled spinous process" },
          { target: "Twelfth_Thoracic_Vertebra", answer: "twelfth thoracic vertebra", aliases: ["t12"], clue: "Transitional thoracic vertebra lacking inferior costal facets" },
          { target: "Third_Lumbar_Vertebra", answer: "third lumbar vertebra", aliases: ["l3"], clue: "Central lumbar vertebra with massive kidney-shaped body" },
          { target: "Fifth_Lumbar_Vertebra", answer: "fifth lumbar vertebra", aliases: ["l5"], clue: "Largest lumbar vertebra articulating with the sacrum" },
        ],
      },
    },
  },
  {
    id: "spine-back-muscles",
    title: "Back & Spine Muscles",
    system: "Muscular",
    systemColor: "#df3a22",
    level: 3,
    levelLabel: "Level 3 · Spine & Thorax Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/back-and-spine.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/spine-back-muscles",
    storyHook: {
      lead: "Stand tall and pinch your shoulder blades together. Broad superficial movers anchor the upper limb to your spine, hiding the deep erector spinae columns underneath.",
      subtext: "Trace superficial extrinsic muscles (trapezius, latissimus, rhomboids) first, then unlock the deep postural erector spinae & transversospinalis.",
      checkQuestion: "Which large back muscle extends, adducts, and medially rotates the humerus ('swimmer's muscle')?",
      options: ["Latissimus dorsi", "Rhomboid major"],
      correctIndex: 0,
      explanation: "Latissimus dorsi runs from the thoracolumbar fascia and iliac crest to the intertubercular sulcus of the humerus (thoracodorsal nerve).",
    },
    clinicalPearls: [
      { title: "Winged Scapula & Dorsal Scapular / Accessory Nerves", note: "Trapezius (CN XI) elevates/rotates the scapula; rhomboids & levator scapulae (C5 dorsal scapular nerve) retract and elevate it." },
      { title: "Triangle of Auscultation", note: "Bounded by trapezius, latissimus dorsi, and medial border of scapula — best spot to auscultate lung sounds posteriorly." },
    ],
    vivaQuestions: [
      {
        prompt: "Which cranial nerve provides motor innervation to the Trapezius muscle?",
        options: ["Spinal accessory nerve (CN XI)", "Thoracodorsal nerve", "Long thoracic nerve"],
        correctIndex: 0,
        rationale: "CN XI (spinal accessory nerve) supplies trapezius; thoracodorsal supplies latissimus dorsi.",
      },
      {
        prompt: "Which three longitudinal columns make up the Erector Spinae ('I Like Standing') from lateral to medial?",
        options: ["Iliocostalis, Longissimus, Spinalis", "Multifidus, Rotatores, Semispinalis", "Rhomboid, Trapezius, Levator scapulae"],
        correctIndex: 0,
        rationale: "From lateral to medial: Iliocostalis, Longissimus, and Spinalis extend and laterally flex the vertebral column.",
      },
    ],
    questions: [
      { target: "Descending_Part_of_Trapezius_Muscle", answer: "descending trapezius", aliases: ["upper trapezius"], clue: "Elevates the scapula ('shrugging') and extends the neck (CN XI)" },
      { target: "Ascending_Part_of_Trapezius_Muscle", answer: "ascending trapezius", aliases: ["lower trapezius"], clue: "Depresses and assists upward rotation of the scapula (CN XI)" },
      { target: "Latissimus_Dorsi_Muscle", answer: "latissimus dorsi", aliases: ["latissimus"], clue: "Broad lower-back prime mover extending and adducting the arm" },
      { target: "Rhomboid_Major_Muscle", answer: "rhomboid major", aliases: ["rhomboid"], clue: "Retracts the scapula toward the thoracic spinous processes (T2–T5)" },
      { target: "Levator_Scapulae", answer: "levator scapulae", aliases: [], clue: "Elevates the superior angle of the scapula from C1–C4 transverse processes" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 superficial extrinsic back & scapular muscles",
        questions: [
          { target: "Descending_Part_of_Trapezius_Muscle", answer: "descending trapezius", aliases: ["upper trapezius"], clue: "Elevates the scapula ('shrugging') and extends the neck (CN XI)" },
          { target: "Ascending_Part_of_Trapezius_Muscle", answer: "ascending trapezius", aliases: ["lower trapezius"], clue: "Depresses and assists upward rotation of the scapula (CN XI)" },
          { target: "Latissimus_Dorsi_Muscle", answer: "latissimus dorsi", aliases: ["latissimus"], clue: "Broad lower-back prime mover extending and adducting the arm" },
          { target: "Rhomboid_Major_Muscle", answer: "rhomboid major", aliases: ["rhomboid"], clue: "Retracts the scapula toward the thoracic spinous processes (T2–T5)" },
          { target: "Rhomboid_Minor_Muscle", answer: "rhomboid minor", aliases: [], clue: "Superior to rhomboid major, inserting near the scapular spine root" },
          { target: "Levator_Scapulae", answer: "levator scapulae", aliases: [], clue: "Elevates the superior angle of the scapula from C1–C4 transverse processes" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Erector spinae columns & intermediate serratus",
        questions: [
          { target: "Iliocostalis_Thoracis_Muscle", answer: "iliocostalis thoracis", aliases: ["iliocostalis"], clue: "Lateral-most erector spinae column attaching along rib angles" },
          { target: "Iliocostalis_Lumborum_Muscle", answer: "iliocostalis lumborum", aliases: [], clue: "Inferior lateral erector spinae extending lumbar spine from iliac crest" },
          { target: "Longissimus_Thoracis_Muscle", answer: "longissimus thoracis", aliases: ["longissimus"], clue: "Largest intermediate column of the erector spinae" },
          { target: "Spinalis_Thoracis_Muscle", answer: "spinalis thoracis", aliases: ["spinalis"], clue: "Medial-most erector spinae linking spinous processes" },
          { target: "Serratus_Posterior_Superior_Muscle", answer: "serratus posterior superior", aliases: [], clue: "Elevates upper ribs 2–5 deep to rhomboids" },
          { target: "Serratus_Posterior_Inferior_Muscle", answer: "serratus posterior inferior", aliases: [], clue: "Depresses lower ribs 9–12, anchoring lower ribcage during expiration" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Deep transversospinalis, quadratus & fascia",
        questions: [
          { target: "Multifidus_Muscles", answer: "multifidus", aliases: ["multifidus muscles"], clue: "Thick lumbar stabilizing muscle spanning 2–4 vertebral segments" },
          { target: "Semispinalis_Thoracis_Muscle", answer: "semispinalis thoracis", aliases: ["semispinalis"], clue: "Superficial transversospinalis spanning 4–6 segments in thoracic back" },
          { target: "Quadratus_Lumborum_Muscle", answer: "quadratus lumborum", aliases: ["ql"], clue: "Posterior abdominal wall muscle fixing 12th rib and hip-hiking pelvis" },
          { target: "Transversus_Thoracis_Muscle", answer: "transversus thoracis", aliases: [], clue: "Deep anterior chest-wall muscle radiating behind sternum to costal cartilages" },
          { target: "Levatores_Longi_Costarum", answer: "levatores costarum", aliases: ["levatores longi costarum"], clue: "Deep segmental rib elevators descending obliquely from transverse processes" },
          { target: "Posterior_Layer_of_Thoracolumbar_Fascia", answer: "thoracolumbar fascia", aliases: ["posterior layer of thoracolumbar fascia"], clue: "Diamond-shaped aponeurosis giving origin to latissimus dorsi" },
        ],
      },
    },
  },
  {
    id: "thorax-muscles",
    title: "Thorax & Diaphragm Muscles",
    system: "Muscular",
    systemColor: "#e11d48",
    level: 3,
    levelLabel: "Level 3 · Spine & Thorax Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/thorax-and-abdomen.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/thorax-muscles",
    storyHook: {
      lead: "Take a slow, deep breath and feel your lower ribs expand outward. The dome-shaped diaphragm flattens while three intercostal layers stiffen your chest wall.",
      subtext: "Between ribs lie external (hands-in-pockets), internal, and innermost intercostals with neurovascular bundles running between the inner two.",
      checkQuestion: "At which vertebral level does the inferior vena cava pierce the central tendon of the diaphragm?",
      options: ["T8", "T10"],
      correctIndex: 0,
      explanation: "Remember 'I Ate 10 Eggs At 12': IVC = T8, Esophagus = T10, Aorta = T12.",
    },
    clinicalPearls: [
      { title: "Intercostal Neurovascular Bundle (VAN)", note: "Vein, Artery, Nerve run in the costal groove under the inferior rib margin — insert chest tubes ABOVE a rib to avoid bleeding." },
      { title: "Serratus Anterior & Long Thoracic Nerve", note: "C5–C7 roots supply serratus anterior; injury causes medial scapular winging when pushing against a wall." },
    ],
    vivaQuestions: [
      {
        prompt: "Which nerve supplies motor fibers to the Diaphragm ('C3, 4, 5 keeps the diaphragm alive')?",
        options: ["Phrenic nerve", "Vagus nerve", "Long thoracic nerve"],
        correctIndex: 0,
        rationale: "The phrenic nerve (C3–C5) descends along the pericardium to innervate both domes of the diaphragm.",
      },
      {
        prompt: "A chest tube inserted in the 5th intercostal space should hug which border of the rib to avoid the intercostal VAN bundle?",
        options: ["Superior border of the rib below", "Inferior border of the rib above", "Posterior costal groove"],
        correctIndex: 0,
        rationale: "The neurovascular bundle hides in the costal groove along the inferior border of the upper rib, so needles/tubes enter just over the superior border of the rib below.",
      },
    ],
    questions: [
      { target: "Diaphragm", answer: "diaphragm", aliases: [], clue: "Primary inspiratory dome separating thoracic and abdominal cavities" },
      { target: "External_Intercostal_Muscles", answer: "external intercostals", aliases: ["external intercostal muscles"], clue: "Fibers slant inferomedially ('hands in pockets') to elevate ribs in inspiration" },
      { target: "Internal_Intercostal_Muscles", answer: "internal intercostals", aliases: ["internal intercostal muscles"], clue: "Fibers slant perpendicular to externals to depress ribs in forced expiration" },
      { target: "Serratus_Anterior_Muscle", answer: "serratus anterior", aliases: ["boxer muscle"], clue: "Saw-toothed protractors anchoring medial scapular border (long thoracic nerve)" },
      { target: "Rectus_Abdominis_Muscle", answer: "rectus abdominis", aliases: ["abs"], clue: "Paired strap muscles flexing trunk, segmented by tendinous intersections" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 essential respiratory & trunk wall muscles",
        questions: [
          { target: "Diaphragm", answer: "diaphragm", aliases: [], clue: "Primary inspiratory dome separating thoracic and abdominal cavities" },
          { target: "External_Intercostal_Muscles", answer: "external intercostals", aliases: ["external intercostal muscles"], clue: "Fibers slant inferomedially ('hands in pockets') to elevate ribs in inspiration" },
          { target: "Internal_Intercostal_Muscles", answer: "internal intercostals", aliases: ["internal intercostal muscles"], clue: "Fibers slant perpendicular to externals to depress ribs in forced expiration" },
          { target: "Serratus_Anterior_Muscle", answer: "serratus anterior", aliases: ["boxer muscle"], clue: "Saw-toothed protractors anchoring medial scapular border (long thoracic nerve)" },
          { target: "Rectus_Abdominis_Muscle", answer: "rectus abdominis", aliases: ["abs"], clue: "Paired strap muscles flexing trunk, segmented by tendinous intersections" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep intercostals, membranes & abdominal layers",
        questions: [
          { target: "Innermost_Intercostal_Muscles", answer: "innermost intercostals", aliases: [], clue: "Deepest intercostal layer separated from internals by the neurovascular plane" },
          { target: "Subcostal_Muscles", answer: "subcostal muscles", aliases: [], clue: "Internal posterior thorax slips spanning two ribs near rib angles" },
          { target: "External_Intercostal_Membrane", answer: "external intercostal membrane", aliases: [], clue: "Anterior fibrous continuation replacing external intercostal near sternum" },
          { target: "Internal_Intercostal_Membrane", answer: "internal intercostal membrane", aliases: [], clue: "Posterior fibrous membrane replacing internal intercostals near spine" },
          { target: "Transversus_Abdominis_Muscle", answer: "transversus abdominis", aliases: [], clue: "Deepest horizontal abdominal muscle stabilizing core pressure" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Diaphragmatic ligaments & abdominal aponeuroses",
        questions: [
          { target: "Median_Arcuate_Ligament", answer: "median arcuate ligament", aliases: [], clue: "Fibrous arch uniting diaphragmatic crura anterior to aorta at T12" },
          { target: "Linea_Alba", answer: "linea alba", aliases: [], clue: "Avascular midline tendinous raphe from xiphoid to pubic symphysis" },
          { target: "Rectus_Sheath", answer: "rectus sheath", aliases: [], clue: "Aponeurotic envelope enclosing rectus abdominis" },
          { target: "Pyramidalis_Muscle", answer: "pyramidalis", aliases: ["pyramidalis muscle"], clue: "Small triangular muscle tensing the inferior linea alba" },
          { target: "Inguinal_Ligament", answer: "inguinal ligament", aliases: ["poupart ligament"], clue: "Rolled inferior border of external oblique aponeurosis forming femoral floor" },
        ],
      },
    },
  },
  {
    id: "thorax-nerves",
    title: "Thorax & Autonomic Nerves",
    system: "Nervous",
    systemColor: "#7247f5",
    level: 4,
    levelLabel: "Level 4 · Spine & Thorax Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/thorax-and-autonomic.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/thorax-nerves",
    storyHook: {
      lead: "Along both sides of your thoracic spine runs a beaded autonomic highway — the sympathetic chain — sending splanchnic trunks into cardiac, pulmonary, and gut plexuses.",
      subtext: "Trace somatic intercostal nerves circling the ribs alongside parasympathetic vagal cardiac and splanchnic sympathetic outflows.",
      checkQuestion: "Which spinal levels supply preganglionic sympathetic fibers for the Greater Thoracic Splanchnic Nerve?",
      options: ["T5–T9", "T10–T11"],
      correctIndex: 0,
      explanation: "Greater splanchnic arises from T5–T9 ganglia to synapse at the celiac ganglion; lesser (T10–T11) and least (T12) travel below it.",
    },
    clinicalPearls: [
      { title: "Dermatome Landmarks", note: "T4 marks the nipple line, T6 xiphoid, T10 umbilicus — intercostal herpes zoster (shingles) strictly follows a single dermatome band." },
      { title: "Sympathetic Chain & Horner Syndrome", note: "T1 lesion (Pancoast tumor at lung apex) disrupts sympathetic head outflow causing ptosis, miosis, and anhidrosis." },
    ],
    vivaQuestions: [
      {
        prompt: "Which spinal nerve runs directly below the 12th rib rather than within an intercostal space?",
        options: ["Subcostal nerve (T12)", "First intercostal nerve (T1)", "Long thoracic nerve"],
        correctIndex: 0,
        rationale: "The anterior ramus of T12 runs inferior to the 12th rib as the subcostal nerve.",
      },
      {
        prompt: "Which nerve runs vertically across serratus anterior and is vulnerable during axillary lymph node dissection?",
        options: ["Long thoracic nerve", "Greater splanchnic nerve", "Cardiac vagal branch"],
        correctIndex: 0,
        rationale: "Damage to the long thoracic nerve paralyzes serratus anterior and produces winged scapula.",
      },
    ],
    questions: [
      { target: "Thoracic_Ganglia", answer: "thoracic sympathetic ganglia", aliases: ["thoracic ganglia", "sympathetic trunk"], clue: "Paravertebral sympathetic chain nodes flanking thoracic vertebral bodies" },
      { target: "Thoracic_Cardiac_Branches_of_Vagus_Nerve", answer: "cardiac vagus branches", aliases: ["vagus nerve", "thoracic cardiac branches of vagus nerve"], clue: "Parasympathetic CN X fibers slowing heart rate at SA/AV nodes" },
      { target: "Long_Thoracic_Nerve", answer: "long thoracic nerve", aliases: [], clue: "C5–C7 nerve descending superficially over serratus anterior" },
      { target: "First_Intercostal_Nerve", answer: "first intercostal nerve", aliases: ["t1 intercostal"], clue: "Anterior ramus of T1 running beneath the 1st rib" },
      { target: "Greater_Thoracic_Splanchnic_Nerve", answer: "greater splanchnic nerve", aliases: ["greater thoracic splanchnic nerve"], clue: "T5–T9 preganglionic sympathetic trunk piercing diaphragm crus to celiac ganglion" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 major thoracic autonomic & somatic nerves",
        questions: [
          { target: "Thoracic_Ganglia", answer: "thoracic sympathetic ganglia", aliases: ["thoracic ganglia", "sympathetic trunk"], clue: "Paravertebral sympathetic chain nodes flanking thoracic vertebral bodies" },
          { target: "Thoracic_Cardiac_Branches_of_Vagus_Nerve", answer: "cardiac vagus branches", aliases: ["vagus nerve", "thoracic cardiac branches of vagus nerve"], clue: "Parasympathetic CN X fibers slowing heart rate at SA/AV nodes" },
          { target: "Long_Thoracic_Nerve", answer: "long thoracic nerve", aliases: [], clue: "C5–C7 nerve descending superficially over serratus anterior" },
          { target: "First_Intercostal_Nerve", answer: "first intercostal nerve", aliases: ["t1 intercostal"], clue: "Anterior ramus of T1 running beneath the 1st rib" },
          { target: "Greater_Thoracic_Splanchnic_Nerve", answer: "greater splanchnic nerve", aliases: ["greater thoracic splanchnic nerve"], clue: "T5–T9 preganglionic sympathetic trunk piercing diaphragm crus to celiac ganglion" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Cardiopulmonary plexuses & lower rib nerves",
        questions: [
          { target: "Fifth_Intercostal_Nerve", answer: "fifth intercostal nerve", aliases: ["t5 intercostal"], clue: "Somatic mixed nerve running along the 5th intercostal costal groove" },
          { target: "Subcostal_Nerve", answer: "subcostal nerve", aliases: ["t12"], clue: "T12 anterior ramus running just below the 12th rib" },
          { target: "Deep_Cardiac_Plexus", answer: "deep cardiac plexus", aliases: ["cardiac plexus"], clue: "Autonomic network anterior to tracheal bifurcation behind aortic arch" },
          { target: "Anterior_Pulmonary_Plexus", answer: "anterior pulmonary plexus", aliases: ["pulmonary plexus"], clue: "Vagal + sympathetic airway plexus anterior to lung hilum" },
          { target: "Lesser_Thoracic_Splanchnic_Nerve", answer: "lesser splanchnic nerve", aliases: ["lesser thoracic splanchnic nerve"], clue: "T10–T11 sympathetic trunk projecting to aorticorenal ganglion" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Superficial cardiac, aortic & least splanchnic",
        questions: [
          { target: "Superficial_Cardiac_Plexus", answer: "superficial cardiac plexus", aliases: [], clue: "Cardiac autonomic plexus tucked inferior to the aortic arch" },
          { target: "Posterior_Pulmonary_Plexus", answer: "posterior pulmonary plexus", aliases: [], clue: "Posterior vagal bronchial plexus modulating airway smooth muscle" },
          { target: "Least_Thoracic_Splanchnic_Nerve", answer: "least splanchnic nerve", aliases: ["least thoracic splanchnic nerve"], clue: "T12 lowest sympathetic splanchnic nerve to renal plexus" },
          { target: "Thoracic_Aortic_Plexus", answer: "thoracic aortic plexus", aliases: [], clue: "Autonomic filament network enveloping the descending thoracic aorta" },
        ],
      },
    },
  },
  {
    id: "thorax-arteries",
    title: "Heart & Thoracic Arteries",
    system: "Cardiovascular",
    systemColor: "#df2941",
    level: 4,
    levelLabel: "Level 4 · Spine & Thorax Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/arterial/thorax-and-heart.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/thorax-arteries",
    storyHook: {
      lead: "Right above the aortic valve, two coronary arteries branch first to feed the myocardium itself — before the aorta arches over the left bronchus to supply head, arms, and body.",
      subtext: "Trace the great vessels from the aortic root first, then zoom into the Left Anterior Descending (LAD), circumflex, and nodal coronary arteries.",
      checkQuestion: "During which phase of the cardiac cycle does left ventricular coronary blood flow peak?",
      options: ["Diastole (relaxation)", "Peak systole"],
      correctIndex: 0,
      explanation: "Subendocardial vessels are compressed during LV systolic contraction, so LV coronary perfusion happens mainly during diastole.",
    },
    clinicalPearls: [
      { title: "LAD ('Widowmaker') & Inferior MI", note: "LAD occlusion causes anterior wall MI; RCA (dominant in ~85%) supplies SA/AV nodes and inferior wall." },
      { title: "Internal Thoracic (Mammary) Artery", note: "Descends bilateral to the sternum and is the gold-standard conduit for LAD coronary artery bypass grafting (CABG)." },
    ],
    vivaQuestions: [
      {
        prompt: "What are the three classic branches emerging directly from the Aortic Arch in order?",
        options: ["Brachiocephalic trunk, left common carotid, left subclavian", "RCA, LCA, pulmonary trunk", "Internal thoracic, intercostal, bronchial"],
        correctIndex: 0,
        rationale: "From right to left: Brachiocephalic trunk (which splits into R common carotid + R subclavian), L common carotid, and L subclavian.",
      },
      {
        prompt: "Which artery supplies the SA node in ~60% of hearts and the AV node in ~85% of hearts?",
        options: ["Right coronary artery (RCA)", "Circumflex artery", "Internal thoracic artery"],
        correctIndex: 0,
        rationale: "The RCA gives off the SA nodal branch and, when right-dominant, the AV nodal and PDA branches.",
      },
    ],
    questions: [
      { target: "Ascending_Aorta", answer: "ascending aorta", aliases: ["aorta"], clue: "Initial segment rising from the aortic root and giving off coronary arteries" },
      { target: "Aortic_Arch", answer: "aortic arch", aliases: [], clue: "Superior U-curve giving rise to brachiocephalic, left carotid, and left subclavian" },
      { target: "Brachiocephalic_Trunk", answer: "brachiocephalic trunk", aliases: [], clue: "First aortic arch branch bifurcating into right subclavian & right common carotid" },
      { target: "Pulmonary_Trunk", answer: "pulmonary trunk", aliases: ["pulmonary artery"], clue: "Carries deoxygenated blood from RV conus toward left and right lungs" },
      { target: "Anterior_Interventricular_Artery", answer: "left anterior descending artery", aliases: ["lad", "anterior interventricular artery"], clue: "LAD branch of LCA perfusing anterior septum and apex" },
      { target: "Right_Coronary_Artery", answer: "right coronary artery", aliases: ["rca"], clue: "Runs in right coronary sulcus supplying RV and nodal tissue" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 major great vessels & main coronary trunks",
        questions: [
          { target: "Ascending_Aorta", answer: "ascending aorta", aliases: ["aorta"], clue: "Initial segment rising from the aortic root and giving off coronary arteries" },
          { target: "Aortic_Arch", answer: "aortic arch", aliases: [], clue: "Superior U-curve giving rise to brachiocephalic, left carotid, and left subclavian" },
          { target: "Brachiocephalic_Trunk", answer: "brachiocephalic trunk", aliases: [], clue: "First aortic arch branch bifurcating into right subclavian & right common carotid" },
          { target: "Pulmonary_Trunk", answer: "pulmonary trunk", aliases: ["pulmonary artery"], clue: "Carries deoxygenated blood from RV conus toward left and right lungs" },
          { target: "Anterior_Interventricular_Artery", answer: "left anterior descending artery", aliases: ["lad", "anterior interventricular artery"], clue: "LAD branch of LCA perfusing anterior septum and apex" },
          { target: "Right_Coronary_Artery", answer: "right coronary artery", aliases: ["rca"], clue: "Runs in right coronary sulcus supplying RV and nodal tissue" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Circumflex, pulmonary, descending & internal thoracic",
        questions: [
          { target: "Thoracic_Aorta", answer: "thoracic aorta", aliases: ["descending thoracic aorta"], clue: "Descends in posterior mediastinum T5–T12 giving off posterior intercostals" },
          { target: "Left_Coronary_Artery", answer: "left coronary artery", aliases: ["lca", "left main"], clue: "Short left main trunk dividing into LAD and circumflex arteries" },
          { target: "Circumflex_Artery_of_Heart", answer: "circumflex artery", aliases: ["lcx", "circumflex artery of heart"], clue: "Curves around left atrioventricular groove to lateral/posterior LV" },
          { target: "Left_Pulmonary_Artery", answer: "left pulmonary artery", aliases: [], clue: "Carries venous blood from pulmonary trunk into the left lung hilum" },
          { target: "Internal_Thoracic_Artery", answer: "internal thoracic artery", aliases: ["internal mammary artery", "lima"], clue: "Arises from subclavian; gold-standard CABG conduit beside sternum" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Nodal coronary, right marginal & spinal radicular",
        questions: [
          { target: "Right_Pulmonary_Artery", answer: "right pulmonary artery", aliases: [], clue: "Crosses posterior to ascending aorta and SVC toward right lung" },
          { target: "Right_Marginal_Branch_of_Right_Coronary_Artery", answer: "right marginal artery", aliases: ["right marginal branch"], clue: "Runs along acute inferior border of heart toward the apex" },
          { target: "Sinuatrial_Nodal_Branch_of_Right_Coronary_Artery", answer: "sa nodal artery", aliases: ["sinuatrial nodal branch"], clue: "Perfuses the cardiac pacemaker (SA node) near SVC orifice" },
          { target: "Atrioventricular_Nodal_Branch_of_Right_Coronary_Artery", answer: "av nodal artery", aliases: ["atrioventricular nodal branch"], clue: "Supplies AV node at crux of heart — occluded in RCA nodal block" },
          { target: "Great_Radicular_Artery", answer: "artery of adamkiewicz", aliases: ["great radicular artery"], clue: "T9–L2 anterior spinal feeder; aortic surgery ischemia causes paraplegia" },
        ],
      },
    },
  },
  {
    id: "thorax-veins",
    title: "Heart Chambers & Thoracic Veins",
    system: "Cardiovascular",
    systemColor: "#2563eb",
    level: 4,
    levelLabel: "Level 4 · Spine & Thorax Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/venous/thorax-and-heart-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/thorax-veins",
    storyHook: {
      lead: "Systemic venous blood pours into the right atrium from head, arms, and posterior chest wall via the azygos system — while coronary veins converge into the coronary sinus.",
      subtext: "This layered dissection includes all four internal heart chambers, papillary/pectinate muscles, and the azygos-hemiazygos venous ladder.",
      checkQuestion: "Where does the Great Cardiac Vein empty after winding around the posterior atrioventricular groove?",
      options: ["Coronary sinus (to Right Atrium)", "Superior vena cava"],
      correctIndex: 0,
      explanation: "Cardiac veins converge into the coronary sinus in the posterior AV groove, draining directly into the right atrium.",
    },
    clinicalPearls: [
      { title: "Azygos Collateral Pathway", note: "If the IVC is obstructed below the liver, the azygos and hemiazygos veins shunt lower-body blood up into the SVC." },
      { title: "Fossa Ovalis & PFO", note: "Remnant of the fetal foramen ovale on the interatrial septum — patent in ~25% of adults, a potential route for paradoxical emboli." },
    ],
    vivaQuestions: [
      {
        prompt: "Which structure separates the smooth sinus venarum from the muscular pectinate part inside the Right Atrium?",
        options: ["Crista terminalis", "Fossa ovalis", "Moderator band"],
        correctIndex: 0,
        rationale: "Pectinate muscles line the right atrial auricle anterior to the crista terminalis.",
      },
      {
        prompt: "Into which systemic thoracic vein does the Azygos Vein arch over the right main bronchus to drain?",
        options: ["Superior vena cava (SVC)", "Coronary sinus", "Brachiocephalic vein"],
        correctIndex: 0,
        rationale: "The azygos arch curves over the right pulmonary hilum directly into the posterior aspect of the SVC.",
      },
    ],
    questions: [
      { target: "Azygos_Vein", answer: "azygos vein", aliases: [], clue: "Unpaired right paravertebral vein arching over right bronchus into SVC" },
      { target: "Coronary_Sinus", answer: "coronary sinus", aliases: [], clue: "Wide posterior cardiac venous channel emptying into right atrium" },
      { target: "Right_Atrium", answer: "right atrium", aliases: [], clue: "Receiving chamber for SVC, IVC, and coronary sinus blood" },
      { target: "Left_Atrium", answer: "left atrium", aliases: [], clue: "Posterior chamber receiving oxygenated blood from four pulmonary veins" },
      { target: "Wall_of_Left_Ventricle", answer: "left ventricle", aliases: ["wall of left ventricle"], clue: "Thick-walled systemic pump driving cardiac output into the aorta" },
      { target: "Wall_of_Right_Ventricle", answer: "right ventricle", aliases: ["wall of right ventricle"], clue: "Anterior crescentic pump ejecting blood into pulmonary trunk" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 core heart chambers, azygos & coronary sinus",
        questions: [
          { target: "Azygos_Vein", answer: "azygos vein", aliases: [], clue: "Unpaired right paravertebral vein arching over right bronchus into SVC" },
          { target: "Coronary_Sinus", answer: "coronary sinus", aliases: [], clue: "Wide posterior cardiac venous channel emptying into right atrium" },
          { target: "Right_Atrium", answer: "right atrium", aliases: [], clue: "Receiving chamber for SVC, IVC, and coronary sinus blood" },
          { target: "Left_Atrium", answer: "left atrium", aliases: [], clue: "Posterior chamber receiving oxygenated blood from four pulmonary veins" },
          { target: "Wall_of_Left_Ventricle", answer: "left ventricle", aliases: ["wall of left ventricle"], clue: "Thick-walled systemic pump driving cardiac output into the aorta" },
          { target: "Wall_of_Right_Ventricle", answer: "right ventricle", aliases: ["wall of right ventricle"], clue: "Anterior crescentic pump ejecting blood into pulmonary trunk" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Hemiazygos system, cardiac veins & septum",
        questions: [
          { target: "Hemiazygos_Vein", answer: "hemiazygos vein", aliases: [], clue: "Left inferior paravertebral vein crossing T8 midline to azygos" },
          { target: "Accessory_Hemiazygos_Vein", answer: "accessory hemiazygos vein", aliases: [], clue: "Drains left T4–T8 intercostal spaces before crossing to azygos" },
          { target: "Great_Cardiac_Vein", answer: "great cardiac vein", aliases: [], clue: "Ascends beside LAD in anterior interventricular sulcus to coronary sinus" },
          { target: "Internal_Thoracic_Veins", answer: "internal thoracic veins", aliases: ["internal mammary vein"], clue: "Paired sternal veins draining into brachiocephalic veins" },
          { target: "Interventricular_Septum", answer: "interventricular septum", aliases: [], clue: "Muscular & membranous wall dividing right and left ventricles" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Fossa ovalis, conus, pectinate & pericardium",
        questions: [
          { target: "Fossa_Ovalis_of_Right_Atrium", answer: "fossa ovalis", aliases: [], clue: "Oval depression on interatrial septum — remnant of fetal foramen ovale" },
          { target: "Pectinate_Muscles", answer: "pectinate muscles", aliases: [], clue: "Comb-like muscular ridges inside atrial auricles" },
          { target: "Conus_Arteriosus", answer: "conus arteriosus", aliases: ["infundibulum"], clue: "Smooth outflow cone of right ventricle leading into pulmonary valve" },
          { target: "Anterior_Interventricular_Vein", answer: "anterior interventricular vein", aliases: [], clue: "Coronary tributary ascending alongside the LAD artery" },
          { target: "Fibrous_Pericardium", answer: "fibrous pericardium", aliases: ["pericardium"], clue: "Tough outer collagenous sac anchoring the heart to the diaphragm" },
        ],
      },
    },
  },
  {
    id: "upper-limb-bones",
    title: "Upper Limb Bones",
    system: "Skeletal",
    systemColor: "#f7a21a",
    level: 1,
    levelLabel: "Level 1 · Skeletal",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/upper-limb-bones",
    storyHook: {
      lead: "Touch your collarbone, follow it to your shoulder, down your forearm, and into the base of your thumb. Every push, throw, and fine pinch travels this chain.",
      subtext: "Start with the shoulder girdle and long bones, then conquer all 8 carpal bones of the wrist.",
      checkQuestion: "When you fall onto an outstretched hand (FOOSH), which small wrist bone in the anatomical snuffbox is most commonly fractured?",
      options: ["Scaphoid", "Pisiform"],
      correctIndex: 0,
      explanation: "The scaphoid is the most frequently fractured carpal bone and is prone to avascular necrosis due to retrograde blood supply.",
    },
    clinicalPearls: [
      { title: "Humerus & 3 Nerves at Risk", note: "Surgical neck = Axillary nerve; Midshaft (spiral groove) = Radial nerve (wrist drop); Medial epicondyle = Ulnar nerve." },
      { title: "Scaphoid vs. Lunate", note: "Scaphoid tenderness sits in the anatomical snuffbox; lunate dislocation compresses the median nerve inside the carpal tunnel." },
    ],
    vivaQuestions: [
      {
        prompt: "A midshaft humeral fracture in the spiral groove most commonly injures which nerve?",
        options: ["Axillary nerve", "Radial nerve", "Ulnar nerve"],
        correctIndex: 1,
        rationale: "The radial nerve travels in the radial (spiral) groove; injury causes wrist drop.",
      },
      {
        prompt: "Snuffbox tenderness after a FOOSH injury points to a fracture of which carpal bone?",
        options: ["Scaphoid", "Pisiform", "Triquetrum"],
        correctIndex: 0,
        rationale: "The scaphoid forms the floor of the anatomical snuffbox and has retrograde blood supply.",
      },
    ],
    questions: [
      { target: "Clavicle", answer: "clavicle", aliases: ["collarbone", "collar bone"], clue: "S-shaped bone connecting sternum to scapula" },
      { target: "Scapula", answer: "scapula", aliases: ["shoulder blade"], clue: "Triangular flat bone on the posterior thorax" },
      { target: "Humerus", answer: "humerus", aliases: [], clue: "Long bone of the upper arm from shoulder to elbow" },
      { target: "Radius", answer: "radius", aliases: [], clue: "Lateral forearm bone on the thumb side" },
      { target: "Ulna", answer: "ulna", aliases: [], clue: "Medial forearm bone forming the olecranon at the elbow" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 shoulder, arm & forearm bones",
        questions: [
          { target: "Clavicle", answer: "clavicle", aliases: ["collarbone", "collar bone"], clue: "S-shaped bone connecting sternum to scapula" },
          { target: "Scapula", answer: "scapula", aliases: ["shoulder blade"], clue: "Triangular flat bone on the posterior thorax" },
          { target: "Humerus", answer: "humerus", aliases: [], clue: "Long bone of the upper arm from shoulder to elbow" },
          { target: "Radius", answer: "radius", aliases: [], clue: "Lateral forearm bone on the thumb side" },
          { target: "Ulna", answer: "ulna", aliases: [], clue: "Medial forearm bone forming the olecranon at the elbow" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "8 carpal bones of the wrist",
        questions: [
          { target: "Scaphoid_Bone", answer: "scaphoid bone", aliases: ["scaphoid"], clue: "Boat-shaped lateral proximal carpal in the anatomical snuffbox" },
          { target: "Lunate_Bone", answer: "lunate bone", aliases: ["lunate"], clue: "Crescent-shaped central proximal carpal" },
          { target: "Triquetrum_Bone", answer: "triquetrum bone", aliases: ["triquetrum"], clue: "Pyramidal medial proximal carpal" },
          { target: "Pisiform_Bone", answer: "pisiform bone", aliases: ["pisiform"], clue: "Pea-shaped sesamoid carpal in the FCU tendon" },
          { target: "Trapezium_Bone", answer: "trapezium bone", aliases: ["trapezium"], clue: "Distal carpal articulating with the 1st metacarpal of the thumb" },
          { target: "Trapezoid_Bone", answer: "trapezoid bone", aliases: ["trapezoid"], clue: "Smallest distal carpal articulating with the 2nd metacarpal" },
          { target: "Capitate_Bone", answer: "capitate bone", aliases: ["capitate"], clue: "Largest central carpal bone" },
          { target: "Hamate_Bone", answer: "hamate bone", aliases: ["hamate"], clue: "Wedge-shaped medial distal carpal with a palpable hook" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Metacarpals & phalanges of the hand",
        questions: [
          { target: "First_Metacarpal_Bone", answer: "first metacarpal bone", aliases: ["first metacarpal"], clue: "Short, stout metacarpal of the thumb" },
          { target: "Second_Metacarpal_Bone", answer: "second metacarpal bone", aliases: ["second metacarpal"], clue: "Longest metacarpal supporting the index finger" },
          { target: "Fifth_Metacarpal_Bone", answer: "fifth metacarpal bone", aliases: ["fifth metacarpal"], clue: "Medial-most metacarpal supporting the little finger" },
          { target: "Proximal_Phalanx_of_Thumb", answer: "proximal phalanx of thumb", aliases: ["thumb proximal phalanx"], clue: "Proximal bone of the 1st digit" },
          { target: "Distal_Phalanx_of_Index_Finger", answer: "distal phalanx of index finger", aliases: ["distal phalanx index"], clue: "Terminal tip bone of the index finger" },
        ],
      },
    },
  },
  {
    id: "upper-limb-muscles",
    title: "Upper Limb Muscles",
    system: "Muscular",
    systemColor: "#df3a22",
    level: 3,
    levelLabel: "Level 3 · Upper Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/upper-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/upper-limb-muscles",
    storyHook: {
      lead: "Lift your arm out to the side, rotate your shoulder backward, and flex your fingers into a fist. Muscles across shoulder, brachium, forearm, and hand act in kinetic chains.",
      subtext: "Start with the major shoulder and upper-arm movers, then unlock all four SITS rotator cuff muscles, forearm flexors/extensors, and intrinsic hand muscles.",
      checkQuestion: "Which rotator cuff muscle initiates the first 15° of arm abduction before the Deltoid takes over?",
      options: ["Supraspinatus", "Infraspinatus"],
      correctIndex: 0,
      explanation: "Supraspinatus initiates 0°–15° abduction; deltoid abducts 15°–90°. Infraspinatus & teres minor externally rotate; subscapularis internally rotates.",
    },
    clinicalPearls: [
      { title: "Rotator Cuff (SITS)", note: "Supraspinatus, Infraspinatus, Teres minor, and Subscapularis stabilize the humeral head inside the shallow glenoid fossa." },
      { title: "Biceps vs Brachialis", note: "Biceps brachii is the strongest forearm SUPINATOR when flexed; brachialis is the pure workhorse elbow FLEXOR." },
    ],
    vivaQuestions: [
      {
        prompt: "Which single rotator cuff muscle MEDIALLY (internally) rotates the humerus and inserts on the lesser tubercle?",
        options: ["Subscapularis", "Supraspinatus", "Teres minor"],
        correctIndex: 0,
        rationale: "Subscapularis (innervated by upper/lower subscapular nerves) is the only cuff muscle inserting on the lesser tubercle to internally rotate the arm.",
      },
      {
        prompt: "A forearm flexor lying laterally that acts best in mid-pronated ('hammer curl') position and flexes the elbow despite radial nerve supply is:",
        options: ["Brachioradialis", "Pronator teres", "Flexor carpi ulnaris"],
        correctIndex: 0,
        rationale: "Brachioradialis is the classic rule-breaker: posterior-compartment radial nerve supply but flexes the elbow!",
      },
    ],
    questions: [
      { target: "Acromial_Part_of_Deltoid_Muscle", answer: "deltoid", aliases: ["acromial deltoid"], clue: "Primary shoulder abductor from 15° to 90° (axillary nerve)" },
      { target: "Pectoralis_Major_Muscle", answer: "pectoralis major", aliases: ["pec major"], clue: "Large convergent chest muscle flexing, adducting & medially rotating humerus" },
      { target: "Long_Head_of_Biceps_Brachii", answer: "biceps brachii", aliases: ["long head of biceps brachii", "biceps"], clue: "Supinator & flexor passing through bicipital groove into glenoid supraglenoid tubercle" },
      { target: "Long_Head_of_Triceps_Brachii", answer: "triceps brachii", aliases: ["long head of triceps brachii", "triceps"], clue: "Posterior arm extensor crossing shoulder and elbow (radial nerve)" },
      { target: "Brachioradialis_Muscle", answer: "brachioradialis", aliases: [], clue: "Lateral forearm flexor ('beer-drinker muscle') supplied by radial nerve" },
      { target: "Supraspinatus_Muscle", answer: "supraspinatus", aliases: [], clue: "Initiates first 0°–15° arm abduction; most commonly torn rotator cuff tendon" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 prime shoulder, arm & anterior/posterior movers",
        questions: [
          { target: "Acromial_Part_of_Deltoid_Muscle", answer: "deltoid", aliases: ["acromial deltoid"], clue: "Primary shoulder abductor from 15° to 90° (axillary nerve)" },
          { target: "Pectoralis_Major_Muscle", answer: "pectoralis major", aliases: ["pec major"], clue: "Large convergent chest muscle flexing, adducting & medially rotating humerus" },
          { target: "Long_Head_of_Biceps_Brachii", answer: "biceps brachii", aliases: ["long head of biceps brachii", "biceps"], clue: "Supinator & flexor passing through bicipital groove" },
          { target: "Long_Head_of_Triceps_Brachii", answer: "triceps brachii", aliases: ["long head of triceps brachii", "triceps"], clue: "Posterior arm extensor crossing shoulder and elbow (radial nerve)" },
          { target: "Brachialis_Muscle", answer: "brachialis", aliases: [], clue: "Workhorse elbow flexor lying deep to biceps brachii (musculocutaneous)" },
          { target: "Brachioradialis_Muscle", answer: "brachioradialis", aliases: [], clue: "Lateral forearm flexor ('beer-drinker muscle') supplied by radial nerve" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Rotator cuff (SITS), pec minor, coracobrachialis & pronator",
        questions: [
          { target: "Supraspinatus_Muscle", answer: "supraspinatus", aliases: [], clue: "Initiates 0°–15° abduction from supraspinous fossa (suprascapular nerve)" },
          { target: "Infraspinatus_Muscle", answer: "infraspinatus", aliases: [], clue: "Primary external rotator of the shoulder from infraspinous fossa" },
          { target: "Teres_Minor_Muscle", answer: "teres minor", aliases: [], clue: "External rotator innervated by axillary nerve below infraspinatus" },
          { target: "Subscapularis_Muscle", answer: "subscapularis", aliases: [], clue: "Anterior rotator cuff internal rotator on costal surface of scapula" },
          { target: "Teres_Major_Muscle", answer: "teres major", aliases: [], clue: "'Lat's little helper' — adducts and medially rotates humerus (lower subscapular)" },
          { target: "Pectoralis_Minor_Muscle", answer: "pectoralis minor", aliases: ["pec minor"], clue: "Anchors coracoid process to ribs 3–5; landmark diving axillary artery parts" },
          { target: "Coracobrachialis_Muscle", answer: "coracobrachialis", aliases: [], clue: "Pierced directly by the musculocutaneous nerve as it exits axilla" },
          { target: "Pronator_Teres", answer: "pronator teres", aliases: [], clue: "Forms medial border of cubital fossa; median nerve passes between its heads" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Forearm compartments & intrinsic hand muscles",
        questions: [
          { target: "Flexor_Carpi_Radialis", answer: "flexor carpi radialis", aliases: ["fcr"], clue: "Flexes and abducts wrist; tendon sits just medial to radial pulse" },
          { target: "Flexor_Carpi_Ulnaris", answer: "flexor carpi ulnaris", aliases: ["fcu"], clue: "Ulnar nerve flexor inserting onto pisiform bone; cubital tunnel roof" },
          { target: "Palmaris_Longus_Muscle", answer: "palmaris longus", aliases: [], clue: "Central wrist flexor absent in ~15% of people; inserts into palmar aponeurosis" },
          { target: "Extensor_Carpi_Radialis_Longus", answer: "extensor carpi radialis longus", aliases: ["ecrl"], clue: "Extends & abducts wrist during power grip (radial nerve)" },
          { target: "Extensor_Digitorum", answer: "extensor digitorum", aliases: [], clue: "Primary finger extensor fanning via dorsal extensor hoods (PIN)" },
          { target: "Flexor_Digitorum_Superficialis", answer: "flexor digitorum superficialis", aliases: ["fds"], clue: "Splits over proximal phalanges (Camper chiasm) to flex PIP joints" },
          { target: "Flexor_Digitorum_Profundus", answer: "flexor digitorum profundus", aliases: ["fdp"], clue: "Only muscle flexing DIP joints; dual median (AIN) & ulnar innervation" },
          { target: "Abductor_Pollicis_Brevis", answer: "abductor pollicis brevis", aliases: [], clue: "Superficial thenar muscle compressed in carpal tunnel syndrome" },
          { target: "Opponens_Pollicis_Muscle", answer: "opponens pollicis", aliases: [], clue: "Rotates 1st metacarpal for thumb-to-pinky opposition (recurrent median nerve)" },
          { target: "First_Dorsal_Interosseous_Muscle_of_Hand", answer: "first dorsal interosseous", aliases: [], clue: "DAB abducts index finger; wasting signals deep ulnar nerve palsy" },
        ],
      },
    },
  },
  {
    id: "upper-limb-nerves",
    title: "Brachial Plexus & Arm Nerves",
    system: "Nervous",
    systemColor: "#7247f5",
    level: 4,
    levelLabel: "Level 4 · Upper Limb Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/upper-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/upper-limb-nerves",
    storyHook: {
      lead: "Five anterior rami (C5–T1) weave behind your clavicle into the Brachial Plexus — Roots, Trunks, Divisions, Cords, Branches — before shooting down into every finger.",
      subtext: "Trace the cords around the axillary artery, then follow the five big terminal nerves: Axillary, Musculocutaneous, Radial, Median, and Ulnar.",
      checkQuestion: "Injury at which humeral landmark damages the Axillary Nerve and flattens the deltoid contour?",
      options: ["Surgical neck of humerus", "Spiral groove"],
      correctIndex: 0,
      explanation: "Axillary nerve & posterior circumflex humeral artery wrap around the surgical neck; spiral groove houses the radial nerve.",
    },
    clinicalPearls: [
      { title: "Saturday Night Palsy & Carpal Tunnel", note: "Radial nerve (spiral groove) = wrist drop. Median nerve (carpal tunnel) = thenar wasting + sensory loss to lateral 3.5 digits." },
      { title: "Ulnar Nerve & Froment Sign", note: "Guyon's canal / cubital tunnel injury causes ulnar claw hand (4th/5th digits) and interosseous wasting." },
    ],
    vivaQuestions: [
      {
        prompt: "Which terminal branch runs behind the medial epicondyle ('funny bone') and innervates most intrinsic hand muscles?",
        options: ["Ulnar nerve", "Median nerve", "Radial nerve"],
        correctIndex: 0,
        rationale: "The ulnar nerve passes through the cubital tunnel posterior to the medial epicondyle and supplies all intrinsic hand muscles except LOAF.",
      },
      {
        prompt: "Pure motor palsy causing inability to flex the thumb IP (FPL) and index DIP (FDP) without sensory loss implicates which branch?",
        options: ["Anterior interosseous nerve (AIN)", "Deep branch of radial nerve (PIN)", "Musculocutaneous nerve"],
        correctIndex: 0,
        rationale: "AIN (branch of median nerve) causes the classic 'OK sign' Kiloh-Nevin pinch deficit.",
      },
    ],
    questions: [
      { target: "Axillary_Nerve", answer: "axillary nerve", aliases: [], clue: "C5–C6 posterior cord branch winding around surgical neck to deltoid" },
      { target: "Musculocutaneous_Nerve_to_Brachialis", answer: "musculocutaneous nerve", aliases: [], clue: "C5–C7 lateral cord terminal branch piercing coracobrachialis for arm flexors" },
      { target: "Median_Nerve", answer: "median nerve", aliases: [], clue: "Formed by medial & lateral cords; passes through carpal tunnel to LOAF & pronators" },
      { target: "Ulnar_Nerve", answer: "ulnar nerve", aliases: [], clue: "C8–T1 medial cord branch behind medial epicondyle supplying hand intrinsics" },
      { target: "Deep_Branch_of_Radial_Nerve", answer: "radial nerve", aliases: ["deep branch of radial nerve", "pin"], clue: "Posterior cord nerve in spiral groove innervating all arm & forearm extensors" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 classic terminal nerves of the upper limb",
        questions: [
          { target: "Axillary_Nerve", answer: "axillary nerve", aliases: [], clue: "C5–C6 posterior cord branch winding around surgical neck to deltoid" },
          { target: "Musculocutaneous_Nerve_to_Brachialis", answer: "musculocutaneous nerve", aliases: [], clue: "C5–C7 lateral cord terminal branch piercing coracobrachialis for arm flexors" },
          { target: "Median_Nerve", answer: "median nerve", aliases: [], clue: "Formed by medial & lateral cords; passes through carpal tunnel to LOAF" },
          { target: "Ulnar_Nerve", answer: "ulnar nerve", aliases: [], clue: "C8–T1 medial cord branch behind medial epicondyle supplying hand intrinsics" },
          { target: "Deep_Branch_of_Radial_Nerve", answer: "radial nerve", aliases: ["deep branch of radial nerve", "pin"], clue: "Supplies arm/forearm extensors via spiral groove and supinator" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Brachial plexus trunks, cords & shoulder branches",
        questions: [
          { target: "Middle_Trunk_of_Brachial_Plexus", answer: "middle trunk brachial plexus", aliases: ["middle trunk of brachial plexus"], clue: "Continuation of C7 root exiting between anterior & middle scalenes" },
          { target: "Lateral_Cord_of_Brachial_Plexus", answer: "lateral cord brachial plexus", aliases: ["lateral cord"], clue: "Named for position lateral to axillary artery; yields musculocutaneous" },
          { target: "Medial_Cord_of_Brachial_Plexus", answer: "medial cord brachial plexus", aliases: ["medial cord"], clue: "Continuation of inferior trunk (C8–T1) giving ulnar & medial root of median" },
          { target: "Dorsal_Scapular_Nerve", answer: "dorsal scapular nerve", aliases: [], clue: "C5 root nerve supplying rhomboid major, minor, and levator scapulae" },
          { target: "Lateral_Pectoral_Nerve", answer: "lateral pectoral nerve", aliases: [], clue: "C5–C7 lateral cord branch piercing clavipectoral fascia to pec major" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "AIN, deep ulnar & digital cutaneous branches",
        questions: [
          { target: "Anterior_Interosseous_Nerve_of_Forearm", answer: "anterior interosseous nerve", aliases: ["ain"], clue: "Pure motor median branch to FPL, lateral half FDP, and pronator quadratus" },
          { target: "Deep_Branch_of_Ulnar_Nerve", answer: "deep ulnar nerve", aliases: ["deep branch of ulnar nerve"], clue: "Passes Guyon's canal around hook of hamate to interossei & adductor pollicis" },
          { target: "Medial_Pectoral_Nerve", answer: "medial pectoral nerve", aliases: [], clue: "Pierces pectoralis minor to supply both pec minor and sternocostal pec major" },
          { target: "Common_Palmar_Digital_Branches_of_Median_Nerve", answer: "palmar digital median nerves", aliases: ["common palmar digital branches of median nerve"], clue: "Carry sensation from palmar thumb, index, middle & radial ring finger" },
          { target: "Dorsal_Digital_Branches_of_Radial_Nerve", answer: "dorsal digital radial nerves", aliases: ["superficial radial nerve"], clue: "Cutaneous branches supplying dorsolateral hand & anatomical snuffbox" },
        ],
      },
    },
  },
  {
    id: "upper-limb-arteries",
    title: "Upper Limb Arteries",
    system: "Cardiovascular",
    systemColor: "#df2941",
    level: 4,
    levelLabel: "Level 4 · Upper Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/arterial/upper-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/upper-limb-arteries",
    storyHook: {
      lead: "Feel your pulse at the base of your thumb (radial artery), then trace that same continuous tube back past the elbow, armpit, and first rib: one highway with five regional names.",
      subtext: "Subclavian becomes Axillary at the 1st rib, Brachial at teres major, and splits into Radial & Ulnar below the cubital fossa.",
      checkQuestion: "At which anatomical border does the Axillary Artery change its name to the Brachial Artery?",
      options: ["Inferior border of Teres Major", "Lateral border of 1st rib"],
      correctIndex: 0,
      explanation: "Subclavian -> Axillary at lateral 1st rib; Axillary -> Brachial at inferior border of teres major.",
    },
    clinicalPearls: [
      { title: "Brachial Pulse & Volkmann Contracture", note: "Brachial artery sits medial to biceps tendon (used for BP cuff) and is endangered in pediatric supracondylar humeral fractures." },
      { title: "Allen Test (Palmar Arches)", note: "Ulnar artery predominantly feeds the superficial palmar arch; radial feeds the deep palmar arch — anastomosing for safety." },
    ],
    vivaQuestions: [
      {
        prompt: "Which artery accompanies the Radial nerve inside the spiral groove of the humerus?",
        options: ["Deep brachial (profunda brachii) artery", "Posterior circumflex humeral artery", "Ulnar artery"],
        correctIndex: 0,
        rationale: "The profunda brachii artery enters the triangular interval with the radial nerve along the humeral shaft.",
      },
    ],
    questions: [
      { target: "Subclavian_Artery", answer: "subclavian artery", aliases: ["subclavian"], clue: "Arches over 1st rib behind anterior scalene to feed the entire upper limb" },
      { target: "Axillary_Artery", answer: "axillary artery", aliases: [], clue: "Divided into 3 parts by pectoralis minor; surrounded by brachial plexus cords" },
      { target: "Brachial_Artery", answer: "brachial artery", aliases: [], clue: "Main arm artery auscultated for blood pressure in cubital fossa" },
      { target: "Radial_Artery", answer: "radial artery", aliases: [], clue: "Lateral forearm pulse artery crossing anatomical snuffbox to deep palmar arch" },
      { target: "Ulnar_Artery", answer: "ulnar artery", aliases: [], clue: "Medial forearm artery passing Guyon's canal into superficial palmar arch" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 main arterial segments from chest to wrist",
        questions: [
          { target: "Subclavian_Artery", answer: "subclavian artery", aliases: ["subclavian"], clue: "Arches over 1st rib behind anterior scalene to feed the entire upper limb" },
          { target: "Axillary_Artery", answer: "axillary artery", aliases: [], clue: "Divided into 3 parts by pectoralis minor; surrounded by brachial plexus cords" },
          { target: "Brachial_Artery", answer: "brachial artery", aliases: [], clue: "Main arm artery auscultated for blood pressure in cubital fossa" },
          { target: "Radial_Artery", answer: "radial artery", aliases: [], clue: "Lateral forearm pulse artery crossing anatomical snuffbox to deep palmar arch" },
          { target: "Ulnar_Artery", answer: "ulnar artery", aliases: [], clue: "Medial forearm artery passing Guyon's canal into superficial palmar arch" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep brachial, palmar arches & shoulder trunks",
        questions: [
          { target: "Deep_Brachial_Artery", answer: "deep brachial artery", aliases: ["profunda brachii"], clue: "Largest brachial branch traveling with radial nerve in spiral groove" },
          { target: "Superficial_Palmar_Arch", answer: "superficial palmar arch", aliases: [], clue: "Dominant ulnar-fed arterial arc lying just deep to palmar aponeurosis" },
          { target: "Deep_Palmar_Arch", answer: "deep palmar arch", aliases: [], clue: "Dominant radial-fed arterial arc resting across metacarpal bases" },
          { target: "Thoracoacromial_Artery", answer: "thoracoacromial artery", aliases: [], clue: "2nd-part axillary trunk bursting into pectoral, deltoid, acromial & clavicular branches" },
          { target: "Suprascapular_Artery", answer: "suprascapular artery", aliases: [], clue: "Runs OVER the superior transverse scapular ligament ('Army over bridge')" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Circumflex humeral, interosseous & digital branches",
        questions: [
          { target: "Posterior_Circumflex_Humeral_Artery", answer: "posterior circumflex humeral artery", aliases: [], clue: "Exits quadrangular space alongside axillary nerve around surgical neck" },
          { target: "Anterior_Interosseous_Artery", answer: "anterior interosseous artery", aliases: [], clue: "Deep forearm artery hugging interosseous membrane with AIN" },
          { target: "Thoracodorsal_Artery", answer: "thoracodorsal artery", aliases: [], clue: "Terminal subscapular branch perfusing latissimus dorsi" },
          { target: "Princeps_Pollicis_Artery", answer: "princeps pollicis artery", aliases: [], clue: "Main nutrient artery to the thumb from deep palmar arch" },
          { target: "Radialis_Indicis_Artery", answer: "radialis indicis artery", aliases: [], clue: "Supplies lateral side of index finger directly from radial/deep palmar system" },
        ],
      },
    },
  },
  {
    id: "upper-limb-veins",
    title: "Upper Limb Veins",
    system: "Cardiovascular",
    systemColor: "#2563eb",
    level: 4,
    levelLabel: "Level 4 · Upper Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/venous/upper-limb-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/upper-limb-veins",
    storyHook: {
      lead: "Look at the inside of your elbow or back of your hand. Superficial veins weave right under the skin to drain into deep axillary and subclavian trunks.",
      subtext: "Cephalic runs up the lateral arm through the deltopectoral groove; basilic runs medially and joins brachial veins to form the axillary vein.",
      checkQuestion: "Which superficial vein links the Cephalic and Basilic veins across the cubital fossa and is the #1 site for venipuncture?",
      options: ["Median cubital vein", "Deep brachial vein"],
      correctIndex: 0,
      explanation: "The median cubital vein bridges cephalic and basilic veins right over the protective bicipital aponeurosis.",
    },
    clinicalPearls: [
      { title: "Median Cubital & Bicipital Aponeurosis", note: "Sits over the bicipital aponeurosis, shielding the underlying brachial artery and median nerve during blood draws." },
      { title: "Cephalic Vein in Deltopectoral Groove", note: "Widely used surgical cutdown/access landmark piercing the clavipectoral fascia to empty into the axillary vein." },
    ],
    vivaQuestions: [
      {
        prompt: "Which two superficial veins form the classic 'lateral vs medial' drainage highways up the forearm and arm?",
        options: ["Cephalic (lateral) & Basilic (medial)", "Radial & Ulnar", "Azygos & Hemiazygos"],
        correctIndex: 0,
        rationale: "Cephalic ascends along the lateral (thumb) border into the deltopectoral triangle; basilic ascends medially.",
      },
    ],
    questions: [
      { target: "Cephalic_Vein", answer: "cephalic vein", aliases: [], clue: "Lateral superficial arm vein ascending through the deltopectoral groove" },
      { target: "Basilic_Vein", answer: "basilic vein", aliases: [], clue: "Medial superficial vein piercing deep fascia mid-arm to form axillary vein" },
      { target: "Median_Cubital_Vein", answer: "median cubital vein", aliases: [], clue: "Diagonal antecubital bridge between cephalic and basilic — #1 venipuncture site" },
      { target: "Axillary_Vein", answer: "axillary vein", aliases: [], clue: "Major deep vein draining upper limb from teres major to 1st rib" },
      { target: "Subclavian_Vein", answer: "subclavian vein", aliases: [], clue: "Passes ANTERIOR to anterior scalene tendon to join IJV at venous angle" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary superficial & deep upper-limb veins",
        questions: [
          { target: "Cephalic_Vein", answer: "cephalic vein", aliases: [], clue: "Lateral superficial arm vein ascending through the deltopectoral groove" },
          { target: "Basilic_Vein", answer: "basilic vein", aliases: [], clue: "Medial superficial vein piercing deep fascia mid-arm to form axillary vein" },
          { target: "Median_Cubital_Vein", answer: "median cubital vein", aliases: [], clue: "Diagonal antecubital bridge between cephalic and basilic — #1 venipuncture site" },
          { target: "Axillary_Vein", answer: "axillary vein", aliases: [], clue: "Major deep vein draining upper limb from teres major to 1st rib" },
          { target: "Subclavian_Vein", answer: "subclavian vein", aliases: [], clue: "Passes ANTERIOR to anterior scalene tendon to join IJV at venous angle" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep venae comitantes & forearm superficials",
        questions: [
          { target: "Brachial_Veins", answer: "brachial veins", aliases: ["brachial vein"], clue: "Paired venae comitantes flanking brachial artery in arm" },
          { target: "Median_Antebrachial_Vein", answer: "median antebrachial vein", aliases: [], clue: "Drains palmar venous plexus up the anterior midline forearm" },
          { target: "Radial_Veins", answer: "radial veins", aliases: [], clue: "Deep venae comitantes accompanying radial artery in lateral forearm" },
          { target: "Ulnar_Veins", answer: "ulnar veins", aliases: [], clue: "Deep venae comitantes accompanying ulnar artery in medial forearm" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Dorsal network, deep brachial & palmar venous arches",
        questions: [
          { target: "Deep_Brachial_Vein", answer: "deep brachial vein", aliases: [], clue: "Deep companion vein ascending along profunda brachii artery" },
          { target: "Dorsal_Venous_Network_of_Hand", answer: "dorsal venous network of hand", aliases: ["dorsal venous arch"], clue: "Subcutaneous veins on dorsum of hand giving rise to cephalic & basilic" },
          { target: "Deep_Venous_Palmar_Arch", answer: "deep venous palmar arch", aliases: [], clue: "Deep metacarpal venous arc draining into radial venae comitantes" },
          { target: "Superficial_Venous_Palmar_Arch", answer: "superficial venous palmar arch", aliases: [], clue: "Accompanies superficial palmar arterial arch in palm" },
        ],
      },
    },
  },
  {
    id: "pelvis",
    title: "Pelvis",
    system: "Skeletal",
    systemColor: "#f7a21a",
    level: 1,
    levelLabel: "Level 1 · Skeletal",
    difficulty: "Easy",
    free: false,
    modelUrl: "/models/medanat/regions/skeletal/pelvis.glb",
    explorePath: "/medanat/explore/pelvis",
    storyHook: {
      lead: "Place your hands on your hips — your palms rest on the iliac crests. Three fused bones on each side form a weight-bearing ring with the sacrum.",
      subtext: "Ilium, ischium, and pubis meet at the acetabulum (hip socket) to transfer upper-body weight into both femurs.",
      checkQuestion: "When you sit upright on a hard bench, which pelvic bone bears your body weight?",
      options: ["Ischium", "Pubis"],
      correctIndex: 0,
      explanation: "The ischial tuberosities ('sit bones') bear your weight when seated and serve as the proximal attachment for the hamstrings.",
    },
    clinicalPearls: [
      { title: "Pelvic Ring Stability", note: "Because the pelvis is a rigid ring, a displaced fracture in one spot almost always implies a second break or SI joint disruption." },
      { title: "ASIS & Inguinal Ligament", note: "The anterior superior iliac spine (ASIS) is the lateral anchor of the inguinal ligament and sartorius muscle." },
    ],
    questions: [
      { target: "Ilium", answer: "ilium", aliases: [], clue: "Broad superior flare of the hip bone forming the iliac crest" },
      { target: "Ischium", answer: "ischium", aliases: [], clue: "Posteroinferior part of the hip bone bearing weight when sitting" },
      { target: "Pubis", answer: "pubis", aliases: ["pubic bone"], clue: "Anterior portion of the hip bone meeting at the pubic symphysis" },
      { target: "Sacrum", answer: "sacrum", aliases: [], clue: "Triangular bone formed by five fused sacral vertebrae" },
      { target: "Coccyx", answer: "coccyx", aliases: ["tailbone"], clue: "Small terminal tailbone inferior to the sacrum" },
    ],
    vivaQuestions: [
      {
        prompt: "Which three pelvic bones fuse during adolescence to form the deep Acetabulum (hip socket)?",
        options: ["Ilium, Ischium & Pubis", "Sacrum, Ilium & Coccyx", "Femur, Pubis & Ischium"],
        correctIndex: 0,
        rationale: "The triradiate cartilage unites ilium (superior), ischium (posteroinferior), and pubis (anterior) within the acetabulum.",
      },
    ],
  },
  {
    id: "pelvis-muscles",
    title: "Pelvic Floor & Perineum Muscles",
    system: "Muscular",
    systemColor: "#e11d48",
    level: 3,
    levelLabel: "Level 3 · Pelvis & Abdomen Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/pelvic-floor.glb",
    ghostSkeletonUrl: "/models/medanat/regions/skeletal/pelvis.glb",
    explorePath: "/medanat/explore/pelvis-muscles",
    storyHook: {
      lead: "Suspending every pelvic organ against gravity is a hammock-like muscular sling: the Levator Ani and Coccygeus forming the pelvic diaphragm above the perineal pouch.",
      subtext: "Master the three levator ani parts first (pubococcygeus, iliococcygeus, puboanalis), then explore the external sphincters and perineal body.",
      checkQuestion: "Which muscular sling maintains fecal continence by creating an anorectal angle around the rectum?",
      options: ["Levator ani (Puborectalis/Pubococcygeus)", "Ischiocavernosus"],
      correctIndex: 0,
      explanation: "The U-shaped levator ani sling (S2–S4 pudendal / levator ani nerve) pulls the anorectal junction anteriorly to maintain continence.",
    },
    clinicalPearls: [
      { title: "Perineal Body (Central Tendon)", note: "Fibromuscular hub anchoring bulbospongiosus, superficial/deep transverse perineals, external anal sphincter, and levator ani." },
      { title: "Pudendal Nerve Block (S2–S4)", note: "Given near the ischial spine / sacrospinous ligament — anesthetizes perineum and external anal sphincter." },
    ],
    vivaQuestions: [
      {
        prompt: "Which two muscles compose the main muscular pelvic diaphragm supporting pelvic viscera?",
        options: ["Levator ani & Coccygeus", "Iliacus & Psoas major", "Obturator internus & Piriformis"],
        correctIndex: 0,
        rationale: "The levator ani (pubococcygeus, puborectalis, iliococcygeus) plus coccygeus form the pelvic diaphragm.",
      },
    ],
    questions: [
      { target: "Pubococcygeus_Muscle", answer: "pubococcygeus", aliases: ["levator ani", "pubococcygeus muscle"], clue: "Main medial levator ani sheet coursing from pubis toward coccyx" },
      { target: "Iliococcygeus_Muscle", answer: "iliococcygeus", aliases: ["iliococcygeus muscle"], clue: "Posterolateral levator ani sheet arising from tendinous arch over obturator internus" },
      { target: "Coccygeus_Muscle", answer: "coccygeus", aliases: ["ischiococcygeus"], clue: "Posterior pelvic diaphragm muscle spanning ischial spine to coccyx/sacrum" },
      { target: "Bulbospongiosus_Muscle", answer: "bulbospongiosus", aliases: ["bulbospongiosus muscle"], clue: "Superficial perineal midline muscle uniting at perineal body" },
      { target: "Superficial_Part_of_External_Anal_Sphincter", answer: "external anal sphincter", aliases: ["anal sphincter"], clue: "Voluntary skeletal ring maintaining fecal continence (inferior rectal nerve S2–S4)" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 primary pelvic diaphragm & perineal muscles",
        questions: [
          { target: "Pubococcygeus_Muscle", answer: "pubococcygeus", aliases: ["levator ani", "pubococcygeus muscle"], clue: "Main medial levator ani sheet coursing from pubis toward coccyx" },
          { target: "Iliococcygeus_Muscle", answer: "iliococcygeus", aliases: ["iliococcygeus muscle"], clue: "Posterolateral levator ani sheet from tendinous arch to anococcygeal body" },
          { target: "Coccygeus_Muscle", answer: "coccygeus", aliases: ["ischiococcygeus"], clue: "Posterior pelvic diaphragm muscle lining the sacrospinous ligament" },
          { target: "Bulbospongiosus_Muscle", answer: "bulbospongiosus", aliases: ["bulbospongiosus muscle"], clue: "Superficial urogenital triangle muscle uniting with perineal body" },
          { target: "Ischiocavernosus_Muscle", answer: "ischiocavernosus", aliases: ["ischiocavernosus muscle"], clue: "Oblique muscle sheathing crura along the ischiopubic ramus" },
          { target: "Superficial_Part_of_External_Anal_Sphincter", answer: "external anal sphincter", aliases: ["anal sphincter"], clue: "Voluntary skeletal ring around anal canal (S2–S4)" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep sphincters, transverse perineals & perineal body",
        questions: [
          { target: "Puboanalis_Muscle", answer: "puboanalis", aliases: [], clue: "Medialmost pubococcygeus fibers blending into longitudinal anal wall" },
          { target: "Superficial_Transverse_Perineal_Muscle", answer: "superficial transverse perineal", aliases: [], clue: "Stabilizes perineal body across posterior urogenital triangle" },
          { target: "Deep_Transverse_Perineal_Muscle", answer: "deep transverse perineal", aliases: [], clue: "Fibromuscular deep perineal pouch sheet supporting prostate/urethra" },
          { target: "Deep_Part_of_External_Anal_Sphincter", answer: "deep external anal sphincter", aliases: [], clue: "Annular deep fibers blending seamlessly with puborectalis sling" },
          { target: "Perineal_Body", answer: "perineal body", aliases: ["central tendon of perineum"], clue: "Central fibromuscular anchor crucial to prevent pelvic organ prolapse" },
          { target: "Anococcygeal_Ligament", answer: "anococcygeal ligament", aliases: ["anococcygeal body"], clue: "Median raphe anchoring levator ani and anal sphincter to coccyx" },
        ],
      },
    },
  },
  {
    id: "abdomen-pelvis-nerves",
    title: "Abdomen & Pelvis Nerves",
    system: "Nervous",
    systemColor: "#7247f5",
    level: 4,
    levelLabel: "Level 4 · Pelvis & Abdomen Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/abdomen-and-pelvis.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/abdomen-pelvis-nerves",
    storyHook: {
      lead: "Along the abdominal aorta lie giant prevertebral autonomic relays — Celiac, SMA, IMA & Hypogastric plexuses — while the abdominal wall and perineum receive L1 and S2–S4 somatic trunks.",
      subtext: "Learn the foregut/midgut/hindgut autonomic plexuses first, then trace the iliohypogastric, ilioinguinal, hypogastric, and pudendal nerves.",
      checkQuestion: "Injury to which somatic L1 nerve running through the inguinal canal causes burning groin pain post-hernia repair?",
      options: ["Ilioinguinal nerve", "Pudendal nerve"],
      correctIndex: 0,
      explanation: "The ilioinguinal nerve (L1) traverses the inguinal canal beside the spermatic cord/round ligament; the pudendal nerve (S2–S4) supplies the perineum.",
    },
    clinicalPearls: [
      { title: "Celiac Plexus & Cancer Pain", note: "Celiac ganglia flank the celiac trunk at T12–L1 — neurolytic celiac plexus block relieves severe refractory pancreatic cancer pain." },
      { title: "Superior Hypogastric Plexus & Pelvis Surgery", note: "Sits right over the L5/promontory aortic bifurcation; sympathetic injury impairs ejaculation while sparing parasympathetic erection (S2–S4)." },
    ],
    vivaQuestions: [
      {
        prompt: "Which prevertebral autonomic plexus drapes the origins of the Abdominal Aorta at T12–L1 to supply foregut viscera?",
        options: ["Celiac plexus", "Inferior hypogastric plexus", "Iliohypogastric nerve"],
        correctIndex: 0,
        rationale: "The celiac plexus & ganglia receive greater splanchnic sympathetic and posterior vagal parasympathetic inputs for the foregut.",
      },
    ],
    questions: [
      { target: "Celiac_Plexus", answer: "celiac plexus", aliases: ["solar plexus"], clue: "Largest abdominal autonomic plexus wrapping celiac trunk at T12–L1" },
      { target: "Superior_Mesenteric_Plexus", answer: "superior mesenteric plexus", aliases: [], clue: "Autonomic midgut network supplying small bowel to proximal 2/3 transverse colon" },
      { target: "Inferior_Mesenteric_Plexus", answer: "inferior mesenteric plexus", aliases: [], clue: "Hindgut autonomic network descending along IMA to splenic flexure & rectum" },
      { target: "Ilioinguinal_Nerve", answer: "ilioinguinal nerve", aliases: [], clue: "L1 nerve traversing inguinal canal; at risk during open inguinal herniorrhaphy" },
      { target: "Pudendal_Nerve", answer: "pudendal nerve", aliases: [], clue: "S2–S4 somatic perineal nerve exiting lesser sciatic foramen via Alcock's canal" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 core abdominal & pelvic autonomic/somatic trunks",
        questions: [
          { target: "Celiac_Plexus", answer: "celiac plexus", aliases: ["solar plexus"], clue: "Largest abdominal autonomic plexus wrapping celiac trunk at T12–L1" },
          { target: "Superior_Mesenteric_Plexus", answer: "superior mesenteric plexus", aliases: [], clue: "Autonomic midgut network supplying small bowel to transverse colon" },
          { target: "Inferior_Mesenteric_Plexus", answer: "inferior mesenteric plexus", aliases: [], clue: "Hindgut autonomic network descending along IMA to descending/sigmoid colon" },
          { target: "Ilioinguinal_Nerve", answer: "ilioinguinal nerve", aliases: [], clue: "L1 nerve traversing inguinal canal; supplies anterior scrotum/labia & medial thigh" },
          { target: "Pudendal_Nerve", answer: "pudendal nerve", aliases: [], clue: "S2–S4 primary somatic nerve of perineum, external sphincters & external genitalia" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Celiac/aorticorenal ganglia, hypogastric & L1 nerves",
        questions: [
          { target: "Celiac_Ganglia", answer: "celiac ganglia", aliases: [], clue: "Paired semilunar sympathetic ganglia flanking celiac trunk before aortic hiatus" },
          { target: "Aorticorenal_Ganglia", answer: "aorticorenal ganglia", aliases: [], clue: "Synaptic relay stations at renal artery origins for lesser splanchnic fibers" },
          { target: "Superior_Hypogastric_Plexus", answer: "superior hypogastric plexus", aliases: [], clue: "Presacral sympathetic mesh lying anterior to L5 and aortic bifurcation" },
          { target: "Iliohypogastric_Nerve", answer: "iliohypogastric nerve", aliases: [], clue: "L1 branch above ilioinguinal supplying hypogastric & lateral gluteal skin" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Pelvic autonomic chains & inferior hypogastric relay",
        questions: [
          { target: "Hypogastric_Nerve", answer: "hypogastric nerve", aliases: [], clue: "Right & left sympathetic cords descending into pelvis to inferior hypogastric plexus" },
          { target: "Inferior_Hypogastric_Plexus", answer: "inferior hypogastric plexus", aliases: ["pelvic plexus"], clue: "Mixed sympathetic + S2–S4 pelvic splanchnic network beside rectum & bladder" },
          { target: "Lumbar_Ganglia", answer: "lumbar sympathetic ganglia", aliases: [], clue: "Paravertebral sympathetic trunk nodes medial to psoas major L1–L4" },
          { target: "Sacral_Ganglia", answer: "sacral sympathetic ganglia", aliases: [], clue: "Pelvic paravertebral ganglia descending medial to anterior sacral foramina" },
        ],
      },
    },
  },
  {
    id: "abdomen-pelvis-arteries",
    title: "Abdomen & Pelvis Arteries",
    system: "Cardiovascular",
    systemColor: "#df2941",
    level: 4,
    levelLabel: "Level 4 · Pelvis & Abdomen Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/arterial/abdomen-and-pelvis.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/abdomen-pelvis-arteries",
    storyHook: {
      lead: "Below the diaphragm at T12, the Abdominal Aorta gives three unpaired midline gut branches (Celiac, SMA, IMA) plus paired renal & gonadal arteries before bifurcating at L4.",
      subtext: "Remember the embryologic rule: Celiac (T12) = Foregut, SMA (L1) = Midgut, IMA (L3) = Hindgut; bifurcation = L4.",
      checkQuestion: "A posterior duodenal ulcer erodes most dangerously into which artery running directly behind the 1st part of the duodenum?",
      options: ["Gastroduodenal artery", "Splenic artery"],
      correctIndex: 0,
      explanation: "Posterior duodenal ulcers erode into the gastroduodenal artery causing brisk upper GI hemorrhage; gastric lesser curvature ulcers erode the left gastric.",
    },
    clinicalPearls: [
      { title: "Nutcracker Syndrome (SMA & Left Renal Vein)", note: "Left renal vein passes right through the acute angle between SMA and abdominal aorta." },
      { title: "Leriche Syndrome (L4 Aortic Bifurcation)", note: "Aortoiliac occlusion produces triad of buttock claudication, absent femoral pulses, and erectile dysfunction." },
    ],
    vivaQuestions: [
      {
        prompt: "What are the three direct arterial branches arising from the Celiac Trunk at T12?",
        options: ["Left gastric, Splenic, Common hepatic", "SMA, IMA, Renal", "Gastroduodenal, Cystic, Right gastric"],
        correctIndex: 0,
        rationale: "The classic celiac trifurcation splits into Left Gastric, Splenic, and Common Hepatic arteries.",
      },
      {
        prompt: "Where does the Abdominal Aorta bifurcate into the Left and Right Common Iliac Arteries?",
        options: ["L4 vertebral level", "T12 diaphragmatic hiatus", "L1–L2 renal level"],
        correctIndex: 0,
        rationale: "At L4 (level of the umbilicus / supracristal plane), the abdominal aorta divides into common iliac arteries.",
      },
    ],
    questions: [
      { target: "Celiac_Trunk", answer: "celiac trunk", aliases: ["celiac artery"], clue: "T12 unpaired foregut trunk dividing into left gastric, splenic & common hepatic" },
      { target: "Superior_Mesenteric_Artery", answer: "superior mesenteric artery", aliases: ["sma"], clue: "L1 midgut artery crossing anterior to 3rd duodenum & left renal vein" },
      { target: "Inferior_Mesenteric_Artery", answer: "inferior mesenteric artery", aliases: ["ima"], clue: "L3 hindgut artery supplying distal transverse, descending, sigmoid & upper rectum" },
      { target: "Renal_Artery_Left", answer: "renal artery", aliases: ["left renal artery"], clue: "L1–L2 high-flow paired aorta branch perfusing kidney cortex & medulla" },
      { target: "Common_Iliac_Artery", answer: "common iliac artery", aliases: [], clue: "Terminal L4 aorta bifurcation splitting at SI joint into internal & external iliac" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary abdominal & iliac arterial trunks",
        questions: [
          { target: "Celiac_Trunk", answer: "celiac trunk", aliases: ["celiac artery"], clue: "T12 unpaired foregut trunk dividing into left gastric, splenic & common hepatic" },
          { target: "Superior_Mesenteric_Artery", answer: "superior mesenteric artery", aliases: ["sma"], clue: "L1 midgut artery crossing anterior to 3rd duodenum & left renal vein" },
          { target: "Inferior_Mesenteric_Artery", answer: "inferior mesenteric artery", aliases: ["ima"], clue: "L3 hindgut artery supplying distal colon & superior rectum" },
          { target: "Renal_Artery_Left", answer: "renal artery", aliases: ["left renal artery"], clue: "L1–L2 high-flow paired aorta branch perfusing kidneys" },
          { target: "Common_Iliac_Artery", answer: "common iliac artery", aliases: [], clue: "L4 aorta bifurcation splitting into internal and external iliac arteries" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Celiac branches & internal/external iliac split",
        questions: [
          { target: "Left_Gastric_Artery", answer: "left gastric artery", aliases: [], clue: "Smallest celiac branch running along lesser curvature of stomach" },
          { target: "Splenic_Artery", answer: "splenic artery", aliases: [], clue: "Tortuous largest celiac branch coursing superior to pancreas to spleen" },
          { target: "Common_Hepatic_Artery", answer: "common hepatic artery", aliases: [], clue: "Short trunk dividing into proper hepatic and gastroduodenal arteries" },
          { target: "External_Iliac_Artery", answer: "external iliac artery", aliases: [], clue: "Courses along medial psoas to become femoral artery beneath inguinal ligament" },
          { target: "Internal_Iliac_Artery", answer: "internal iliac artery", aliases: [], clue: "Principal pelvic arterial supply giving uterine/vesical, gluteal & pudendal" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Gastroduodenal, proper hepatic, cystic, pudendal & gonadal",
        questions: [
          { target: "Gastroduodenal_Artery", answer: "gastroduodenal artery", aliases: ["gda"], clue: "Runs behind 1st duodenum — classic source of posterior duodenal ulcer bleed" },
          { target: "Proper_Hepatic_Artery", answer: "proper hepatic artery", aliases: [], clue: "Ascends within portal triad in free edge of hepatoduodenal ligament" },
          { target: "Cystic_Artery", answer: "cystic artery", aliases: [], clue: "Gallbladder arterial supply; typically crosses Calot's cystohepatic triangle (~75–85%), though variant extra-triangle courses occur" },
          { target: "Internal_Pudendal_Artery", answer: "internal pudendal artery", aliases: [], clue: "Travels Alcock's pudendal canal to supply perineum and erectile tissue" },
          { target: "Testicular_Artery", answer: "testicular artery", aliases: ["gonadal artery"], clue: "L2 aorta branch descending retroperitoneally via spermatic cord" },
          { target: "Appendicular_Artery", answer: "appendicular artery", aliases: [], clue: "End-artery branch of ileocolic running in mesoappendix; vulnerable to thrombosis" },
        ],
      },
    },
  },
  {
    id: "abdomen-pelvis-veins",
    title: "Portal System & Abdominal Veins",
    system: "Cardiovascular",
    systemColor: "#2563eb",
    level: 4,
    levelLabel: "Level 4 · Pelvis & Abdomen Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/venous/abdomen-and-pelvis-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/abdomen-pelvis-veins",
    storyHook: {
      lead: "Unlike somatic veins that pour straight into the Inferior Vena Cava, nutrient-rich blood from gut, spleen, and pancreas converges into the Hepatic Portal Vein to pass through liver sinusoids first.",
      subtext: "Trace the IVC systemic highway separately from the Splenic + SMV -> Portal Vein -> Hepatic Veins drainage loop.",
      checkQuestion: "Which two veins unite directly posterior to the neck of the pancreas at L2 to form the Hepatic Portal Vein?",
      options: ["Splenic vein & Superior Mesenteric vein", "Left renal vein & IVC"],
      correctIndex: 0,
      explanation: "Splenic vein (carrying IMV blood) + Superior Mesenteric Vein unite behind the pancreatic neck to form the Portal Vein.",
    },
    clinicalPearls: [
      { title: "Portal Hypertension & Caput Medusae", note: "Increased portal resistance shunts blood through portosystemic anastomoses, causing esophageal varices (hematemesis), anorectal varices (distinct from hemorrhoids), and paraumbilical caput medusae." },
      { title: "Left Gonadal Vein -> Left Renal Vein (Varicocele)", note: "Because the left testicular vein enters the left renal vein at a 90° angle, left varicocele is far more common — or warns of RCC." },
    ],
    vivaQuestions: [
      {
        prompt: "Which three veins drain hepatic venous blood from the liver directly into the Inferior Vena Cava just below the diaphragm?",
        options: ["Right, Middle (Intermediate) & Left Hepatic veins", "Hepatic portal, Splenic & Cystic veins", "SMV, IMV & Portal vein"],
        correctIndex: 0,
        rationale: "Hepatic sinusoids drain via Right, Middle, and Left Hepatic Veins straight into the subdiaphragmatic IVC.",
      },
    ],
    questions: [
      { target: "Inferior_Vena_Cava", answer: "inferior vena cava", aliases: ["ivc"], clue: "Largest body vein formed at L5 returning lower-body blood through T8 caval opening" },
      { target: "Hepatic_Portal_Vein", answer: "hepatic portal vein", aliases: ["portal vein"], clue: "Valveless venous trunk formed by splenic + SMV delivering gut blood to liver" },
      { target: "Superior_Mesenteric_Vein", answer: "superior mesenteric vein", aliases: ["smv"], clue: "Drains small intestine and proximal colon right of SMA to form portal vein" },
      { target: "Splenic_Vein", answer: "splenic vein", aliases: [], clue: "Runs straight behind pancreas receiving IMV before forming portal vein" },
      { target: "Left_Renal_Vein", answer: "left renal vein", aliases: ["renal vein"], clue: "Longer renal vein crossing between aorta & SMA receiving left gonadal & adrenal" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 cornerstone systemic IVC & portal trunks",
        questions: [
          { target: "Inferior_Vena_Cava", answer: "inferior vena cava", aliases: ["ivc"], clue: "Largest body vein formed at L5 returning lower-body blood through T8" },
          { target: "Hepatic_Portal_Vein", answer: "hepatic portal vein", aliases: ["portal vein"], clue: "Valveless venous trunk delivering nutrient gut blood to liver sinusoids" },
          { target: "Superior_Mesenteric_Vein", answer: "superior mesenteric vein", aliases: ["smv"], clue: "Drains small intestine & proximal colon to join splenic vein" },
          { target: "Splenic_Vein", answer: "splenic vein", aliases: [], clue: "Courses posterior to pancreas receiving IMV before portal confluence" },
          { target: "Left_Renal_Vein", answer: "left renal vein", aliases: ["renal vein"], clue: "Crosses between SMA & aorta ('nutcracker zone') to enter IVC" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "IMV, hepatic veins & iliac venous confluence",
        questions: [
          { target: "Inferior_Mesenteric_Vein", answer: "inferior mesenteric vein", aliases: ["imv"], clue: "Drains hindgut (descending colon to superior rectum) uphill into splenic vein" },
          { target: "Left_Hepatic_Vein", answer: "left hepatic vein", aliases: [], clue: "Drains left liver segments II & III into suprahepatic IVC" },
          { target: "Right_Hepatic_Vein", answer: "right hepatic vein", aliases: [], clue: "Largest hepatic outflow draining right liver lobe into IVC" },
          { target: "Common_Iliac_Vein", answer: "common iliac vein", aliases: [], clue: "Unite right of L5 vertebra beneath right common iliac artery to form IVC" },
          { target: "External_Iliac_Vein", answer: "external iliac vein", aliases: [], clue: "Direct upward continuation of femoral vein behind inguinal ligament" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Middle hepatic, internal iliac, gonadal & pudendal",
        questions: [
          { target: "Intermediate_Hepatic_Vein", answer: "middle hepatic vein", aliases: ["intermediate hepatic vein"], clue: "Cantlie's line vein separating functional left and right liver halves" },
          { target: "Right_Renal_Vein", answer: "right renal vein", aliases: [], clue: "Short right renal trunk draining directly into lateral IVC (right gonadal vein typically drains directly into IVC)" },
          { target: "Internal_Iliac_Vein", answer: "internal iliac vein", aliases: [], clue: "Drains pelvic venous plexuses into common iliac vein" },
          { target: "Left_Testicular_Vein", answer: "left testicular vein", aliases: ["left gonadal vein"], clue: "Drains pampiniform plexus at 90° into left renal vein (varicocele site)" },
          { target: "Internal_Pudendal_Vein", answer: "internal pudendal vein", aliases: [], clue: "Returns perineal & deep dorsal venous blood toward internal iliac" },
        ],
      },
    },
  },
  {
    id: "lower-limb-bones",
    title: "Lower Limb Bones",
    system: "Skeletal",
    systemColor: "#f7a21a",
    level: 1,
    levelLabel: "Level 1 · Skeletal",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/lower-limb-bones",
    storyHook: {
      lead: "From the hip socket down to the heel, your lower limb is built for impact and locomotion — carrying multiples of your body weight on every stride.",
      subtext: "Learn the thigh, knee, and shin bones first, then master all 7 tarsals of the ankle and hindfoot.",
      checkQuestion: "Which ankle bone sits directly beneath the tibia and transmits the entire body's weight to the foot?",
      options: ["Talus", "Cuboid"],
      correctIndex: 0,
      explanation: "The talus forms the ankle mortise with the tibia and fibula and has no muscular attachments.",
    },
    clinicalPearls: [
      { title: "Femoral Neck & AVN", note: "Intracapsular femoral neck fractures disrupt retinacular arteries from the medial femoral circumflex, risking avascular necrosis." },
      { title: "Fibular Neck & Foot Drop", note: "The common fibular (peroneal) nerve wraps around the fibular neck — injury causes foot drop." },
    ],
    questions: [
      { target: "Femur", answer: "femur", aliases: ["thigh bone"], clue: "Longest and strongest bone in the human body" },
      { target: "Patella", answer: "patella", aliases: ["kneecap"], clue: "Sesamoid bone protecting the anterior knee joint" },
      { target: "Tibia", answer: "tibia", aliases: ["shin bone", "shinbone"], clue: "Larger, weight-bearing medial bone of the lower leg" },
      { target: "Fibula", answer: "fibula", aliases: [], clue: "Slender lateral bone of the lower leg" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "4 major thigh & leg bones",
        questions: [
          { target: "Femur", answer: "femur", aliases: ["thigh bone"], clue: "Longest and strongest bone in the human body" },
          { target: "Patella", answer: "patella", aliases: ["kneecap"], clue: "Sesamoid bone protecting the anterior knee joint" },
          { target: "Tibia", answer: "tibia", aliases: ["shin bone", "shinbone"], clue: "Larger, weight-bearing medial bone of the lower leg" },
          { target: "Fibula", answer: "fibula", aliases: [], clue: "Slender lateral bone of the lower leg" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "7 tarsal bones of the ankle & hindfoot",
        questions: [
          { target: "Calcaneus", answer: "calcaneus", aliases: ["heel bone"], clue: "Largest tarsal bone forming the heel" },
          { target: "Talus", answer: "talus", aliases: ["ankle bone"], clue: "Weight-transmitting tarsal articulating with tibia and fibula" },
          { target: "Navicular_Bone", answer: "navicular bone", aliases: ["navicular"], clue: "Boat-shaped medial tarsal anterior to the talar head" },
          { target: "Cuboid_Bone", answer: "cuboid bone", aliases: ["cuboid"], clue: "Cube-shaped lateral tarsal anterior to the calcaneus" },
          { target: "Medial_Cuneiform_Bone", answer: "medial cuneiform bone", aliases: ["medial cuneiform"], clue: "Largest of the three cuneiforms on the medial foot" },
          { target: "Intermediate_Cuneiform_Bone", answer: "intermediate cuneiform bone", aliases: ["intermediate cuneiform"], clue: "Smallest wedge-shaped cuneiform between medial and lateral" },
          { target: "Lateral_Cuneiform_Bone", answer: "lateral cuneiform bone", aliases: ["lateral cuneiform"], clue: "Lateral-most cuneiform articulating with the 3rd metatarsal" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Metatarsals & phalanges of the foot",
        questions: [
          { target: "First_Metatarsal_Bone", answer: "first metatarsal bone", aliases: ["first metatarsal"], clue: "Thickest, shortest metatarsal supporting the great toe" },
          { target: "Second_Metatarsal_Bone", answer: "second metatarsal bone", aliases: ["second metatarsal"], clue: "Longest metatarsal forming the keystone of the foot" },
          { target: "Fifth_Metatarsal_Bone", answer: "fifth metatarsal bone", aliases: ["fifth metatarsal"], clue: "Lateral metatarsal with a prominent styloid tuberosity" },
          { target: "Proximal_Phalanx_of_Great_Toe", answer: "proximal phalanx of great toe", aliases: ["hallux proximal phalanx"], clue: "Stout proximal phalanx of the hallux" },
          { target: "Distal_Phalanx_of_Great_Toe", answer: "distal phalanx of great toe", aliases: ["hallux distal phalanx"], clue: "Terminal bone of the great toe" },
        ],
      },
    },
  },
  {
    id: "lower-limb-muscles",
    title: "Lower Limb Muscles",
    system: "Muscular",
    systemColor: "#df3a22",
    level: 3,
    levelLabel: "Level 3 · Lower Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/lower-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/lower-limb-muscles",
    storyHook: {
      lead: "Rise up from a chair, sprint forward, and stand on your tiptoes. Powerful gluteals, quadriceps, hamstrings, and the triceps surae calf pump your stride.",
      subtext: "Begin with the major gluteal, thigh, and calf movers, then examine all three vasti, hip adductors, rotators, and leg/foot compartments.",
      checkQuestion: "Which gluteal muscle prevents contralateral pelvic drop (Trendelenburg sign) during single-leg stance?",
      options: ["Gluteus medius (Superior gluteal nerve)", "Gluteus maximus (Inferior gluteal nerve)"],
      correctIndex: 0,
      explanation: "Gluteus medius & minimus abduct the hip and keep the pelvis level in stance phase; injury produces Trendelenburg gait.",
    },
    clinicalPearls: [
      { title: "IT Band, Piriformis & Sciatic Nerve", note: "Tight piriformis can compress the underlying sciatic nerve exiting the greater sciatic foramen." },
      { title: "Achilles Rupture & Thompson Test", note: "The calcaneal tendon (Gastrocnemius + Soleus) lacks plantarflexion when calf is squeezed after rupture." },
    ],
    vivaQuestions: [
      {
        prompt: "Which compartment of the leg dorsiflexes the ankle and is innervated by the Deep Fibular Nerve?",
        options: ["Anterior compartment (Tibialis anterior)", "Lateral compartment (Fibularis longus)", "Superficial posterior (Gastrocnemius/Soleus)"],
        correctIndex: 0,
        rationale: "Tibialis anterior and anterior extensors dorsiflex the ankle via Deep Fibular nerve; injury causes foot drop.",
      },
    ],
    questions: [
      { target: "Gluteus_Maximus_Muscle", answer: "gluteus maximus", aliases: ["gluteus maximus muscle"], clue: "Most superficial buttock extensor rising stairs & standing from chair" },
      { target: "Gluteus_Medius_Muscle", answer: "gluteus medius", aliases: [], clue: "Key hip abductor keeping pelvis level during single-leg stance" },
      { target: "Sartorius_Muscle", answer: "sartorius", aliases: [], clue: "Longest muscle in body ('tailor muscle') running ASIS to pes anserinus" },
      { target: "Vastus_Lateralis_Muscle", answer: "vastus lateralis", aliases: [], clue: "Largest lateral quadriceps knee extensor; classic pediatric IM injection site" },
      { target: "Tibialis_Anterior_Muscle", answer: "tibialis anterior", aliases: [], clue: "Primary ankle dorsiflexor & inverter lateral to tibial crest" },
      { target: "Gastrocnemius", answer: "gastrocnemius", aliases: ["gastrocnemius muscle"], clue: "Two-headed posterior calf muscle plantarflexing ankle & flexing knee" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 essential hip, thigh & lower-leg movers",
        questions: [
          { target: "Gluteus_Maximus_Muscle", answer: "gluteus maximus", aliases: ["gluteus maximus muscle"], clue: "Most superficial buttock extensor rising stairs & standing from chair" },
          { target: "Gluteus_Medius_Muscle", answer: "gluteus medius", aliases: [], clue: "Key hip abductor keeping pelvis level during single-leg stance" },
          { target: "Sartorius_Muscle", answer: "sartorius", aliases: [], clue: "Longest muscle in body ('tailor muscle') running ASIS to pes anserinus" },
          { target: "Vastus_Lateralis_Muscle", answer: "vastus lateralis", aliases: [], clue: "Largest lateral quadriceps knee extensor; pediatric IM injection site" },
          { target: "Tibialis_Anterior_Muscle", answer: "tibialis anterior", aliases: [], clue: "Primary ankle dorsiflexor & inverter lateral to tibial crest" },
          { target: "Gastrocnemius", answer: "gastrocnemius", aliases: ["gastrocnemius muscle"], clue: "Two-headed posterior calf muscle feeding the calcaneal (Achilles) tendon" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Quads, hamstrings, adductors, iliopsoas & soleus",
        questions: [
          { target: "Vastus_Medialis_Muscle", answer: "vastus medialis", aliases: ["vmo"], clue: "Teardrop medial quad stabilizing patella against lateral tracking" },
          { target: "Semitendinosus_Muscle", answer: "semitendinosus", aliases: [], clue: "Medial hamstring forming cord-like pes anserinus tendon" },
          { target: "Semimembranosus_Muscle", answer: "semimembranosus", aliases: [], clue: "Deep flattened medial hamstring inserting onto posterior medial tibia" },
          { target: "Adductor_Longus", answer: "adductor longus", aliases: [], clue: "Anterior medial thigh adductor forming medial border of femoral triangle" },
          { target: "Adductor_Magnus", answer: "adductor magnus", aliases: [], clue: "Massive dual-innervated (obturator + tibial) adductor forming adductor hiatus" },
          { target: "Gracilis_Muscle", answer: "gracilis", aliases: [], clue: "Strap-like superficial thigh adductor uniting in pes anserinus" },
          { target: "Psoas_Major", answer: "psoas major", aliases: ["iliopsoas"], clue: "T12–L4 chief hip flexor descending beneath inguinal ligament to lesser trochanter" },
          { target: "Soleus_Muscle", answer: "soleus", aliases: [], clue: "Broad slow-twitch antigravity calf muscle deep to gastrocnemius" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Deep rotators, fibularis, tibialis posterior & tendons",
        questions: [
          { target: "Piriformis_Muscle", answer: "piriformis", aliases: [], clue: "Exits greater sciatic foramen as landmark dividing gluteal vessels & sciatic nerve" },
          { target: "Iliacus_Muscle", answer: "iliacus", aliases: [], clue: "Lines iliac fossa and joins psoas tendon to flex the hip (femoral nerve)" },
          { target: "Pectineus_Muscle", answer: "pectineus", aliases: [], clue: "Flat superior femoral-triangle floor muscle flexing & adducting hip" },
          { target: "Tibialis_Posterior_Muscle", answer: "tibialis posterior", aliases: [], clue: "Deep posterior leg inverter supporting the medial longitudinal foot arch" },
          { target: "Fibularis_Longus_Muscle", answer: "fibularis longus", aliases: ["peroneus longus"], clue: "Superficial lateral ankle evertor whose tendon crosses under plantar foot" },
          { target: "Fibularis_Brevis_Muscle", answer: "fibularis brevis", aliases: ["peroneus brevis"], clue: "Evertor inserting on 5th metatarsal styloid (avulsion Jones/pseudo-Jones fracture)" },
          { target: "Popliteus_Muscle", answer: "popliteus", aliases: [], clue: "Laterally rotates femur on planted tibia to 'unlock' full knee extension" },
          { target: "Calcaneal_Tendon", answer: "achilles tendon", aliases: ["calcaneal tendon"], clue: "Strongest tendon in body uniting gastrocnemius & soleus onto calcaneus" },
          { target: "Iliotibial_Tract", answer: "iliotibial band", aliases: ["it band", "iliotibial tract"], clue: "Thickened fascia lata band inserting on Gerdy's tubercle of lateral tibia" },
        ],
      },
    },
  },
  {
    id: "lower-limb-nerves",
    title: "Lower Limb & Sacral Nerves",
    system: "Nervous",
    systemColor: "#7247f5",
    level: 4,
    levelLabel: "Level 4 · Lower Limb Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/lower-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/lower-limb-nerves",
    storyHook: {
      lead: "Two great plexuses govern your lower body: Lumbar Plexus (Femoral, Obturator) anteriorly, and Lumbosacral Plexus (massive Sciatic Nerve) descending posteriorly to the toes.",
      subtext: "Trace the anterior Femoral/Obturator/Saphenous nerves first, then follow Sciatic splitting into Tibial and Common Fibular above the knee.",
      checkQuestion: "Wrapping tightly around the neck of the fibula, which nerve is commonly injured causing foot drop?",
      options: ["Common fibular (peroneal) nerve", "Tibial nerve"],
      correctIndex: 0,
      explanation: "The common fibular nerve winds superficially around the fibular neck — fracture or tight cast causes loss of ankle dorsiflexion (foot drop).",
    },
    clinicalPearls: [
      { title: "Sciatic Safe Injection Quadrant", note: "IM gluteal injections go in the SUPEROLATERAL quadrant (above & lateral) to protect the sciatic nerve exiting inferior to piriformis." },
      { title: "Saphenous vs Sural Cutaneous Supply", note: "Saphenous (femoral) supplies medial leg/arch alongside GSV; Sural supplies lateral foot alongside Small Saphenous Vein." },
    ],
    vivaQuestions: [
      {
        prompt: "Which nerve exits the Obturator Canal to supply the medial (adductor) compartment of the thigh?",
        options: ["Obturator nerve", "Femoral nerve", "Superior gluteal nerve"],
        correctIndex: 0,
        rationale: "The obturator nerve (L2–L4 ventral divisions) supplies gracilis, adductor longus/brevis/magnus, and obturator externus.",
      },
    ],
    questions: [
      { target: "Sciatic_Nerve", answer: "sciatic nerve", aliases: [], clue: "Largest nerve in the human body (L4–S3) exiting below piriformis to posterior thigh" },
      { target: "Femoral_Nerve", answer: "femoral nerve", aliases: [], clue: "L2–L4 lateral to femoral artery supplying quadriceps, sartorius & iliacus" },
      { target: "Obturator_Nerve", answer: "obturator nerve", aliases: [], clue: "L2–L4 nerve piercing obturator canal to supply medial thigh adductors" },
      { target: "Tibial_Nerve", answer: "tibial nerve", aliases: [], clue: "Medial sciatic division supplying all posterior calf plantarflexors & sole" },
      { target: "Common_Fibular_Nerve", answer: "common fibular nerve", aliases: ["common peroneal nerve"], clue: "Hugs fibular neck laterally; injury leads to foot drop & high-stepping gait" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary lower-limb motor & mixed nerves",
        questions: [
          { target: "Sciatic_Nerve", answer: "sciatic nerve", aliases: [], clue: "Largest nerve in the human body (L4–S3) exiting below piriformis" },
          { target: "Femoral_Nerve", answer: "femoral nerve", aliases: [], clue: "L2–L4 lateral to femoral sheath supplying quadriceps & knee jerk" },
          { target: "Obturator_Nerve", answer: "obturator nerve", aliases: [], clue: "L2–L4 medial thigh adductor supply through obturator foramen" },
          { target: "Tibial_Nerve", answer: "tibial nerve", aliases: [], clue: "Sciatic division behind knee passing tarsal tunnel to posterior calf & sole" },
          { target: "Common_Fibular_Nerve", answer: "common fibular nerve", aliases: ["common peroneal nerve"], clue: "Winds around fibular neck before splitting into superficial & deep fibular" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Gluteal nerves & cutaneous leg highways",
        questions: [
          { target: "Superior_Gluteal_Nerve", answer: "superior gluteal nerve", aliases: [], clue: "Only nerve exiting SUPERIOR to piriformis (supplies gluteus medius/minimus/TFL)" },
          { target: "Inferior_Gluteal_Nerve", answer: "inferior gluteal nerve", aliases: [], clue: "Exits inferior to piriformis exclusively for gluteus maximus" },
          { target: "Saphenous_Nerve", answer: "saphenous nerve", aliases: [], clue: "Longest cutaneous branch of femoral nerve accompanying Great Saphenous Vein" },
          { target: "Sural_Nerve", answer: "sural nerve", aliases: [], clue: "Sensory nerve of posterolateral calf & lateral foot (harvested for nerve grafts)" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Genitofemoral & plantar foot nerves",
        questions: [
          { target: "Genitofemoral_Nerve", answer: "genitofemoral nerve", aliases: [], clue: "L1–L2 nerve piercing psoas — mediates cremasteric reflex efferent/afferent loop" },
          { target: "Medial_Plantar_Nerve", answer: "medial plantar nerve", aliases: [], clue: "Supplies medial 3.5 plantar toes plus abductor hallucis & FHB (LAFF)" },
          { target: "Lateral_Plantar_Nerve", answer: "lateral plantar nerve", aliases: [], clue: "Ulnar homolog of foot supplying lateral 1.5 toes & interossei" },
        ],
      },
    },
  },
  {
    id: "lower-limb-arteries",
    title: "Lower Limb Arteries",
    system: "Cardiovascular",
    systemColor: "#df2941",
    level: 4,
    levelLabel: "Level 4 · Lower Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/arterial/lower-limb.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/lower-limb-arteries",
    storyHook: {
      lead: "Passing the mid-inguinal point, the External Iliac becomes the Femoral Artery, dives behind the knee via the adductor hiatus to become Popliteal, and pulses down to the top of your foot.",
      subtext: "Trace the four classic lower-limb pulse points: Femoral (groin), Popliteal (behind knee), Posterior Tibial (medial malleolus), and Dorsalis Pedis (foot dorsum).",
      checkQuestion: "Which branch of the Profunda Femoris provides the main blood supply to the adult Femoral Head (endangered in femoral neck fracture)?",
      options: ["Medial circumflex femoral artery", "Anterior tibial artery"],
      correctIndex: 0,
      explanation: "Retinacular branches of the medial circumflex femoral artery travel along the femoral neck — disruption causes avascular necrosis.",
    },
    clinicalPearls: [
      { title: "Popliteal Aneurysm & Adductor Hiatus", note: "The popliteal artery lies deepest right against the knee capsule — supracondylar femur fracture or posterior knee dislocation risks limb ischemia." },
      { title: "Peripheral Arterial Exam", note: "Palpate Posterior Tibial behind the medial malleolus and Dorsalis Pedis lateral to EHL tendon." },
    ],
    vivaQuestions: [
      {
        prompt: "Through which muscular opening in Adductor Magnus does the Femoral Artery exit to become the Popliteal Artery?",
        options: ["Adductor hiatus", "Femoral canal", "Greater sciatic foramen"],
        correctIndex: 0,
        rationale: "The femoral artery + vein pass through the adductor hiatus at the distal third of the thigh to enter the popliteal fossa.",
      },
    ],
    questions: [
      { target: "Femoral_Artery", answer: "femoral artery", aliases: [], clue: "Central highway of femoral triangle & adductor canal from inguinal ligament" },
      { target: "Deep_Femoral_Artery", answer: "deep femoral artery", aliases: ["profunda femoris"], clue: "Main nutrient supplier to thigh compartments & femoral neck circumflexes" },
      { target: "Popliteal_Artery", answer: "popliteal artery", aliases: [], clue: "Deepest popliteal fossa vessel splitting into anterior & posterior tibial" },
      { target: "Anterior_Tibial_Artery", answer: "anterior tibial artery", aliases: [], clue: "Pierces interosseous membrane to enter anterior leg & feed Dorsalis Pedis" },
      { target: "Posterior_Tibial_Artery", answer: "posterior tibial artery", aliases: [], clue: "Pulses posterior to medial malleolus alongside tibial nerve in tarsal tunnel" },
      { target: "Dorsalis_Pedis_Artery", answer: "dorsalis pedis artery", aliases: ["dorsalis pedis"], clue: "Palpated lateral to EHL tendon on foot dorsum; dives to deep plantar arch" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "6 essential lower-limb pulse & main arterial trunks",
        questions: [
          { target: "Femoral_Artery", answer: "femoral artery", aliases: [], clue: "Central highway of femoral triangle & adductor canal from inguinal ligament" },
          { target: "Deep_Femoral_Artery", answer: "deep femoral artery", aliases: ["profunda femoris"], clue: "Main nutrient supplier to thigh compartments & femoral neck circumflexes" },
          { target: "Popliteal_Artery", answer: "popliteal artery", aliases: [], clue: "Deepest popliteal fossa vessel splitting below knee" },
          { target: "Anterior_Tibial_Artery", answer: "anterior tibial artery", aliases: [], clue: "Pierces interosseous membrane to descend anterior compartment" },
          { target: "Posterior_Tibial_Artery", answer: "posterior tibial artery", aliases: [], clue: "Pulses behind medial malleolus alongside tibial nerve" },
          { target: "Dorsalis_Pedis_Artery", answer: "dorsalis pedis artery", aliases: ["dorsalis pedis"], clue: "Key dorsal foot pulse lateral to extensor hallucis longus tendon" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Hip circumflexes, obturator & fibular artery",
        questions: [
          { target: "Medial_Circumflex_Femoral_Artery", answer: "medial circumflex femoral artery", aliases: [], clue: "Critical retinacular source to femoral head; torn in hip neck fractures" },
          { target: "Lateral_Circumflex_Femoral_Artery", answer: "lateral circumflex femoral artery", aliases: [], clue: "Passes posterior to sartorius to supply lateral thigh & knee anastomosis" },
          { target: "Obturator_Artery", answer: "obturator artery", aliases: [], clue: "Supplies medial adductors & ligamentum teres artery of femoral head" },
          { target: "Fibular_Artery", answer: "fibular artery", aliases: ["peroneal artery"], clue: "Branch of posterior tibial descending posteromedial to fibula" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Plantar arches, arcuate & genicular collaterals",
        questions: [
          { target: "Medial_Plantar_Artery", answer: "medial plantar artery", aliases: [], clue: "Smaller medial terminal branch of posterior tibial feeding great toe" },
          { target: "Lateral_Plantar_Artery", answer: "lateral plantar artery", aliases: [], clue: "Larger terminal branch sweeping laterally to form the deep plantar arch" },
          { target: "Arcuate_Artery_of_Foot", answer: "arcuate artery of foot", aliases: ["arcuate artery"], clue: "Arches laterally across metatarsal bases from dorsalis pedis" },
          { target: "Superior_Medial_Genicular_Artery", answer: "superior medial genicular artery", aliases: [], clue: "Knee collateral branch forming articular bypass around patella" },
        ],
      },
    },
  },
  {
    id: "lower-limb-veins",
    title: "Lower Limb Veins",
    system: "Cardiovascular",
    systemColor: "#2563eb",
    level: 4,
    levelLabel: "Level 4 · Lower Limb Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/regions/venous/lower-limb-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/lower-limb-veins",
    storyHook: {
      lead: "Blood returns uphill from your toes against gravity using two paired systems connected by one-way perforators: superficial Saphenous veins and deep Femoral-Popliteal trunks.",
      subtext: "Remember: Great Saphenous = anterior to medial malleolus -> saphenous opening (femoral vein); Small Saphenous = posterior to lateral malleolus -> popliteal vein.",
      checkQuestion: "Which superficial leg vein is harvested for CABG grafts and courses directly ANTERIOR to the medial malleolus (Saphenous cutdown site)?",
      options: ["Great saphenous vein", "Small saphenous vein"],
      correctIndex: 0,
      explanation: "The Great Saphenous Vein is the longest vein in the body — consistently found anterior to the medial malleolus alongside the saphenous nerve.",
    },
    clinicalPearls: [
      { title: "DVT & Calf Muscle Pump", note: "Deep vein thrombosis commonly begins in deep calf soleal/popliteal/femoral veins and risks pulmonary embolism." },
      { title: "Saphenous Nerve Injury in Varicose Vein Surgery", note: "Because GSV runs right beside the saphenous nerve below the knee, stripping can cause medial shin numbness." },
    ],
    vivaQuestions: [
      {
        prompt: "Into which deep vein does the Small (Lesser) Saphenous Vein empty behind the knee?",
        options: ["Popliteal vein", "Femoral vein", "Deep femoral vein"],
        correctIndex: 0,
        rationale: "The Small Saphenous Vein ascends posteriorly along the midline calf with the sural nerve and drains into the popliteal vein.",
      },
    ],
    questions: [
      { target: "Great_Saphenous_Vein", answer: "great saphenous vein", aliases: ["gsv"], clue: "Longest superficial vein ascending anterior to medial malleolus to femoral vein" },
      { target: "Small_Saphenous_Vein", answer: "small saphenous vein", aliases: ["ssv", "lesser saphenous vein"], clue: "Courses posterior to lateral malleolus with sural nerve into popliteal vein" },
      { target: "Femoral_Vein", answer: "femoral vein", aliases: [], clue: "Major deep thigh vein lying medial to femoral artery inside femoral sheath" },
      { target: "Popliteal_Vein", answer: "popliteal vein", aliases: [], clue: "Superficial-most neurovascular vessel in popliteal fossa receiving SSV" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "4 classic superficial & deep lower-limb veins",
        questions: [
          { target: "Great_Saphenous_Vein", answer: "great saphenous vein", aliases: ["gsv"], clue: "Longest superficial vein ascending anterior to medial malleolus to femoral vein" },
          { target: "Small_Saphenous_Vein", answer: "small saphenous vein", aliases: ["ssv", "lesser saphenous vein"], clue: "Courses posterior to lateral malleolus with sural nerve into popliteal vein" },
          { target: "Femoral_Vein", answer: "femoral vein", aliases: [], clue: "Major deep thigh vein lying medial to femoral artery inside femoral sheath" },
          { target: "Popliteal_Vein", answer: "popliteal vein", aliases: [], clue: "Formed behind knee by tibial veins; receives Small Saphenous Vein" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep femoral & tibial/fibular venae comitantes",
        questions: [
          { target: "Deep_Femoral_Vein", answer: "deep femoral vein", aliases: ["profunda femoris vein"], clue: "Drains deep thigh compartments into proximal femoral vein" },
          { target: "Anterior_Tibial_Veins", answer: "anterior tibial veins", aliases: [], clue: "Paired deep veins ascending anterior leg alongside anterior tibial artery" },
          { target: "Posterior_Tibial_Veins", answer: "posterior tibial veins", aliases: [], clue: "Main deep calf DVT site joining popliteal vein behind knee" },
          { target: "Fibular_Veins", answer: "fibular veins", aliases: ["peroneal veins"], clue: "Deep lateral-posterior calf veins uniting with posterior tibial veins" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Foot venous arches & posterior arch perforator",
        questions: [
          { target: "Dorsal_Venous_Arch_of_Foot", answer: "dorsal venous arch of foot", aliases: ["dorsal venous arch"], clue: "Subcutaneous arc across metatarsals draining into medial GSV & lateral SSV" },
          { target: "Dorsalis_Pedis_Veins", answer: "dorsalis pedis veins", aliases: [], clue: "Paired deep dorsal foot veins feeding anterior tibial veins" },
          { target: "Plantar_Venous_Arch", answer: "plantar venous arch", aliases: [], clue: "Deep foot-sole venous pump compressed on every step" },
          { target: "Posterior_Arch_Vein", answer: "posterior arch vein", aliases: ["leonardos vein"], clue: "Medial calf GSV tributary linked to Cockett perforators (venous ulcers)" },
        ],
      },
    },
  },
  {
    id: "muscular",
    title: "Major Muscles",
    system: "Muscular",
    systemColor: "#df3a22",
    level: 3,
    levelLabel: "Level 3 · Muscular",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/full.glb",
    explorePath: "/medanat/explore/muscular",
    storyHook: {
      lead: "Raise your arm out to the side, then flex your elbow against resistance. You can feel the prime movers tighten beneath your skin.",
      subtext: "Skeletal muscles cross joints to create torque — learn the major anterior and posterior movers by region.",
      checkQuestion: "Which shoulder muscle is the primary abductor of the arm from 15° to 90°?",
      options: ["Deltoid", "Pectoralis Major"],
      correctIndex: 0,
      explanation: "The middle fibers of the deltoid abduct the arm from 15° to 90° (innervated by the axillary nerve).",
    },
    clinicalPearls: [
      { title: "Deltoid & Axillary Nerve", note: "Give intramuscular injections in the middle deltoid safely below the acromion to avoid axillary nerve injury." },
      { title: "Biceps Reflex (C5–C6)", note: "Tapping the biceps tendon tests the musculocutaneous nerve and C5–C6 spinal roots." },
    ],
    vivaQuestions: [
      {
        prompt: "Which nerve innervates the Biceps Brachii (anterior arm flexor & supinator)?",
        options: ["Musculocutaneous nerve", "Radial nerve", "Axillary nerve"],
        correctIndex: 0,
        rationale: "Musculocutaneous nerve (C5–C6) supplies the anterior compartment of the arm (BBC: Biceps, Brachialis, Coracobrachialis).",
      },
      {
        prompt: "Which movement is primarily lost if the Axillary nerve is injured?",
        options: ["Arm abduction 15°–90°", "Elbow extension", "Wrist flexion"],
        correctIndex: 0,
        rationale: "The axillary nerve innervates the deltoid, the prime abductor of the shoulder from 15° to 90°.",
      },
    ],
    questions: [
      { target: "Deltoid", answer: "deltoid", aliases: ["deltoid muscle"], clue: "Rounded triangular shoulder muscle abducting the arm" },
      { target: "Pectoralis_Major", answer: "pectoralis major", aliases: ["pec major"], clue: "Large fan-shaped anterior chest muscle" },
      { target: "Biceps_Brachii", answer: "biceps brachii", aliases: ["biceps"], clue: "Two-headed anterior arm flexor and supinator" },
      { target: "Rectus_Abdominis", answer: "rectus abdominis", aliases: ["abs"], clue: "Paired strap muscle along the anterior abdominal wall" },
      { target: "Rectus_Femoris", answer: "rectus femoris", aliases: [], clue: "Central superficial quadriceps muscle crossing hip and knee" },
      { target: "Gastrocnemius", answer: "gastrocnemius", aliases: ["calf muscle"], clue: "Superficial two-headed posterior calf muscle" },
    ],
  },
  {
    id: "digestive",
    title: "Stomach, Esophagus & GI Tract",
    system: "Digestive",
    systemColor: "#f17d27",
    level: 5,
    levelLabel: "Level 5 · Abdomen & Pelvis Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-digestive.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/digestive",
    storyHook: {
      lead: "Follow a swallow down the muscular Esophagus through the diaphragm into the J-shaped Stomach, curving Duodenum, absorptive Jejunum & Ileum, and framing Colon.",
      subtext: "Trace the foregut, midgut, and hindgut organs in 3D using photo-textured anatomical models inside the ribcage.",
      checkQuestion: "Which fixed C-shaped part of the Small Intestine receives bile and pancreatic enzymes at the Major Duodenal Papilla?",
      options: ["Duodenum", "Sigmoid colon"],
      correctIndex: 0,
      explanation: "The descending (2nd) part of the duodenum receives the hepatopancreatic ampulla of Vater at the major duodenal papilla.",
    },
    clinicalPearls: [
      { title: "McBurney's Point & Appendicitis", note: "1/3 the distance from right ASIS to umbilicus marks the base of the vermiform appendix arising from the posteromedial cecum." },
      { title: "Watershed Colic Areas", note: "Splenic flexure (SMA/IMA) and rectosigmoid junction are classic ischemic colitis zones." },
    ],
    vivaQuestions: [
      {
        prompt: "Which anatomical division marks the transition from Upper GI (foregut) to Lower GI at the suspensory ligament of Treitz?",
        options: ["Duodenojejunal junction", "Ileocecal junction", "Pylorus"],
        correctIndex: 0,
        rationale: "Bleeding proximal to the ligament of Treitz (duodenojejunal flexure) classifies as upper GI hemorrhage.",
      },
    ],
    questions: [
      { target: "Esophagus_Thoracic_Part", answer: "esophagus", aliases: ["oesophagus", "thoracic esophagus"], clue: "Muscular food tube piercing diaphragm at T10" },
      { target: "Stomach", answer: "stomach", aliases: [], clue: "J-shaped muscular mixing & acid-secreting organ in LUQ" },
      { target: "Duodenum", answer: "duodenum", aliases: [], clue: "C-shaped retroperitoneal segment wrapping pancreatic head" },
      { target: "Mucosa_of_Small_intestine_Jejunum", answer: "jejunum", aliases: [], clue: "Thick-walled middle small bowel with prominent plicae circulares" },
      { target: "Vermiform_Appendix", answer: "appendix", aliases: ["vermiform appendix"], clue: "Blind lymphoid pouch at McBurney's point off posteromedial cecum" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 cornerstone foregut & midgut organs",
        questions: [
          { target: "Esophagus_Thoracic_Part", answer: "esophagus", aliases: ["oesophagus", "thoracic esophagus"], clue: "Muscular food tube descending posterior to trachea to T10" },
          { target: "Stomach", answer: "stomach", aliases: [], clue: "J-shaped gastric reservoir & acid digestion chamber in LUQ" },
          { target: "Duodenum", answer: "duodenum", aliases: [], clue: "C-shaped first small-intestine segment wrapping pancreatic head" },
          { target: "Mucosa_of_Small_intestine_Jejunum", answer: "jejunum", aliases: [], clue: "Upper absorptive small intestine in left upper/mid abdomen" },
          { target: "Vermiform_Appendix", answer: "appendix", aliases: ["vermiform appendix"], clue: "Blind-ending lymphoid pouch converging where 3 taeniae coli meet" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Ileum, cecum & colonic segments",
        questions: [
          { target: "Mucosa_of_Small_intestine_Ileum", answer: "ileum", aliases: [], clue: "Peyer's-patch-rich distal small bowel emptying at ileocecal valve" },
          { target: "Cecum", answer: "cecum", aliases: [], clue: "Intraperitoneal RLQ large-bowel pouch inferior to ileocecal junction" },
          { target: "Ascending_Colon", answer: "ascending colon", aliases: [], clue: "Secondarily retroperitoneal colon rising on right to hepatic flexure" },
          { target: "Transverse_Colon", answer: "transverse colon", aliases: [], clue: "Mobile intraperitoneal colon suspended by transverse mesocolon" },
          { target: "Descending_Colon", answer: "descending colon", aliases: [], clue: "Left retroperitoneal colon descending from splenic flexure to iliac fossa" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Sigmoid colon, duodenal papilla & lesser omentum",
        questions: [
          { target: "Sigmoid_Colon", answer: "sigmoid colon", aliases: ["sigmoid"], clue: "S-shaped intraperitoneal loop in LLQ common in diverticulitis & volvulus" },
          { target: "Major_Duodenal_Papilla", answer: "major duodenal papilla", aliases: ["ampulla of vater"], clue: "Posteromedial 2nd-duodenum elevation emptying bile & pancreatic ducts" },
          { target: "Hepatogastric_Ligament", answer: "hepatogastric ligament", aliases: ["lesser omentum"], clue: "Thin lesser omentum sheet housing left & right gastric vessels" },
          { target: "Esophagus_Abdominal_Part", answer: "abdominal esophagus", aliases: ["esophagus abdominal part"], clue: "Short distal esophageal cuff passing T10 hiatus into gastric cardia" },
        ],
      },
    },
  },
  {
    id: "abdomen-liver-pancreas",
    title: "Liver, Gallbladder & Pancreas",
    system: "Digestive",
    systemColor: "#ea580c",
    level: 5,
    levelLabel: "Level 5 · Abdomen & Pelvis Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-digestive.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/abdomen-liver-pancreas",
    storyHook: {
      lead: "Tucked beneath the right hemidiaphragm sits your metabolic powerhouse — the Liver — pouring bile down hepatic & cystic ducts while the Pancreas adds digestive enzymes and insulin.",
      subtext: "Trace the Liver, Gallbladder, and Pancreas first, then navigate the biliary tree and hepatic peritoneal ligaments.",
      checkQuestion: "In the Hepatoduodenal Ligament (Portal Triad), what is the correct anterior-posterior / lateral relationship of structures?",
      options: ["Duct right anterior, Hepatic artery left anterior, Portal vein posterior", "Portal vein anterior, Bile duct posterior"],
      correctIndex: 0,
      explanation: "Remember 'Duct Lateral, Artery Medial, Vein Posterior': Bile Duct lies anterior-right, Proper Hepatic Artery anterior-left, and Portal Vein posterior (Pringle maneuver!).",
    },
    clinicalPearls: [
      { title: "Calot's Triangle & Cholecystectomy", note: "Bounded by cystic duct, common hepatic duct, and inferior liver edge — commonly houses the cystic artery (~75–85%), though variant extrahepatic courses occur (~15–25%), so achieving the Critical View of Safety before clipping is mandatory." },
      { title: "Courvoisier's Sign & Pancreatic Head", note: "Painless jaundice with palpable gallbladder suggests pancreatic head mass obstructing the common bile duct." },
    ],
    vivaQuestions: [
      {
        prompt: "Which two ducts unite directly to form the Common Bile Duct?",
        options: ["Cystic duct & Common hepatic duct", "Right & Left hepatic ducts", "Main pancreatic duct & Cystic duct"],
        correctIndex: 0,
        rationale: "Right & Left hepatic ducts form Common Hepatic Duct; uniting with Cystic Duct creates the Common Bile Duct.",
      },
    ],
    questions: [
      { target: "Liver_Liver", answer: "liver", aliases: [], clue: "Largest solid internal organ producing bile, plasma proteins & detoxifying blood" },
      { target: "Gallbladder", answer: "gallbladder", aliases: [], clue: "Pear-shaped RUQ sac storing & concentrating bile under liver fossa" },
      { target: "Pancreas", answer: "pancreas", aliases: [], clue: "Retroperitoneal endocrine/exocrine gland nestled inside duodenal C-loop" },
      { target: "Bile_Duct", answer: "common bile duct", aliases: ["bile duct"], clue: "Portal triad duct formed by cystic + common hepatic ducts emptying to duodenum" },
      { target: "Pancreatic_Duct", answer: "pancreatic duct", aliases: ["duct of wirsung"], clue: "Main pancreatic exocrine duct joining bile duct at hepatopancreatic ampulla" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary hepatobiliary & pancreatic organs",
        questions: [
          { target: "Liver_Liver", answer: "liver", aliases: [], clue: "Largest solid gland producing bile under right dome of diaphragm" },
          { target: "Gallbladder", answer: "gallbladder", aliases: [], clue: "Muscular sac resting in gallbladder fossa; Murphy's sign tenderness" },
          { target: "Pancreas", answer: "pancreas", aliases: [], clue: "Epigastric retroperitoneal organ stretching from duodenum to spleen" },
          { target: "Bile_Duct", answer: "common bile duct", aliases: ["bile duct"], clue: "Descends in hepatoduodenal ligament behind 1st duodenum into ampulla" },
          { target: "Pancreatic_Duct", answer: "pancreatic duct", aliases: ["duct of wirsung"], clue: "Carries pancreatic enzymes along pancreas length to major duodenal papilla" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Biliary tree subdivisions & falciform anchors",
        questions: [
          { target: "Cystic_Duct", answer: "cystic duct", aliases: [], clue: "Spiral-valved channel connecting gallbladder neck to bile duct" },
          { target: "Common_Hepatic_Duct", answer: "common hepatic duct", aliases: [], clue: "Formed at porta hepatis by right & left hepatic ducts" },
          { target: "Right_Hepatic_Duct", answer: "right hepatic duct", aliases: [], clue: "Drains bile from functional right hemiliver segments V–VIII" },
          { target: "Left_Hepatic_Duct", answer: "left hepatic duct", aliases: [], clue: "Drains bile from left hemiliver segments II–IV" },
          { target: "Falciform_Ligament", answer: "falciform ligament", aliases: [], clue: "Ventral mesentery remnant tethering anterior liver to abdominal wall" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Hepatic ligaments, umbilical vein & portal triad envelope",
        questions: [
          { target: "Round_Ligament_of_Liver", answer: "ligamentum teres", aliases: ["round ligament of liver"], clue: "Fibrous remnant of fetal left umbilical vein in free edge of falciform" },
          { target: "Coronary_Ligament", answer: "coronary ligament", aliases: [], clue: "Superior peritoneal reflection framing bare area of liver on diaphragm" },
          { target: "Left_Triangular_Ligament", answer: "left triangular ligament", aliases: [], clue: "Sharp left tip reflection anchoring left liver lobe to diaphragm" },
          { target: "Right_Triangular_Ligament", answer: "right triangular ligament", aliases: [], clue: "Lateral right peritoneal fold closing bare area of liver" },
          { target: "Hepatoduodenal_Ligament", answer: "hepatoduodenal ligament", aliases: [], clue: "Portal triad envelope pinched in Pringle maneuver anterior to epiploic foramen" },
        ],
      },
    },
  },
  {
    id: "urogenital-organs",
    title: "Kidneys, Bladder & Urogenital",
    system: "Sensory",
    systemColor: "#0d9488",
    level: 5,
    levelLabel: "Level 5 · Abdomen & Pelvis Organs",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-urogenital.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/urogenital-organs",
    storyHook: {
      lead: "Receiving ~20% of resting cardiac output, twin retroperitoneal Kidneys filter 180 L of plasma daily across outer Cortex and inner Pyramids — pouring urine to the pelvic Bladder.",
      subtext: "Trace internal renal cortex & medullary pyramids first, then explore the bladder detrusor, trigone, prostate, vas deferens, and pelvic urogenital anatomy.",
      checkQuestion: "Why does the Right Kidney normally sit slightly lower than the Left Kidney?",
      options: ["Displaced downward by the large Right Liver Lobe", "Shortness of the left renal artery"],
      correctIndex: 0,
      explanation: "The bulky right hepatic lobe pushes the right kidney slightly inferiorly (12th rib vs 11th/12th rib on left).",
    },
    clinicalPearls: [
      { title: "Trigone of Bladder & Embryology", note: "Unlike the folded endodermal bladder wall, the smooth triangular Trigone derives from mesoderm and remains sensitive to distension." },
      { title: "Prostate Zones (BPH vs Cancer)", note: "Benign prostatic hyperplasia enlarges the central/transitional zone around urethra; adenocarcinoma arises mostly posteriorly in peripheral zone." },
    ],
    vivaQuestions: [
      {
        prompt: "Which muscular bladder layer contracts under parasympathetic (S2–S4 pelvic splanchnic) control to empty urine?",
        options: ["Detrusor muscle", "External urethral sphincter", "Trigone"],
        correctIndex: 0,
        rationale: "Parasympathetic M3 stimulation contracts detrusor while relaxing internal urethral sphincter to enable micturition.",
      },
    ],
    questions: [
      { target: "Renal_Cortex", answer: "renal cortex", aliases: [], clue: "Outer granular renal rim housing glomeruli, PCT & DCT nephrons" },
      { target: "Renal_Pyramid", answer: "renal pyramid", aliases: ["renal medulla"], clue: "Cone-shaped medullary tissue housing loops of Henle & collecting ducts" },
      { target: "Urinary_Bladder", answer: "urinary bladder", aliases: ["bladder"], clue: "Subperitoneal muscular reservoir behind pubic symphysis storing urine" },
      { target: "Trigone_of_Bladder", answer: "trigone of bladder", aliases: ["trigone"], clue: "Smooth triangular floor connecting paired ureteric orifices to internal urethra" },
      { target: "Prostate_Gland", answer: "prostate gland", aliases: ["prostate"], clue: "Walnut-shaped gland encircling prostatic urethra inferior to bladder neck" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary kidney, bladder & prostate organs",
        questions: [
          { target: "Renal_Cortex", answer: "renal cortex", aliases: [], clue: "Outer cortical rim housing all renal glomeruli and convoluted tubules" },
          { target: "Renal_Pyramid", answer: "renal pyramid", aliases: ["renal medulla"], clue: "Striated medullary cones concentrating urine toward renal papillae" },
          { target: "Urinary_Bladder", answer: "urinary bladder", aliases: ["bladder"], clue: "Expandable subperitoneal urine sac sitting posterior to pubic symphysis" },
          { target: "Trigone_of_Bladder", answer: "trigone of bladder", aliases: ["trigone"], clue: "Smooth internal triangle bounded by bilateral ureter openings & urethral orifice" },
          { target: "Prostate_Gland", answer: "prostate gland", aliases: ["prostate"], clue: "Musculoglandular organ encircling proximal urethra below bladder" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Renal capsule/columns, detrusor & urachus",
        questions: [
          { target: "Fibrous_Capsule_of_Kidney", answer: "renal fibrous capsule", aliases: ["renal capsule"], clue: "Tough fibrous coat covering outer renal parenchyma" },
          { target: "Renal_Columns", answer: "renal columns", aliases: ["columns of bertin"], clue: "Cortical bands dipping inward between adjacent medullary pyramids" },
          { target: "Detrusor_Vesicae", answer: "detrusor muscle", aliases: ["detrusor vesicae"], clue: "Three-layered interwoven smooth muscle ejecting urine on S2–S4 command" },
          { target: "Median_Umbilical_Ligament", answer: "median umbilical ligament", aliases: ["urachus"], clue: "Fibrous remnant of fetal urachus stretching from bladder apex to umbilicus" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Spermatic tract & urogenital corpora",
        questions: [
          { target: "Ductus_Deferens", answer: "ductus deferens", aliases: ["vas deferens"], clue: "Thick muscular tube looping over ureter behind bladder inside spermatic cord" },
          { target: "Ampulla_of_Ductus_Deferens", answer: "ampulla of ductus deferens", aliases: [], clue: "Dilated terminal reservoir uniting with seminal vesicle into ejaculatory duct" },
          { target: "Vas_Epididymis", answer: "epididymis", aliases: [], clue: "Coiled comma-shaped tubule posterolateral to testis storing & maturing sperm" },
          { target: "Corpus_Cavernosum_of_Penis", answer: "corpus cavernosum", aliases: [], clue: "Paired dorsal vascular erectile cylinders enclosed by tunica albuginea" },
          { target: "Corpus_Spongiosum_of_Penis", answer: "corpus spongiosum", aliases: [], clue: "Ventral erectile cylinder enclosing spongy urethra & forming glans" },
        ],
      },
    },
  },
  {
    id: "endocrine-glands",
    title: "Endocrine Glands",
    system: "Sensory",
    systemColor: "#9333ea",
    level: 5,
    levelLabel: "Level 5 · Abdomen & Pelvis Organs",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/male-endocrine.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/endocrine-glands",
    storyHook: {
      lead: "Scattered across brain, neck, retroperitoneum, and pelvis sit specialized hormone factories regulating metabolism, calcium, blood pressure, glucose, and circadian sleep.",
      subtext: "Inspect every photo-textured endocrine organ together: Thyroid, Parathyroids, Pituitary, Pineal, Suprarenal (Adrenal), and Endocrine Pancreas.",
      checkQuestion: "Which endocrine glands lie on the posterior thyroid capsule and risk accidental removal during thyroidectomy (causing hypocalcemia)?",
      options: ["Parathyroid glands", "Suprarenal glands"],
      correctIndex: 0,
      explanation: "The four tiny parathyroid glands regulate serum Ca2+ via PTH; damage causes Chvostek/Trousseau tetany.",
    },
    clinicalPearls: [
      { title: "Thyroid & Recurrent Laryngeal Nerve", note: "Inferior thyroid artery runs near RLN — ligation must be kept close to thyroid capsule." },
      { title: "Adrenal Cortex vs Medulla", note: "Cortex (mesoderm): Salt, Sugar, Sex (GFR); Medulla (neural crest): Epinephrine & Norepinephrine." },
    ],
    vivaQuestions: [
      {
        prompt: "Which triangular paired endocrine gland sits directly on the superomedial pole of each kidney?",
        options: ["Suprarenal (adrenal) gland", "Parathyroid gland", "Thyroid gland"],
        correctIndex: 0,
        rationale: "Suprarenal glands sit within Gerota's renal fascia above both kidneys (right pyramidal, left crescentic).",
      },
    ],
    questions: [
      { target: "Thyroid_Gland", answer: "thyroid gland", aliases: ["thyroid"], clue: "Butterfly-shaped C5–T1 neck gland producing T3/T4 and calcitonin" },
      { target: "Parathyroid_Glands", answer: "parathyroid glands", aliases: ["parathyroid"], clue: "Four tiny posterior-thyroid glands raising serum calcium via PTH" },
      { target: "Suprarenal_Gland", answer: "adrenal gland", aliases: ["suprarenal gland", "suprarenal"], clue: "Cap-shaped gland over kidney pole secreting cortisol, aldosterone & catecholamines" },
      { target: "Pituitary_Gland", answer: "pituitary gland", aliases: ["hypophysis"], clue: "Sella turcica 'master gland' beneath optic chiasm & hypothalamus" },
      { target: "Pineal_Gland", answer: "pineal gland", aliases: [], clue: "Midline epithalamic gland secreting melatonin (calcifies on skull CT)" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 major hormone glands from brain to kidneys",
        questions: [
          { target: "Thyroid_Gland", answer: "thyroid gland", aliases: ["thyroid"], clue: "Butterfly-shaped C5–T1 neck gland wrapping upper trachea" },
          { target: "Parathyroid_Glands", answer: "parathyroid glands", aliases: ["parathyroid"], clue: "Four posterior-thyroid calcium regulators producing PTH" },
          { target: "Suprarenal_Gland", answer: "adrenal gland", aliases: ["suprarenal gland"], clue: "Superomedial kidney gland with outer steroid cortex & inner medulla" },
          { target: "Pituitary_Gland", answer: "pituitary gland", aliases: ["hypophysis"], clue: "Sella turcica master gland linked to hypothalamus by infundibulum" },
          { target: "Pineal_Gland", answer: "pineal gland", aliases: [], clue: "Circadian melatonin gland tucked dorsal to midbrain colliculi" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Endocrine pancreas & gonadal endocrine organs",
        questions: [
          { target: "Pancreas", answer: "pancreas", aliases: [], clue: "Houses Islets of Langerhans (alpha glucagon, beta insulin, delta somatostatin)" },
          { target: "Pancreatic_Duct", answer: "pancreatic duct", aliases: [], clue: "Exocrine drainage conduit running full pancreatic length" },
          { target: "Testis_Lobules", answer: "testis lobules", aliases: ["lobules of testis"], clue: "Seminiferous tubule compartments + interstitial Leydig testosterone cells" },
          { target: "Vas_Epididymis", answer: "epididymis", aliases: [], clue: "Post-testicular coiled storage duct maturing spermatozoa" },
        ],
      },
    },
  },
  {
    id: "lymphatic-spleen",
    title: "Spleen, Thymus & Lymphatics",
    system: "Sensory",
    systemColor: "#16a34a",
    level: 5,
    levelLabel: "Level 5 · Abdomen & Pelvis Organs",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/male-lymphatic.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/lymphatic-spleen",
    storyHook: {
      lead: "Every day, liters of interstitial fluid return through regional lymph node chains into the Cisterna Chyli and Thoracic Duct — guarded by Spleen (blood filter) and Thymus (T-cell school).",
      subtext: "Locate the Spleen, Thymus, Cisterna Chyli, and Thoracic Duct first, then trace regional axillary, inguinal, celiac, and Virchow's drainage nodes.",
      checkQuestion: "Where does the Thoracic Duct empty all lymph from the lower body, abdomen, and left upper half?",
      options: ["Left venous angle (left IJV + left subclavian)", "Right atrium directly"],
      correctIndex: 0,
      explanation: "Beginning at L1–L2 Cisterna Chyli, the Thoracic Duct ascends behind esophagus (crossing left at T5) to the left Pirogoff venous angle.",
    },
    clinicalPearls: [
      { title: "Spleen & Ribs 9–11 (LUQ)", note: "Left 9th–11th rib fracture frequently lacerates the fragile spleen causing Kehr's sign (left shoulder referred pain)." },
      { title: "Virchow's Node & Troisier Sign", note: "Stomach or abdominal cancer cells climb the Thoracic Duct to enlarge the left supraclavicular lymph node." },
    ],
    vivaQuestions: [
      {
        prompt: "Which rib pair lies directly superficial to the Spleen in the left upper quadrant (left hypochondrium)?",
        options: ["Left ribs 9–11", "Right ribs 6–8", "Left ribs 1–3"],
        correctIndex: 0,
        rationale: "The long axis of the spleen runs parallel to left rib 10 beneath ribs 9–11.",
      },
    ],
    questions: [
      { target: "Lymph_Organ_Spleen", answer: "spleen", aliases: [], clue: "Fist-sized LUQ encapsulated organ beneath left ribs 9–11 filtering blood" },
      { target: "Lymph_Organ_Thymus", answer: "thymus", aliases: [], clue: "Bilobed anterior superior mediastinal organ maturing T lymphocytes" },
      { target: "Thoracic_Duct", answer: "thoracic duct", aliases: [], clue: "Largest lymphatic trunk ascending from L2 to left venous angle" },
      { target: "Cisterna_Chyli", answer: "cisterna chyli", aliases: [], clue: "Dilated chyle sac at L1–L2 posterior to aorta forming thoracic duct root" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "4 central lymphoid organs & main chyle trunk",
        questions: [
          { target: "Lymph_Organ_Spleen", answer: "spleen", aliases: [], clue: "LUQ blood-filtering lymphoid organ beneath left ribs 9–11" },
          { target: "Lymph_Organ_Thymus", answer: "thymus", aliases: [], clue: "Superior mediastinal bilobed organ anterior to aortic arch" },
          { target: "Thoracic_Duct", answer: "thoracic duct", aliases: [], clue: "Crosses left at T5 behind esophagus to empty at left subclavian/IJV junction" },
          { target: "Cisterna_Chyli", answer: "cisterna chyli", aliases: [], clue: "Dilated abdominal chyle confluence receiving intestinal & lumbar trunks" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Abdominal & cervical regional sentinel nodes",
        questions: [
          { target: "Celiac_Nodes", answer: "celiac lymph nodes", aliases: ["celiac nodes"], clue: "Pre-aortic foregut drainage nodes along celiac trunk" },
          { target: "Central_Superior_Mesenteric_Nodes", answer: "superior mesenteric nodes", aliases: ["mesenteric nodes"], clue: "Collect lipid-rich chyle from small bowel & proximal colon" },
          { target: "Central_Axillary_Nodes", answer: "axillary lymph nodes", aliases: ["central axillary nodes"], clue: "Primary drainage filter for breast & upper limb embedded in axillary fat" },
          { target: "Deep_Inguinal_Nodes", answer: "deep inguinal nodes", aliases: ["cloquet node"], clue: "Femoral canal node chain including Cloquet's node medially" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Jugulodigastric, hepatic, bronchopulmonary & mesenteric nodes",
        questions: [
          { target: "Jugulodigastric_Node", answer: "jugulodigastric node", aliases: ["tonsillar node"], clue: "Enlarged sentinel 'tonsillar node' below jaw angle during pharyngitis" },
          { target: "Hepatic_Nodes", answer: "hepatic lymph nodes", aliases: [], clue: "Follow hepatic artery & bile duct toward celiac drainage" },
          { target: "Bronchopulmonary_Nodes", answer: "hilar lymph nodes", aliases: ["bronchopulmonary nodes"], clue: "Bilateral lung hilum nodes at mainstem bronchus entry" },
          { target: "Inferior_Mesenteric_Nodes", answer: "inferior mesenteric nodes", aliases: ["inferior mesenteric lymph nodes"], clue: "Drain hindgut (descending & sigmoid colon, upper rectum) to Cisterna Chyli" },
        ],
      },
    },
  },
  {
    id: "respiratory",
    title: "Respiratory Airway & Lungs",
    system: "Respiratory",
    systemColor: "#3199df",
    level: 5,
    levelLabel: "Level 5 · Spine & Thorax Layers",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-respiratory.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/respiratory",
    storyHook: {
      lead: "Take a deep breath in. Air rushes through the larynx and cartilage-ringed trachea, splits at the carina into unequal main bronchi, and expands five lung lobes inside pleura.",
      subtext: "Notice how the right main bronchus is wider and more vertical, while the left lung carves a cardiac notch and lingula around the heart.",
      checkQuestion: "Why do aspirated foreign bodies more commonly enter the right main bronchus?",
      options: ["Wider & more vertical", "Longer & horizontal"],
      correctIndex: 0,
      explanation: "The right main bronchus is wider, shorter, and more vertical than the left, giving aspirated objects a straighter path.",
    },
    clinicalPearls: [
      { title: "Carina (T4–T5) & Lobar Count", note: "The tracheal bifurcation sits at the sternal angle; Right lung has 3 lobes (sup/mid/inf), Left lung has 2 lobes + lingula." },
      { title: "Cricothyroid Membrane", note: "Lies directly between thyroid and cricoid cartilages — the landmark for emergency cricothyrotomy." },
    ],
    vivaQuestions: [
      {
        prompt: "Which laryngeal cartilage is the ONLY complete circular cartilage ring surrounding the airway?",
        options: ["Cricoid cartilage", "Thyroid cartilage", "Epiglottis"],
        correctIndex: 0,
        rationale: "Signet-ring-shaped cricoid cartilage forms a complete 360° ring at C6 below the thyroid cartilage.",
      },
      {
        prompt: "How many pulmonary lobes are found in the Right Lung vs. the Left Lung?",
        options: ["3 Right, 2 Left", "2 Right, 3 Left", "3 Right, 3 Left"],
        correctIndex: 0,
        rationale: "Horizontal and oblique fissures divide the right lung into 3 lobes; one oblique fissure divides the left lung into 2.",
      },
    ],
    questions: [
      { target: "Annular_Ligaments_of_Trachea", answer: "trachea", aliases: ["windpipe", "annular ligaments of trachea"], clue: "Cartilage-ringed airway descending from larynx to carina" },
      { target: "Superior_Lobe_of_Right_Lung", answer: "superior lobe right lung", aliases: ["superior lobe of right lung", "right upper lobe"], clue: "Apical lobe above the horizontal fissure of the right lung" },
      { target: "Middle_Lobe_of_Right_Lung", answer: "middle lobe right lung", aliases: ["middle lobe of right lung"], clue: "Wedge-shaped lobe exclusive to the three-lobed right lung" },
      { target: "Superior_Lobe_of_Left_Lung", answer: "superior lobe left lung", aliases: ["superior lobe of left lung", "left upper lobe"], clue: "Includes the cardiac notch and lingula over the left ventricle" },
      { target: "Left_Main_Bronchus", answer: "left main bronchus", aliases: ["left primary bronchus"], clue: "Longer, narrower airway passing beneath the aortic arch" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "5 primary tracheal, bronchial & lung structures",
        questions: [
          { target: "Annular_Ligaments_of_Trachea", answer: "trachea", aliases: ["windpipe", "annular ligaments of trachea"], clue: "Cartilage-ringed airway descending from larynx to carina" },
          { target: "Superior_Lobe_of_Right_Lung", answer: "superior lobe right lung", aliases: ["superior lobe of right lung", "right upper lobe"], clue: "Apical lobe above the horizontal fissure of the right lung" },
          { target: "Middle_Lobe_of_Right_Lung", answer: "middle lobe right lung", aliases: ["middle lobe of right lung"], clue: "Wedge-shaped lobe exclusive to the three-lobed right lung" },
          { target: "Superior_Lobe_of_Left_Lung", answer: "superior lobe left lung", aliases: ["superior lobe of left lung", "left upper lobe"], clue: "Includes the cardiac notch and lingula over the left ventricle" },
          { target: "Left_Main_Bronchus", answer: "left main bronchus", aliases: ["left primary bronchus"], clue: "Longer, narrower airway passing beneath the aortic arch" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Lower lung lobes, right bronchus & laryngeal shield",
        questions: [
          { target: "Inferior_Lobe_of_Right_Lung", answer: "inferior lobe right lung", aliases: ["inferior lobe of right lung"], clue: "Largest posterior lobe below the oblique fissure on the right" },
          { target: "Inferior_Lobe_of_Left_Lung", answer: "inferior lobe left lung", aliases: ["inferior lobe of left lung"], clue: "Left basal lung lobe sitting over left hemidiaphragm" },
          { target: "Right_Main_Bronchus", answer: "right main bronchus", aliases: [], clue: "Wider, shorter, vertical bronchus — commonest site of aspiration" },
          { target: "Thyroid_Cartilage", answer: "thyroid cartilage", aliases: ["adams apple"], clue: "Shield-shaped largest laryngeal cartilage forming laryngeal prominence" },
          { target: "Cricoid_Cartilage", answer: "cricoid cartilage", aliases: [], clue: "Only complete 360° cartilage ring in the upper airway (C6)" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Epiglottis, vocal fold, lingula & pleural membranes",
        questions: [
          { target: "Epiglottic_Cartilage", answer: "epiglottis", aliases: ["epiglottic cartilage"], clue: "Leaf-shaped elastic cartilage folding over glottis during swallowing" },
          { target: "Vocal_Fold", answer: "vocal fold", aliases: ["vocal cord"], clue: "True vocal cord vibrating during phonation (recurrent laryngeal nerve)" },
          { target: "Lingular_Bronchus_of_Left_Lung", answer: "lingular bronchus", aliases: ["lingula"], clue: "Left homolog of right middle-lobe bronchus serving cardiac-notch region" },
          { target: "Visceral_Pleura_Right_Lung", answer: "visceral pleura", aliases: [], clue: "Serous membrane tightly adherent to lung fissures and surface" },
          { target: "Diaphragmatic_Part_of_Pleura_Right_Lung", answer: "diaphragmatic pleura", aliases: [], clue: "Parietal pleura lining the thoracic surface of the diaphragm" },
        ],
      },
    },
  },
  {
    id: "neck-pharynx-muscles",
    title: "Neck, Hyoid & Pharynx Muscles",
    system: "Muscular",
    systemColor: "#e11d48",
    level: 5,
    levelLabel: "Level 5 · Head & Neck Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/muscular/head-and-neck.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/neck-pharynx-muscles",
    storyHook: {
      lead: "Turn your head against resistance, feel the strap muscles stabilize your hyoid, and swallow — three interlocking pharyngeal constrictors and intrinsic vocal muscles fire in sequence.",
      subtext: "This unit isolates ONLY cervical, suprahyoid, infrahyoid, pharyngeal constrictor & intrinsic laryngeal muscles.",
      checkQuestion: "Which single laryngeal muscle is the ONLY abductor that opens the vocal cords during breathing?",
      options: ["Posterior cricoarytenoid", "Cricothyroid"],
      correctIndex: 0,
      explanation: "Posterior cricoarytenoid is the sole abductor opening the rima glottidis; cricothyroid tenses vocal cords for high pitch.",
    },
    clinicalPearls: [
      { title: "Sternocleidomastoid Triangles", note: "SCM obliquely divides the neck into anterior and posterior triangles; innervated by spinal accessory nerve (CN XI)." },
      { title: "Killian Dehiscence & Zenker Diverticulum", note: "Gap between thyropharyngeal and cricopharyngeal parts of the inferior constrictor where posterior pharyngeal herniation occurs." },
    ],
    vivaQuestions: [
      {
        prompt: "Which neural loop derived from C1–C3 innervates three of the four infrahyoid strap muscles (omohyoid, sternohyoid, and sternothyroid)?",
        options: ["Ansa cervicalis (C1–C3)", "Spinal accessory nerve (CN XI)", "Recurrent laryngeal nerve"],
        correctIndex: 0,
        rationale: "Ansa cervicalis (C1–C3) supplies omohyoid, sternohyoid, and sternothyroid; thyrohyoid is uniquely supplied by C1 fibers riding on CN XII.",
      },
    ],
    questions: [
      { target: "Platysma", answer: "platysma", aliases: [], clue: "Broad superficial cervical sheet depressing mandible & tensing neck skin (CN VII)" },
      { target: "Sternal_Head_of_Sternocleidomastoid_Muscle", answer: "sternocleidomastoid", aliases: ["scm", "sternal head of sternocleidomastoid"], clue: "Sternal-manubrium head turning head to opposite side (CN XI)" },
      { target: "Clavicular_Head_of_Sternocleidomastoid_Muscle", answer: "clavicular head of sternocleidomastoid", aliases: [], clue: "Broad lateral clavicular origin uniting with sternal head at mastoid process" },
      { target: "Sternohyoid_Muscle", answer: "sternohyoid", aliases: ["sternohyoid muscle"], clue: "Median infrahyoid strap muscle depressing hyoid bone after swallowing" },
      { target: "Sternothyroid_Muscle", answer: "sternothyroid", aliases: ["sternothyroid muscle"], clue: "Deep infrahyoid strap depressing thyroid cartilage" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Superficial neck & infrahyoid strap muscles",
        questions: [
          { target: "Platysma", answer: "platysma", aliases: [], clue: "Broad superficial cervical sheet depressing mandible & tensing neck skin (CN VII)" },
          { target: "Sternal_Head_of_Sternocleidomastoid_Muscle", answer: "sternocleidomastoid", aliases: ["scm", "sternal head of sternocleidomastoid"], clue: "Sternal-manubrium head turning head to opposite side (CN XI)" },
          { target: "Clavicular_Head_of_Sternocleidomastoid_Muscle", answer: "clavicular head of sternocleidomastoid", aliases: [], clue: "Broad lateral clavicular origin uniting with sternal head at mastoid process" },
          { target: "Sternohyoid_Muscle", answer: "sternohyoid", aliases: ["sternohyoid muscle"], clue: "Median infrahyoid strap muscle depressing hyoid bone after swallowing" },
          { target: "Sternothyroid_Muscle", answer: "sternothyroid", aliases: ["sternothyroid muscle"], clue: "Deep infrahyoid strap depressing thyroid cartilage" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Suprahyoid floor-of-mouth & omohyoid muscles",
        questions: [
          { target: "Anterior_Belly_of_Digastric_Muscle", answer: "anterior digastric", aliases: ["anterior belly of digastric"], clue: "Submental muscle elevating hyoid & depressing mandible (CN V3)" },
          { target: "Posterior_Belly_of_Digastric_Muscle", answer: "posterior digastric", aliases: ["posterior belly of digastric"], clue: "Originates in mastoid notch; supplied by facial nerve (CN VII)" },
          { target: "Mylohyoid_Muscle", answer: "mylohyoid", aliases: ["mylohyoid muscle"], clue: "Sling forming muscular floor of oral cavity (CN V3)" },
          { target: "Geniohyoid_Muscle", answer: "geniohyoid", aliases: ["geniohyoid muscle"], clue: "Short superior floor muscle pulling hyoid anterosuperiorly (C1 via CN XII)" },
          { target: "Superior_Belly_of_Omohyoid_Muscle", answer: "omohyoid", aliases: ["superior belly of omohyoid"], clue: "Two-bellied strap crossing carotid sheath to depress hyoid" },
          { target: "Thyrohyoid_Muscle", answer: "thyrohyoid", aliases: [], clue: "Elevates larynx or depresses hyoid (C1 fibers traveling with CN XII)" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Pharyngeal constrictors, soft palate & intrinsic larynx",
        questions: [
          { target: "Superior_Pharyngeal_Constrictor", answer: "superior pharyngeal constrictor", aliases: [], clue: "Uppermost constrictor wrapping from pterygomandibular raphe to median raphe" },
          { target: "Middle_Pharyngeal_Constrictor", answer: "middle pharyngeal constrictor", aliases: [], clue: "Fan-shaped constrictor originating from hyoid horns & stylohyoid ligament" },
          { target: "Cricopharyngeal_Part_of_Inferior_Pharyngeal_Constrictor", answer: "cricopharyngeus", aliases: ["inferior pharyngeal constrictor"], clue: "Upper esophageal sphincter ring relaxing briefly during swallow" },
          { target: "Posterior_Cricoarytenoid_Muscle", answer: "posterior cricoarytenoid", aliases: [], clue: "Sole ABDUCTOR of vocal folds preventing asphyxiation (RLN)" },
          { target: "Tensor_Veli_Palatini", answer: "tensor veli palatini", aliases: [], clue: "Only palate muscle supplied by CN V3; opens Eustachian tube" },
          { target: "Levator_Veli_Palatini", answer: "levator veli palatini", aliases: [], clue: "Elevates soft palate to seal nasopharynx during swallowing (CN X)" },
        ],
      },
    },
  },
  {
    id: "larynx-vocal",
    title: "Larynx & Vocal Apparatus",
    system: "Respiratory",
    systemColor: "#3199df",
    level: 5,
    levelLabel: "Level 5 · Head & Neck Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/respiratory/larynx-and-vocal-apparatus.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/larynx-vocal",
    storyHook: {
      lead: "Touch your Adam's apple as you hum low vs. high — two mobile arytenoid pyramids pivot inside nine laryngeal cartilages to stretch the vocal ligaments.",
      subtext: "Covers every laryngeal cartilage, membrane, ligament & vocal fold in crisp isolated 3D.",
      checkQuestion: "Emergency needle cricothyrotomy enters directly through which anterior ligament?",
      options: ["Median cricothyroid ligament", "Thyrohyoid membrane"],
      correctIndex: 0,
      explanation: "The superficial median cricothyroid ligament sits cleanly between thyroid and cricoid cartilages below the vocal folds.",
    },
    questions: [
      { target: "Thyroid_Cartilage", answer: "thyroid cartilage", aliases: ["adams apple"], clue: "Shield-shaped hyaline cartilage forming laryngeal prominence" },
      { target: "Cricoid_Cartilage", answer: "cricoid cartilage", aliases: [], clue: "Complete signet-ring hyaline cartilage guarding subglottic airway" },
      { target: "Epiglottic_Cartilage", answer: "epiglottis", aliases: ["epiglottic cartilage"], clue: "Leaf-shaped elastic cartilage sealing laryngeal inlet on swallow" },
      { target: "Vocal_Fold", answer: "vocal fold", aliases: ["vocal cord", "true vocal cord"], clue: "Pearly mucous fold vibrating to produce speech phonation" },
      { target: "Vocal_Ligament", answer: "vocal ligament", aliases: [], clue: "Thickened superior free edge of conus elasticus supporting vocal fold" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Major cartilages & vocal cords",
        questions: [
          { target: "Thyroid_Cartilage", answer: "thyroid cartilage", aliases: ["adams apple"], clue: "Shield-shaped hyaline cartilage forming laryngeal prominence" },
          { target: "Cricoid_Cartilage", answer: "cricoid cartilage", aliases: [], clue: "Complete signet-ring hyaline cartilage guarding subglottic airway" },
          { target: "Epiglottic_Cartilage", answer: "epiglottis", aliases: ["epiglottic cartilage"], clue: "Leaf-shaped elastic cartilage sealing laryngeal inlet on swallow" },
          { target: "Vocal_Fold", answer: "vocal fold", aliases: ["vocal cord", "true vocal cord"], clue: "Pearly mucous fold vibrating to produce speech phonation" },
          { target: "Vocal_Ligament", answer: "vocal ligament", aliases: [], clue: "Thickened superior free edge of conus elasticus supporting vocal fold" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Arytenoids, false cords & extrinsic membranes",
        questions: [
          { target: "Arytenoid_Cartilage", answer: "arytenoid cartilage", aliases: [], clue: "Paired pyramidal cartilages rotating on cricoid to abduct/adduct vocal cords" },
          { target: "Vestibular_Fold", answer: "vestibular fold", aliases: ["false vocal cord"], clue: "Protective superior mucosal fold flanking laryngeal ventricle" },
          { target: "Vestibular_Ligament", answer: "vestibular ligament", aliases: [], clue: "Lower free margin of quadrangular membrane inside false cord" },
          { target: "Median_Cricothyroid_Ligament", answer: "median cricothyroid ligament", aliases: ["cricothyroid membrane"], clue: "Avulsion-safe airway puncture landmark below thyroid cartilage" },
          { target: "Thyrohyoid_Membrane", answer: "thyrohyoid membrane", aliases: [], clue: "Broad fibroelastic sheet pierced by internal laryngeal nerve & superior laryngeal vessels" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Fibroelastic membranes, accessory cartilages & piriform sinus",
        questions: [
          { target: "Conus_Elasticus", answer: "conus elasticus", aliases: ["cricovocal membrane"], clue: "Subglottic elastic cone arching upward to form vocal ligament" },
          { target: "Quadrangular_Membrane", answer: "quadrangular membrane", aliases: [], clue: "Supraglottic sheet extending from epiglottis to arytenoids" },
          { target: "Corniculate_Cartilage", answer: "corniculate cartilage", aliases: [], clue: "Small horn-like elastic nodules capping each arytenoid apex" },
          { target: "Cuneiform_Cartilage", answer: "cuneiform cartilage", aliases: [], clue: "Wedge-shaped cartilage nodules embedded in aryepiglottic fold" },
          { target: "Piriform_Recess", answer: "piriform recess", aliases: ["piriform fossa"], clue: "Gutter lateral to aryepiglottic fold where fishbones frequently lodge" },
        ],
      },
    },
  },
  {
    id: "thorax-pleura",
    title: "Pleura & Thoracic Cavities",
    system: "Respiratory",
    systemColor: "#0ea5e9",
    level: 5,
    levelLabel: "Level 5 · Spine & Thorax Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/respiratory/pleura-and-cavities.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/thorax-pleura",
    questions: [
      { target: "Visceral_Pleura_Right_Lung", answer: "right visceral pleura", aliases: ["visceral pleura"], clue: "Smooth serous coat fused directly onto right lung parenchyma" },
      { target: "Visceral_Pleura_Left_Lung", answer: "left visceral pleura", aliases: [], clue: "Insensitive to sharp pain; dips deep into left oblique fissure" },
      { target: "Costal_Part_of_Pleura_Right_Lung", answer: "right costal pleura", aliases: ["costal pleura"], clue: "Pain-sensitive parietal pleura lining inner ribcage & intercostals" },
      { target: "Diaphragmatic_Part_of_Pleura_Right_Lung", answer: "diaphragmatic pleura", aliases: [], clue: "Basal parietal reflection covering diaphragm (phrenic C3–C5 pain)" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Visceral & costal pleural membranes",
        questions: [
          { target: "Visceral_Pleura_Right_Lung", answer: "right visceral pleura", aliases: ["visceral pleura"], clue: "Smooth serous coat fused directly onto right lung parenchyma" },
          { target: "Visceral_Pleura_Left_Lung", answer: "left visceral pleura", aliases: [], clue: "Insensitive to sharp pain; dips deep into left oblique fissure" },
          { target: "Costal_Part_of_Pleura_Right_Lung", answer: "right costal pleura", aliases: ["costal pleura"], clue: "Pain-sensitive parietal pleura lining inner ribcage & intercostals" },
          { target: "Costal_Part_of_Pleura_Left_Lung", answer: "left costal pleura", aliases: [], clue: "Innervated by intercostal nerves along left thoracic wall" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Diaphragmatic & mediastinal pleural reflections",
        questions: [
          { target: "Diaphragmatic_Part_of_Pleura_Right_Lung", answer: "right diaphragmatic pleura", aliases: ["diaphragmatic pleura"], clue: "Central portion supplied by right phrenic nerve (shoulder-tip referred pain)" },
          { target: "Diaphragmatic_Part_of_Pleura_Left_Lung", answer: "left diaphragmatic pleura", aliases: [], clue: "Forms costodiaphragmatic recess inferiorly where thoracentesis enters" },
          { target: "Mediastinal_Part_of_Pleura_Right_Lung", answer: "right mediastinal pleura", aliases: ["mediastinal pleura"], clue: "Lateral wall of middle mediastinum enveloping right lung root" },
          { target: "Mediastinal_Part_of_Pleura_Left_Lung", answer: "left mediastinal pleura", aliases: [], clue: "Coats pericardium & aortic arch laterally within left hemithorax" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Cervical domes & pulmonary ligaments",
        questions: [
          { target: "Cervical_Pleura_Right_Lung", answer: "right cervical pleura", aliases: ["cupula pleurae"], clue: "Apical pleural dome rising ~3cm above medial 1st rib (vulnerable in stab wounds)" },
          { target: "Cervical_Pleura_Left_Lung", answer: "left cervical pleura", aliases: [], clue: "Supraclavicular apex reinforced by Sibson suprapleural membrane" },
          { target: "Pulmonary_Ligament_Right_Lung", answer: "right pulmonary ligament", aliases: ["pulmonary ligament"], clue: "Double pleural fold hanging inferiorly from lung hilum allowing vein expansion" },
          { target: "Pulmonary_Ligament_Left_Lung", answer: "left pulmonary ligament", aliases: [], clue: "Inferior hilar reflection anchoring lower lobe toward mediastinum" },
        ],
      },
    },
  },
  {
    id: "oral-salivary-pharynx",
    title: "Oral Cavity, Salivary Glands & Pharynx",
    system: "Digestive",
    systemColor: "#ea580c",
    level: 5,
    levelLabel: "Level 5 · Head & Neck Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/digestive/oral-cavity-salivary-and-pharynx.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/oral-salivary-pharynx",
    clinicalPearls: [
      { title: "Stensen Parotid Duct", note: "Crosses masseter and pierces buccinator opposite upper 2nd molar; parasympathetic secretomotor via CN IX (otic ganglion)." },
      { title: "Submandibular Stones (Sialolithiasis)", note: "Wharton duct courses uphill from submandibular gland to sublingual caruncle, explaining ~80% salivary stone incidence." },
    ],
    questions: [
      { target: "Parotid_Gland", answer: "parotid gland", aliases: [], clue: "Largest encapsulated serous salivary gland wrapping mandibular ramus" },
      { target: "Submandibular_Gland", answer: "submandibular gland", aliases: [], clue: "Mixed serous-mucous gland wrapping posterior mylohyoid border" },
      { target: "Sublingual_Gland", answer: "sublingual gland", aliases: [], clue: "Smallest mucous salivary gland resting beneath anterior tongue mucosa" },
      { target: "Mucosa_of_Hard_Palate", answer: "hard palate", aliases: ["mucosa of hard palate"], clue: "Keratinized ridged mucosal roof overlying palatine & maxillary bones" },
      { target: "Mucosa_of_Soft_Palate", answer: "soft palate", aliases: ["mucosa of soft palate"], clue: "Mobile fibromuscular posterior roof swinging upward during speech & swallowing" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "3 salivary glands & oral roof",
        questions: [
          { target: "Parotid_Gland", answer: "parotid gland", aliases: [], clue: "Largest encapsulated serous salivary gland wrapping mandibular ramus" },
          { target: "Submandibular_Gland", answer: "submandibular gland", aliases: [], clue: "Mixed serous-mucous gland wrapping posterior mylohyoid border" },
          { target: "Sublingual_Gland", answer: "sublingual gland", aliases: [], clue: "Smallest mucous salivary gland resting beneath anterior tongue mucosa" },
          { target: "Mucosa_of_Hard_Palate", answer: "hard palate", aliases: ["mucosa of hard palate"], clue: "Keratinized ridged mucosal roof overlying palatine & maxillary bones" },
          { target: "Mucosa_of_Soft_Palate", answer: "soft palate", aliases: ["mucosa of soft palate"], clue: "Mobile fibromuscular posterior roof swinging upward during speech & swallowing" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Salivary ducts, uvula & gingiva",
        questions: [
          { target: "Parotid_Duct", answer: "parotid duct", aliases: ["stensens duct"], clue: "Drains parotid across masseter, piercing buccinator at upper 2nd molar" },
          { target: "Submandibular_Duct", answer: "submandibular duct", aliases: ["whartons duct"], clue: "Looped beneath once by the lingual nerve before opening at the sublingual caruncle beside the frenulum" },
          { target: "Uvula_of_Palate", answer: "uvula", aliases: ["uvula of palate"], clue: "Midline conical projection testing CN X vagus elevation ('say Aah')" },
          { target: "Maxillary_Gingiva", answer: "maxillary gingiva", aliases: ["upper gums"], clue: "Fibrous mucosal collar surrounding upper alveolar teeth sockets" },
          { target: "Mandibular_Gingiva", answer: "mandibular gingiva", aliases: ["lower gums"], clue: "Masticatory mucosa investing lower jaw alveolar process" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Tonsillar pillars, pharynx divisions & cheek mucosa",
        questions: [
          { target: "Palatoglossal_Arch", answer: "palatoglossal arch", aliases: ["anterior tonsillar pillar"], clue: "Anterior tonsillar fold marking boundary between mouth & oropharynx" },
          { target: "Palatopharyngeal_Arch", answer: "palatopharyngeal arch", aliases: ["posterior tonsillar pillar"], clue: "Posterior fold framing palatine tonsillar fossa" },
          { target: "Mucosa_of_Oropharynx", answer: "oropharynx", aliases: ["mucosa of oropharynx"], clue: "Shared digestive-respiratory chamber behind soft palate down to epiglottis" },
          { target: "Mucosa_of_Laryngopharynx", answer: "laryngopharynx", aliases: ["hypopharynx"], clue: "Lower pharynx funneling food around larynx into esophagus (C4–C6)" },
          { target: "Buccal_Mucosa", answer: "buccal mucosa", aliases: [], clue: "Non-keratinized cheek lining pierced by parotid duct orifice" },
        ],
      },
    },
  },
  {
    id: "abdomen-peritoneum",
    title: "Peritoneum, Omentum & Mesenteries",
    system: "Digestive",
    systemColor: "#eab308",
    level: 5,
    levelLabel: "Level 5 · Pelvis & Abdomen Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/digestive/peritoneum-and-mesenteries.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/abdomen-peritoneum",
    storyHook: {
      lead: "An inflamed appendix rarely spreads freely — the four-layer fatty greater omentum ('abdominal policeman') migrates to wall off intra-abdominal infection.",
      subtext: "Covers mesentery proper, mesocolons, splenic/gastric ligaments, and pelvic pouches.",
      checkQuestion: "Which peritoneal ligament carries the short gastric & left gastroepiploic vessels to the spleen?",
      options: ["Gastrosplenic ligament", "Splenorenal ligament"],
      correctIndex: 0,
      explanation: "Gastrosplenic carries short gastrics; splenorenal (lienorenal) carries splenic artery/vein and tail of pancreas.",
    },
    questions: [
      { target: "Mesentery", answer: "mesentery", aliases: ["mesentery proper"], clue: "Fan-shaped double fold suspending jejunum & ileum carrying SMA branches" },
      { target: "Omental_Apron", answer: "greater omentum", aliases: ["omental apron"], clue: "Four-layered fat-laden apron hanging from stomach curvature over coils" },
      { target: "Transverse_Mesocolon", answer: "transverse mesocolon", aliases: [], clue: "Divides peritoneal cavity into supracolic and infracolic compartments" },
      { target: "Sigmoid_Mesocolon", answer: "sigmoid mesocolon", aliases: [], clue: "Inverted-V root crossing left common iliac artery bifurcation & left ureter" },
      { target: "Root_of_Mesentery", answer: "root of mesentery", aliases: [], clue: "15cm oblique posterior attachment from DJ flexure (L2) to ileocecal junction" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Omentum & primary mesenteries",
        questions: [
          { target: "Mesentery", answer: "mesentery", aliases: ["mesentery proper"], clue: "Fan-shaped double fold suspending jejunum & ileum carrying SMA branches" },
          { target: "Omental_Apron", answer: "greater omentum", aliases: ["omental apron"], clue: "Four-layered fat-laden apron hanging from stomach curvature over coils" },
          { target: "Transverse_Mesocolon", answer: "transverse mesocolon", aliases: [], clue: "Divides peritoneal cavity into supracolic and infracolic compartments" },
          { target: "Sigmoid_Mesocolon", answer: "sigmoid mesocolon", aliases: [], clue: "Inverted-V root crossing left common iliac artery bifurcation & left ureter" },
          { target: "Root_of_Mesentery", answer: "root of mesentery", aliases: [], clue: "15cm oblique posterior attachment from DJ flexure (L2) to ileocecal junction" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Peritoneal ligaments & mesoappendix",
        questions: [
          { target: "Mesoappendix", answer: "mesoappendix", aliases: [], clue: "Triangular mesenteric fold carrying appendicular artery behind ileum" },
          { target: "Gastrocolic_Ligament", answer: "gastrocolic ligament", aliases: [], clue: "Upper segment of greater omentum divided surgically to enter lesser sac" },
          { target: "Gastrosplenic_Ligament", answer: "gastrosplenic ligament", aliases: [], clue: "Attaches greater curvature of stomach to splenic hilum" },
          { target: "Splenorenal_Ligament", answer: "splenorenal ligament", aliases: ["lienorenal ligament"], clue: "Posterior peritoneal fold transmitting tail of pancreas & splenic vessels" },
          { target: "Phrenicocolic_Ligament", answer: "phrenicocolic ligament", aliases: [], clue: "Sustentaculum lienis supporting spleen from left colic flexure" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Pelvic recesses & dependent pouches",
        questions: [
          { target: "Rectovesical_Pouch", answer: "rectovesical pouch", aliases: [], clue: "Lowest dependent peritoneal pocket in supine males (fluid accumulates here)" },
          { target: "Pararectal_Fossa", answer: "pararectal fossa", aliases: [], clue: "Paired lateral peritoneal gutters flanking upper rectum" },
          { target: "Paravesical_Fossa", answer: "paravesical fossa", aliases: [], clue: "Bilateral recesses beside superior bladder distending with filling" },
          { target: "Ileocecal_Fold", answer: "ileocecal fold", aliases: ["bloodless fold of treves"], clue: "Avascular fold bridging terminal ileum to appendix" },
          { target: "Diaphragmatic_Part_of_Peritoneum", answer: "diaphragmatic peritoneum", aliases: [], clue: "Superior serous dome forming bilateral subphrenic spaces" },
        ],
      },
    },
  },
  {
    id: "spinal-cord",
    title: "Spinal Cord & Deep Brainstem",
    system: "Nervous",
    systemColor: "#eab308",
    level: 5,
    levelLabel: "Level 5 · Spine & Thorax Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/nervous/central-nervous-system.glb",
    ghostSkeletonUrl: "/models/medanat/regions/skeletal/spine-thorax.glb",
    explorePath: "/medanat/explore/spinal-cord",
    clinicalPearls: [
      { title: "Conus Medullaris (L1–L2)", note: "Adult spinal cord ends at L1–L2 below which cauda equina floats inside lumbar cistern — enabling safe lumbar puncture at L3–L4 / L4–L5." },
      { title: "Decussation of Pyramids", note: "Corticospinal motor tracts decussate in lower medullary pyramids explaining contralateral weakness after stroke." },
    ],
    questions: [
      { target: "White_Matter_of_Spinal_Cord_Cervical", answer: "cervical white matter", aliases: ["cervical spinal cord"], clue: "Ascending dorsal & descending corticospinal columns thickest at C5–T1" },
      { target: "White_Matter_of_Spinal_Cord_Thoracic", answer: "thoracic white matter", aliases: ["thoracic spinal cord"], clue: "Slender thoracic cord segment housing sympathetic lateral horns (T1–L2)" },
      { target: "White_Matter_of_Spinal_Cord_Lumbar", answer: "lumbar white matter", aliases: ["lumbar spinal cord"], clue: "Lumbosacral enlargement tapering toward conus medullaris at L1–L2" },
      { target: "White_Matter_of_Spinal_Cord_Sacral", answer: "sacral spinal cord", aliases: ["sacral white matter"], clue: "Distal conus segment controlling bowel, bladder & S2–S4 pelvic reflexes" },
      { target: "Filum_Terminale_Internum", answer: "filum terminale internum", aliases: ["filum terminale"], clue: "Pia mater strand anchoring conus medullaris down to S2 dural sac" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Spinal cord white columns & filum",
        questions: [
          { target: "White_Matter_of_Spinal_Cord_Cervical", answer: "cervical white matter", aliases: ["cervical spinal cord"], clue: "Ascending dorsal & descending corticospinal columns thickest at C5–T1" },
          { target: "White_Matter_of_Spinal_Cord_Thoracic", answer: "thoracic white matter", aliases: ["thoracic spinal cord"], clue: "Slender thoracic cord segment housing sympathetic lateral horns (T1–L2)" },
          { target: "White_Matter_of_Spinal_Cord_Lumbar", answer: "lumbar white matter", aliases: ["lumbar spinal cord"], clue: "Lumbosacral enlargement tapering toward conus medullaris at L1–L2" },
          { target: "White_Matter_of_Spinal_Cord_Sacral", answer: "sacral spinal cord", aliases: ["sacral white matter"], clue: "Distal conus segment controlling bowel, bladder & S2–S4 pelvic reflexes" },
          { target: "Filum_Terminale_Internum", answer: "filum terminale internum", aliases: ["filum terminale"], clue: "Pia mater strand anchoring conus medullaris down to S2 dural sac" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Central butterfly gray horns & dural tether",
        questions: [
          { target: "Gray_Matter_of_Spinal_Cord_Cervical", answer: "cervical gray matter", aliases: [], clue: "Enlarged ventral motor horns supplying brachial plexus muscles" },
          { target: "Gray_Matter_of_Spinal_Cord_Thoracic", answer: "thoracic gray matter", aliases: [], clue: "Classic T1–L2 intermediolateral cell column (preganglionic sympathetics)" },
          { target: "Gray_Matter_of_Spinal_Cord_Lumbar", answer: "lumbar gray matter", aliases: [], clue: "Dense lower limb motor neuron columns at lumbosacral enlargement" },
          { target: "Gray_Matter_of_Spinal_Cord_Sacral", answer: "sacral gray matter", aliases: [], clue: "Houses Onuf nucleus & S2–S4 pelvic parasympathetic neurons" },
          { target: "Filum_Terminale_Externum", answer: "filum terminale externum", aliases: [], clue: "Coccygeal ligament fusing S2 dura securely onto dorsal coccyx" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Central canal, substantia nigra & medullary pyramids",
        questions: [
          { target: "Central_Canal_of_Spinal_Cord_Cervical", answer: "central canal", aliases: ["cervical central canal"], clue: "Ependymal CSF channel expanding in syringomyelia (cape-like sensory loss)" },
          { target: "Hypothalamus", answer: "hypothalamus", aliases: [], clue: "Master homeostasis & pituitary-autonomic regulator beneath thalamus" },
          { target: "Substantia_Nigra", answer: "substantia nigra", aliases: [], clue: "Midbrain dopaminergic nucleus degenerating in Parkinson disease" },
          { target: "Pyramid_of_Medulla_Oblongata", answer: "medullary pyramid", aliases: ["pyramid of medulla oblongata"], clue: "Paired ventral medullary ridges carrying descending corticospinal tracts" },
        ],
      },
    },
  },
  {
    id: "heart-valves-chambers",
    title: "Heart Valves, Papillary Muscles & Cardiac Veins",
    system: "Cardiovascular",
    systemColor: "#dc2626",
    level: 5,
    levelLabel: "Level 5 · Spine & Thorax Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/venous/thorax-and-heart-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/heart-valves-chambers",
    storyHook: {
      lead: "Open the beating chambers in 3D: white tendon cords anchor mitral and tricuspid valve cusps to muscular papillary cones so pressure never blows a valve backward.",
      subtext: "Isolated internal cardiac valves, trabeculae, papillary muscles & coronary venous drainage.",
      checkQuestion: "Which muscular band carries the right bundle branch across the right ventricle?",
      options: ["Septomarginal trabecula (moderator band)", "Pectinate muscle"],
      correctIndex: 0,
      explanation: "The moderator band (septomarginal trabecula) conducts the right bundle branch directly to the anterior papillary muscle.",
    },
    questions: [
      { target: "Anterior_Leaflet_of_Left_Atrioventricular_Valve", answer: "anterior mitral leaflet", aliases: ["anterior cusp of mitral valve", "anterior mitral cusp"], clue: "Larger aortic-curtain leaflet of left AV (mitral) valve" },
      { target: "Posterior_Leaflet_of_Left_Atrioventricular_Valve", answer: "posterior mitral leaflet", aliases: ["posterior cusp of mitral valve"], clue: "Crescentic mural leaflet closing against anterior mitral cusp in systole" },
      { target: "Septal_Leaflet_of_Right_Atrioventricular_Valve", answer: "tricuspid septal leaflet", aliases: ["septal cusp of tricuspid valve"], clue: "Medial tricuspid cusp anchored near membranous septum" },
      { target: "Anterior_Papillary_Muscle_of_Right_Ventricle", answer: "anterior papillary muscle", aliases: [], clue: "Largest RV papillary cone receiving the moderator band" },
      { target: "Fossa_Ovalis_of_Right_Atrium", answer: "fossa ovalis", aliases: [], clue: "Oval depression on interatrial septum — remnant of fetal foramen ovale" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "AV valve leaflets, fossa ovalis & papillary muscles",
        questions: [
          { target: "Anterior_Leaflet_of_Left_Atrioventricular_Valve", answer: "anterior mitral leaflet", aliases: ["anterior cusp of mitral valve", "anterior mitral cusp"], clue: "Larger aortic-curtain leaflet of left AV (mitral) valve" },
          { target: "Posterior_Leaflet_of_Left_Atrioventricular_Valve", answer: "posterior mitral leaflet", aliases: ["posterior cusp of mitral valve"], clue: "Crescentic mural leaflet closing against anterior mitral cusp in systole" },
          { target: "Septal_Leaflet_of_Right_Atrioventricular_Valve", answer: "tricuspid septal leaflet", aliases: ["septal cusp of tricuspid valve"], clue: "Medial tricuspid cusp anchored near membranous septum" },
          { target: "Anterior_Papillary_Muscle_of_Right_Ventricle", answer: "anterior papillary muscle", aliases: [], clue: "Largest RV papillary cone receiving the moderator band" },
          { target: "Fossa_Ovalis_of_Right_Atrium", answer: "fossa ovalis", aliases: [], clue: "Oval depression on interatrial septum — remnant of fetal foramen ovale" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Chordae tendineae, pulmonary cusps & conduction band",
        questions: [
          { target: "Chordae_Tendineae_of_Left_Atrioventricular_Valve", answer: "left chordae tendineae", aliases: ["chordae tendineae"], clue: "Collagenous 'heart strings' preventing mitral prolapse during LV systole" },
          { target: "Chordae_Tendineae_of_Right_Atrioventricular_Valve", answer: "right chordae tendineae", aliases: [], clue: "Tether tricuspid valve cusps to RV papillary muscles" },
          { target: "Anterior_Semilunar_Leaflet_of_Pulmonary_Valve", answer: "pulmonary valve leaflet", aliases: ["anterior pulmonary cusp"], clue: "Anterior semilunar cusp guarding RV outflow into pulmonary trunk" },
          { target: "Septomarginal_Trabecula", answer: "moderator band", aliases: ["septomarginal trabecula"], clue: "Conducting muscular bridge across RV carrying right bundle branch" },
          { target: "Pectinate_Muscles", answer: "pectinate muscles", aliases: [], clue: "Parallel comb-like ridges lining right atrium & auricle anterior to crista terminalis" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Cardiac veins, conus arteriosus & LV papillary muscle",
        questions: [
          { target: "Great_Cardiac_Vein", answer: "great cardiac vein", aliases: [], clue: "Ascends anterior interventricular groove alongside LAD artery into coronary sinus" },
          { target: "Middle_Cardiac_Vein", answer: "middle cardiac vein", aliases: [], clue: "Follows PDA along posterior interventricular sulcus into coronary sinus" },
          { target: "Small_Cardiac_Vein", answer: "small cardiac vein", aliases: [], clue: "Tracks right inferior margin alongside marginal branch into coronary sinus" },
          { target: "Conus_Arteriosus", answer: "conus arteriosus", aliases: ["infundibulum"], clue: "Smooth funnel-shaped RV outflow pouch beneath pulmonary valve" },
          { target: "Inferior_Papillary_Muscle_of_Left_Ventricle", answer: "posteromedial papillary muscle", aliases: ["inferior papillary muscle of left ventricle"], clue: "Single-vessel PDA-fed LV papillary muscle prone to post-MI rupture" },
        ],
      },
    },
  },
  {
    id: "hepatic-portal-veins",
    title: "Hepatic Portal & Mesenteric Veins",
    system: "Cardiovascular",
    systemColor: "#7c3aed",
    level: 5,
    levelLabel: "Level 5 · Pelvis & Abdomen Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/venous/abdomen-and-pelvis-001.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/hepatic-portal-veins",
    clinicalPearls: [
      { title: "Portosystemic Shunts in Cirrhosis", note: "Portal hypertension forces blood backward through left gastric (esophageal varices) and paraumbilical veins (caput medusae)." },
      { title: "Portal Confluence (Posterior to Pancreatic Neck)", note: "Splenic vein meets superior mesenteric vein right behind neck of pancreas to form hepatic portal vein." },
    ],
    questions: [
      { target: "Hepatic_Portal_Vein", answer: "hepatic portal vein", aliases: ["portal vein"], clue: "Drains entire GI tract, spleen & pancreas into liver sinusoids behind duodenum" },
      { target: "Superior_Mesenteric_Vein", answer: "superior mesenteric vein", aliases: ["smv"], clue: "Unites with splenic vein behind pancreas neck to form portal vein" },
      { target: "Inferior_Mesenteric_Vein", answer: "inferior mesenteric vein", aliases: ["imv"], clue: "Drains hindgut (descending/sigmoid colon & rectum) upward into splenic vein" },
      { target: "Splenic_Vein", answer: "splenic vein", aliases: [], clue: "Courses horizontally behind pancreas body joining SMV at portal confluence" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Portal confluence & mesenteric roots",
        questions: [
          { target: "Hepatic_Portal_Vein", answer: "hepatic portal vein", aliases: ["portal vein"], clue: "Drains entire GI tract, spleen & pancreas into liver sinusoids behind duodenum" },
          { target: "Superior_Mesenteric_Vein", answer: "superior mesenteric vein", aliases: ["smv"], clue: "Unites with splenic vein behind pancreas neck to form portal vein" },
          { target: "Inferior_Mesenteric_Vein", answer: "inferior mesenteric vein", aliases: ["imv"], clue: "Drains hindgut (descending/sigmoid colon & rectum) upward into splenic vein" },
          { target: "Splenic_Vein", answer: "splenic vein", aliases: [], clue: "Courses horizontally behind pancreas body joining SMV at portal confluence" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Hepatic systemic outflow & gastric portal tributaries",
        questions: [
          { target: "Right_Hepatic_Vein", answer: "right hepatic vein", aliases: [], clue: "Intersegmental systemic vein emptying right liver directly into IVC" },
          { target: "Intermediate_Hepatic_Vein", answer: "middle hepatic vein", aliases: ["intermediate hepatic vein"], clue: "Cantlie-line vein draining central liver sectors directly into IVC" },
          { target: "Left_Hepatic_Vein", answer: "left hepatic vein", aliases: [], clue: "Systemic outflow of left lateral liver emptying into subdiaphragmatic IVC" },
          { target: "Left_Gastric_Vein", answer: "left gastric vein", aliases: ["coronary vein of stomach"], clue: "Portosystemic anastomosis site — dilates into bleeding esophageal varices" },
          { target: "Right_Gastric_Vein", answer: "right gastric vein", aliases: [], clue: "Drains pylorus along lesser curvature into main portal trunk" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Intrahepatic portal branches & abdominal wall anastomoses",
        questions: [
          { target: "Right_Branch_of_Hepatic_Portal_Vein", answer: "right portal branch", aliases: [], clue: "Short wide intrahepatic portal branch entering right lobe at porta hepatis" },
          { target: "Transverse_Part_of_Left_Branch_of_Hepatic_Portal_Vein", answer: "left portal branch", aliases: [], clue: "Connects portal bifurcation to ligamentum venosum & umbilical recess" },
          { target: "Short_Gastric_Veins", answer: "short gastric veins", aliases: [], clue: "Gastric fundus drainage inside gastrosplenic ligament forming gastric varices" },
          { target: "Inferior_Epigastric_Vein", answer: "inferior epigastric vein", aliases: [], clue: "Deep anterior abdominal wall vein draining into external iliac vein" },
        ],
      },
    },
  },
  {
    id: "cartilages-discs",
    title: "Cartilages, Menisci & Intervertebral Discs",
    system: "Skeletal",
    systemColor: "#0284c7",
    level: 5,
    levelLabel: "Level 5 · Whole Body & Joints",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/connective/category-01-cartilages-and-discs.glb",
    ghostSkeletonUrl: "/models/medanat/male-skeleton.glb",
    explorePath: "/medanat/explore/cartilages-discs",
    questions: [
      { target: "Costal_Cartilages", answer: "costal cartilages", aliases: [], clue: "Hyaline bars connecting ribs anteriorly to sternum & costal margin" },
      { target: "Medial_Meniscus_of_Knee_Joint", answer: "medial meniscus", aliases: [], clue: "C-shaped fibrocartilage firmly attached to tibial collateral ligament (unhappy triad)" },
      { target: "Lateral_Meniscus_of_Knee_Joint", answer: "lateral meniscus", aliases: [], clue: "Nearly circular mobile fibrocartilage cushioning lateral femoral condyle" },
      { target: "Acetabular_Labrum", answer: "acetabular labrum", aliases: [], clue: "Fibrocartilage rim deepening hip socket to stabilize femoral head" },
      { target: "Interpubic_Disc", answer: "pubic symphysis disc", aliases: ["interpubic disc"], clue: "Midline fibrocartilage joint uniting left & right pubic bodies" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Rib, airway & weight-bearing cartilages",
        questions: [
          { target: "Costal_Cartilages", answer: "costal cartilages", aliases: [], clue: "Hyaline bars connecting ribs anteriorly to sternum & costal margin" },
          { target: "Tracheal_Cartilages", answer: "tracheal cartilages", aliases: ["tracheal rings"], clue: "16–20 C-shaped hyaline rings keeping airway open against negative pressure" },
          { target: "Thyroid_Cartilage", answer: "thyroid cartilage", aliases: [], clue: "Anterior hyaline laryngeal shield protecting vocal apparatus" },
          { target: "Cricoid_Cartilage", answer: "cricoid cartilage", aliases: [], clue: "Complete hyaline ring beneath thyroid cartilage" },
          { target: "Epiglottic_Cartilage", answer: "epiglottis", aliases: [], clue: "Elastic cartilage rebounding open after every swallow" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Menisci, hip labrum & articular discs",
        questions: [
          { target: "Medial_Meniscus_of_Knee_Joint", answer: "medial meniscus", aliases: [], clue: "C-shaped fibrocartilage firmly attached to tibial collateral ligament (unhappy triad)" },
          { target: "Lateral_Meniscus_of_Knee_Joint", answer: "lateral meniscus", aliases: [], clue: "Nearly circular mobile fibrocartilage cushioning lateral femoral condyle" },
          { target: "Acetabular_Labrum", answer: "acetabular labrum", aliases: [], clue: "Fibrocartilage rim deepening hip socket to stabilize femoral head" },
          { target: "Interpubic_Disc", answer: "pubic symphysis disc", aliases: ["interpubic disc"], clue: "Midline fibrocartilage joint uniting left & right pubic bodies" },
          { target: "Articular_Disc_of_Temporomandibular_Joint", answer: "tmj articular disc", aliases: [], clue: "Biconcave fibrocartilage splitting TMJ into upper gliding & lower hinge compartments" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Nucleus pulposus, clavicular discs & nasal septum",
        questions: [
          { target: "Nucleus_Pulposus_L4_L5", answer: "l4 l5 nucleus pulposus", aliases: ["nucleus pulposus"], clue: "Gelatinous disc core prone to posterolateral herniation compressing L5 root" },
          { target: "Nucleus_Pulposus_C5_C6", answer: "c5 c6 nucleus pulposus", aliases: [], clue: "Cervical disc core adjacent to C6 nerve root exiting C5–C6 foramen" },
          { target: "Articular_Disc_of_Sternoclavicular_Joint", answer: "sternoclavicular disc", aliases: [], clue: "Strong shock-absorbing disc preventing medial clavicle dislocation" },
          { target: "Articular_Disc_of_Acromioclavicular_Joint", answer: "acromioclavicular disc", aliases: [], clue: "Wedge fibrocartilage inside lateral AC shoulder joint" },
          { target: "Nasal_Septal_Cartilage", answer: "nasal septal cartilage", aliases: [], clue: "Anterior hyaline plate completing the bony nasal septum" },
        ],
      },
    },
  },
  {
    id: "joints-upper-limb",
    title: "Shoulder, Elbow & Wrist Ligaments",
    system: "Skeletal",
    systemColor: "#ea580c",
    level: 5,
    levelLabel: "Level 5 · Upper Limb Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/connective/category-02-ligaments-and-capsules.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-upper-limbs.glb",
    explorePath: "/medanat/explore/joints-upper-limb",
    questions: [
      { target: "Coracoacromial_Ligament", answer: "coracoacromial ligament", aliases: [], clue: "Arch bridging coracoid & acromion (impinges supraspinatus tendon underneath)" },
      { target: "Transverse_Humeral_Ligament", answer: "transverse humeral ligament", aliases: [], clue: "Bridges bicipital groove holding long head of biceps tendon in place" },
      { target: "Annular_Ligament_of_Radius", answer: "annular ligament", aliases: ["annular ligament of radius"], clue: "Collar cradling radial head — slips upward in nursemaid elbow" },
      { target: "Flexor_Retinaculum_of_Wrist", answer: "flexor retinaculum", aliases: ["transverse carpal ligament"], clue: "Tough fibrous roof forming carpal tunnel over median nerve" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Glenohumeral & coracoacromial shoulder stabilizers",
        questions: [
          { target: "Superior_Glenohumeral_Ligament", answer: "superior glenohumeral ligament", aliases: [], clue: "Upper anterior shoulder restraint preventing inferior humeral subluxation at rest" },
          { target: "Middle_Glenohumeral_Ligament", answer: "middle glenohumeral ligament", aliases: [], clue: "Anterior band limiting external rotation in mid-abduction" },
          { target: "Inferior_Glenohumeral_Ligament", answer: "inferior glenohumeral ligament", aliases: [], clue: "Main hammock stabilizing abducted externally rotated arm (Bankart tear site)" },
          { target: "Coracoacromial_Ligament", answer: "coracoacromial ligament", aliases: [], clue: "Arch bridging coracoid & acromion (impinges supraspinatus tendon underneath)" },
          { target: "Transverse_Humeral_Ligament", answer: "transverse humeral ligament", aliases: [], clue: "Bridges bicipital groove holding long head of biceps tendon in place" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Elbow collaterals & annular ligament",
        questions: [
          { target: "Annular_Ligament_of_Radius", answer: "annular ligament", aliases: ["annular ligament of radius"], clue: "Collar cradling radial head — slips upward in nursemaid elbow" },
          { target: "Ulnar_Collateral_Ligament", answer: "ulnar collateral ligament", aliases: ["ucl"], clue: "Medial elbow valgus stabilizer commonly reconstructed in Tommy John surgery" },
          { target: "Radial_Collateral_Ligament", answer: "radial collateral ligament", aliases: [], clue: "Lateral elbow band fanning into annular ligament against varus stress" },
          { target: "Fibrous_Layer_of_Articular_Capsule_of_Glenohumeral_Joint", answer: "shoulder joint capsule", aliases: [], clue: "Loose fibrous envelope tightening in frozen shoulder (adhesive capsulitis)" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Wrist collaterals & carpal tunnel roof",
        questions: [
          { target: "Flexor_Retinaculum_of_Wrist", answer: "flexor retinaculum", aliases: ["transverse carpal ligament"], clue: "Tough fibrous roof forming carpal tunnel over median nerve" },
          { target: "Ulnar_Collateral_Ligament_of_Wrist_Joint", answer: "wrist ulnar collateral ligament", aliases: [], clue: "Runs from ulnar styloid process to triquetrum & pisiform" },
          { target: "Radial_Collateral_Ligament_of_Wrist_Joint", answer: "wrist radial collateral ligament", aliases: [], clue: "Connects radial styloid directly onto scaphoid resisting ulnar deviation" },
          { target: "Dorsal_Radiocarpal_Ligament", answer: "dorsal radiocarpal ligament", aliases: [], clue: "Guides carpal rows synchronously during wrist pronation & extension" },
          { target: "Palmar_Carpal_Ligament", answer: "palmar carpal ligament", aliases: [], clue: "Roof of Guyon canal carrying ulnar nerve & artery superficial to flexor retinaculum" },
        ],
      },
    },
  },
  {
    id: "joints-lower-limb",
    title: "Hip, Knee & Ankle Ligaments",
    system: "Skeletal",
    systemColor: "#0284c7",
    level: 5,
    levelLabel: "Level 5 · Lower Limb Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/connective/category-02-ligaments-and-capsules.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-lower-limbs.glb",
    explorePath: "/medanat/explore/joints-lower-limb",
    storyHook: {
      lead: "Rapid deceleration, pivoting on a fixed foot, and ankle inversion apply high tensile loads across the ACL, MCL, iliofemoral ligament, and ATFL.",
      subtext: "Isolated lower-limb ligaments framed cleanly over femur, tibia & ankle bones.",
      checkQuestion: "Which knee ligament prevents the tibia from sliding ANTERIORLY relative to the femur (tested by Lachman)?",
      options: ["Anterior cruciate ligament (ACL)", "Posterior cruciate ligament (PCL)"],
      correctIndex: 0,
      explanation: "ACL prevents anterior tibial translation and hyperextension; PCL prevents posterior tibial sag ('dashboard injury').",
    },
    questions: [
      { target: "Anterior_Cruciate_Ligament", answer: "anterior cruciate ligament", aliases: ["acl"], clue: "Intracapsular knee stabilizer tested by Lachman & anterior drawer" },
      { target: "Posterior_Cruciate_Ligament", answer: "posterior cruciate ligament", aliases: ["pcl"], clue: "Stronger posterior-preventing cruciate torn in dashboard impact injuries" },
      { target: "Tibial_Collateral_Ligament", answer: "medial collateral ligament", aliases: ["mcl", "tibial collateral ligament"], clue: "Broad medial knee band fused to medial meniscus resisting valgus force" },
      { target: "Fibular_Collateral_Ligament", answer: "lateral collateral ligament", aliases: ["lcl", "fibular collateral ligament"], clue: "Cord-like lateral knee ligament sparing lateral meniscus; resists varus force" },
      { target: "Iliofemoral_Ligament", answer: "iliofemoral ligament", aliases: ["y ligament of bigelow"], clue: "Inverted Y-shaped strongest ligament in body preventing hip hyperextension" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Cruciate & collateral ligaments of the knee",
        questions: [
          { target: "Anterior_Cruciate_Ligament", answer: "anterior cruciate ligament", aliases: ["acl"], clue: "Intracapsular knee stabilizer tested by Lachman & anterior drawer" },
          { target: "Posterior_Cruciate_Ligament", answer: "posterior cruciate ligament", aliases: ["pcl"], clue: "Stronger posterior-preventing cruciate torn in dashboard impact injuries" },
          { target: "Tibial_Collateral_Ligament", answer: "medial collateral ligament", aliases: ["mcl", "tibial collateral ligament"], clue: "Broad medial knee band fused to medial meniscus resisting valgus force" },
          { target: "Fibular_Collateral_Ligament", answer: "lateral collateral ligament", aliases: ["lcl", "fibular collateral ligament"], clue: "Cord-like lateral knee ligament sparing lateral meniscus; resists varus force" },
          { target: "Medial_Patellar_Retinaculum", answer: "medial patellar retinaculum", aliases: [], clue: "Aponeurotic expansion resisting lateral patellar subluxation" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Hip capsule & Bigelow/transverse ligaments",
        questions: [
          { target: "Iliofemoral_Ligament", answer: "iliofemoral ligament", aliases: ["y ligament of bigelow"], clue: "Inverted Y-shaped strongest ligament in body preventing hip hyperextension" },
          { target: "Pubofemoral_Ligament", answer: "pubofemoral ligament", aliases: [], clue: "Inferior hip band checking excessive abduction and extension" },
          { target: "Ischiofemoral_Ligament", answer: "ischiofemoral ligament", aliases: [], clue: "Posterior spiral hip band limiting medial internal rotation" },
          { target: "Transverse_Acetabular_Ligament", answer: "transverse acetabular ligament", aliases: [], clue: "Bridges acetabular notch completing hip socket floor" },
          { target: "Fibrous_Layer_of_Articular_Capsule_of_Hip_Joint", answer: "hip joint capsule", aliases: [], clue: "Thick sleeve enclosing femoral neck down to intertrochanteric line" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Lateral ankle sprain ligaments & ALL",
        questions: [
          { target: "Anterior_Talofibular_Ligament", answer: "anterior talofibular ligament", aliases: ["atfl"], clue: "Most commonly torn ligament in inversion ankle sprains" },
          { target: "Calcaneofibular_Ligament", answer: "calcaneofibular ligament", aliases: ["cfl"], clue: "Crosses both subtalar and ankle joints; tested in talar tilt" },
          { target: "Posterior_Talofibular_Ligament", answer: "posterior talofibular ligament", aliases: ["ptfl"], clue: "Strongest lateral ankle band torn only in severe dislocations" },
          { target: "Anterior_Tibiotalar_Ligament", answer: "anterior tibiotalar ligament", aliases: ["anterior deltoid ligament"], clue: "Deep anterior component of the medial (deltoid) ankle ligament complex resisting eversion" },
          { target: "Anterolateral_Ligament_of_Knee", answer: "anterolateral ligament", aliases: ["all"], clue: "Lateral knee stabilizer assisting ACL against pivot-shift instability" },
        ],
      },
    },
  },
  {
    id: "lymphatic-head-neck",
    title: "Head, Cervical & Tonsillar Lymphatics",
    system: "Sensory",
    systemColor: "#16a34a",
    level: 5,
    levelLabel: "Level 5 · Head & Neck Layers",
    difficulty: "Hard",
    free: true,
    modelUrl: "/models/medanat/regions/lymphatic/head-and-neck-lymphatics.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-head-neck.glb",
    explorePath: "/medanat/explore/lymphatic-head-neck",
    questions: [
      { target: "Submental_Nodes", answer: "submental nodes", aliases: [], clue: "Midline submental triangle nodes draining lower lip center & tongue tip" },
      { target: "Palatine_Tonsil", answer: "palatine tonsil", aliases: ["tonsils"], clue: "Waldeyer ring lateral lymphoid oval nestled between palatal arches" },
      { target: "Pharyngeal_Tonsil", answer: "pharyngeal tonsil", aliases: ["adenoids"], clue: "Nasopharyngeal roof lymphoid pad obstructing nose when enlarged" },
      { target: "Supraclavicular_Nodes", answer: "supraclavicular nodes", aliases: ["virchows node"], clue: "Left signal node ('Virchow node') heralding occult gastric metastasis" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Waldeyer ring tonsils & superficial neck rings",
        questions: [
          { target: "Submental_Nodes", answer: "submental nodes", aliases: [], clue: "Midline submental triangle nodes draining lower lip center & tongue tip" },
          { target: "Palatine_Tonsil", answer: "palatine tonsil", aliases: ["tonsils"], clue: "Waldeyer ring lateral lymphoid oval nestled between palatal arches" },
          { target: "Pharyngeal_Tonsil", answer: "pharyngeal tonsil", aliases: ["adenoids"], clue: "Nasopharyngeal roof lymphoid pad obstructing nose when enlarged" },
          { target: "Supraclavicular_Nodes", answer: "supraclavicular nodes", aliases: ["virchows node"], clue: "Left signal node ('Virchow node') heralding occult gastric metastasis" },
          { target: "Preglandular_Submandibular_Nodes", answer: "submandibular nodes", aliases: [], clue: "Drain lateral tongue, floor of mouth, cheek & upper teeth" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Deep cervical & periauricular chains",
        questions: [
          { target: "Juguloomohyoid_Node", answer: "juguloomohyoid node", aliases: [], clue: "Inferior deep cervical sentinel draining tongue tip via omohyoid tendon" },
          { target: "Pretracheal_Nodes", answer: "pretracheal nodes", aliases: [], clue: "Anterior midline neck nodes draining thyroid & subglottic larynx" },
          { target: "Preauricular_Nodes", answer: "preauricular nodes", aliases: [], clue: "Enlarge front of tragus in viral conjunctivitis (Parinaud oculoglandular)" },
          { target: "Superficial_Occipital_Nodes", answer: "occipital nodes", aliases: [], clue: "Posterior scalp collar nodes classically tender in rubella & pediculosis" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Retropharyngeal, internal jugular & paratracheal nodes",
        questions: [
          { target: "Retropharyngeal_Nodes", answer: "retropharyngeal nodes", aliases: ["nodes of rouviere"], clue: "Posterior pharyngeal nodes at C1 (abscess causes stiff neck & dysphagia)" },
          { target: "Lateral_Internal_Jugular_Nodes", answer: "deep cervical chain", aliases: ["lateral internal jugular nodes"], clue: "Vertical collector nodes hugging internal jugular vein into jugular trunk" },
          { target: "Paratracheal_Nodes", answer: "paratracheal nodes", aliases: [], clue: "Flank recurrent laryngeal nerves along tracheal groove" },
          { target: "Right_Jugular_Lymphatic_Trunk", answer: "jugular lymphatic trunk", aliases: [], clue: "Final efferent vessel carrying cervical lymph to right lymphatic / thoracic duct" },
        ],
      },
    },
  },
  {
    id: "renal-calyces-ureters",
    title: "Renal Calyces, Pelvis & Ureters",
    system: "Sensory",
    systemColor: "#f59e0b",
    level: 5,
    levelLabel: "Level 5 · Pelvis & Abdomen Layers",
    difficulty: "Medium",
    free: true,
    modelUrl: "/models/medanat/regions/urogenital/renal-pelvis-and-ureters.glb",
    ghostSkeletonUrl: "/models/medanat/skeleton-spine-thorax.glb",
    explorePath: "/medanat/explore/renal-calyces-ureters",
    clinicalPearls: [
      { title: "3 Constrictions Where Kidney Stones Lodge", note: "Pelviureteric junction (PUJ), pelvic brim crossing common iliac vessels, and intramural vesicoureteric junction (VUJ)." },
    ],
    questions: [
      { target: "Minor_Calices", answer: "minor calyces", aliases: [], clue: "Cup-shaped ducts catching urine dripping off renal papillae" },
      { target: "Major_Calices", answer: "major calyces", aliases: [], clue: "Confluence of 2–3 minor calyces converging inside renal sinus" },
      { target: "Renal_Pelvis", answer: "renal pelvis", aliases: [], clue: "Funnel-shaped expanded proximal end tapering into ureter at PUJ" },
      { target: "Ureter", answer: "ureter", aliases: [], clue: "Retroperitoneal peristaltic muscular tube descending over psoas ('water under the bridge' to uterine/vas)" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Complete renal collecting tree & ureters",
        questions: [
          { target: "Minor_Calices_Left", answer: "left minor calyces", aliases: ["minor calyces"], clue: "Cup-shaped ducts catching urine dripping off left renal papillae" },
          { target: "Major_Calices_Left", answer: "left major calyces", aliases: ["major calyces"], clue: "Confluence of left minor calyces converging inside renal sinus" },
          { target: "Renal_Pelvis_Left", answer: "left renal pelvis", aliases: ["renal pelvis"], clue: "Funnel-shaped collecting funnel tapering into left ureter at PUJ" },
          { target: "Minor_Calices_Right", answer: "right minor calyces", aliases: [], clue: "Slightly lower right renal cups collecting medullary urine" },
          { target: "Major_Calices_Right", answer: "right major calyces", aliases: [], clue: "Superior, middle & inferior infundibula joining right renal pelvis" },
          { target: "Renal_Pelvis_Right", answer: "right renal pelvis", aliases: [], clue: "Right collecting funnel exiting hilum posterior to renal vessels" },
          { target: "Ureter", answer: "ureter", aliases: [], clue: "25cm peristaltic retroperitoneal tubes descending into bladder trigone" },
        ],
      },
    },
  },
  {
    id: "skin-integumentary",
    title: "Integumentary Skin & Regional Surface",
    system: "Sensory",
    systemColor: "#ec4899",
    level: 5,
    levelLabel: "Level 5 · Surface & Regions",
    difficulty: "Easy",
    free: true,
    modelUrl: "/models/medanat/male-integumentary.glb",
    ghostSkeletonUrl: "/models/medanat/male-skeleton.glb",
    explorePath: "/medanat/explore/skin-integumentary",
    questions: [
      { target: "Skin_Head", answer: "head skin", aliases: ["scalp", "facial skin"], clue: "Thick vascular scalp & expressive facial dermis anchored by retinacula cutis" },
      { target: "Skin_Neck", answer: "neck skin", aliases: ["cervical skin"], clue: "Thin horizontal Langer-line skin gliding freely over platysma" },
      { target: "Skin_Thorax", answer: "thorax skin", aliases: ["chest skin"], clue: "Anterior chest integument innervated by T1–T6 intercostal cutaneous nerves" },
      { target: "Skin_Abdomen", answer: "abdomen skin", aliases: ["abdominal skin"], clue: "Supra- & infra-umbilical dermis drained selectively above vs. below umbilicus" },
      { target: "Skin_Back", answer: "back skin", aliases: ["dorsal skin"], clue: "Thickest trunk dermis (up to 4mm) along posterior dorsal midline" },
    ],
    tiers: {
      easy: {
        label: "Easy",
        subtitle: "Head, neck & trunk surface regions",
        questions: [
          { target: "Skin_Head", answer: "head skin", aliases: ["scalp", "facial skin"], clue: "Thick vascular scalp & expressive facial dermis anchored by retinacula cutis" },
          { target: "Skin_Neck", answer: "neck skin", aliases: ["cervical skin"], clue: "Thin horizontal Langer-line skin gliding freely over platysma" },
          { target: "Skin_Thorax", answer: "thorax skin", aliases: ["chest skin"], clue: "Anterior chest integument innervated by T1–T6 intercostal cutaneous nerves" },
          { target: "Skin_Abdomen", answer: "abdomen skin", aliases: ["abdominal skin"], clue: "Supra- & infra-umbilical dermis draining to axillary vs. superficial inguinal nodes" },
          { target: "Skin_Back", answer: "back skin", aliases: ["dorsal skin"], clue: "Thickest trunk dermis along posterior dorsal midline" },
        ],
      },
      medium: {
        label: "Medium",
        subtitle: "Upper limb & pelvic surface zones",
        questions: [
          { target: "Skin_Shoulder", answer: "shoulder skin", aliases: ["deltoid skin"], clue: "Regimental-badge sensory area supplied by axillary nerve (C5)" },
          { target: "Skin_Arm", answer: "arm skin", aliases: ["brachial skin"], clue: "Flexible medial brachial skin supplied by intercostobrachial (T2)" },
          { target: "Skin_Forearm", answer: "forearm skin", aliases: ["antebrachial skin"], clue: "Volar forearm zone containing cephalic & basilic superficial veins" },
          { target: "Skin_Hand", answer: "hand skin", aliases: ["palmar skin"], clue: "Glabrous ridged palmar skin rich in Meissner touch corpuscles" },
          { target: "Skin_Gluteal", answer: "gluteal skin", aliases: [], clue: "Padded subcutaneous buttocks skin fed by cluneal cutaneous nerves" },
        ],
      },
      hard: {
        label: "Hard",
        subtitle: "Lower limb & auricular surface zones",
        questions: [
          { target: "Skin_Thigh", answer: "thigh skin", aliases: ["femoral skin"], clue: "Lateral meralgia paresthetica zone innervated by L2–L3" },
          { target: "Skin_Knee", answer: "knee skin", aliases: [], clue: "Redundant prepatellar surface allowing 140° knee flexion" },
          { target: "Skin_Leg", answer: "leg skin", aliases: ["crural skin"], clue: "Pretibial surface vulnerable to venous stasis ulcers medially" },
          { target: "Skin_Foot", answer: "foot skin", aliases: ["plantar skin"], clue: "Weight-bearing hyperkeratotic heel & plantar shock pad" },
          { target: "Skin_Auricle", answer: "auricular skin", aliases: ["ear pinna"], clue: "Perichondrium-bound thin skin over elastic ear cartilage (CN V3/C2–3)" },
        ],
      },
    },
  },
];

export const getAnatomyUnit = (unitId: string): AnatomyUnit =>
  ANATOMY_UNITS.find((u) => u.id === unitId) ?? ANATOMY_UNITS[0];

export const getUnitQuestions = (unit: AnatomyUnit, tier: DifficultyTier): QuizQuestion[] =>
  unit.tiers?.[tier]?.questions ?? unit.questions;

export type UnitProgress = {
  typeDone?: boolean;
  bestWpm?: number;
  findDone?: boolean;
  bestAccuracy?: number;
  testDone?: boolean;
  bestTimeSec?: number;
  stars?: number;
  tiers?: Partial<Record<DifficultyTier, Omit<UnitProgress, "tiers">>>;
};

export type MedAnatProgressMap = Record<string, UnitProgress>;

const PROGRESS_KEY = "medanat.progress.v1";
const XP_KEY = "medanat.xp.v1";
const BADGES_KEY = "medanat.badges.v1";

export const loadXP = (): number => {
  try {
    return Number(window.localStorage.getItem(XP_KEY) || "0") || 0;
  } catch {
    return 0;
  }
};

export const setLocalXP = (xp: number): number => {
  const safe = Math.max(0, Math.round(xp));
  try {
    window.localStorage.setItem(XP_KEY, String(safe));
  } catch {
    // Ignore storage issues
  }
  return safe;
};

export const addXP = (amount: number): number => setLocalXP(loadXP() + Math.max(0, amount));

/**
 * Conservative XP ceiling derived from verified completion flags. This is used
 * to repair balances created by the old uncapped reward formula without
 * touching legitimate lesson progress.
 */
export const getVerifiedXpCeiling = (progress: MedAnatProgressMap): number => {
  let completedModes = 0;
  let completedUnits = 0;
  Object.values(progress).forEach((unit) => {
    const tiers = unit.tiers ? Object.values(unit.tiers) : [];
    const modeFlags = tiers.length
      ? tiers.reduce((sum, tier) => sum + Number(Boolean(tier.typeDone)) + Number(Boolean(tier.findDone)) + Number(Boolean(tier.testDone)), 0)
      : Number(Boolean(unit.typeDone)) + Number(Boolean(unit.findDone)) + Number(Boolean(unit.testDone));
    completedModes += modeFlags;
    if ((unit.stars ?? 0) >= 3 || modeFlags >= 3) completedUnits += 1;
  });
  return Math.max(0, completedModes * 120 + completedUnits * 35);
};

export const loadBadges = (): string[] => {
  try {
    const raw = window.localStorage.getItem(BADGES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveBadges = (badges: string[]): string[] => {
  const unique = Array.from(new Set(badges));
  try {
    window.localStorage.setItem(BADGES_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage issues
  }
  return unique;
};

const RANK_THRESHOLDS = [
  { level: 1, min: 0, title: "Bone Apprentice" },
  { level: 2, min: 250, title: "Lab Explorer" },
  { level: 3, min: 650, title: "Osteology Scholar" },
  { level: 4, min: 1200, title: "Myology Resident" },
  { level: 5, min: 2000, title: "Neuro Navigator" },
  { level: 6, min: 3200, title: "Vascular Fellow" },
  { level: 7, min: 5000, title: "Anatomy Ace" },
  { level: 8, min: 8000, title: "Chief Anatomist" },
  { level: 9, min: 12000, title: "Master Surgeon" },
  { level: 10, min: 18000, title: "Grand Anatomist" },
];

export const getRankFromXP = (xp: number) => {
  let current = RANK_THRESHOLDS[0];
  let nextMin = RANK_THRESHOLDS[1].min;
  for (let i = 0; i < RANK_THRESHOLDS.length; i++) {
    if (xp >= RANK_THRESHOLDS[i].min) {
      current = RANK_THRESHOLDS[i];
      nextMin = RANK_THRESHOLDS[i + 1]?.min ?? current.min + 5000;
    }
  }
  return { level: current.level, title: current.title, currentMin: current.min, nextMin };
};

export const getCategoryXpMultiplier = (system: AnatomyUnit["system"]): number => {
  if (system === "Skeletal") return 1.0;
  if (system === "Muscular") return 1.05;
  if (system === "Nervous" || system === "Cardiovascular") return 1.1;
  return 1.15; // Digestive, Respiratory, Sensory
};

export const getTierXpMultiplier = (tier: DifficultyTier): number =>
  tier === "hard" ? 1.5 : tier === "medium" ? 1.25 : 1.0;

export const awardRunRewards = (params: {
  unit: AnatomyUnit;
  tier: DifficultyTier;
  mode: "type" | "find" | "test" | "recall" | "lesson";
  rawRunXp: number;
  accuracy: number;
  wpm: number;
  zeroMisses: boolean;
  completion?: { typeDone?: boolean; findDone?: boolean; testDone?: boolean };
}) => {
  const { unit, tier, mode, rawRunXp, accuracy, wpm, zeroMisses, completion } = params;
  const prevProgress = loadProgress();
  const prevTier = prevProgress[unit.id]?.tiers?.[tier] ?? {};
  const wasCompleted =
    mode === "find" ? Boolean(prevTier.findDone) : mode === "test" || mode === "recall" ? Boolean(prevTier.testDone) : Boolean(prevTier.typeDone);

  const catMult = getCategoryXpMultiplier(unit.system);
  const tierMult = getTierXpMultiplier(tier);
  // Raw points are intentionally capped: answering every prompt correctly
  // should feel rewarding, but a long chapter must not skip several ranks.
  const cappedRunXp = Math.min(120, Math.max(0, rawRunXp));
  const flawlessBonus = zeroMisses ? 25 : 10;
  const firstClearBonus = wasCompleted ? 0 : 35;
  const repeatFactor = wasCompleted ? 0.45 : 1.0;

  const xpEarned = Math.max(
    15,
    Math.min(260, Math.round((cappedRunXp * catMult * tierMult + flawlessBonus) * repeatFactor + firstClearBonus))
  );

  const xpBefore = loadXP();
  const rankBefore = getRankFromXP(xpBefore);
  const newTotalXp = addXP(xpEarned);
  const rankAfter = getRankFromXP(newTotalXp);

  // Badge evaluation must see the run that just finished. The UI persists the
  // tier immediately after this function returns, so project that completion
  // into a copy without changing storage or first-clear XP calculations.
  const projectedProgress = { ...prevProgress };
  if (completion) {
    const previous = prevProgress[unit.id] ?? {};
    const projectedUnit = { ...previous, ...completion };
    projectedUnit.stars = Number(Boolean(projectedUnit.typeDone)) + Number(Boolean(projectedUnit.findDone)) + Number(Boolean(projectedUnit.testDone));
    projectedProgress[unit.id] = projectedUnit;
  }

  const prevBadges = new Set(loadBadges());
  const newlyUnlockedBadges = evaluateUnlockedBadges({
    unit,
    tier,
    mode,
    accuracy,
    wpm,
    newTotalXp,
    progressMap: projectedProgress,
    allUnits: ANATOMY_UNITS,
    existing: prevBadges,
  });

  saveBadges(Array.from(prevBadges));

  return { xpEarned, newTotalXp, newlyUnlockedBadges, rankBefore, rankAfter };
};

export const loadProgress = (): MedAnatProgressMap => {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as MedAnatProgressMap) : {};
  } catch {
    return {};
  }
};

export const saveUnitProgress = (unitId: string, patch: Partial<UnitProgress>) => {
  const all = loadProgress();
  const prev = all[unitId] ?? {};
  const merged: UnitProgress = {
    ...prev,
    ...patch,
    bestWpm: patch.bestWpm !== undefined ? Math.max(prev.bestWpm ?? 0, patch.bestWpm) : prev.bestWpm,
    bestAccuracy: patch.bestAccuracy !== undefined ? Math.max(prev.bestAccuracy ?? 0, patch.bestAccuracy) : prev.bestAccuracy,
    bestTimeSec:
      patch.bestTimeSec !== undefined
        ? prev.bestTimeSec !== undefined
          ? Math.min(prev.bestTimeSec, patch.bestTimeSec)
          : patch.bestTimeSec
        : prev.bestTimeSec,
  };
  const stars = Number(Boolean(merged.typeDone)) + Number(Boolean(merged.findDone)) + Number(Boolean(merged.testDone));
  merged.stars = stars;
  all[unitId] = merged;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota issues
  }
  return all;
};

export const saveTierProgress = (unitId: string, tier: DifficultyTier, patch: Partial<UnitProgress>) => {
  const all = loadProgress();
  const prevUnit = all[unitId] ?? {};
  const prevTier = prevUnit.tiers?.[tier] ?? {};
  const mergedTier: Omit<UnitProgress, "tiers"> = {
    ...prevTier,
    ...patch,
    bestWpm: patch.bestWpm !== undefined ? Math.max(prevTier.bestWpm ?? 0, patch.bestWpm) : prevTier.bestWpm,
    bestAccuracy: patch.bestAccuracy !== undefined ? Math.max(prevTier.bestAccuracy ?? 0, patch.bestAccuracy) : prevTier.bestAccuracy,
    bestTimeSec:
      patch.bestTimeSec !== undefined
        ? prevTier.bestTimeSec !== undefined
          ? Math.min(prevTier.bestTimeSec, patch.bestTimeSec)
          : patch.bestTimeSec
        : prevTier.bestTimeSec,
  };
  mergedTier.stars = Number(Boolean(mergedTier.typeDone)) + Number(Boolean(mergedTier.findDone)) + Number(Boolean(mergedTier.testDone));

  const mergedUnit: UnitProgress = {
    ...prevUnit,
    typeDone: prevUnit.typeDone || mergedTier.typeDone,
    findDone: prevUnit.findDone || mergedTier.findDone,
    testDone: prevUnit.testDone || mergedTier.testDone,
    bestWpm: Math.max(prevUnit.bestWpm ?? 0, mergedTier.bestWpm ?? 0) || undefined,
    bestAccuracy: Math.max(prevUnit.bestAccuracy ?? 0, mergedTier.bestAccuracy ?? 0) || undefined,
    bestTimeSec:
      mergedTier.bestTimeSec !== undefined
        ? prevUnit.bestTimeSec !== undefined
          ? Math.min(prevUnit.bestTimeSec, mergedTier.bestTimeSec)
          : mergedTier.bestTimeSec
        : prevUnit.bestTimeSec,
    tiers: {
      ...(prevUnit.tiers ?? {}),
      [tier]: mergedTier,
    },
  };
  mergedUnit.stars = Number(Boolean(mergedUnit.typeDone)) + Number(Boolean(mergedUnit.findDone)) + Number(Boolean(mergedUnit.testDone));
  all[unitId] = mergedUnit;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota issues
  }
  return all;
};

export const getTierProgress = (progress: MedAnatProgressMap, unitId: string, tier: DifficultyTier): Omit<UnitProgress, "tiers"> =>
  progress[unitId]?.tiers?.[tier] ?? {};

export const getNextStepTarget = (
  unit: AnatomyUnit,
  tier: DifficultyTier,
  mode: QuizMode,
): { label: string; sublabel: string; to: string } => {
  const unitIdx = ANATOMY_UNITS.findIndex((u) => u.id === unit.id);
  const nextUnit = ANATOMY_UNITS[(unitIdx + 1) % ANATOMY_UNITS.length];

  if (mode === "type") {
    return {
      label: `Continue to Find it (${tier})`,
      sublabel: "Locate each structure directly on the 3D model",
      to: `/medanat/play/${unit.id}/find?tier=${tier}`,
    };
  }
  if (mode === "find") {
    return {
      label: `Continue to Test it (${tier})`,
      sublabel: "Recall and type every structure from memory",
      to: `/medanat/play/${unit.id}/recall?tier=${tier}`,
    };
  }
  if (unit.tiers) {
    if (tier === "easy" && unit.tiers.medium) {
      return {
        label: `Continue to ${unit.title} · Medium`,
        sublabel: unit.tiers.medium.subtitle,
        to: `/medanat/play/${unit.id}/type?tier=medium`,
      };
    }
    if (tier === "medium" && unit.tiers.hard) {
      return {
        label: `Continue to ${unit.title} · Hard`,
        sublabel: unit.tiers.hard.subtitle,
        to: `/medanat/play/${unit.id}/type?tier=hard`,
      };
    }
  }
  return {
    label: `Continue to Next Region: ${nextUnit.title}`,
    sublabel: `${nextUnit.levelLabel} · Easy`,
    to: `/medanat/play/${nextUnit.id}/type?tier=easy`,
  };
};

export const UNWHITELISTED_UNIT_IDS = new Set([
  "skull",
  "vertebral-column",
  "upper-limb-bones",
  "pelvis",
  "lower-limb-bones",
  "skull-nerves",
  "skull-arteries",
  "skull-veins",
  "muscular",
]);

/** Returns strict mesh whitelist for multi-region/soft-tissue/organ units so foreign-region meshes stay hidden. */
export const getAllowedUnitTargets = (unit: AnatomyUnit): string[] | undefined => {
  if (UNWHITELISTED_UNIT_IDS.has(unit.id)) return undefined;
  const all = unit.tiers
    ? (["easy", "medium", "hard"] as DifficultyTier[]).flatMap((t) => unit.tiers?.[t]?.questions.map((q) => q.target) ?? [])
    : unit.questions.map((q) => q.target);
  return Array.from(new Set(all));
};

export const getProgressSummary = (progress: MedAnatProgressMap) => {
  let unitsStarted = 0;
  let unitsMastered = 0;
  let partsLearned = 0;
  let totalStars = 0;
  for (const unit of ANATOMY_UNITS) {
    const p = progress[unit.id];
    if (!p) continue;
    const steps = Number(Boolean(p.typeDone)) + Number(Boolean(p.findDone)) + Number(Boolean(p.testDone));
    totalStars += steps;
    if (steps > 0) unitsStarted += 1;
    if (steps === 3) unitsMastered += 1;
    if (p.testDone || p.findDone || p.typeDone) {
      partsLearned += Math.round((unit.questions.length * steps) / 3);
    }
  }
  return {
    unitsStarted,
    unitsMastered,
    partsLearned,
    totalStars,
    maxStars: ANATOMY_UNITS.length * 3,
    totalUnits: ANATOMY_UNITS.length,
    totalParts: ANATOMY_UNITS.reduce((sum, u) => sum + u.questions.length, 0),
  };
};
