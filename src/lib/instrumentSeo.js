import imageNames from './instrumentImages.js';
const availableImages = new Set(imageNames);
const domain = 'https://examessentials.in';
export const instrumentImageUrl = name => availableImages.has(name) ? `/medortho/instruments/images/${encodeURIComponent(name)}` : null;

const toList = value => !value ? [] : Array.isArray(value)
  ? value.map(item => String(item).trim()).filter(Boolean)
  : String(value).split(/\r?\n/).map(item => item.trim()).filter(Boolean);

export function instrumentFaqs(instrument, categoryName = 'Surgical Instruments') {
  const uses = toList(instrument.uses);
  const parts = toList(instrument.parts);
  return [
    { question: `What is ${instrument.name} used for?`, answer: uses.length ? uses.join(' ') : instrument.description },
    { question: `What are the key parts of ${instrument.name}?`, answer: parts.length ? parts.join(', ') : `See the ${categoryName} identification guide for the main features.` },
    { question: `What category does ${instrument.name} belong to?`, answer: categoryName },
  ].filter(item => item.answer && item.answer.trim());
}

export const instrumentSlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export function instrumentSeo(instrument) {
  const canonical = `${domain}/medortho/instruments/${instrumentSlug(instrument.name)}`;
  const imagePath = instrumentImageUrl(instrument.imageName);
  const title = `${instrument.name} — Uses & Parts${imagePath ? ' with Image' : ''} | MedOrtho`;
  const raw = `${instrument.name}: ${instrument.description || 'Identification, clinical uses and key parts.'}`;
  const description = raw.length > 160 ? `${raw.slice(0, 157)}...` : raw;
  const image = imagePath
    ? `${domain}${imagePath}`
    : `${domain}/medortho_logo.png`;
  const faqs = instrumentFaqs(instrument, instrument.categoryName || 'Surgical Instruments');
  return { title, description, canonical, image, faqs, schemas: [
    { '@context': 'https://schema.org', '@type': 'MedicalWebPage', '@id': `${canonical}#page`,
      name: title, description, url: canonical, inLanguage: 'en', isAccessibleForFree: true,
      ...(imagePath ? { primaryImageOfPage: { '@type': 'ImageObject', contentUrl: image, url: image, name: instrument.name } } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MedOrtho', item: `${domain}/medortho` },
      { '@type': 'ListItem', position: 2, name: 'Surgical Instruments', item: `${domain}/medortho/instruments` },
      { '@type': 'ListItem', position: 3, name: instrument.name, item: canonical },
    ] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(faq => ({
      '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })) },
  ] };
}

export const instrumentIndexSeo = {
  title: 'Surgical Instruments: Names, Uses & Images | MedOrtho',
  description: 'Explore orthopedic and general surgical instruments with identification images, clinical uses, key parts and viva tips. Browse by category or instrument name.',
  canonical: `${domain}/medortho/instruments`,
};

export const instrumentIndexFaqs = [
  { question: 'What surgical instruments can I study on MedOrtho?', answer: 'MedOrtho provides an indexed directory of orthopedic and general surgical instruments with identification, uses, key parts and viva-focused notes.' },
  { question: 'Can I search the surgical instruments by category?', answer: 'Yes. The instrument atlas can be filtered by category and searched by instrument name, description or clinical use.' },
  { question: 'Are the MedOrtho instrument pages free to read?', answer: 'Yes. The public instrument reference pages are available to read without a subscription.' },
];

// Give every sibling a path from another page, rather than linking only the
// first few records from every article. Input order stays deterministic.
export function relatedInCategory(items, current, categoryKey, limit) {
  const siblings = items.filter(item => item[categoryKey] === current[categoryKey]);
  const index = siblings.findIndex(item => item.id === current.id);
  const ordered = index < 0 ? siblings : [...siblings.slice(index + 1), ...siblings.slice(0, index)];
  return ordered.filter(item => item.id !== current.id).slice(0, limit);
}
