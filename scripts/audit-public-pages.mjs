import fs from 'node:fs/promises';
const live = process.argv.includes('--live');
const origin = 'https://examessentials.in';
const report = process.argv[2];
if (!report?.endsWith('.json')) throw Error('Provide output JSON path before --live');
async function read(url) {
  if (url.origin !== origin) throw Error('Unexpected origin');
  if (live) {
    const response = await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
    return {status:response.status,html:await response.text(),redirect:response.headers.get('location'),robots:response.headers.get('x-robots-tag')};
  }
  const file = 'dist'+decodeURIComponent(url.pathname).replace(/\/$/,'')+(url.pathname.endsWith('.xml')?'':'/index.html');
  return {status:200,html:await fs.readFile(file,'utf8')};
}
async function urls(url) {
  const {html,status} = await read(url);
  const items = Array.from(html.matchAll(/<loc>([^<]+)<\/loc>/g),m=>new URL(m[1].replaceAll('&amp;','&')));
  if (status!==200 || !items.length) throw Error('Invalid sitemap '+url);
  return items;
}
const pages = new Map();
for (const map of await urls(new URL('/sitemap.xml',origin))) {
  for (const url of await urls(map)) pages.set(url.href,map.pathname);
}
const queue = [...pages.keys()];
const rows = [];
async function worker() {
  while (queue.length) {
    const href = queue.shift(), url = new URL(href);
    const row = {href,map:pages.get(href),links:[],issues:[]};
    rows.push(row);
    try {
      const {html,status,redirect,robots} = await read(url);
      row.status=status;
      if (status!==200) row.issues.push(String(status)+' '+(redirect||''));
      row.title=html.match(/<title[^>]*>([^<]*)/i)?.[1];
      row.description=html.match(/name="description"\s+content="([^"]*)"/i)?.[1];
      row.canonical=html.match(/rel="canonical"\s+href="([^"]*)"/i)?.[1];
      if (row.canonical!==href) row.issues.push('canonical');
      if (!row.title || !row.description) row.issues.push('metadata');
      if ((html.match(/<h1\b/gi)||[]).length!==1) row.issues.push('h1');
      if (/noindex/i.test(robots||'') || /name="robots"[^>]*noindex/i.test(html)) row.issues.push('noindex');
      for (const [,json] of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
        try { JSON.parse(json); } catch { row.issues.push('json-ld'); }
      }
      for (const [,target] of html.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)) {
        const link=new URL(target,url);
        if (link.origin===origin && link.pathname!==url.pathname) row.links.push(link.pathname);
      }
    } catch(error) {row.issues.push(error.message)}
    if (live) await new Promise(resolve=>setTimeout(resolve,150));
  }
}
await Promise.all(Array.from({length:live?3:8},worker));
const linked=new Set(rows.flatMap(r=>r.links));
for (const row of rows) row.linked=linked.has(new URL(row.href).pathname);
await fs.writeFile(report,JSON.stringify(rows,null,2));
console.log(rows.length,'pages',rows.filter(r=>r.issues.length).length,'with issues',rows.filter(r=>!r.linked).length,'without inbound sitemap links');
