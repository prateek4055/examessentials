import { isPlaceholderContent } from '../src/lib/contentEligibility.js';
import { postsForTopic } from '../src/apps/medortho/data/topicIndex.js';
import { buildWikiSitemap } from "./medortho-seo-utils.js";
import fs from 'fs';
import { loadPosterData } from './load-poster-data.js';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables from .env if running locally
// In Vercel, these will be provided by the deployment environment
dotenv.config();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Sitemap Generation Failed: Missing Supabase environment variables');
  console.error('- Ensure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are set.');
  process.exit(1);
}

// Direct SUPABASE_URL is used by default, with proxy fallback if explicitly requested
const PROXIED_URL = "https://examessentials.in/supabase-api";
const baseUrlToUse = process.env.USE_PROXIED_SUPABASE === 'true' ? PROXIED_URL : SUPABASE_URL;

const supabase = createClient(baseUrlToUse, SUPABASE_ANON_KEY, {
  global: {
    fetch: (...args) => fetch(...args)
  }
});
const DOMAIN = 'https://examessentials.in';

async function generateSitemaps() {
  console.log('🔄 Starting dynamic sitemap generation...');

  try {
    // 0. Fetch static blog posts from source code to ensure they are in the sitemap
    console.log('Reading static blog posts from blogData.ts...');
    let staticBlogSlugs = [];
    try {
      const blogDataPath = path.resolve(process.cwd(), 'src/lib/blogData.ts');
      if (fs.existsSync(blogDataPath)) {
        const blogDataContent = fs.readFileSync(blogDataPath, 'utf8');
        // Extract IDs using regex to avoid complex parsing of TS in JS
        const matches = [...blogDataContent.matchAll(/id:\s*["']([^"']+)["']/g)];
        staticBlogSlugs = matches.map(m => m[1]);
        console.log(`✅ Found ${staticBlogSlugs.length} static blog posts.`);
      }
    } catch (e) {
      console.warn('⚠️ Could not read static blog posts:', e.message);
    }

    // 1. Fetch all published products
    console.log('Fetching products from Supabase...');
    const { data: products, error: productError } = await supabase
      .from('products')
      .select('id, updated_at')
      .eq('published', true);

    if (productError) {
      throw productError;
    }

    console.log(`✅ Found ${products?.length || 0} published products.`);

    // 2. Fetch all published blog posts
    console.log('Fetching blog posts from Supabase...');
    const { data: dbBlogPosts, error: blogError } = await supabase
      .from('blog_posts')
      .select('slug, updated_at, title, excerpt, content, category')
      .eq('published', true);

    if (blogError) {
      throw new Error('Cannot determine sitemap eligibility: published blog fetch failed.');
    }


    // 2b. Fetch all wiki articles from Supabase
    console.log('Fetching wiki articles from Supabase...');
    let dbArticles = [];
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('app_id, slug, updated_at')
        .eq('published', true);

      if (error) {
        throw new Error('Published wiki fetch failed; refusing an incomplete sitemap.');
      } else {
        dbArticles = data || [];
      }
    } catch (e) {
      throw e;
    }
    console.log(`✅ Found ${dbArticles.length} published wiki articles in DB.`);

    // 2c. Read local medortho tests from tests_data.json
    console.log('Reading local medortho tests from tests_data.json...');
    let localWikiTests = [];
    try {
      const localTestsPath = path.resolve(process.cwd(), 'public/medortho/tests/tests_data.json');
      if (fs.existsSync(localTestsPath)) {
        const localTestsContent = fs.readFileSync(localTestsPath, 'utf8');
        const list = JSON.parse(localTestsContent);
        list.forEach((t) => {
          if (t.title) {
            const cleanSlug = t.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "");
            localWikiTests.push({
              app_id: 'medortho',
              slug: cleanSlug,
              updated_at: t.lastUpdated || null,
              image1: t.image1,
              title: t.title,
              usedFor: t.usedFor
            });
          }
        });
        console.log(`✅ Found ${localWikiTests.length} local wiki tests.`);
      }
    } catch (e) {
      console.warn('⚠️ Could not read local medortho tests:', e.message);
    }

    // 3. Generate Product Sitemap (sitemap-products.xml)
    let productSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${DOMAIN}/products</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;

    if (products && products.length > 0) {
      products.forEach((product) => {
        const lastmod = product.updated_at
          ? new Date(product.updated_at).toISOString().split('T')[0]
          : null;

        productSitemap += `
  <url>
    <loc>${DOMAIN}/product/${product.id}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      });
    }

    productSitemap += `\n</urlset>`;

    // 4. Generate Blog Sitemap (sitemap-blog.xml)
    let blogSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${DOMAIN}/blog</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`;

    // Add static blog posts
    staticBlogSlugs.forEach(slug => {
      blogSitemap += `
  <url>
    <loc>${DOMAIN}/blog/${slug}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    // Add DB blog posts (avoid duplicates if slug matches static ID)
    if (dbBlogPosts && dbBlogPosts.length > 0) {
      dbBlogPosts.filter(post => !isPlaceholderContent(post.content)).forEach(post => {
        if (!staticBlogSlugs.includes(post.slug)) {
          const lastmod = post.updated_at
            ? new Date(post.updated_at).toISOString().split('T')[0]
            : null;
          
          blogSitemap += `
  <url>
    <loc>${DOMAIN}/blog/${post.slug}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
        }
      });
    }

    blogSitemap += `\n</urlset>`;

    // Local article images and real update dates; no synthetic freshness.
    const wikiSitemap = buildWikiSitemap(dbArticles, localWikiTests);

    // 5. Generate Static Pages Sitemap (sitemap-pages.xml)
    const staticPages = [
      { path: '/', priority: '1.0', changefreq: 'daily' },
      { path: '/about', priority: '0.7', changefreq: 'monthly' },
      { path: '/contact', priority: '0.7', changefreq: 'monthly' },
      { path: '/class-11-notes', priority: '0.9', changefreq: 'weekly' },
      { path: '/class-12-notes', priority: '0.9', changefreq: 'weekly' },
      { path: '/neet-notes', priority: '0.9', changefreq: 'weekly' },
      // Sub-Apps
      { path: '/medposterhub', priority: '0.8', changefreq: 'weekly' },
      ...['shipping', 'returns', 'bulk-orders', 'contact', 'privacy-terms'].map(slug => ({ path: `/medposterhub/${slug}`, priority: '0.5', changefreq: 'monthly' })),
      { path: '/medortho', priority: '0.8', changefreq: 'weekly' },
      { path: '/medanat', priority: '0.9', changefreq: 'weekly' },
      { path: '/medanat/app', priority: '0.8', changefreq: 'weekly' },
      { path: '/medanat/region/skull', priority: '0.8', changefreq: 'weekly' },
      ...(() => {
        try {
          const curriculumSrc = fs.readFileSync(
            path.resolve(process.cwd(), 'src/apps/medanat/medanatCurriculum.ts'),
            'utf8'
          );
          const ids = [...curriculumSrc.matchAll(/^\s*id:\s*"([a-z0-9-]+)"/gm)].map((m) => m[1]);
          return [...new Set(ids)].map((id) => ({
            path: `/medanat/explore/${id}`,
            priority: '0.7',
            changefreq: 'monthly',
          }));
        } catch {
          return [];
        }
      })(),
      
      // MedOrtho clinical knowledge base clean URLs
      { path: '/medortho/special-tests', priority: '0.8', changefreq: 'daily' },
      { path: '/medortho/shoulder', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/knee', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/spine', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/hip', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/elbow', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/wrist-hand', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/ankle-foot', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/neurological', priority: '0.8', changefreq: 'weekly' },
      { path: '/medortho/anatomy/bones', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/anatomy/joints', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/anatomy/muscles', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/anatomy/ligaments', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/pathologies/fractures', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/pathologies/inflammation', priority: '0.7', changefreq: 'monthly' },
      { path: '/medortho/pathologies/chronic-conditions', priority: '0.7', changefreq: 'monthly' },

      { path: '/medcardio', priority: '0.6', changefreq: 'monthly' },
      { path: '/medneuro', priority: '0.6', changefreq: 'monthly' },
      { path: '/medphysio', priority: '0.6', changefreq: 'monthly' },
      { path: '/medradio', priority: '0.6', changefreq: 'monthly' },
      { path: '/medpharma', priority: '0.6', changefreq: 'monthly' },
      // Legal
      { path: '/privacy-policy', priority: '0.3', changefreq: 'monthly' },
      { path: '/terms-and-conditions', priority: '0.3', changefreq: 'monthly' },
      { path: '/refund-policy', priority: '0.3', changefreq: 'monthly' },
      { path: '/shipping-policy', priority: '0.3', changefreq: 'monthly' },
    ];

    const { posters } = await loadPosterData();
    posters.forEach(poster => staticPages.push({ path: `/medposterhub/${poster.slug}`, priority: '0.7', changefreq: 'monthly' }));

    let pagesSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    staticPages.filter(page => {
      const topic = /^\/medortho\/(?:anatomy|pathologies)\/([^/]+)$/.exec(page.path)?.[1];
      return !topic || postsForTopic(dbBlogPosts || [], topic).length > 0;
    }).forEach(page => {
      pagesSitemap += `
  <url>
    <loc>${DOMAIN}${page.path}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    });

    pagesSitemap += `\n</urlset>`;

    // 5b. Generate Surgical Instruments Sitemap with Image SEO (sitemap-instruments.xml)
    const escapeXml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    let instrumentsSitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n  <url>\n    <loc>${DOMAIN}/medortho/instruments</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>`;
    const instrumentsJsonPath = path.resolve(process.cwd(), 'public/medortho/instruments/instruments_data.json');
    if (fs.existsSync(instrumentsJsonPath)) {
      const instData = JSON.parse(fs.readFileSync(instrumentsJsonPath, 'utf-8'));
      const instruments = instData.instruments || [];
      const catMap = new Map((instData.categories || []).map(c => [c.id, c.name]));
      const seenSlugs = new Set();
      instruments.forEach(inst => {
        const slug = String(inst.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (!slug || seenSlugs.has(slug)) return;
        seenSlugs.add(slug);
        const catName = catMap.get(inst.categoryId) || 'Surgical Instruments';
        const imgTag = inst.imageName && fs.existsSync(path.resolve('public/medortho/instruments/images', inst.imageName))
          ? `\n    <image:image>\n      <image:loc>${DOMAIN}/medortho/instruments/images/${encodeURIComponent(inst.imageName)}</image:loc>\n      <image:title>${escapeXml(inst.name)} - ${escapeXml(catName)}</image:title>\n      <image:caption>${escapeXml(inst.description || inst.name)}</image:caption>\n    </image:image>`
          : '';
        instrumentsSitemap += `\n  <url>\n    <loc>${DOMAIN}/medortho/instruments/${slug}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${imgTag}\n  </url>`;
      });
      console.log(`✅ Found ${seenSlugs.size} surgical instruments for image sitemap.`);
    }
    instrumentsSitemap += `\n</urlset>`;

    // 6. Generate Main Sitemap Index (sitemap.xml)
    const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${DOMAIN}/sitemap-pages.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${DOMAIN}/sitemap-instruments.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${DOMAIN}/sitemap-products.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${DOMAIN}/sitemap-blog.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${DOMAIN}/sitemap-wiki.xml</loc>
  </sitemap>
</sitemapindex>`;

    // 7. Write files to the public directory
    const publicDir = path.resolve(process.cwd(), 'public');

    // Ensure public directory exists
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir);
    }

    fs.writeFileSync(path.join(publicDir, 'sitemap-products.xml'), productSitemap);
    console.log('✅ Generated public/sitemap-products.xml');

    fs.writeFileSync(path.join(publicDir, 'sitemap-blog.xml'), blogSitemap);
    console.log('✅ Generated public/sitemap-blog.xml');

    fs.writeFileSync(path.join(publicDir, 'sitemap-wiki.xml'), wikiSitemap);
    console.log('✅ Generated public/sitemap-wiki.xml');

    fs.writeFileSync(path.join(publicDir, 'sitemap-pages.xml'), pagesSitemap);
    console.log('✅ Generated public/sitemap-pages.xml');

    fs.writeFileSync(path.join(publicDir, 'sitemap-instruments.xml'), instrumentsSitemap);
    console.log('✅ Generated public/sitemap-instruments.xml');

    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapIndex);
    console.log('✅ Generated public/sitemap.xml');

    console.log('🎉 Sitemap generation completed successfully!');

  } catch (error) {
    console.error('❌ Error generating sitemaps:', error);
    process.exit(1);
  }
}

generateSitemaps();
