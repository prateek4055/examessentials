import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { loadPosterData } from './load-poster-data.js';

dotenv.config();
const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Merchant feed generation requires the published catalog environment.');

const DOMAIN = 'https://examessentials.in';
const supabase = createClient(url, key);
const clean = value => String(value ?? '').replace(/[\t\r\n]+/g, ' ').trim();
const money = value => `${Number(value).toFixed(2)} INR`;
const headers = ['id','title','description','link','image_link','availability','condition','price','brand','custom_label_0'];
const rows = [headers];

const { data, error } = await supabase.from('products')
  .select('id,title,description,price,images,subject,class,published')
  .eq('published', true);
if (error) throw error;
for (const product of data || []) {
  const rawImage = Array.isArray(product.images) ? product.images[0] || '' : '';
  let catalogObject = rawImage.replace(/^products\//, '');
  try {
    const parsedImage = new URL(rawImage);
    catalogObject = parsedImage.pathname.split('/').pop() || catalogObject;
  } catch { /* bare catalog key */ }
  let image = rawImage.startsWith('/') ? `${DOMAIN}${rawImage}` : rawImage;
  if (catalogObject && !rawImage.startsWith('http') && !rawImage.startsWith('/')) {
    image = `${DOMAIN}/supabase-api/storage/v1/object/public/product-images/${encodeURIComponent(catalogObject)}`;
  }
  try {
    const parsed = new URL(rawImage);
    if (parsed.hostname.endsWith('.supabase.co')) image = `${DOMAIN}/supabase-api${parsed.pathname}${parsed.search}`;
  } catch { /* keep the original value for build-time validation */ }
  rows.push([
    product.id, clean(product.title), clean(product.description),
    `${DOMAIN}/product/${product.id}`, image, 'in stock', 'new',
    money(product.price), 'Exam Essentials', 'digital-notes'
  ].map(clean));
}

const { posters, calculateVariantPrice } = await loadPosterData();
for (const poster of posters) {
  rows.push([
    `MEDPOSTER-${poster.id}`, clean(poster.title), clean(poster.description),
    `${DOMAIN}/medposterhub/${poster.slug}`, `${DOMAIN}${poster.image}`,
    'in stock', 'new', money(calculateVariantPrice(poster.price, 'matte', 'A2')),
    'MedPosterHub by Exam Essentials', 'physical-poster'
  ].map(clean));
}

const output = rows.map(row => row.join('\t')).join('\n') + '\n';
fs.mkdirSync(path.resolve('public'), { recursive: true });
fs.writeFileSync(path.resolve('public/merchant-feed.tsv'), output);
console.log(`Generated Merchant feed with ${rows.length - 1} products.`);
