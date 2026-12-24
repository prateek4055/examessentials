// Verified against the direct storage objects and the checked-in catalog.
const covers = new Map([
  [
    "5bb3bc4b-15e3-4d23-85c0-4916c85ffc89",
    "1766997981104-tkra2.png"
  ],
  [
    "44da155e-81e6-4c38-ae54-9839fdc17e36",
    "1766663015413-pws3lo.jpeg"
  ],
  [
    "8598ac04-0d9b-42b2-8024-de5150206c20",
    "1766998566128-isthpr.png"
  ],
  [
    "8846b3dc-a774-4800-8a59-9ccda767c235",
    "1766998220759-teqmth.PNG"
  ],
  [
    "61ea5286-382c-4245-858b-9c5392072636",
    "1766994962103-3r0gyt.jpeg"
  ],
  [
    "e576288a-6328-409e-95ee-31fd4e00fea8",
    "1766662830734-nw62t.jpeg"
  ],
  [
    "11f19d8e-905a-4765-bf8f-e355e002e892",
    "1766653902679-1t0v4d.jpeg"
  ],
  [
    "4160bfd6-48f4-44ac-960b-1cc50b62ea9a",
    "1766662336133-n2zybg.jpeg"
  ],
  [
    "7061cab8-2090-42b4-938e-d6223609a981",
    "1766994890284-nwutg8.jpeg"
  ],
  [
    "c6e0c1c3-2181-40a3-a601-8efc706e8bec",
    "1766995065529-ac409h.jpeg"
  ]
]);
const site = 'https://examessentials.in';
const bucket = '/storage/v1/object/public/product-images/';
const proxy = site + '/supabase-api' + bucket;

export function merchantImage(id, raw) {
  const name = covers.get(id);
  const key = 'products/' + name;
  if (name && [key, proxy + key, '/supabase-api' + bucket + key,
      'https://jewjjbrdriccunhyoxww.supabase.co' + bucket + key,
      'https://jfqjeqgwbpnnzdgcpbzw.supabase.co' + bucket + key].includes(raw.split(/[?#]/)[0])) {
    return proxy + name;
  }
  if (raw.startsWith('/')) return site + raw;
  if (/^https?:\/\//i.test(raw)) return raw;
  return raw ? proxy + raw.split('/').map(encodeURIComponent).join('/') : '';
}
