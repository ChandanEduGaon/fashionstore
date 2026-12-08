/**
 * Runs after `vite build`. The storefront renders in the browser, and most AI crawlers (GPTBot,
 * OAI-SearchBot, PerplexityBot, ClaudeBot…) and social previews don't run JavaScript. So for every
 * content route this writes a static HTML file with that page's <head> tags, JSON-LD and full text.
 * React replaces the static body when it starts, so visitors see the normal app.
 *
 * Writes into dist/:
 *   index.html                 home, prerendered
 *   app.html, 404.html         the plain app shell (SPA fallback; see vercel.json)
 *   shop/index.html, collections/index.html, pages/<slug>/index.html
 *   sitemap.xml                static routes + live products from the catalogue API
 * Titles, descriptions and copy carry the search keywords in src/lib/seoContent.js.
 *   llms.txt                   plain-text site summary for AI assistants
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { COLLECTIONS_SEO, HOME_SEO, KEYWORDS, SHOP_SEO } from '../src/lib/seoContent.js'
import { PAGES } from '../src/lib/pages.js'
import {
  DEFAULT_IMAGE, SITE_NAME, SITE_URL, absoluteUrl, clip, collectionLd, fullTitle, homeLd, breadcrumbLd, graph,
} from '../src/lib/seo.js'

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')
const API = (process.env.VITE_API_BASE || 'https://api.ivanas.store/api/v1').replace(/\/+$/, '')

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ld = (data) => (data ? `<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : '')

/* ------------------------------------------------------------------ head */

function head({ title, description, path: p, type = 'website', jsonLd }) {
  const t = esc(fullTitle(title))
  const d = esc(clip(description))
  const url = esc(absoluteUrl(p))
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" data-page />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" data-page />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${t}" data-page />`,
    `<meta property="og:description" content="${d}" data-page />`,
    `<meta property="og:type" content="${type}" data-page />`,
    `<meta property="og:url" content="${url}" data-page />`,
    `<meta property="og:image" content="${esc(DEFAULT_IMAGE)}" data-page />`,
    `<meta name="twitter:title" content="${t}" data-page />`,
    `<meta name="twitter:description" content="${d}" data-page />`,
    `<meta name="twitter:image" content="${esc(DEFAULT_IMAGE)}" data-page />`,
    ld(jsonLd),
  ].join('\n    ')
}

/* ------------------------------------------------------------------ body */

function body(blocks) {
  return (Array.isArray(blocks) ? blocks : [blocks])
    .map((b) => (Array.isArray(b) ? `<ul class="list-disc space-y-2 pl-5">${b.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(b)}</p>`))
    .join('')
}

const faqHtml = (faqs) =>
  faqs?.length
    ? `<section class="mt-14"><h2 class="font-serif text-3xl">Questions people ask</h2>${faqs
        .map(([q, a]) => `<h3 class="mt-6 font-medium">${esc(q)}</h3><p class="mt-2 text-espresso/80">${esc(a)}</p>`)
        .join('')}</section>`
    : ''

const productLinks = (list) =>
  list.length
    ? `<ul class="mt-6 space-y-2">${list.map((p) => `<li><a href="${p.loc}" class="underline">${esc(p.name)}</a></li>`).join('')}</ul>`
    : ''

/** Shared frame: a crawlable header and footer around the page's main content. */
function frame(main) {
  return `
      <header class="container-luxe flex flex-wrap items-center justify-between gap-4 py-6">
        <a href="/" aria-label="${esc(SITE_NAME)} home"><img src="/x-logo.svg" alt="${esc(SITE_NAME)}" width="134" height="44" class="h-11 w-auto" /></a>
        <nav aria-label="Primary"><ul class="label flex flex-wrap gap-6">
          <li><a href="/shop">Shop ebooks</a></li><li><a href="/shop?view=new">New releases</a></li><li><a href="/collections">Categories</a></li><li><a href="/pages/about">About</a></li>
        </ul></nav>
      </header>
      <main class="container-luxe max-w-3xl pt-8 pb-24 text-[0.9375rem] leading-relaxed">${main}</main>
      <footer class="container-luxe border-t border-champagne/50 py-10 text-sm">
        <p><a href="/pages/contact">Contact</a> · <a href="/pages/privacy">Privacy</a> · <a href="/pages/terms">Terms</a> · <a href="/pages/refund-policy">Refunds</a> · <a href="/pages/shipping-policy">Delivery</a></p>
      </footer>`
}

function routes(products) {
  return [
    {
      path: '/',
      file: 'index.html',
      title: null,
      description: HOME_SEO.description,
      jsonLd: homeLd(),
      main: `<h1 class="font-serif text-5xl">${esc(HOME_SEO.heading)}</h1>
        ${HOME_SEO.intro.map((p) => `<p class="mt-6 text-lg">${esc(p)}</p>`).join('')}
        <p class="mt-6"><a href="/shop" class="underline">Shop all ebooks and digital products</a></p>
        ${products.length ? `<section class="mt-14"><h2 class="font-serif text-3xl">New ebooks and digital downloads</h2>${productLinks(products.slice(0, 24))}</section>` : ''}
        ${faqHtml(HOME_SEO.faqs)}`,
    },
    {
      path: '/shop',
      file: 'shop/index.html',
      title: SHOP_SEO.title,
      description: SHOP_SEO.description,
      jsonLd: collectionLd('Shop ebooks and digital products', '/shop', SHOP_SEO.description),
      main: `<h1 class="font-serif text-5xl">All Products</h1>
        <p class="mt-6 text-lg">${esc(SHOP_SEO.intro)}</p>${productLinks(products)}`,
    },
    {
      path: '/collections',
      file: 'collections/index.html',
      title: COLLECTIONS_SEO.title,
      description: COLLECTIONS_SEO.description,
      jsonLd: collectionLd('Categories', '/collections', COLLECTIONS_SEO.description),
      main: `<h1 class="font-serif text-5xl">Shop by type</h1><p class="mt-6 text-lg">${esc(COLLECTIONS_SEO.intro)}</p>`,
    },
    ...Object.entries(PAGES).map(([slug, p]) => ({
      path: `/pages/${slug}`,
      file: `pages/${slug}/index.html`,
      title: p.title,
      description: p.intro,
      jsonLd: graph(breadcrumbLd([['Home', '/'], [p.title, `/pages/${slug}`]])),
      main: `<h1 class="font-serif text-5xl">${esc(p.title)}</h1>
        <p class="mt-6 font-serif text-2xl">${esc(p.intro)}</p>
        ${(p.details || []).map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v)}</p>`).join('')}
        ${p.sections.map(([h, b]) => `<section class="mt-10"><h2 class="label">${esc(h)}</h2><div class="mt-3 space-y-3">${body(b)}</div></section>`).join('')}`,
    })),
  ]
}

/* --------------------------------------------------------------- sitemap */

async function fetchProducts() {
  const urls = []
  try {
    for (let offset = 0; offset < 5000; offset += 100) {
      const res = await fetch(`${API}/products?limit=100&offset=${offset}`, { signal: AbortSignal.timeout(15000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      const rows = Array.isArray(json?.data) ? json.data : []
      for (const r of rows) if (r?.id && r?.name) urls.push({ loc: `/product/${encodeURIComponent(r.slug || r.id)}`, name: r.name, lastmod: r.updated_at || r.created_at })
      if (rows.length < 100) break
    }
  } catch (err) {
    console.warn(`[prerender] product list unavailable, sitemap has static pages only (${err.message})`)
  }
  return urls
}

function sitemap(entries) {
  const today = new Date().toISOString().slice(0, 10)
  const rows = entries.map(({ loc, lastmod, priority }) => {
    const mod = lastmod ? String(lastmod).slice(0, 10) : today
    return `  <url><loc>${esc(absoluteUrl(loc))}</loc><lastmod>${mod}</lastmod>${priority ? `<priority>${priority}</priority>` : ''}</url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
}

/* -------------------------------------------------------------- llms.txt */

function llmsTxt(products) {
  return `# ${SITE_NAME}

> ${HOME_SEO.intro[0]}

${HOME_SEO.intro[1]}

${SITE_NAME} (${SITE_URL}) is an Indian online store for digital products. Payment is by Cashfree (UPI, cards, net banking, wallets), prices are in INR, and files are delivered as instant downloads. Its ebooks are educational and never promise guaranteed income.

## Topics
- Digital products: ${KEYWORDS.products.join(', ')}
- Earning online: ${KEYWORDS.earning.join(', ')}
- AI: ${KEYWORDS.ai.join(', ')}
- Selling and freelancing: ${KEYWORDS.selling.join(', ')}

## Common questions
${HOME_SEO.faqs.map(([q, a]) => `- ${q} ${a}`).join('\n')}

## Store
- [Shop all ebooks and digital products](${SITE_URL}/shop)
- [Categories](${SITE_URL}/collections)
- [New releases](${SITE_URL}/shop?view=new)
${products.map((p) => `- [${p.name}](${absoluteUrl(p.loc)})`).join('\n')}

## Policies
${Object.entries(PAGES).map(([slug, p]) => `- [${p.title}](${SITE_URL}/pages/${slug}): ${p.intro}`).join('\n')}
`
}

/* ------------------------------------------------------------------ main */

const shell = await fs.readFile(path.join(DIST, 'index.html'), 'utf8')
if (!shell.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root: was it already prerendered?')
const bare = shell.replace(/<title>[\s\S]*?<\/title>\s*/, '').replace(/<meta [^>]*data-page[^>]*>\s*/g, '')

async function write(file, html) {
  const out = path.join(DIST, file)
  await fs.mkdir(path.dirname(out), { recursive: true })
  await fs.writeFile(out, html)
}

const products = await fetchProducts()
const ROUTES = routes(products)

await write('app.html', shell)
await write('404.html', shell)
for (const r of ROUTES) {
  const html = bare
    .replace('</head>', `  ${head(r)}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${frame(r.main)}\n    </div>`)
  await write(r.file, html)
}

const entries = [
  { loc: '/', priority: '1.0' },
  { loc: '/shop', priority: '0.9' },
  { loc: '/collections', priority: '0.7' },
  ...products.map(({ loc, lastmod }) => ({ loc, lastmod, priority: '0.8' })),
  ...Object.keys(PAGES).map((slug) => ({ loc: `/pages/${slug}`, priority: '0.3' })),
]
await write('sitemap.xml', sitemap(entries))
await write('llms.txt', llmsTxt(products))

console.log(`[prerender] ${ROUTES.length} pages, sitemap with ${entries.length} URLs (${products.length} products), llms.txt`)
