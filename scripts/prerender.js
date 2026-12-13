import { medicalDescription } from '../src/lib/medicalSeo.js';
import { loadPosterData } from './load-poster-data.js';
import { isPlaceholderContent } from '../src/lib/contentEligibility.js';
import { postsForTopic } from '../src/apps/medortho/data/topicIndex.js';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { testSlug } from './medortho-seo-utils.js';

dotenv.config();

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const testsDataPath = path.resolve(process.cwd(), 'public/medortho/tests/tests_data.json');

const DOMAIN = 'https://examessentials.in';
const imageMetadata = JSON.parse(fs.readFileSync('src/apps/medortho/data/imageMetadata.json', 'utf8'));
const localOnly = process.argv.includes('--local-only');

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

const PROXIED_URL = "https://examessentials.in/supabase-api";
const isLocal = !process.env.VERCEL_ENV; // Vercel environment checks this
const baseUrlToUse = isLocal ? PROXIED_URL : SUPABASE_URL;

let supabase = null;
if (!localOnly && SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(baseUrlToUse, SUPABASE_ANON_KEY, {
    global: {
      fetch: (...args) => fetch(...args)
    }
  });
}

// Helper to escape HTML characters for safe insertion into tags/attributes
function escapeHtml(string) {
  if (!string) return '';
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Helper to strip HTML tags for clean description text
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&deg;/g, '°')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function referenceCitations(html) {
  if (!html) return [];
  const listItems = [...String(html).matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(match => match[1]);
  const entries = listItems.length ? listItems : [String(html)];
  return entries.map(entry => {
    const anchor = entry.match(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    const name = stripHtml(anchor ? anchor[2] : entry).replace(/\s+/g, ' ').trim();
    return name ? {
      "@type": "CreativeWork",
      "name": name,
      ...(anchor ? { "url": anchor[1] } : {})
    } : null;
  }).filter(Boolean);
}

// Helper to replace meta tags in the template index.html
function generatePageHtml(templateHtml, options) {
  const { title, keywords, canonical, ogImage, schemas, bodyContent } = options;
  const description = options.description.length > 160 ? options.description.slice(0, 157) + "..." : options.description;
  let content = templateHtml;
  if (options.noIndex) {
    content = content.replace(/<meta\b[^>]*name=["'](?:robots|googlebot|bingbot)["'][^>]*>/gi, '');
    content = content.replace('</head>', '<meta data-rh="true" name="robots" content="noindex, follow" /></head>');
  }
  // A child page must not inherit the homepage's FAQ/app schemas.
  content = content.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');
  content = content.replace(/<meta\b[^>]*(?:property|name)=["'](?:og:image:(?:width|height)|og:type|twitter:url)["'][^>]*>/gi, '');


  // Remove existing canonical tag if it exists (e.g. from index.html template)
  content = content.replace(/<link\s+[^>]*?rel=["']canonical["'][^>]*?\/?>/gi, '');

  // Replace Title
  content = content.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // Replace Meta Title
  content = content.replace(/<meta\s+[^>]*?name=["']title["'][^>]*?\/?>/i, `<meta name="title" content="${escapeHtml(title)}" />`);
  content = content.replace(/<meta\s+[^>]*?property=["']og:title["'][^>]*?\/?>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  content = content.replace(/<meta\s+[^>]*?name=["']twitter:title["'][^>]*?\/?>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);

  // Replace Meta Description
  content = content.replace(/<meta\s+[^>]*?name=["']description["'][^>]*?\/?>/i, `<meta name="description" content="${escapeHtml(description)}" />`);
  content = content.replace(/<meta\s+[^>]*?property=["']og:description["'][^>]*?\/?>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`);
  content = content.replace(/<meta\s+[^>]*?name=["']twitter:description["'][^>]*?\/?>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`);

  // Replace Meta Keywords
  content = content.replace(/<meta\s+[^>]*?name=["']keywords["'][^>]*?\/?>/i, `<meta name="keywords" content="${escapeHtml(keywords)}" />`);

  // Replace Meta URL
  content = content.replace(/<meta\s+[^>]*?property=["']og:url["'][^>]*?\/?>/i, `<meta property="og:url" content="${escapeHtml(canonical)}" />`);

  // Replace Meta Image
  content = content.replace(/<meta\s+[^>]*?property=["']og:image["'][^>]*?\/?>/i, `<meta property="og:image" content="${escapeHtml(ogImage)}" />`);
  content = content.replace(/<meta\s+[^>]*?name=["']twitter:image["'][^>]*?\/?>/i, `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`);

  // Insert Canonical & Schema Script before </head>
  let headAdditions = `  <link data-rh="true" rel="canonical" href="${escapeHtml(canonical)}" />\n`;
  headAdditions += `<meta data-rh="true" property="og:type" content="${options.ogType || (canonical.includes('/tests/') ? 'article' : 'website')}" />\n`;
  headAdditions += `<meta data-rh="true" name="twitter:url" content="${escapeHtml(canonical)}" />\n`;
  const dimensions = imageMetadata[ogImage?.split('/').pop()];
  if (dimensions) {
    headAdditions += `<meta data-rh="true" property="og:image:width" content="${dimensions.width}" /><meta data-rh="true" property="og:image:height" content="${dimensions.height}" />\n`;
  }
  if (schemas && schemas.length > 0) {
    schemas.forEach(schema => {
      headAdditions += `  <script data-rh="true" type="application/ld+json">\n${JSON.stringify(schema, null, 2).replace(/</g, "\\u003c")}\n  </script>\n`;
    });
  }
  content = content.replace(/<\/head>/i, `${headAdditions}</head>`);

  // Replace Root Div Content
  content = content.replace(/(<div\s+id=["']root["'][^>]*>)([\s\S]*?)(<\/div>)/i, `$1\n${bodyContent}\n$3`);

  content = content.replace(/<meta (?!data-rh)(?=(?:name|property)=["'](?:title|description|keywords|og:[^"']+|twitter:[^"']+)["'])/g, '<meta data-rh="true" ');
  return content;
}

// Ensure the directory exists
function writePage(routePath, htmlContent) {
  const dirPath = path.join(distDir, routePath);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  fs.writeFileSync(path.join(dirPath, 'index.html'), htmlContent);
}
// Generate MedicalPhysicalExam and Breadcrumb schemas
function buildWikiArticleStructuredData(appSlug, article, slug) {
  const url = `${DOMAIN}/${appSlug}/tests/${slug}`;
  const title = `${article.title} - ${article.category}`;

  const cleanUsedFor = stripHtml(article.usedFor);
  const cleanHowTo = stripHtml(article.howTo);
  const cleanResult = stripHtml(article.result);
  const cleanAccuracy = stripHtml(article.accuracy);
  const citations = referenceCitations(article.references);

  const imageFilename = article.image1 ? article.image1.split('/').pop() : null;
  const imageUrl = imageFilename
    ? `${DOMAIN}/medortho/tests/images/${imageFilename}`
    : `${DOMAIN}/og-image.png`;
  const imageSize = imageFilename ? imageMetadata[imageFilename] : null;
  const imageObject = {
    "@type": "ImageObject",
    "contentUrl": imageUrl,
    "url": imageUrl,
    "name": `${article.title} clinical examination image`,
    "caption": `${article.title} ${article.category} orthopedic special test demonstration`,
    "representativeOfPage": true,
    "encodingFormat": "image/webp",
    ...(imageSize ? { "width": imageSize.width, "height": imageSize.height } : {})
  };

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": `${DOMAIN}/`,
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": appSlug === "medortho" ? "MedOrtho" : appSlug,
          "item": `${DOMAIN}/${appSlug}`,
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": article.title,
          "item": url,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      "name": title,
      "description": article.description || `Learn how to perform the ${article.title} orthopedic special test including indications, test procedure, positive results, and diagnostic accuracy.`,
      "url": url,
      "image": imageObject,
      "primaryImageOfPage": imageObject,
      "thumbnailUrl": imageUrl,
      "aspect": [
        "Indications",
        "Clinical examination procedure",
        "Result interpretation",
        "Diagnostic accuracy"
      ],
      "isPartOf": {
        "@type": "WebSite",
        "name": "Exam Essentials",
        "url": DOMAIN,
      },
      "inLanguage": "en",
      ...(citations.length ? { "citation": citations } : {}),
      "author": {
        "@type": "Organization",
        "name": "Exam Essentials",
        "url": DOMAIN
      },
    }
  ];

  if (appSlug === "medortho") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "MedicalPhysicalExam",
      "name": article.title,
      "description": article.description || cleanUsedFor || `Details and clinical guide for the ${article.title} test.`,
      "bodyLocation": article.category,
      "purpose": cleanUsedFor,
      "howPerformed": cleanHowTo,
      "significance": cleanResult,
      "image": imageUrl,
      "usedToDiagnose": {
        "@type": "MedicalCondition",
        "name": cleanUsedFor.length > 100 ? cleanUsedFor.substring(0, 97) + "..." : cleanUsedFor
      }
    });

    // Compile FAQs
    const faqs = [];
    if (article.usedFor) {
      faqs.push({
        question: `What is the ${article.title} used for?`,
        answer: cleanUsedFor
      });
    }
    if (article.howTo) {
      faqs.push({
        question: `How do you perform the ${article.title}?`,
        answer: cleanHowTo
      });
    }
    if (article.result) {
      faqs.push({
        question: `What is a positive result for the ${article.title}?`,
        answer: cleanResult
      });
    }
    if (cleanAccuracy && cleanAccuracy.trim() !== "") {
      faqs.push({
        question: `What is the diagnostic accuracy of the ${article.title}?`,
        answer: cleanAccuracy
      });
    }

    if (faqs.length > 0) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer,
          },
        })),
      });
    }
  }

  return schemas;
}

async function runPrerender() {
  console.log('🔄 Starting static pre-rendering (SSG)...');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('❌ Error: dist/index.html not found! Run "npm run build" first.');
    process.exit(1);
  }

  if (!fs.existsSync(testsDataPath)) {
    console.error('❌ Error: tests_data.json not found!');
    process.exit(1);
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const testRecords = JSON.parse(fs.readFileSync(testsDataPath, 'utf8'));
  const testsList = testRecords.filter((t, i) => testRecords.findIndex(other => testSlug(other.title) === testSlug(t.title)) === i);

  console.log(`✅ Loaded template HTML and ${testsList.length} special tests.`);

  let dbBlogPosts = [];
  let dbArticles = [];
  let dbProducts = [];
  if (supabase) {
    const { data: products, error: productError } = await supabase
      .from('products').select('*').eq('published', true).order('created_at', { ascending: false });
    if (productError) throw new Error('Published products fetch failed; refusing to publish incorrect catalog metadata.');
    dbProducts = products || [];

    try {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('published', true);
      if (error) {
        throw new Error('Published blog fetch failed; refusing to generate incorrect noindex pages.');
      } else {
        dbBlogPosts = data || [];
      }
    } catch (e) {
      throw e;
    }

    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('published', true);
      if (error) {
        throw new Error('Published wiki fetch failed; refusing an incomplete static site.');
      } else {
        dbArticles = data || [];
      }
    } catch (e) {
      throw e;
    }
  }
  console.log(`✅ Loaded ${dbBlogPosts.length} blog posts from DB for pre-rendering.`);
  console.log(`✅ Loaded ${dbArticles.length} wiki articles from DB for pre-rendering.`);

  // Product routes must have their own canonical and content before JavaScript runs.
  if (supabase) {
    const productImage = (product) => {
      const raw = product.images?.[0];
      if (!raw) return `${DOMAIN}/og-image.png`;
      if (raw.startsWith('/')) return `${DOMAIN}${raw}`;
      if (!raw.startsWith('http')) return `${DOMAIN}/supabase-api/storage/v1/object/public/product-images/${raw}`;
      const image = new URL(raw);
      return image.hostname.endsWith('.supabase.co') ? `${DOMAIN}/supabase-api${image.pathname}${image.search}` : raw;
    };
    const titleFor = (product) => `${product.title} - Class ${product.class} ${product.subject} Notes | Buy Now`;
    const descriptionFor = (product) => {
      const description = `${product.title} - ${product.description.slice(0, 140)}. Premium handwritten ${product.subject} notes for Class ${product.class}. Best for CBSE, NEET, JEE. Instant PDF delivery. ₹${product.price} only.`;
      return description.length > 160 ? description.slice(0, 157) + '...' : description;
    };
    writePage('products', generatePageHtml(templateHtml, {
      title: 'All Premium Handwritten Notes | Class 11 & 12 | CBSE, NEET, JEE',
      description: "India's best handwritten notes for Class 11 & 12 students. Premium Physics, Chemistry, Maths, Biology notes by toppers. Perfect for CBSE Boards, NEET, JEE preparation.".slice(0, 157) + '...',
      canonical: `${DOMAIN}/products`, ogImage: `${DOMAIN}/og-image.png`,
      schemas: [{
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Study Notes', url: `${DOMAIN}/products`, mainEntity: {
          '@type': 'ItemList', itemListElement: dbProducts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.title, url: `${DOMAIN}/product/${p.id}` }))
        }
      }],
      bodyContent: `<main class="max-w-6xl mx-auto px-4 py-12"><h1>Study Notes</h1><ul>${dbProducts.map(p => `<li><a href="/product/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a><p>${escapeHtml(p.description)}</p></li>`).join('')}</ul></main>`
    }));

    // Pre-render /medanat and /medanat/app for SEO crawlers without affecting client-side 3D scroll animation
    writePage('medanat', generatePageHtml(templateHtml, {
      title: 'MedAnat 3D Anatomy Atlas | Exam Essentials',
      description: 'Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.',
      canonical: `${DOMAIN}/medanat`,
      ogImage: `${DOMAIN}/og-image.png`,
      keywords: '3D human anatomy atlas, interactive 3D anatomy, skull anatomy 3D, cranial nerves 3D, muscles bones arteries veins 3D, medical anatomy quiz, MedAnat',
      schemas: [{
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'MedAnat 3D Human Anatomy Atlas',
        url: `${DOMAIN}/medanat`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires WebGL',
        description: 'Interactive 3D human anatomy atlas with layered regional models, cranial nerves, vascular pathways, and active recall quizzes.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      }],
      bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat — Interactive 3D Human Anatomy Atlas</h1>
      <p>Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.</p>
      <nav aria-label="MedAnat sections">
        <a href="/medanat/app">Open 3D Atlas</a> ·
        <a href="/medanat/explore/skull">Explore Skull Bones</a> ·
        <a href="/medanat/explore/skull-muscles">Explore Skull Muscles</a> ·
        <a href="/medanat/explore/skull-nerves">Explore Cranial Nerves</a> ·
        <a href="/medanat/explore/skull-arteries">Explore Skull Arteries</a> ·
        <a href="/medanat/explore/skull-veins">Explore Skull Veins</a> ·
        <a href="/medanat/explore/skull-organs">Explore Brain &amp; Organs</a>
      </nav>
    </main>`
    }));
    console.log('✅ Pre-rendered /medanat');

    writePage('medanat/app', generatePageHtml(templateHtml, {
      title: 'MedAnat 3D Atlas: Anatomy Regions & Systems',
      description: 'Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.',
      canonical: `${DOMAIN}/medanat/app`,
      ogImage: `${DOMAIN}/og-image.png`,
      keywords: '3D anatomy atlas, human anatomy regions, skeletal system 3D, muscular system 3D, cranial nerves 3D, vascular anatomy 3D, MedAnat',
      schemas: [{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'MedAnat 3D Human Anatomy Atlas',
        description: 'Browse 52 interactive 3D human anatomy units across skeletal, muscular, nervous, arterial, venous, and visceral systems.',
        url: `${DOMAIN}/medanat/app`,
        inLanguage: 'en',
      }],
      bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat 3D Atlas — All Anatomical Regions &amp; Systems</h1>
      <p>Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.</p>
      <a href="/medanat">Back to MedAnat Tour</a>
    </main>`
    }));
    console.log('✅ Pre-rendered /medanat/app');

    writePage('medanat/region/skull', generatePageHtml(templateHtml, {
      title: 'Skull Regional Anatomy in 3D — MedAnat',
      description: 'Learn skull bones, head muscles, cranial nerves, arteries, veins and special-sense organs in an interactive 3D anatomy atlas.',
      canonical: `${DOMAIN}/medanat/region/skull`,
      ogImage: `${DOMAIN}/og-image.png`,
      keywords: 'skull anatomy 3D, skull bones, cranial nerves, head muscles, MedAnat',
      schemas: [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: 'Skull Regional Anatomy in 3D', description: 'Progressive 3D study of skull bones, muscles, nerves, vessels and organs.', url: `${DOMAIN}/medanat/region/skull`, learningResourceType: 'Interactive anatomy atlas', educationalUse: 'Study', inLanguage: 'en', isAccessibleForFree: true }],
      bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12"><nav aria-label="Breadcrumb"><a href="/medanat">MedAnat</a> / <a href="/medanat/app">3D Atlas</a></nav><h1>Skull Regional Anatomy in 3D</h1><p>Study skull bones, muscles, cranial nerves, arteries, veins and organs with progressive regional layers.</p><p><a href="/medanat/explore/skull">Explore skull bones</a> · <a href="/medanat/app">Open the full atlas</a></p></main>`,
    }));
    console.log('✅ Pre-rendered /medanat/region/skull');

    // Generate crawlable entry documents for every public MedAnat unit listed in
    // the sitemap. The client-side atlas still renders the interactive viewer,
    // while crawlers receive a stable title, canonical URL, H1 and navigation.
    try {
      const curriculumSrc = fs.readFileSync(
        path.resolve(process.cwd(), 'src/apps/medanat/medanatCurriculum.ts'),
        'utf8'
      );
      const anatomyUnits = [...curriculumSrc.matchAll(/^\s*id:\s*"([a-z0-9-]+)"[\s\S]*?^\s*title:\s*"([^"]+)"/gm)]
        .map(([, id, title]) => ({ id, title }));
      const uniqueUnits = [...new Map(anatomyUnits.map((unit) => [unit.id, unit])).values()];
      for (const unit of uniqueUnits) {
        const url = `${DOMAIN}/medanat/explore/${unit.id}`;
        writePage(`medanat/explore/${unit.id}`, generatePageHtml(templateHtml, {
          title: `${unit.title} — 3D Anatomy Explorer | MedAnat`,
          description: `Explore ${unit.title} interactively in 3D with labeled structures, regional layers and clinical anatomy notes.`,
          canonical: url,
          ogImage: `${DOMAIN}/og-image.png`,
          keywords: `${unit.title}, 3D anatomy, interactive anatomy atlas, MedAnat`,
          schemas: [{
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: `${unit.title} — 3D Anatomy Explorer`,
            description: `Interactive 3D anatomy explorer for ${unit.title}.`,
            url,
            learningResourceType: 'Interactive anatomy atlas',
            educationalUse: 'Study',
            inLanguage: 'en',
            isAccessibleForFree: true,
          }],
          bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12"><nav aria-label="Breadcrumb"><a href="/medanat">MedAnat</a> / <a href="/medanat/app">3D Atlas</a></nav><h1>${escapeHtml(unit.title)} — 3D Anatomy Explorer</h1><p>Explore ${escapeHtml(unit.title)} interactively in the MedAnat 3D human anatomy atlas.</p><p><a href="/medanat/app">Open the full atlas</a> · <a href="/medanat">Return to the MedAnat tour</a></p></main>`,
        }));
      }
      console.log(`✅ Pre-rendered ${uniqueUnits.length} MedAnat unit pages`);
    } catch (error) {
      console.warn('⚠️ Could not pre-render MedAnat units:', error.message);
    }
    for (const product of dbProducts) {
      const url = `${DOMAIN}/product/${product.id}`;
      const title = titleFor(product);
      writePage(`product/${product.id}`, generatePageHtml(templateHtml, {
        title: title.length + ' | Exam Essentials'.length <= 65 ? `${title} | Exam Essentials` : title,
        description: descriptionFor(product), canonical: url, ogImage: productImage(product), ogType: 'product',
        schemas: [{
          '@context': 'https://schema.org', '@type': 'Product', name: product.title,
          description: product.description.slice(0, 200), image: productImage(product), sku: product.id,
          offers: { '@type': 'Offer', url, priceCurrency: 'INR', price: product.price, availability: 'https://schema.org/InStock' }
        }],
        bodyContent: `<main class="max-w-4xl mx-auto px-4 py-12"><nav><a href="/products">Study Notes</a></nav><h1>${escapeHtml(product.title)}</h1><img src="${escapeHtml(productImage(product))}" alt="${escapeHtml(product.title)}" /><p>${escapeHtml(product.description)}</p><p>₹${escapeHtml(String(product.price))}</p></main>`
      }));

      // Pre-render /medanat and /medanat/app for SEO crawlers without affecting client-side 3D scroll animation
      writePage('medanat', generatePageHtml(templateHtml, {
        title: 'MedAnat — Interactive 3D Human Anatomy Atlas | Exam Essentials',
        description: 'Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.',
        canonical: `${DOMAIN}/medanat`,
        ogImage: `${DOMAIN}/og-image.png`,
        keywords: '3D human anatomy atlas, interactive 3D anatomy, skull anatomy 3D, cranial nerves 3D, muscles bones arteries veins 3D, medical anatomy quiz, MedAnat',
        schemas: [{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'MedAnat 3D Human Anatomy Atlas',
          url: `${DOMAIN}/medanat`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires WebGL',
          description: 'Interactive 3D human anatomy atlas with layered regional models, cranial nerves, vascular pathways, and active recall quizzes.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }],
        bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat — Interactive 3D Human Anatomy Atlas</h1>
      <p>Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.</p>
      <nav aria-label="MedAnat sections">
        <a href="/medanat/app">Open 3D Atlas</a> ·
        <a href="/medanat/explore/skull">Explore Skull Bones</a> ·
        <a href="/medanat/explore/skull-muscles">Explore Skull Muscles</a> ·
        <a href="/medanat/explore/skull-nerves">Explore Cranial Nerves</a> ·
        <a href="/medanat/explore/skull-arteries">Explore Skull Arteries</a> ·
        <a href="/medanat/explore/skull-veins">Explore Skull Veins</a> ·
        <a href="/medanat/explore/skull-organs">Explore Brain &amp; Organs</a>
      </nav>
    </main>`
      }));
      console.log('✅ Pre-rendered /medanat');

      writePage('medanat/app', generatePageHtml(templateHtml, {
        title: 'MedAnat 3D Atlas — All Anatomical Regions & Systems | Exam Essentials',
        description: 'Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.',
        canonical: `${DOMAIN}/medanat/app`,
        ogImage: `${DOMAIN}/og-image.png`,
        keywords: '3D anatomy atlas, human anatomy regions, skeletal system 3D, muscular system 3D, cranial nerves 3D, vascular anatomy 3D, MedAnat',
        schemas: [{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'MedAnat 3D Human Anatomy Atlas',
          description: 'Browse 52 interactive 3D human anatomy units across skeletal, muscular, nervous, arterial, venous, and visceral systems.',
          url: `${DOMAIN}/medanat/app`,
          inLanguage: 'en',
        }],
        bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat 3D Atlas — All Anatomical Regions &amp; Systems</h1>
      <p>Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.</p>
      <a href="/medanat">Back to MedAnat Tour</a>
    </main>`
      }));
      console.log('✅ Pre-rendered /medanat/app');
    }
  }

  // Define all medical apps to pre-render their landing pages
  const appsList = [
    {
      id: "medortho",
      slug: "medortho",
      name: "MedOrtho",
      tagline: "The Ultimate Orthopedic Learning Platform for Medical & Physiotherapy Students",
      description: "Learn orthopedic special tests, surgical instruments, MCQs, image-based notes, and clinical concepts — all in one fast, modern, student-friendly app.",
      longDescription: "MedOrtho is an advanced orthopedic learning app built for medical and physiotherapy students. It combines orthopedic special tests, surgical instruments, MCQs, image-based notes, and clinical revision tools into one clean and student-friendly platform.",
      features: [
        { icon: "Search", title: "Special Tests Database", description: "700+ orthopedic special tests with step-by-step procedures, positive findings, and clinical significance" },
        { icon: "Bone", title: "Surgical Instruments Library", description: "700+ orthopedic and general surgery instruments with visual recognition support" },
        { icon: "GraduationCap", title: "MCQs & Quiz System", description: "Topic-wise MCQs with clinical reasoning-based explanations for MBBS, BPT, NEET PG, FMGE, and USMLE" },
        { icon: "BookOpen", title: "Image-Based Notes", description: "Fast revision notes covering fractures, dislocations, anatomy, and ligament injuries" },
      ],
      targetAudience: ["MBBS Students", "BPT & Physiotherapy Students", "Medical Interns", "Orthopedic Residents", "NEET PG & FMGE Aspirants", "USMLE Students"],
      faqs: [
        { question: "What is MedOrtho?", answer: "MedOrtho is an advanced orthopedic learning app built for medical and physiotherapy students that combines 700+ special tests, 700+ surgical instruments, MCQs, and image-based notes." },
        { question: "Does the app cover both tests and instruments?", answer: "Yes! MedOrtho includes one of the largest collections on Android: 700+ orthopedic special tests and 700+ surgical instruments with high-resolution visual guides." }
      ],
      seo: {
        title: "MedOrtho — Orthopedic Special Tests & Clinical Learning App | Exam Essentials",
        description: "Master 700+ orthopedic special tests, surgical instruments, and clinical MCQs. The ultimate study and revision app for MBBS, BPT, NEET PG & FMGE students.",
        keywords: "orthopedic learning app, orthopedic special tests app, MBBS orthopedic app, physiotherapy orthopedic app, orthopedic MCQs, surgical instruments app, orthopedic examination app"
      }
    },
    {
      id: "medcardio",
      slug: "medcardio",
      name: "MedCardio",
      tagline: "Cardiology Education & ECG Interpretation Made Simple",
      description: "Learn cardiology concepts, master ECG interpretation, and understand cardiac pathologies with interactive visuals.",
      longDescription: "MedCardio brings cardiology education to your fingertips. From basic cardiac anatomy to advanced ECG interpretation, arrhythmia recognition, and heart sound auscultation — everything you need to excel in cardiology exams.",
      features: [
        { icon: "Heart", title: "ECG Mastery", description: "Learn to read and interpret ECGs with interactive tracing guides and clinical correlations" },
        { icon: "Activity", title: "Heart Sounds", description: "Audio-visual guide to normal and abnormal heart sounds with phonocardiograms" },
        { icon: "BookOpen", title: "Cardiac Pathology", description: "Comprehensive notes on valvular diseases, cardiomyopathies, and congenital defects" },
        { icon: "Stethoscope", title: "Clinical Cases", description: "Real-world case studies with differential diagnosis and management plans" }
      ],
      targetAudience: ["Medical Students", "Cardiology Residents", "Nursing Students", "Emergency Medicine Professionals"],
      faqs: [
        { question: "What is MedCardio?", answer: "MedCardio is an upcoming cardiology education app that teaches ECG interpretation, heart sounds auscultation, and cardiac pathology through interactive visuals and clinical case studies." },
        { question: "Will MedCardio help with ECG interpretation?", answer: "Absolutely! MedCardio features an interactive ECG library with tracing guides, arrhythmia recognition tools, and clinical correlations to help you master ECG reading." }
      ],
      seo: {
        title: "MedCardio – Cardiology Education & ECG Interpretation App | Exam Essentials",
        description: "Master ECG interpretation, heart sounds & cardiac pathology. The ultimate cardiology learning app for medical students, coming soon from Exam Essentials.",
        keywords: "cardiology app, ECG interpretation, heart sounds app, cardiac education, medical student cardiology"
      }
    },
    {
      id: "medneuro",
      slug: "medneuro",
      name: "MedNeuro",
      tagline: "Neuroscience & Neurological Examination Simplified",
      description: "Explore neuroanatomy, master neurological examinations, and understand neurological conditions with clarity.",
      longDescription: "MedNeuro is your gateway to neurological sciences. From cranial nerve examination to reflex testing, from stroke localization to neuropharmacology — every concept is broken down into easy-to-understand visual guides.",
      features: [
        { icon: "Brain", title: "Neuroanatomy Atlas", description: "Interactive brain anatomy with labeled structures, pathways, and clinical correlations" },
        { icon: "Eye", title: "Cranial Nerves", description: "Complete guide to all 12 cranial nerves — examination techniques, lesions, and testing" },
        { icon: "Zap", title: "Reflex Testing", description: "Step-by-step guide to superficial and deep tendon reflex examination and grading" },
        { icon: "FileText", title: "Case-Based Learning", description: "Neurological case scenarios with localization exercises and diagnosis practice" }
      ],
      targetAudience: ["Medical Students", "Neurology Residents", "Physiotherapy Students", "Occupational Therapists"],
      faqs: [
        { question: "What is MedNeuro?", answer: "MedNeuro is an upcoming neuroscience education app that covers neuroanatomy, cranial nerve examination, reflex testing, and neurological case studies with interactive visual guides." },
        { question: "Does MedNeuro cover cranial nerve examination?", answer: "Yes! MedNeuro includes a complete guide to all 12 cranial nerves with examination techniques, common lesion patterns, and bedside testing methods." }
      ],
      seo: {
        title: "MedNeuro — Neurology Anatomy Poster | Brain, Nerves, CNS Chart PDF | Exam Essentials",
        description: "Crystal-clear neurology poster covering CNS, PNS, brain anatomy, cranial nerves & dermatomes. Perfect for MBBS, NEET & medical students. Digital download — instant PDF delivery worldwide.",
        keywords: "neurology app, neuroanatomy, cranial nerve examination, neurological tests, brain anatomy app, neuro education, medical student neurology"
      }
    },
    {
      id: "medphysio",
      slug: "medphysio",
      name: "MedPhysio",
      tagline: "Physiotherapy Techniques & Rehabilitation Excellence",
      description: "Master physiotherapy techniques, exercise prescriptions, and rehabilitation protocols with evidence-based content.",
      longDescription: "MedPhysio is the ultimate physiotherapy companion app. From manual therapy techniques to therapeutic exercises, from electrotherapy modalities to rehabilitation protocols — everything is organized for quick clinical reference and exam preparation.",
      features: [
        { icon: "Dumbbell", title: "Exercise Library", description: "500+ therapeutic exercises with proper form, sets, reps, and progression guidelines" },
        { icon: "Hand", title: "Manual Therapy", description: "Techniques for joint mobilization, soft tissue manipulation, and myofascial release" },
        { icon: "Waves", title: "Electrotherapy", description: "Complete guide to IFT, TENS, ultrasound, SWD, and other electrotherapy modalities" },
        { icon: "ClipboardList", title: "Rehab Protocols", description: "Evidence-based rehabilitation protocols for common musculoskeletal conditions" }
      ],
      targetAudience: ["Physiotherapy Students", "BPT Interns", "Sports Physiotherapists", "Rehabilitation Specialists"],
      faqs: [
        { question: "What is MedPhysio?", answer: "MedPhysio is an upcoming physiotherapy education app featuring 500+ therapeutic exercises, manual therapy techniques, electrotherapy guides, and evidence-based rehabilitation protocols." },
        { question: "Is MedPhysio useful for BPT students?", answer: "Absolutely! MedPhysio is specifically designed for BPT students, interns, sports physiotherapists, and rehabilitation specialists with content aligned to university curricula." }
      ],
      seo: {
        title: "MedPhysio – Physiotherapy Techniques & Rehabilitation App | Exam Essentials",
        description: "Master physiotherapy exercises, manual therapy & rehab protocols. The #1 physiotherapy education app for BPT students, coming soon.",
        keywords: "physiotherapy app, BPT study app, exercise prescription, manual therapy techniques, rehabilitation protocols"
      }
    },
    {
      id: "medradio",
      slug: "medradio",
      name: "MedRadio",
      tagline: "Radiology Learning & Medical Imaging Interpretation",
      description: "Learn to read X-rays, CT scans, and MRIs with structured approach and clinical correlations.",
      longDescription: "MedRadio transforms radiology learning with a systematic approach to medical imaging. Learn to identify normal anatomy on various imaging modalities, spot common pathologies, and write radiological reports.",
      features: [
        { icon: "Scan", title: "X-ray Reading", description: "Systematic approach to reading chest, skeletal, and abdominal X-rays with annotated examples" },
        { icon: "Layers", title: "CT & MRI Guide", description: "Learn cross-sectional anatomy and common pathology findings on CT and MRI scans" },
        { icon: "FileImage", title: "Image Library", description: "Curated collection of radiological images with diagnosis and discussion" },
        { icon: "PenTool", title: "Report Writing", description: "Templates and guidelines for writing structured radiological reports" }
      ],
      targetAudience: ["Radiology Residents", "Medical Students", "Emergency Medicine", "Orthopedic Surgeons"],
      faqs: [
        { question: "What is MedRadio?", answer: "MedRadio is an upcoming radiology education app that teaches systematic X-ray, CT, and MRI interpretation with annotated images, report templates, and a quiz mode for practice." },
        { question: "Does MedRadio cover X-ray interpretation?", answer: "Yes! MedRadio includes a systematic approach to reading chest X-rays, skeletal X-rays, and abdominal X-rays with annotated examples." }
      ],
      seo: {
        title: "MedRadio – Radiology Learning & Medical Imaging App | Exam Essentials",
        description: "Learn X-ray, CT & MRI interpretation with annotated images. The comprehensive radiology education app for medical students, coming soon.",
        keywords: "radiology app, X-ray interpretation, CT scan learning, MRI reading, medical imaging app"
      }
    },
    {
      id: "medpharma",
      slug: "medpharma",
      name: "MedPharma",
      tagline: "Pharmacology Made Easy — Drugs, Mechanisms & Clinical Use",
      description: "Simplify pharmacology with organized drug classifications, mechanisms of action, and clinical applications.",
      longDescription: "MedPharma takes the complexity out of pharmacology. Every drug class is organized with clear mechanisms of action, indications, contraindications, side effects, and drug interactions.",
      features: [
        { icon: "Pill", title: "Drug Database", description: "Comprehensive database of drugs organized by class with dosages and interactions" },
        { icon: "GitBranch", title: "Mechanism Maps", description: "Visual flowcharts showing drug mechanisms of action at receptor and molecular level" },
        { icon: "Table", title: "Comparison Tables", description: "Side-by-side drug comparisons for quick revision and exam preparation" },
        { icon: "Lightbulb", title: "Visual Mnemonics", description: "Memory aids and mnemonics for remembering drug names, side effects, and classes" }
      ],
      targetAudience: ["Medical Students", "Pharmacy Students", "Nursing Students", "NEET PG Aspirants"],
      faqs: [
        { question: "What is MedPharma?", answer: "MedPharma is an upcoming pharmacology app that simplifies drug learning with organized classifications, visual mechanism maps, comparison tables, and mnemonics for easy memorization." },
        { question: "Does MedPharma include drug mnemonics?", answer: "Yes! MedPharma features visual mnemonics and memory aids for drug names, side effects, drug interactions, and pharmacological classifications." }
      ],
      seo: {
        title: "MedPharma – Pharmacology Education & Drug Reference App | Exam Essentials",
        description: "Master pharmacology with organized drug data, visual mnemonics & mechanism maps. The easy pharmacology app for medical & pharmacy students, coming soon.",
        keywords: "pharmacology app, drug reference app, pharmacology mnemonics, drug mechanism of action"
      }
    }
  ];

  function buildAppLandingHtml(app) {
    const featuresHtml = app.features.map(f => `
      <li class="flex items-start gap-3">
        <span class="text-green-600 font-bold text-lg">&check;</span>
        <div>
          <strong class="text-gray-900">${escapeHtml(f.title)}</strong>
          <p class="text-gray-500 text-sm leading-relaxed">${escapeHtml(f.description)}</p>
        </div>
      </li>
    `).join('\n');

    const audienceHtml = app.targetAudience.map(a => `
      <span class="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">${escapeHtml(a)}</span>
    `).join('\n');

    const faqsHtml = app.faqs.map(faq => `
      <div>
        <h3 class="font-bold text-gray-800">${escapeHtml(faq.question)}</h3>
        <p class="text-gray-500 text-sm mt-1 leading-relaxed">${escapeHtml(faq.answer)}</p>
      </div>
    `).join('\n');

    return `
      <div class="max-w-4xl mx-auto px-4 py-8">
        <div class="text-center py-12 md:py-20 border-b border-gray-100 mb-12">
          <h1 class="text-4xl md:text-6xl font-extrabold text-gray-900 mb-4 tracking-tight leading-tight">${escapeHtml(app.name)}</h1>
          <p class="text-xl text-gray-600 font-medium max-w-2xl mx-auto leading-relaxed mb-6">
            ${escapeHtml(app.tagline)}
          </p>
          ${app.slug === 'medortho' ? `
          <div class="flex justify-center gap-4">
            <a href="/medortho/special-tests" class="px-6 py-3 bg-blue-900 text-white rounded-full font-bold shadow-md hover:bg-blue-800 transition-colors">Open Special Tests Directory</a>
          </div>
          ` : ''}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div>
            <h2 class="text-2xl font-bold mb-6 text-gray-900">Key Features</h2>
            <ul class="space-y-4">
              ${featuresHtml}
            </ul>
          </div>

          <div>
            <h2 class="text-2xl font-bold mb-6 text-gray-900">Target Audience</h2>
            <div class="flex flex-wrap gap-2 mb-8">
              ${audienceHtml}
            </div>

            <h2 class="text-2xl font-bold mb-6 text-gray-900">Frequently Asked Questions</h2>
            <div class="space-y-4">
              ${faqsHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Loop through all apps to pre-render their landing pages
  appsList.forEach(app => {
    const pageOptions = {
      title: app.seo.title,
      description: app.seo.description,
      keywords: app.seo.keywords,
      canonical: `${DOMAIN}/${app.slug}`,
      ogImage: `${DOMAIN}/og-image.png`,
      schemas: [
        {
          "@context": "https://schema.org",
          "@type": "MobileApplication",
          "name": app.name,
          "description": app.description,
          "applicationCategory": "HealthApplication",
          "operatingSystem": "Android",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "INR"
          }
        }
      ],
      bodyContent: buildAppLandingHtml(app)
    };
    writePage(app.slug, generatePageHtml(templateHtml, pageOptions));
    console.log(`✅ Pre-rendered /${app.slug}`);
  });

  // 2. Pre-render Special Tests Directory Page (/medortho/special-tests)
  const allTestsContent = [...testsList].sort((a, b) => a.title.localeCompare(b.title)).map(t => {
    if (!t.title) return '';
    const cleanSlug = t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    return `
      <div class="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-slate-50/50">
        <div>
          <h3 class="font-bold text-gray-900">
            <a href="/medortho/tests/${cleanSlug}" class="hover:underline">${t.title}</a>
          </h3>
          <span class="text-xs text-gray-400 font-semibold">${t.category || 'Special Tests'}</span>
        </div>
        <a href="/medortho/tests/${cleanSlug}" class="text-blue-600 text-sm font-semibold hover:underline">Read &rarr;</a>
      </div>
    `;
  }).join('\n');

  const specialTestsDirectoryOptions = {
    title: 'Orthopedic Special Tests Directory | MedOrtho',
    description: `Browse ${testsList.length} orthopedic special tests by body region, with examination procedures, interpretation and reference images.`,
    keywords: 'orthopedic special tests, physical examination tests, clinical tests, orthopedic wiki',
    canonical: `${DOMAIN}/medortho/special-tests`,
    ogImage: `${DOMAIN}/og-image.png`,
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": "Orthopedic Special Tests Directory | MedOrtho",
        "description": `Browse ${testsList.length} orthopedic special tests by body region, with examination procedures, interpretation and reference images.`
      }
    ],
    bodyContent: `
      <div class="max-w-4xl mx-auto px-4 py-8">
        <nav class="text-sm text-gray-500 mb-6">
          <a href="/medortho" class="hover:underline">MedOrtho</a> &gt; 
          <span class="text-gray-900">Special Tests</span>
        </nav>
        
        <div class="mb-12">
          <h1 class="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-gray-900 leading-tight">
            Orthopedic Special Tests Directory
          </h1>
          <p class="text-gray-500 text-lg max-w-3xl leading-relaxed">
            Browse ${testsList.length} orthopedic special tests by body region, with examination procedures, interpretation and reference images.
          </p>
        </div>

        <div class="mb-12">
          <h2 class="text-2xl font-bold mb-6 text-gray-900">Browse by Joint Region</h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a href="/medortho/shoulder" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Shoulder <span>&rarr;</span></a>
            <a href="/medortho/knee" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Knee <span>&rarr;</span></a>
            <a href="/medortho/hip" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Hip <span>&rarr;</span></a>
            <a href="/medortho/spine" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Spine <span>&rarr;</span></a>
            <a href="/medortho/elbow" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Elbow <span>&rarr;</span></a>
            <a href="/medortho/wrist-hand" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Wrist & Hand <span>&rarr;</span></a>
            <a href="/medortho/ankle-foot" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Ankle & Foot <span>&rarr;</span></a>
            <a href="/medortho/neurological" class="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-gray-800">Neurological <span>&rarr;</span></a>
          </div>
        </div>

        <div>
          <h2 id="all-tests" class="text-2xl font-bold mb-6 text-gray-900">All special tests A–Z</h2>
          <div class="space-y-4">
            ${allTestsContent}
          </div>
        </div>
      </div>
    `
  };
  writePage('medortho/special-tests', generatePageHtml(templateHtml, specialTestsDirectoryOptions));
  console.log('✅ Pre-rendered /medortho/special-tests');

  // The MedOrtho entry point is a web reference collection, not an app store page.
  const libraryTitle = 'Orthopedic Special Tests & Examination Library | MedOrtho';
  const libraryDescription = 'Explore orthopedic special tests by body region. Find examination procedures, interpretation, reference images and sources in the MedOrtho clinical library.';
  const libraryRegions = [['shoulder', 'Shoulder'], ['knee', 'Knee'], ['hip', 'Hip'], ['spine', 'Spine'], ['elbow', 'Elbow'], ['wrist-hand', 'Wrist & Hand'], ['ankle-foot', 'Ankle & Foot'], ['neurological', 'Neurological']];
  writePage('medortho', generatePageHtml(templateHtml, {
    title: libraryTitle, description: libraryDescription, canonical: `${DOMAIN}/medortho`, ogImage: `${DOMAIN}/og-image.png`,
    schemas: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${DOMAIN}/medortho#library`, name: libraryTitle, description: libraryDescription, url: `${DOMAIN}/medortho`, inLanguage: 'en', mainEntity: { '@type': 'ItemList', itemListElement: libraryRegions.map(([slug, name], i) => ({ '@type': 'ListItem', position: i + 1, name, url: `${DOMAIN}/medortho/${slug}` })) } }],
    bodyContent: `<main id="library" class="max-w-6xl mx-auto px-5 py-12">
      <p>MedOrtho · Clinical reference library</p>
      <h1>Orthopedic special tests. Find your next reference.</h1>
      <p>Explore orthopedic special tests by body region. Find examination procedures, interpretation, reference images and sources.</p>
      <form action="/medortho/special-tests" role="search"><label for="library-search">Search orthopedic special tests</label><input id="library-search" name="q" type="search"><button>Search</button></form>
      <p>${testsList.length} tests in the web library · Browse by region or explore the complete directory</p>
      <h2>Browse by body region</h2><div class="grid grid-cols-2 md:grid-cols-4 gap-4">${libraryRegions.map(([slug, name]) => `<a href="/medortho/${slug}"><h3>${escapeHtml(name)}</h3><p>${testsList.filter(t => slug === 'neurological' ? /neuro/i.test(`${t.category} ${t.subCategory || ''}`) : t.category === name).length} tests</p></a>`).join('')}</div>
      <h2>Every test, one directory</h2><p>Browse the complete alphabetical index or search for a specific examination.</p><a href="/medortho/special-tests#all-tests">View A–Z directory</a>
      <h2>MedOrtho on your phone</h2><p>Explore the MedOrtho Android app alongside the web library.</p><a href="https://play.google.com/store/apps/details?id=com.prateek.orthoexam">View on Google Play</a>
    </main>`
  }));

  // Pre-render /medanat and /medanat/app for SEO crawlers without affecting client-side 3D scroll animation
  writePage('medanat', generatePageHtml(templateHtml, {
    title: 'MedAnat — Interactive 3D Human Anatomy Atlas | Exam Essentials',
    description: 'Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.',
    canonical: `${DOMAIN}/medanat`,
    ogImage: `${DOMAIN}/og-image.png`,
    keywords: '3D human anatomy atlas, interactive 3D anatomy, skull anatomy 3D, cranial nerves 3D, muscles bones arteries veins 3D, medical anatomy quiz, MedAnat',
    schemas: [{
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'MedAnat 3D Human Anatomy Atlas',
      url: `${DOMAIN}/medanat`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires WebGL',
      description: 'Interactive 3D human anatomy atlas with layered regional models, cranial nerves, vascular pathways, and active recall quizzes.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    }],
    bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat — Interactive 3D Human Anatomy Atlas</h1>
      <p>Explore human anatomy in 3D, study the bones, muscles, cranial nerves, arteries, veins, and organs of the skull, and practise identifying structures with MedAnat.</p>
      <nav aria-label="MedAnat sections">
        <a href="/medanat/app">Open 3D Atlas</a> ·
        <a href="/medanat/explore/skull">Explore Skull Bones</a> ·
        <a href="/medanat/explore/skull-muscles">Explore Skull Muscles</a> ·
        <a href="/medanat/explore/skull-nerves">Explore Cranial Nerves</a> ·
        <a href="/medanat/explore/skull-arteries">Explore Skull Arteries</a> ·
        <a href="/medanat/explore/skull-veins">Explore Skull Veins</a> ·
        <a href="/medanat/explore/skull-organs">Explore Brain &amp; Organs</a>
      </nav>
    </main>`
  }));
  console.log('✅ Pre-rendered /medanat');

  writePage('medanat/app', generatePageHtml(templateHtml, {
    title: 'MedAnat 3D Atlas — All Anatomical Regions & Systems | Exam Essentials',
    description: 'Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.',
    canonical: `${DOMAIN}/medanat/app`,
    ogImage: `${DOMAIN}/og-image.png`,
    keywords: '3D anatomy atlas, human anatomy regions, skeletal system 3D, muscular system 3D, cranial nerves 3D, vascular anatomy 3D, MedAnat',
    schemas: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'MedAnat 3D Human Anatomy Atlas',
      description: 'Browse 52 interactive 3D human anatomy units across skeletal, muscular, nervous, arterial, venous, and visceral systems.',
      url: `${DOMAIN}/medanat/app`,
      inLanguage: 'en',
    }],
    bodyContent: `<main class="max-w-5xl mx-auto px-5 py-12">
      <h1>MedAnat 3D Atlas — All Anatomical Regions &amp; Systems</h1>
      <p>Browse 52 interactive 3D human anatomy units across bones, muscles, cranial nerves, arteries, veins, and organs.</p>
      <a href="/medanat">Back to MedAnat Tour</a>
    </main>`
  }));
  console.log('✅ Pre-rendered /medanat/app');


  // 3. Pre-render Category pages (shoulder, knee, etc.)
  const categories = [
    { raw: "shoulder", dbName: "Shoulder", formatted: "Shoulder" },
    { raw: "knee", dbName: "Knee", formatted: "Knee" },
    { raw: "hip", dbName: "Hip", formatted: "Hip" },
    { raw: "spine", dbName: "Spine", formatted: "Spine" },
    { raw: "elbow", dbName: "Elbow", formatted: "Elbow" },
    { raw: "wrist-hand", dbName: "Wrist & Hand", formatted: "Wrist & Hand" },
    { raw: "ankle-foot", dbName: "Ankle & Foot", formatted: "Ankle & Foot" },
    { raw: "neurological", dbName: "Neurological", formatted: "Neurological" }
  ];

  categories.forEach(cat => {
    const testsInCategory = testsList.filter(t => cat.raw === "neurological"
      ? /neuro/i.test(`${t.category} ${t.subCategory || ''}`)
      : t.category === cat.dbName);

    const listHtml = testsInCategory.map(t => {
      if (!t.title) return '';
      const cleanSlug = t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const cleanDesc = t.usedFor ? stripHtml(t.usedFor).substring(0, 140).trim() + "..." : `Learn how to perform the ${t.title} orthopedic special test.`;
      return `
        <div class="border border-gray-100 rounded-xl p-6 shadow-sm bg-white hover:shadow-md transition-shadow">
          <h3 class="font-bold text-xl mb-2 text-gray-900">
            <a href="/medortho/tests/${cleanSlug}" class="hover:underline text-blue-600">${t.title}</a>
          </h3>
          <p class="text-gray-500 text-sm mb-4 leading-relaxed">${cleanDesc}</p>
          <a href="/medortho/tests/${cleanSlug}" class="text-blue-600 text-sm font-semibold hover:underline">Read Guide &rarr;</a>
        </div>
      `;
    }).join('\n');

    const categoryOptions = {
      title: `${cat.formatted} Special Tests & Clinical Examination | MedOrtho`,
      description: `Master diagnostic physical examination special tests for ${cat.formatted}. Sensitivity, specificity, and step-by-step performance guidelines.`,
      keywords: `${cat.formatted} special tests, ${cat.formatted} exam, orthopedic tests, ${cat.formatted} assessment`,
      canonical: `${DOMAIN}/medortho/${cat.raw}`,
      ogImage: `${DOMAIN}/og-image.png`,
      schemas: [
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": `${cat.formatted} Special Tests & Clinical Examination | MedOrtho`,
          "description": `Master diagnostic physical examination special tests for ${cat.formatted}. Sensitivity, specificity, and step-by-step performance guidelines.`
        }
      ],
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-8">
          <nav class="text-sm text-gray-500 mb-6">
            <a href="/medortho" class="hover:underline">MedOrtho</a> &gt; 
            <a href="/medortho/special-tests" class="hover:underline">Special Tests</a> &gt; 
            <span class="text-gray-900">${cat.formatted}</span>
          </nav>
          
          <div class="mb-10">
            <h1 class="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-gray-900 leading-tight">
              ${cat.formatted} Special Tests & Clinical Examination
            </h1>
            <p class="text-gray-500 text-lg max-w-3xl leading-relaxed">
              Master diagnostic physical examination special tests for ${cat.formatted}. Sensitivity, specificity, and step-by-step performance guidelines.
            </p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${listHtml || '<p class="col-span-2 text-gray-500">No tests available in this category yet.</p>'}
          </div>
        </div>
      `
    };

    writePage(`medortho/${cat.raw}`, generatePageHtml(templateHtml, categoryOptions));
    console.log(`  - Pre-rendered /medortho/${cat.raw}`);
  });

  // Match the browser lookup: first record wins when titles share a slug.
  const renderedTestSlugs = new Set();
  // 4. Pre-render every individual special test page (/medortho/tests/[slug])
  testsList.forEach(t => {
    if (!t.title) return;

    const slug = t.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (renderedTestSlugs.has(slug)) return;
    renderedTestSlugs.add(slug);
    const cleanUsedFor = stripHtml(t.usedFor);
    const cleanDesc = medicalDescription(t.title, cleanUsedFor);

    const imageFilename = t.image1 ? t.image1.split('/').pop() : null;
    const ogImage = imageFilename
      ? `${DOMAIN}/medortho/tests/images/${imageFilename}`
      : `${DOMAIN}/og-image.png`;

    const schemas = buildWikiArticleStructuredData('medortho', t, slug);

    // Find related tests in the same category
    const related = testsList
      .filter(rt => rt.category === t.category && rt.id !== t.id && rt.title)
      .slice(0, 4);

    let relatedHtml = '';
    if (related.length > 0) {
      const relatedCards = related.map(rt => {
        const rtSlug = rt.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const rtFilename = rt.image1 ? rt.image1.split('/').pop() : null;
        const rtImgUrl = rtFilename ? `/medortho/tests/images/${rtFilename}` : 'https://examessentials.in/og-image.png';
        return `
          <a href="/medortho/tests/${rtSlug}" class="group flex flex-col h-full bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
            <div class="relative h-28 bg-slate-50 overflow-hidden flex items-center justify-center">
              <img src="${rtImgUrl}" alt="${escapeHtml(rt.title)}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div class="p-4 flex-grow flex flex-col">
              <span class="text-[10px] font-bold uppercase tracking-wider mb-1.5 block text-blue-500">
                ${escapeHtml(rt.category)} Examination
              </span>
              <h3 class="font-bold text-sm text-gray-800 line-clamp-2 leading-snug">
                ${escapeHtml(rt.title)}
              </h3>
            </div>
          </a>
        `;
      }).join('\n');

      relatedHtml = `
        <div class="mt-20 pt-10 border-t border-gray-100">
          <h2 class="text-2xl font-bold mb-8 text-slate-800 font-sans flex items-center gap-2">
            Further Clinical Exploration
          </h2>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
            ${relatedCards}
          </div>
        </div>
      `;
    }

    const bodyContent = `
      <div class="max-w-4xl mx-auto px-4 py-8">
        <nav class="text-sm text-gray-500 mb-6">
          <a href="/medortho" class="hover:underline">MedOrtho</a> &gt; 
          <a href="/medortho/special-tests" class="hover:underline">Special Tests</a> &gt; 
          <a href="/medortho/${escapeHtml(t.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}" class="hover:underline">${escapeHtml(t.category)}</a> &gt; 
          <span class="text-gray-900">${escapeHtml(t.title)}</span>
        </nav>
        
        <article class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <header class="mb-8">
            <div class="flex flex-wrap gap-2 mb-4">
              <span class="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">${escapeHtml(t.category)}</span>
              ${t.subCategory ? `<span class="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">${escapeHtml(t.subCategory)}</span>` : ''}
              <span class="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full capitalize">Evidence: ${escapeHtml(t.evidence || 'suggestive')}</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-2">${escapeHtml(t.title)} Special Test</h1>
            <p class="text-gray-500 text-sm">Orthopedic Physical Examination &amp; Clinical Assessment Guide</p>
          </header>
          ${imageFilename ? `
          <div class="mb-8 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex justify-center">
            <img src="/medortho/tests/images/${imageFilename}" alt="${escapeHtml(t.title)} Orthopedic Special Test" width="${imageMetadata[imageFilename]?.width || ""}" height="${imageMetadata[imageFilename]?.height || ""}" fetchpriority="high" decoding="async" class="max-h-[400px] object-contain" />
          </div>
          ` : ''}

          <div class="prose max-w-none">
            ${t.usedFor ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">What is it used for?</h2>
              <div class="text-gray-600 leading-relaxed">${t.usedFor}</div>
            </section>
            ` : ''}

            ${t.howTo ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">How to Perform</h2>
              <div class="text-gray-600 leading-relaxed">${t.howTo}</div>
            </section>
            ` : ''}

            ${t.result ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Interpretation of Results</h2>
              <div class="text-gray-600 leading-relaxed">${t.result}</div>
            </section>
            ` : ''}

            ${t.accuracy && t.accuracy.trim() !== "" ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Diagnostic Accuracy</h2>
              <div class="text-gray-600 leading-relaxed">${t.accuracy}</div>
            </section>
            ` : ''}

            ${t.extra && t.extra.trim() !== "" ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">Clinical Tips &amp; Notes</h2>
              <div class="text-gray-600 leading-relaxed">${t.extra}</div>
            </section>
            ` : ''}

            <section class="mb-8 p-5 bg-slate-50 border border-slate-100 rounded-xl">
              <h2 class="text-lg font-bold text-slate-800 mb-3">Clinical Context &amp; Limitations</h2>
              <p class="text-slate-600 leading-relaxed text-[15px] mb-2">
                The ${escapeHtml(t.title)} is one component of a musculoskeletal assessment. Interpret the result alongside the history, symptoms, functional findings, and other clinically appropriate investigations.
              </p>
              <p class="text-slate-600 leading-relaxed text-[15px]">
                Technique, patient selection, and the reference standard can affect reported accuracy. Use the cited sources and local clinical guidance when applying this test.
              </p>
            </section>

            ${t.references ? `
            <section class="mb-8">
              <h2 class="text-xl font-bold text-gray-800 border-b pb-2 mb-4">References</h2>
              <div class="text-gray-500 text-sm leading-relaxed">${t.references}</div>
            </section>
            ` : ''}
          </div>
        </article>
        ${relatedHtml}
      </div>
    `

    const enrichedDesc = cleanDesc.length < 100
      ? `Learn how to perform ${t.title} (${t.category} special test): ${cleanDesc} Includes procedure, positive sign, and clinical significance.`
      : cleanDesc;

    const testPageOptions = {
      title: `${t.title} – ${t.category} Special Test | MedOrtho`,
      description: enrichedDesc,
      keywords: `${t.title}, ${t.category} test, orthopedic special test, medortho wiki, ${t.subCategory || ''}`,
      canonical: `${DOMAIN}/medortho/tests/${slug}`,
      ogImage: ogImage,
      schemas: schemas,
      bodyContent: bodyContent
    };

    writePage(`medortho/tests/${slug}`, generatePageHtml(templateHtml, testPageOptions));
  });

  console.log(`✅ Pre-rendered ${testsList.length} individual special tests.`);

  // 4b. Pre-render every individual database-driven wiki article page (/[app_id]/tests/[slug])
  if (dbArticles.length > 0) {
    dbArticles.forEach(art => {
      if (!art.slug || !art.app_id || !art.title) return;
      if (art.app_id === "medortho" && renderedTestSlugs.has(art.slug)) return;

      const cleanContent = stripHtml(art.content || '');
      const cleanDesc = medicalDescription(art.title, cleanContent);

      const schemas = buildWikiArticleStructuredData(art.app_id, {
        title: art.title,
        description: cleanDesc,
        lastUpdated: art.updated_at ? new Date(art.updated_at).toISOString().split('T')[0] : undefined,
        category: art.category || 'Special Tests',
        evidence: art.evidence,
        subCategory: art.subCategory,
        accuracy: art.accuracy,
        usedFor: art.usedFor,
        howTo: art.howTo,
        result: art.result
      }, art.slug);

      const bodyContent = `
        <div class="max-w-4xl mx-auto px-4 py-8">
          <nav class="text-sm text-gray-500 mb-6">
            <a href="/${art.app_id}" class="hover:underline">${art.app_id === 'medortho' ? 'MedOrtho' : art.app_id}</a> &gt; 
            <a href="/${art.app_id}/special-tests" class="hover:underline">Special Tests</a> &gt; 
            <span class="text-gray-900">${art.title}</span>
          </nav>
          
          <article class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            <header class="mb-8">
              <div class="flex flex-wrap gap-2 mb-4">
                <span class="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">${art.category || 'Special Tests'}</span>
                ${art.subCategory ? `<span class="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">${art.subCategory}</span>` : ''}
              </div>
              <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-2">${art.title}</h1>
              <p class="text-gray-500 text-sm">Clinical Reference & Assessment Guide</p>
            </header>

            <div class="prose max-w-none">
              ${art.content ? `<div class="text-gray-600 leading-relaxed">${art.content}</div>` : ''}
            </div>
          </article>
        </div>
      `;

      const pageOptions = {
        title: `${art.title} | ${art.app_id === 'medortho' ? 'MedOrtho' : art.app_id}`,
        description: cleanDesc,
        keywords: `${art.title}, ${art.category || 'test'}, ${art.app_id} wiki`,
        canonical: `${DOMAIN}/${art.app_id}/tests/${art.slug}`,
        ogImage: `${DOMAIN}/og-image.png`,
        schemas: schemas,
        bodyContent: bodyContent
      };

      writePage(`${art.app_id}/tests/${art.slug}`, generatePageHtml(templateHtml, pageOptions));
    });
    console.log(`✅ Pre-rendered ${dbArticles.length} database-driven wiki articles.`);
  }

  // 5. Pre-render Blog index and individual blog posts
  if (dbBlogPosts.length > 0) {
    const blogListContent = dbBlogPosts.map(post => {
      const postDate = post.created_at?.split("T")[0] || new Date().toISOString().split("T")[0];
      return `
        <article class="flex flex-col p-6 bg-slate-900 border border-slate-800 rounded-2xl">
          <div class="aspect-[16/9] overflow-hidden rounded-xl bg-slate-800 mb-6">
            <img src="${post.image_url || 'https://images.unsplash.com/photo-1559757175-9e351c9a1301?w=800&q=80'}" alt="${escapeHtml(post.title)}" class="w-full h-full object-cover" />
          </div>
          <div class="flex items-center gap-4 text-xs text-slate-400 mb-3">
            <span>${postDate}</span>
            <span>${escapeHtml(post.read_time || '5 min read')}</span>
          </div>
          <h3 class="font-bold text-2xl text-white mb-3">
            <a href="/blog/${post.slug}" class="hover:underline text-blue-400">${escapeHtml(post.title)}</a>
          </h3>
          <p class="text-slate-300 text-sm leading-relaxed mb-6">${escapeHtml(post.excerpt || '')}</p>
          <a href="/blog/${post.slug}" class="text-blue-400 text-sm font-semibold hover:underline">Read Article &rarr;</a>
        </article>
      `;
    }).join('\n');

    const blogDirectoryOptions = {
      title: 'Medical Resources & Articles Blog | Exam Essentials',
      description: 'Premium educational articles for medical students and professionals. Read about orthopedic tests, neurology exams, and more.',
      keywords: 'medical blog, orthopedic test, neurology exam, medical students',
      canonical: `${DOMAIN}/blog`,
      ogImage: `${DOMAIN}/og-image.png`,
      bodyContent: `
        <div class="max-w-6xl mx-auto px-4 py-16 text-left">
          <h1 class="text-4xl md:text-5xl font-extrabold text-white mb-6">Latest Articles</h1>
          <p class="text-lg text-slate-300 mb-12 max-w-3xl leading-relaxed">
            Demystifying complex medical concepts. Discover simplified clinical explanations, premium study guides, and actionable techniques for students.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            ${blogListContent}
          </div>
        </div>
      `
    };
    writePage('blog', generatePageHtml(templateHtml, blogDirectoryOptions));
    console.log('✅ Pre-rendered /blog');

    dbBlogPosts.forEach(post => {
      const postDate = post.created_at?.split("T")[0] || new Date().toISOString().split("T")[0];
      const postContentHtml = post.content
        .split('\n')
        .map(line => {
          if (line.startsWith('## ')) return `<h2 class="text-2xl font-bold text-white mt-8 mb-4">${escapeHtml(line.slice(3))}</h2>`;
          if (line.startsWith('### ')) return `<h3 class="text-xl font-bold text-white mt-6 mb-3">${escapeHtml(line.slice(4))}</h3>`;
          if (line.trim() === '---') return '<hr class="border-slate-800 my-8"/>';
          if (line.trim().startsWith('> [!IMPORTANT]')) return `<div class="p-4 border-l-4 border-red-500 bg-slate-800/50 text-white rounded-r-xl my-6"><strong>Important:</strong>`;
          if (line.trim().startsWith('> ')) return `<blockquote class="border-l-4 border-blue-400 bg-slate-800/50 p-4 pl-6 rounded-r-xl text-slate-300 my-6 italic">${escapeHtml(line.trim().slice(2))}</blockquote>`;

          let processed = escapeHtml(line);
          processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
          processed = processed.replace(/\*(.*?)\*/g, '<em>$1</em>');
          processed = processed.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-blue-400 hover:underline">$1</a>');

          if (processed.trim().startsWith('- ')) return `<li class="text-slate-300 my-2">${processed.trim().slice(2)}</li>`;
          if (/^\d+\.\s/.test(processed.trim())) return `<li class="text-slate-300 my-2">${processed.trim().replace(/^\d+\.\s/, '')}</li>`;
          if (processed.trim() === '') return '<br/>';
          return `<p class="text-slate-300 text-lg leading-relaxed mb-6">${processed}</p>`;
        })
        .join('\n');

      const blogPostOptions = {
        noIndex: isPlaceholderContent(post.content),
        title: `${post.title} | Exam Essentials`,
        description: post.excerpt || '',
        keywords: `${post.category?.toLowerCase() || 'medical'}, exam essentials, ${post.title.toLowerCase().split(' ').join(', ')}`,
        canonical: `${DOMAIN}/blog/${post.slug}`,
        ogImage: post.image_url || `${DOMAIN}/og-image.png`,
        bodyContent: `
          <article class="max-w-4xl mx-auto px-4 py-16 text-left">
            <header class="mb-12">
              <span class="inline-block px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-semibold rounded-full border border-blue-500/20 mb-6">${escapeHtml(post.category || 'Blog')}</span>
              <h1 class="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">${escapeHtml(post.title)}</h1>
              <div class="flex flex-wrap gap-6 text-sm text-slate-400 pb-6 border-b border-slate-800">
                <span>Author: ${escapeHtml(post.author || 'Exam Essentials')}</span>
                <span>Date: ${postDate}</span>
                <span>Read Time: ${escapeHtml(post.read_time || '5 min read')}</span>
              </div>
            </header>
            <div class="prose prose-invert max-w-none">
              ${postContentHtml}
            </div>
          </article>
        `
      };
      writePage(`blog/${post.slug}`, generatePageHtml(templateHtml, blogPostOptions));
    });
    console.log(`✅ Pre-rendered ${dbBlogPosts.length} individual blog posts.`);
  }

  // 6. Pre-render Static Pages
  const extraStaticPages = [
    {
      route: 'medposterhub',
      title: "MedPosterHub – Buy Medical Anatomy Posters Online | Clinic & Hospital Charts India",
      description: "Shop 20+ premium medical anatomy posters for hospitals, clinics & students. High-resolution Anatomy, Orthopedics & Neurology charts on 250gsm matte paper. Sizes A3, A2, A1 starting ₹299. Trusted by 100+ clinics across India.",
      keywords: "medical posters, anatomy posters for clinic, buy medical charts online India, anatomy chart A1 A2 A3, ortho clinic posters, neuro anatomy poster, muscular system poster, skeletal system chart, physiotherapy clinic posters, hospital wall charts, medical education posters, dermatomes poster, spine anatomy chart, knee anatomy poster, shoulder anatomy poster, medical posters for students, clinic decoration, OPD posters India, MedPosterHub",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">MedPosterHub</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Shop premium medical anatomy posters for clinics, hospitals, and students. High-resolution, medically accurate charts covering Anatomy, Orthopedics, and Neurology.
          </p>
        </div>
      `
    },
    {
      route: 'about',
      title: "About Us - India's #1 Handwritten Notes Provider | Exam Essentials",
      description: "Exam Essentials creates premium handwritten notes that simplify complex topics for Class 11 & 12 students. Trusted by thousands for CBSE Boards, NEET & JEE preparation.",
      keywords: "about exam essentials, handwritten notes company India, best study materials, CBSE notes provider, NEET notes, JEE notes, topper notes",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">About Exam Essentials</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Exam Essentials creates premium handwritten notes that simplify complex topics for Class 11 & 12 students. Trusted by thousands of students for CBSE Board exams, NEET, and JEE preparation.
          </p>
        </div>
      `
    },
    {
      route: 'privacy-policy',
      title: "Privacy Policy | Exam Essentials",
      description: "Privacy Policy for Exam Essentials - Learn how we collect, use, and protect your personal information including account deletion instructions.",
      keywords: "privacy policy, data protection, personal information, exam essentials privacy, medortho privacy",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Privacy Policy & Account Deletion</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            We value your privacy and provide a simple way to delete your account. If you want to delete your account, please open the MedOrtho app, navigate to the <strong>About Us</strong> page, and select the <strong>Delete Account</strong> option.
          </p>
          <div class="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl text-amber-200 mb-6">
            <strong>Warning:</strong> Deleting your account will permanently delete all your progress, profile, and winnings across all MedApps (MedOrtho, MedNeuro, MedPhysio, MedCardio, etc.). This action is irreversible.
          </div>
        </div>
      `
    },
    {
      route: 'terms-and-conditions',
      title: "Terms and Conditions | Exam Essentials",
      description: "Terms and Conditions for Exam Essentials - Read our terms of service for using our platform and purchasing study materials.",
      keywords: "terms and conditions, terms of service, exam essentials terms, user agreement",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Terms and Conditions</h1>
          <p class="text-sm text-slate-400 mb-6">Last updated: December 28, 2025</p>
          
          <h2 class="text-2xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            By accessing and using Exam Essentials website and purchasing our products, you agree to be bound by these Terms and Conditions. 
            If you do not agree with any part of these terms, please do not use our services.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">2. Products and Services</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Exam Essentials provides digital study materials, including handwritten notes for Class 11 and Class 12 students 
            covering subjects such as Physics, Chemistry, Mathematics, and Biology.
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>All products are digital downloads in PDF format</li>
            <li>Products are delivered via email after successful payment</li>
            <li>Product descriptions and samples are provided for reference before purchase</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">3. User Accounts</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            You may create an account to access our services. You are responsible for:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>Maintaining the confidentiality of your account credentials</li>
            <li>All activities that occur under your account</li>
            <li>Providing accurate and current information</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">4. Intellectual Property</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            All content on this website, including study materials, notes, images, and text, are the intellectual property of Exam Essentials. 
            You are granted a personal, non-transferable license to use purchased materials for your own educational purposes only.
          </p>
          <p class="text-slate-300 leading-relaxed mb-4"><strong>You may not:</strong></p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>Reproduce, distribute, or share purchased materials</li>
            <li>Resell or commercially exploit our products</li>
            <li>Remove any copyright notices from our materials</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">5. Payment Terms</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            All payments are processed securely through Razorpay. Prices are displayed in Indian Rupees (INR). 
            By making a purchase, you agree to pay the listed price plus any applicable taxes.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">6. Limitation of Liability</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            Exam Essentials is not liable for any indirect, incidental, or consequential damages arising from the use of our products or services. 
            Our total liability shall not exceed the amount paid for the purchased product.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">7. Modifications</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting on the website. 
            Continued use of our services constitutes acceptance of the modified terms.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">8. Governing Law</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            These Terms and Conditions are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">9. Contact Information</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            For any questions regarding these Terms and Conditions, please contact us at:
          </p>
          <p class="text-slate-300 leading-relaxed mb-6">
            Email: <a href="mailto:examessentials.info@gmail.com" class="text-blue-400 hover:underline">examessentials.info@gmail.com</a><br />
            Phone: <a href="tel:+919460970342" class="text-blue-400 hover:underline">+91 94609 70342</a>
          </p>
        </div>
      `
    },
    {
      route: 'terms',
      title: "Redirecting... | Exam Essentials",
      description: "Redirecting to Terms and Conditions",
      keywords: "terms and conditions",
      bodyContent: `
        <div class="min-h-screen flex items-center justify-center text-white">
          <p class="text-lg">Redirecting to Terms and Conditions...</p>
          <script>
            window.location.replace("/terms-and-conditions");
          </script>
        </div>
      `
    },
    {
      route: 'refund-policy',
      title: "Cancellation and Refund Policy | Exam Essentials",
      description: "Cancellation and Refund Policy for Exam Essentials - Learn about our refund policy for digital study materials and how to request a refund.",
      keywords: "refund policy, cancellation policy, exam essentials refund, digital products refund",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Cancellation and Refund Policy</h1>
          <p class="text-sm text-slate-400 mb-6">Last updated: December 28, 2025</p>

          <h2 class="text-2xl font-bold mt-8 mb-4">1. Digital Product Nature</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            Exam Essentials sells digital products (PDF study notes) that are delivered electronically immediately after purchase. 
            Due to the nature of digital products, we have specific policies regarding cancellations and refunds.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">2. Cancellation Policy</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            Since our products are digital and delivered instantly upon payment confirmation, 
            orders cannot be cancelled once the payment has been processed successfully.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">3. Refund Policy</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            We offer refunds in the following circumstances:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li><strong>Technical Issues:</strong> If you are unable to download or access the purchased material due to technical issues on our end.</li>
            <li><strong>Wrong Product:</strong> If you received a different product than what you ordered.</li>
            <li><strong>Duplicate Payment:</strong> If you were charged multiple times for the same order.</li>
            <li><strong>Non-Delivery:</strong> If you did not receive the product within 24 hours of successful payment.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">4. Refund Request Process</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            To request a refund, please follow these steps:
          </p>
          <ol class="list-decimal pl-6 text-slate-300 space-y-2 mb-6">
            <li>Email us at <a href="mailto:examessentials.info@gmail.com" class="text-blue-400 hover:underline">examessentials.info@gmail.com</a> within 7 days of purchase.</li>
            <li>Include your order details: Order ID, email used for purchase, and product name.</li>
            <li>Describe the issue you encountered.</li>
            <li>Attach any relevant screenshots if applicable.</li>
          </ol>

          <h2 class="text-2xl font-bold mt-8 mb-4">5. Refund Timeline</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Once your refund request is approved:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>Refunds will be processed within 5-7 business days.</li>
            <li>The refund will be credited to the original payment method used during purchase.</li>
            <li>Bank processing times may vary; please allow additional time for the amount to reflect in your account.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">6. Non-Refundable Cases</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Refunds will NOT be provided in the following cases:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>Change of mind after purchase and successful download.</li>
            <li>Inability to use the product due to your device compatibility issues.</li>
            <li>Requests made after 7 days of purchase.</li>
            <li>If the product has been successfully downloaded and accessed.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">7. Contact Us</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            For any questions regarding our Cancellation and Refund Policy, please contact us:
          </p>
          <p class="text-slate-300 leading-relaxed mb-6">
            Email: <a href="mailto:examessentials.info@gmail.com" class="text-blue-400 hover:underline">examessentials.info@gmail.com</a><br />
            WhatsApp: <a href="https://wa.me/919460970342" class="text-blue-400 hover:underline">+91 94609 70342</a>
          </p>
        </div>
      `
    },
    {
      route: 'shipping-policy',
      title: "Shipping Policy | Exam Essentials",
      description: "Shipping Policy for Exam Essentials - Learn about our digital product delivery process. All products are delivered instantly via email.",
      keywords: "shipping policy, delivery policy, digital delivery, instant download, exam essentials delivery",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Shipping Policy</h1>
          <p class="text-sm text-slate-400 mb-6">Last updated: December 28, 2025</p>

          <h2 class="text-2xl font-bold mt-8 mb-4">1. Digital Products Only</h2>
          <p class="text-slate-300 leading-relaxed mb-6">
            Exam Essentials exclusively sells digital products. We do not sell or ship any physical products. 
            All our study materials are provided in digital format (PDF) and are delivered electronically.
          </p>

          <h2 class="text-2xl font-bold mt-8 mb-4">2. Delivery Method</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Upon successful payment, your purchased digital products will be delivered via:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li><strong>Email Delivery:</strong> A download link will be sent to the email address provided during purchase.</li>
            <li><strong>Instant Access:</strong> Products are available for download immediately after payment confirmation.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">3. Delivery Timeline</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Digital products are delivered instantly. You should receive your download link within:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li><strong>Immediate:</strong> Most orders are delivered within seconds of payment confirmation.</li>
            <li><strong>Maximum:</strong> In rare cases, delivery may take up to 15 minutes due to email server delays.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">4. Delivery Issues</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            If you haven't received your product within 24 hours of purchase:
          </p>
          <ol class="list-decimal pl-6 text-slate-300 space-y-2 mb-6">
            <li>Check your spam/junk email folder.</li>
            <li>Verify that you provided the correct email address during purchase.</li>
            <li>Contact us at <a href="mailto:examessentials.info@gmail.com" class="text-blue-400 hover:underline">examessentials.info@gmail.com</a> with your order details.</li>
          </ol>

          <h2 class="text-2xl font-bold mt-8 mb-4">5. No Physical Shipping</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            Since all our products are digital:
          </p>
          <ul class="list-disc pl-6 text-slate-300 space-y-2 mb-6">
            <li>No physical address is required for delivery.</li>
            <li>No shipping charges apply.</li>
            <li>Products are available worldwide with no geographic restrictions.</li>
            <li>No waiting time for physical delivery.</li>
          </ul>

          <h2 class="text-2xl font-bold mt-8 mb-4">6. Contact Us</h2>
          <p class="text-slate-300 leading-relaxed mb-4">
            For any questions regarding product delivery, please contact us:
          </p>
          <p class="text-slate-300 leading-relaxed mb-6">
            Email: <a href="mailto:examessentials.info@gmail.com" class="text-blue-400 hover:underline">examessentials.info@gmail.com</a><br />
            WhatsApp: <a href="https://wa.me/919460970342" class="text-blue-400 hover:underline">+91 94609 70342</a>
          </p>
        </div>
      `
    },
    {
      route: 'medposterhub/shipping',
      title: "Shipping Policy | MedPosterHub",
      description: "Learn about our shipping times, packaging methods, and delivery partners for medical posters across India.",
      keywords: "medical posters, anatomy posters, shipping policy, medposterhub",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-slate-800">
          <h1 class="text-4xl font-extrabold mb-6">Shipping Policy</h1>
          <h2 class="text-2xl font-bold mt-8 mb-4">Delivery Timeline</h2>
          <p class="leading-relaxed mb-6">We process and print all posters to order. Standard dispatch takes 2-3 business days for single-sided prints and 5 business days for custom double-sided prints. Once dispatched, delivery across India takes 3 to 5 business days.</p>
          <h2 class="text-2xl font-bold mt-8 mb-4">Premium Protective Packaging</h2>
          <p class="leading-relaxed mb-4">Since our posters are printed on high-quality 250gsm matte paper, we take extreme care in packaging to prevent any creases or damage during transit.</p>
          <ul class="list-disc pl-6 space-y-2 mb-6">
            <li>All posters are carefully rolled (never folded).</li>
            <li>They are placed inside heavy-duty, crush-proof cardboard mailing tubes.</li>
            <li>Both ends are securely sealed with plastic end caps.</li>
          </ul>
          <h2 class="text-2xl font-bold mt-8 mb-4">No Cash on Delivery (COD)</h2>
          <p class="leading-relaxed mb-6">To ensure priority printing and the fastest possible shipping for your clinical charts, we only accept Prepaid Orders on our official website via Razorpay.</p>
          <h2 class="text-2xl font-bold mt-8 mb-4">Tracking Your Order</h2>
          <p class="leading-relaxed mb-6">Once your order is shipped, we will share the tracking link and courier details with you directly via WhatsApp on the number you used to place the order.</p>
        </div>
      `
    },
    {
      route: 'medposterhub/returns',
      title: "Returns & Refunds | MedPosterHub",
      description: "Read our hassle-free return and replacement policy for damaged medical posters.",
      keywords: "returns, refund policy, replacement, medposterhub",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-slate-800">
          <h1 class="text-4xl font-extrabold mb-6">Returns & Replacements</h1>
          <h2 class="text-2xl font-bold mt-8 mb-4">Damaged in Transit</h2>
          <p class="leading-relaxed mb-4">While we use crush-proof cardboard tubes for all shipments, transit accidents can occasionally happen. <strong>If your poster arrives damaged, creased, or torn, we will replace it entirely free of charge.</strong></p>
          <p class="leading-relaxed mb-6">Simply send us a clear video or photo of the damaged poster and the unboxing process via WhatsApp within 48 hours of delivery.</p>
          <h2 class="text-2xl font-bold mt-8 mb-4">Replacement Process</h2>
          <ol class="list-decimal pl-6 space-y-2 mb-6">
            <li>Message us on WhatsApp at <strong>+91 94609 70342</strong>.</li>
            <li>Share your order details and photos/videos of the damage.</li>
            <li>Once verified, we will dispatch a fresh replacement poster within 24 hours via express shipping at no extra cost to you.</li>
          </ol>
          <h2 class="text-2xl font-bold mt-8 mb-4">Refunds and Cancellations</h2>
          <p class="leading-relaxed mb-6">Each medical poster is custom-printed to order in the specific size you requested. <strong>Due to the nature of custom printing, we do not offer refunds or accept returns for any reason (change of mind, size error, etc.).</strong></p>
        </div>
      `
    },
    {
      route: 'medposterhub/privacy-terms',
      title: "Privacy Policy & Terms | MedPosterHub",
      description: "Read MedPosterHub privacy policy, terms of service, data practices and medical-education disclaimer.",
      keywords: "privacy policy, terms of service, medposterhub",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-slate-800">
          <h1 class="text-4xl font-extrabold mb-6">Privacy Policy & Terms</h1>
          <h2 class="text-2xl font-bold mt-8 mb-4">Terms of Service</h2>
          <p class="leading-relaxed mb-4">Welcome to MedPosterHub, a division of Exam Essentials. By accessing our website, you agree to be bound by these Terms and Conditions.</p>
          <h3 class="text-xl font-semibold mt-4 mb-2">Intellectual Property</h3>
          <p class="leading-relaxed mb-4">All poster designs, illustrations, and content on this website are the intellectual property of Exam Essentials and our creators.</p>
          <h3 class="text-xl font-semibold mt-4 mb-2">Medical Disclaimer</h3>
          <p class="leading-relaxed mb-6">While we partner with anatomists to ensure our posters are medically accurate, they are intended for educational and reference purposes only. They do not constitute professional medical advice or diagnosis.</p>
          <hr class="my-8" />
          <h2 class="text-2xl font-bold mt-8 mb-4">Privacy Policy</h2>
          <p class="leading-relaxed mb-4">We take your privacy seriously. This policy explains how we handle your personal information.</p>
          <h3 class="text-xl font-semibold mt-4 mb-2">Information Collection</h3>
          <p class="leading-relaxed mb-4">We collect information necessary to process your orders, such as your name, shipping address, and phone number (primarily via WhatsApp for order fulfillment).</p>
          <h3 class="text-xl font-semibold mt-4 mb-2">Data Sharing</h3>
          <p class="leading-relaxed mb-6">We do not sell, trade, or rent your personal identification information to others. We only share necessary details with trusted courier partners specifically for delivering your order.</p>
        </div>
      `
    },
    {
      route: 'contact',
      title: "Contact Us - Exam Essentials | Customer Support",
      description: "Contact Exam Essentials for questions about handwritten notes for Class 11 & 12. WhatsApp: +91 9460970342. Email: examessentials.info@gmail.com. We're here to help!",
      keywords: "contact exam essentials, customer support study notes, buy handwritten notes, CBSE notes enquiry, notes help India",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Contact Us</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Have questions about our study materials or custom orders? Reach out to us via WhatsApp at +91 9460970342 or email us at examessentials.info@gmail.com. We're here to help!
          </p>
        </div>
      `
    },
    {
      route: 'class-11-notes',
      title: "Class 11 Handwritten Notes | Physics, Chemistry & Biology",
      description: "India's #1 topper-handwritten notes for Class 11 Science. CBSE-aligned Physics, Chemistry, Maths & Biology notes. Exam-focused, easy to revise. Order now.",
      keywords: "class 11 handwritten notes, class 11 notes, class 11 physics notes, class 11 chemistry notes, class 11 maths notes, class 11 biology notes, CBSE class 11 notes, handwritten notes class 11, topper notes class 11, NEET class 11, JEE class 11 notes, class 11th handwritten notes",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Class 11 Handwritten Notes</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Premium handwritten notes for CBSE Class 11 science students. Complete Physics, Chemistry, Maths & Biology notes by toppers to help build a strong foundation for Board exams, NEET & JEE.
          </p>
        </div>
      `
    },
    {
      route: 'class-12-notes',
      title: "Class 12 Handwritten Notes | Physics, Chemistry & Biology",
      description: "Buy premium Class 12 handwritten notes for Physics, Chemistry, Maths & Biology. CBSE board exam focused content by 95%+ scorers. Essential for NEET & JEE. Instant PDF delivery.",
      keywords: "class 12 notes, class 12 physics notes, class 12 chemistry notes, class 12 maths notes, class 12 biology notes, CBSE class 12 notes, handwritten notes class 12, topper notes class 12, NEET notes, JEE notes, board exam notes",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Class 12 Handwritten Notes</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Buy premium topper-handwritten Class 12 notes for Physics, Chemistry, Maths & Biology. Highly optimized for CBSE Board exams and competitive entrances like NEET & JEE.
          </p>
        </div>
      `
    },
    {
      route: 'neet-notes',
      title: "NEET Handwritten Notes | Biology, Physics & Chemistry",
      description: "Buy premium NEET handwritten notes for Biology, Physics & Chemistry. Complete NCERT-based content for Class 11 & 12. Created by NEET qualifiers. Score 600+ with our study material. Instant PDF.",
      keywords: "NEET notes, NEET biology notes, NEET physics notes, NEET chemistry notes, NEET preparation, NEET study material, NEET 2025 notes, handwritten notes NEET, NCERT notes NEET, best NEET notes, NEET topper notes",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">NEET Handwritten Notes</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Buy premium NEET handwritten notes for Biology, Physics & Chemistry. Complete NCERT-based content covering Class 11 & 12 syllabus, written by top NEET scorers.
          </p>
        </div>
      `
    },
    // Anatomy
    {
      route: 'medortho/anatomy/bones',
      title: "Osteology (Bones) Study Guides & Clinical Notes | MedOrtho",
      description: "Detailed anatomical notes on human skeletal structure, bony landmarks, ossification, and blood supply for orthopedic reference.",
      keywords: "orthopedic anatomy, bones, human skeleton, osteology study guide",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Osteology (Bones) Study Guides</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Detailed anatomical notes on human skeletal structure, bony landmarks, ossification, and blood supply for orthopedic reference.
          </p>
        </div>
      `
    },
    {
      route: 'medortho/anatomy/joints',
      title: "Arthrology (Joints) Study Guides & Clinical Notes | MedOrtho",
      description: "Comprehensive clinical guides covering joint types, biomechanics, range of motion limits, and articular structures.",
      keywords: "orthopedic anatomy, joints, arthrology study guide, joint biomechanics",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Arthrology (Joints) Study Guides</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Comprehensive clinical guides covering joint types, biomechanics, range of motion limits, and articular structures.
          </p>
        </div>
      `
    },
    {
      route: 'medortho/anatomy/muscles',
      title: "Myology (Muscles) Clinical Notes & Study Guide | MedOrtho",
      description: "Explanations of muscle groups, origins, insertions, nerve innervations, and testing procedures for orthopedic evaluation.",
      keywords: "orthopedic anatomy, muscles, myology guide, muscle testing",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Myology (Muscles) Clinical Notes</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Explanations of muscle groups, origins, insertions, nerve innervations, and testing procedures for orthopedic evaluation.
          </p>
        </div>
      `
    },
    {
      route: 'medortho/anatomy/ligaments',
      title: "Syndesmology (Ligaments) Reference & Guides | MedOrtho",
      description: "In-depth clinical reviews of ligamentous structures, attachments, biomechanical functions, and stability parameters.",
      keywords: "orthopedic anatomy, ligaments, syndesmology guide, ligament stability",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Syndesmology (Ligaments) Reference</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            In-depth clinical reviews of ligamentous structures, attachments, biomechanical functions, and stability parameters.
          </p>
        </div>
      `
    },
    // Pathologies
    {
      route: 'medortho/pathologies/fractures',
      title: "Fractures & Dislocations Guide & Clinical Notes | MedOrtho",
      description: "Classification, mechanism of injury, clinical features, and management guidelines for orthopedic fractures and joint dislocations.",
      keywords: "orthopedic pathology, fractures, joint dislocation guide",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Fractures & Dislocations Guide</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Classification, mechanism of injury, clinical features, and management guidelines for orthopedic fractures and joint dislocations.
          </p>
        </div>
      `
    },
    {
      route: 'medortho/pathologies/inflammation',
      title: "Inflammatory Joint Conditions & Guides | MedOrtho",
      description: "Clinical insights on osteomyelitis, septic arthritis, rheumatoid arthritis, bursitis, and tendinitis.",
      keywords: "orthopedic pathology, inflammation, arthritis, tendinitis, bursitis",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Inflammatory Joint Conditions</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Clinical insights on osteomyelitis, septic arthritis, rheumatoid arthritis, bursitis, and tendinitis.
          </p>
        </div>
      `
    },
    {
      route: 'medortho/pathologies/chronic-conditions',
      title: "Chronic Orthopedic Pathologies & Guides | MedOrtho",
      description: "Diagnostic and treatment strategies for chronic conditions like osteoarthritis, osteoporosis, avascular necrosis (AVN), and spinal stenosis.",
      keywords: "orthopedic pathology, chronic conditions, osteoarthritis, osteoporosis, AVN",
      bodyContent: `
        <div class="max-w-4xl mx-auto px-4 py-16 text-left text-white">
          <h1 class="text-4xl font-extrabold mb-6">Chronic Orthopedic Pathologies</h1>
          <p class="text-lg text-slate-300 leading-relaxed mb-6">
            Diagnostic and treatment strategies for chronic conditions like osteoarthritis, osteoporosis, avascular necrosis (AVN), and spinal stenosis.
          </p>
        </div>
      `
    }
  ];

  extraStaticPages.forEach(page => {
    const topic = /^medortho\/(?:anatomy|pathologies)\/([^/]+)$/.exec(page.route)?.[1];
    const topicPosts = topic ? postsForTopic(dbBlogPosts, topic) : [];
    const pageOptions = {
      noIndex: !!topic && topicPosts.length === 0,
      title: page.title,
      description: page.description,
      keywords: page.keywords,
      canonical: `${DOMAIN}/${page.route}`,
      ogImage: `${DOMAIN}/og-image.png`,
      bodyContent: page.bodyContent + (['class-11-notes', 'class-12-notes', 'neet-notes'].includes(page.route) ? `<section><h2>Browse study notes</h2><ul>${dbProducts.filter(p => page.route === 'neet-notes' ? /biology|physics|chemistry/i.test(p.subject) : p.class === (page.route === 'class-11-notes' ? '11' : '12')).map(p => `<li><a href="/product/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a><p>${escapeHtml(p.description)}</p></li>`).join('')}</ul><a href="/products">All study materials</a></section>` : '') + (topicPosts.length ? `<ul>${topicPosts.map(post => `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></li>`).join('')}</ul>` : '')
    };
    writePage(page.route, generatePageHtml(templateHtml, pageOptions));
  });
  console.log(`✅ Pre-rendered ${extraStaticPages.length} extra static and sub-sections pages.`);

  // Render actual poster records, imagery, prices and crawlable catalog links.
  const { posters, calculateVariantPrice, buildPosterProductSchema } = await loadPosterData();
  const posterLinks = posters.map(p => `<li><a href="/medposterhub/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a><p>${escapeHtml(p.description)}</p></li>`).join('');
  const supportLinks = '<nav><a href="/medposterhub/bulk-orders">Bulk orders</a> · <a href="/medposterhub/contact">Contact</a> · <a href="/medposterhub/shipping">Shipping</a> · <a href="/medposterhub/returns">Returns</a> · <a href="/medposterhub/privacy-terms">Privacy and terms</a></nav>';
  writePage('medposterhub', generatePageHtml(templateHtml, {
    title: 'Medical Anatomy Posters | MedPosterHub',
    description: 'Browse anatomy, orthopedics and neurology posters for clinics, classrooms and study. Compare designs, sizes and current prices at MedPosterHub.',
    canonical: `${DOMAIN}/medposterhub`, ogImage: `${DOMAIN}/og-image.png`,
    bodyContent: `<main><h1>Medical Anatomy Posters</h1><p>Browse medical posters by subject and select a design to compare sizes and materials.</p><ul>${posterLinks}</ul>${supportLinks}</main>`
  }));
  for (const poster of posters) {
    const prices = poster.sizes.map(size => `<tr><th scope="row">${escapeHtml(size)}</th>${['matte', 'framed', 'acrylic'].map(material => `<td>₹${calculateVariantPrice(poster.price, material, size)}</td>`).join('')}</tr>`).join('');
    writePage(`medposterhub/${poster.slug}`, generatePageHtml(templateHtml, {
      title: poster.seoTitle || `${poster.title} – Buy ${poster.category} Poster Online | MedPosterHub`,
      description: poster.seoDescription || `${poster.description} Available in A3 (₹699), A2 (₹899), Framed & Acrylic editions. Premium 300 GSM archival print. Worldwide shipping available. Order now from MedPosterHub.`,
      canonical: `${DOMAIN}/medposterhub/${poster.slug}`, ogImage: `${DOMAIN}${poster.image}`, ogType: 'product',
      schemas: [buildPosterProductSchema(poster)],
      bodyContent: `<main><nav><a href="/medposterhub">Medical Anatomy Posters</a></nav><h1>${escapeHtml(poster.title)}</h1><img src="${escapeHtml(poster.image)}" alt="${escapeHtml(poster.title)} poster" style="max-width:100%;height:auto" /><p>${escapeHtml(poster.description)}</p><h2>Sizes and prices</h2><table><thead><tr><th>Size</th><th>Matte</th><th>Framed</th><th>Acrylic</th></tr></thead><tbody>${prices}</tbody></table>${supportLinks}</main>`
    }));
  }

  const supportPages = [
    { route: 'medposterhub/bulk-orders', title: 'Bulk Orders for Clinics | MedPosterHub', description: 'Special pricing and packages for medical colleges, hospitals, and new clinic setups ordering 10 or more posters.', body: '<h1>Bulk Orders for Clinics &amp; Hospitals</h1><p>Setting up a new practice or upgrading your hospital walls? We offer special discounts for bulk purchases.</p><h2>Combo Discounts</h2><p>Order 10 or more posters (mix and match designs and sizes) to qualify for bulk pricing.</p><h2>Custom Sizing</h2><p>Contact our team to discuss custom print sizes and a tailored quote.</p><a href="https://wa.me/919460970342">WhatsApp +91 94609 70342</a>' },
    { route: 'medposterhub/contact', title: 'Contact Us | MedPosterHub', description: 'Get in touch with MedPosterHub for order inquiries, bulk clinic posters, or support.', body: '<h1>Contact Our Support Team</h1><p>Need help with an order or looking for custom clinic posters? Reach out through WhatsApp or email.</p><h2>WhatsApp Support</h2><p>9 AM – 7 PM IST</p><a href="https://wa.me/919460970342">+91 94609 70342</a><h2>Email Us</h2><a href="mailto:contact@examessentials.in">contact@examessentials.in</a><h2>Corporate Office</h2><p>Deewan complex, Deewan Mohalla, Behror, Rajasthan 301701, India.</p>' }
  ];
  for (const page of supportPages) writePage(page.route, generatePageHtml(templateHtml, {
    ...page, canonical: `${DOMAIN}/${page.route}`, ogImage: `${DOMAIN}/og-image.png`, bodyContent: `<main>${page.body}${supportLinks}</main>`
  }));

  // These routes remain functional but must never inherit public homepage SEO.
  for (const route of ['auth', 'profile', 'cart', 'admin', 'neet-app', 'medposterhub/checkout', 'medposterhub/success']) {
    writePage(route, generatePageHtml(templateHtml, {
      title: 'Account and Private Services | Exam Essentials', description: 'Account, checkout and private services for Exam Essentials.',
      canonical: `${DOMAIN}/${route}`, noIndex: true, ogImage: `${DOMAIN}/og-image.png`,
      bodyContent: '<main><h1>Exam Essentials</h1><p>Loading your account or service…</p></main>'
    }));
  }
  fs.writeFileSync(path.join(distDir, '404.html'), generatePageHtml(templateHtml, {
    title: 'Page Not Found | Exam Essentials', description: 'The requested page does not exist or has moved.',
    canonical: '', noIndex: true, ogImage: `${DOMAIN}/og-image.png`,
    bodyContent: '<main><h1>Page Not Found</h1><p>The requested page does not exist or has moved.</p><a href="/">Home</a><a href="/products">Study notes</a><a href="/medortho">MedOrtho</a></main>'
  }).replace(/<link[^>]*rel="canonical"[^>]*>/g, ''));

  // 8. Pre-render the Home page / and overwrite dist/index.html
  console.log('🔄 Pre-rendering homepage (index.html)...');
  try {
    const rootDivMatch = templateHtml.match(/<div\s+id=["']root["'][^>]*>([\s\S]*?)<\/div>/i);
    const rootDivContent = rootDivMatch ? rootDivMatch[1] : '';

    const homePageOptions = {
      title: "Exam Essentials | Class 11, 12, NEET & JEE Notes",
      description: "Browse handwritten Physics, Chemistry, Maths and Biology notes for Class 11, Class 12, NEET and JEE, plus medical anatomy posters and clinical references.",
      keywords: "exam essentials, board exam essentials, best handwritten notes India, topper notes class 11, topper notes class 12, CBSE board exam notes, NEET notes PDF, JEE notes PDF, physics handwritten notes, chemistry handwritten notes, biology handwritten notes, maths handwritten notes, study material for boards, medical posters",
      canonical: `${DOMAIN}/`,
      ogImage: `${DOMAIN}/og-image.png`,
      schemas: [
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Exam Essentials",
          "alternateName": "ExamEssentials",
          "url": DOMAIN,
          "logo": `${DOMAIN}/logo.png`,
          "image": `${DOMAIN}/og-image.png`,
          "description": "India's #1 premium handwritten notes for Class 11 & 12 students. Exam-focused study materials for CBSE Boards, NEET & JEE preparation.",
          "foundingDate": "2024",
          "areaServed": {
            "@type": "Country",
            "name": "India"
          },
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+91-9460970342",
            "contactType": "customer service",
            "email": "examessentials.info@gmail.com",
            "availableLanguage": ["English", "Hindi"]
          },
          "sameAs": [
            "https://wa.me/919460970342"
          ]
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": "https://examessentials.in/#website",
          "name": "Exam Essentials",
          "alternateName": "ExamEssentials",
          "url": DOMAIN,
          "potentialAction": {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": `${DOMAIN}/products?search={search_term_string}`
            },
            "query-input": "required name=search_term_string"
          }
        }
      ],
      bodyContent: rootDivContent + `<section><h2>Study materials</h2><p>Handwritten notes for Class 11 and Class 12 students preparing for CBSE, NEET and JEE.</p><ul>${dbProducts.map(p => `<li><a href="/product/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a></li>`).join('')}</ul></section><section><h2>Medical learning resources</h2><p>Browse orthopedic examination references and medical anatomy posters for study and clinics.</p><a href="/medortho">MedOrtho special tests</a><a href="/medposterhub">Medical anatomy posters</a></section>`
    };

    const preRenderedHomeHtml = generatePageHtml(templateHtml, homePageOptions);
    fs.writeFileSync(indexHtmlPath, preRenderedHomeHtml);
    console.log('✅ Overwrote dist/index.html with pre-rendered homepage.');
  } catch (homeErr) {
    console.warn('⚠️ Could not pre-render homepage:', homeErr.message);
  }

  // Pre-render Surgical Instruments Atlas & all individual instrument pages with ImageObject + MedicalWebPage SEO
  try {
    const instJsonPath = path.resolve(process.cwd(), 'public/medortho/instruments/instruments_data.json');
    if (fs.existsSync(instJsonPath)) {
      const instData = JSON.parse(fs.readFileSync(instJsonPath, 'utf-8'));
      const instruments = instData.instruments || [];
      const catMap = new Map((instData.categories || []).map(c => [c.id, c.name]));

      const instIndexDir = path.join(distDir, 'medortho', 'instruments');
      fs.mkdirSync(instIndexDir, { recursive: true });
      const instIndexHtml = generatePageHtml(templateHtml, {
        title: 'Surgical Instruments Atlas (380+ Tools with Images) | MedOrtho',
        description: 'Browse 380+ orthopedic and general surgical instruments with high-resolution images, clinical uses, parts, and viva tips for MBBS and MS Orthopedics.',
        keywords: 'surgical instruments, orthopedic instruments, surgical tools with images, MBBS viva instruments, MedOrtho',
        canonical: `${DOMAIN}/medortho/instruments`,
        ogImage: `${DOMAIN}/medortho_logo.png`,
        schemas: [{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Surgical Instruments Atlas | MedOrtho',
          url: `${DOMAIN}/medortho/instruments`,
          description: 'Complete visual atlas of 380+ surgical instruments with clinical uses and images.',
        }],
        bodyContent: `<h1>Orthopedic & General Surgical Instruments</h1><p>Browse ${instruments.length} surgical instruments with high-resolution images and clinical uses.</p><ul>${instruments.slice(0, 60).map(i => {
          const s = String(i.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          return `<li><a href="/medortho/instruments/${s}">${escapeHtml(i.name)}</a></li>`;
        }).join('')}</ul>`,
      });
      fs.writeFileSync(path.join(instIndexDir, 'index.html'), instIndexHtml);

      let instCount = 0;
      const seenSlugs = new Set();
      for (const inst of instruments) {
        const slug = String(inst.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        if (!slug || seenSlugs.has(slug)) continue;
        seenSlugs.add(slug);
        const catName = catMap.get(inst.categoryId) || 'Surgical Instruments';
        const imgUrl = inst.imageName
          ? `${DOMAIN}/medortho/instruments/images/${encodeURIComponent(inst.imageName)}`
          : `${DOMAIN}/medortho_logo.png`;
        const pageUrl = `${DOMAIN}/medortho/instruments/${slug}`;
        const rawDesc = inst.description || `${inst.name} surgical instrument uses, parts, and clinical tips.`;
        const desc = rawDesc.length < 95
          ? `${inst.name} (${catName}): ${rawDesc} Learn clinical uses, key parts, and viva tips on MedOrtho.`.slice(0, 158)
          : rawDesc.slice(0, 158);
        const instDir = path.join(instIndexDir, slug);
        fs.mkdirSync(instDir, { recursive: true });

        const toList = (v) => !v ? [] : Array.isArray(v) ? v.map(s => String(s).trim()).filter(Boolean) : String(v).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        const usesList = toList(inst.uses);
        const partsList = toList(inst.parts);
        const relatedInsts = instruments.filter(r => r.id !== inst.id && r.categoryId === inst.categoryId).slice(0, 6);

        const faqEntities = [
          {
            '@type': 'Question',
            name: `What is ${inst.name} used for?`,
            acceptedAnswer: { '@type': 'Answer', text: usesList.length ? usesList.join(' ') : rawDesc },
          },
          ...(partsList.length ? [{
            '@type': 'Question',
            name: `What are the key parts of ${inst.name}?`,
            acceptedAnswer: { '@type': 'Answer', text: partsList.join(', ') },
          }] : []),
          ...(inst.clinicalTip ? [{
            '@type': 'Question',
            name: `What is a key clinical or viva tip for ${inst.name}?`,
            acceptedAnswer: { '@type': 'Answer', text: inst.clinicalTip },
          }] : []),
        ];

        const html = generatePageHtml(templateHtml, {
          title: `${inst.name} — Uses, Parts & Image | MedOrtho`,
          description: desc,
          keywords: `${inst.name}, ${catName}, surgical instrument, orthopedic instrument, uses, parts, viva, MedOrtho`,
          canonical: pageUrl,
          ogImage: imgUrl,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'MedicalWebPage',
              name: inst.name,
              description: desc,
              url: pageUrl,
              primaryImageOfPage: {
                '@type': 'ImageObject',
                url: imgUrl,
                name: `${inst.name} surgical instrument`,
                caption: desc,
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqEntities,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'MedOrtho', item: `${DOMAIN}/medortho` },
                { '@type': 'ListItem', position: 2, name: 'Surgical Instruments', item: `${DOMAIN}/medortho/instruments` },
                { '@type': 'ListItem', position: 3, name: inst.name, item: pageUrl },
              ],
            },
          ],
          bodyContent: `<article><nav><a href="/medortho">MedOrtho</a> / <a href="/medortho/instruments">Surgical Instruments</a> / <span>${escapeHtml(inst.name)}</span></nav><h1>${escapeHtml(inst.name)}</h1><p><strong>Category:</strong> ${escapeHtml(catName)}</p><img src="${imgUrl}" alt="${escapeHtml(inst.name)} surgical instrument" title="${escapeHtml(inst.name)}" /><p>${escapeHtml(inst.description || '')}</p><p>${escapeHtml(inst.detailedDescription || '')}</p>${usesList.length ? `<section><h2>Clinical Uses</h2><ul>${usesList.map(u => `<li>${escapeHtml(u)}</li>`).join('')}</ul></section>` : ''}${partsList.length ? `<section><h2>Key Parts &amp; Anatomy</h2><ul>${partsList.map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul></section>` : ''}${inst.clinicalTip ? `<section><h2>Clinical &amp; Viva Tip</h2><p>${escapeHtml(inst.clinicalTip)}</p></section>` : ''}${relatedInsts.length ? `<section><h2>Related ${escapeHtml(catName)}</h2><ul>${relatedInsts.map(r => { const rs = String(r.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); return `<li><a href="/medortho/instruments/${rs}">${escapeHtml(r.name)}</a></li>`; }).join('')}</ul></section>` : ''}</article>`,
        });
        fs.writeFileSync(path.join(instDir, 'index.html'), html);
        instCount++;
      }
      console.log(`✅ Pre-rendered ${instCount} surgical instrument pages with ImageObject SEO.`);
    }
  } catch (instErr) {
    console.warn('⚠️ Could not pre-render surgical instruments:', instErr.message);
  }

  console.log('🎉 Static pre-rendering completed successfully!');
}

runPrerender().catch(err => {
  console.error('❌ Static pre-rendering failed:', err);
  process.exit(1);
});
