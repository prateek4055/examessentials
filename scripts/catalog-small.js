import fs from 'node:fs';
import sharp from 'sharp';
const folder = 'public/catalog-thumbnails';
for (const file of fs.readdirSync(folder).filter(name=>/^[a-f0-9]{20}\.webp$/.test(name))) {
  const source = sharp(folder+'/'+file);
  await source.resize({width:320,withoutEnlargement:true}).webp({quality:82}).toFile(folder+'/'+file.replace('.webp','-320.webp'));
}
