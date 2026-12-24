const titles = [
  "Muscular System – Full Body Anatomy",
  "Skeletal System – Bones of the Human Body",
  "Nervous System – Central & Peripheral",
  "Circulatory System – Arteries & Veins",
  "Digestive System – GI Tract Anatomy",
  "Endocrine System – Hormone Glands",
  "Respiratory System – Lungs & Airways",
  "Lymphatic System – Vessels & Nodes",
  "Male Reproductive System – Anatomical Chart",
  "Female Reproductive System – Anatomical Chart",
  "Pregnancy and Birth – Obstetrics Reference",
  "Spinal and Cranial Nerves – Neuro Map",
  "Dermatomes – Sensory Nerve Supply",
  "Anatomy of the Brain – Neuro Physio Edition",
  "Ligaments of the Joints – Ortho Reference",
  "Disorders of the Spine – Clinical Conditions",
  "Anatomy of the Spine – Vertebral Column",
  "Anatomy and Injuries of the Shoulder",
  "Anatomy and Injuries of the Knee",
  "Anatomy and Injuries of the Hip"
];

export function quote(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 120) throw Error("Invalid cart");
  let amount = 0;
  const items = lines.map(({ id, selectedSize, selectedMaterial, quantity }) => {
    if (typeof id !== "string" || !/^(?:[1-9]|1[0-9]|20)$/.test(id) ||
        !["A3","A2"].includes(selectedSize) || !["matte","framed","acrylic"].includes(selectedMaterial) ||
        !Number.isSafeInteger(quantity) || quantity < 1) throw Error("Invalid item");
    const unitPrice = selectedMaterial === "matte" ? (selectedSize === "A3" ? 799 : 899) : 1799;
    amount += unitPrice * quantity * 100;
    if (!Number.isSafeInteger(amount) || amount > 2147483647) throw Error("Invalid amount");
    return { id, title: titles[Number(id)-1], selectedMaterial, selectedSize, quantity, unitPrice };
  });
  return { items, amount };
}

export async function verified(secret, order, id, signature, payment) {
  if (!/^pay_[a-zA-Z0-9]+$/.test(id) || !/^[a-f0-9]{64}$/.test(signature) ||
      payment.id !== id || payment.order_id !== order.order_id ||
      payment.status !== "captured" || payment.currency !== "INR" ||
      payment.amount !== order.amount || payment.amount_refunded !== 0) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", key,
    Uint8Array.from(signature.match(/../g), x => parseInt(x,16)),
    enc.encode(order.order_id + "|" + id));
}
