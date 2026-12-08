/**
 * Search keywords and the copy that carries them.
 *
 * The keywords follow how people search Google and ask ChatGPT, Gemini, Claude and Perplexity
 * about digital products, ebooks and earning online. Search engines rank on visible text, titles
 * and descriptions (Google ignores <meta name="keywords">), so the same phrases are worked into
 * real sentences below: page titles, descriptions, the home intro and the FAQ.
 *
 * Plain ESM only (no JSX, no import.meta): scripts/prerender.mjs imports this file in Node.
 * Never promise income: results depend on the buyer (see Terms).
 */

export const SITE_URL = 'https://www.ivanas.store'
export const SITE_NAME = 'Ivana’s Store'

/** Grouped by search intent. Used for <meta name="keywords">, JSON-LD and llms.txt. */
export const KEYWORDS = {
  products: [
    'buy ebooks online',
    'ebooks in India',
    'digital products',
    'digital downloads',
    'PDF guides',
    'ebook PDF download',
    'printable planners',
    'printables',
    'Canva templates',
    'Notion templates',
    'resume templates',
    'kids printable worksheets',
    'study notes PDF',
  ],
  earning: [
    'how to make money online',
    'how to make money online in 2027',
    'earn money online',
    'online earning',
    'online earning in India',
    'earn money online without investment',
    'make money online for beginners',
    'online earning roadmap',
    'side hustle ideas 2027',
    'passive income ideas',
    'work from home',
    'earn money online for students',
    'online business ideas 2027',
  ],
  ai: [
    'how to make money with AI',
    'make money with ChatGPT',
    'AI side hustles',
    'ChatGPT prompts to make money',
    'AI tools to earn money online',
  ],
  selling: [
    'sell digital products online',
    'how to sell ebooks online',
    'digital product ideas',
    'freelancing for beginners',
    'affiliate marketing for beginners',
  ],
}

export const ALL_KEYWORDS = Object.values(KEYWORDS).flat()

/** Home page: title, description, visible intro and FAQ. Shared by React and the prerender. */
export const HOME_SEO = {
  title: 'Ivana’s Store | Ebooks & Digital Products to Make Money Online in 2027',
  description: 'Buy ebooks, PDF guides, templates and printables in India. Step-by-step online earning roadmaps, AI side hustles and how to make money online in 2027. Instant download.',
  heading: 'Ebooks and digital products to learn, create and earn online',
  intro: [
    'Ivana’s Store sells ebooks, PDF guides, templates, planners and printables with secure payment and instant download in India.',
    'Our ebooks cover how to make money online in 2027 step by step: an online earning roadmap for beginners, side hustle ideas, freelancing, affiliate marketing, passive income, and how to make money with AI tools like ChatGPT and Gemini. You’ll also find Canva and Notion templates, resume templates, study notes and kids’ printable worksheets.',
  ],
  faqs: [
    ['What is the best way to make money online in 2027?', 'For most beginners the fastest start is selling a skill you already have, such as writing, design, video editing or tutoring, as a freelance service. Slower but more scalable paths are selling digital products like ebooks and templates, affiliate marketing and building a content channel. Our ebooks give step-by-step roadmaps for each.'],
    ['How can I earn money online without investment?', 'Freelancing, online tutoring, affiliate marketing, content creation and selling your own digital products can all be started with only a phone or laptop and internet. Be careful of any “job” or app that asks you to pay a fee or deposit first.'],
    ['How do I make money with AI tools like ChatGPT and Gemini?', 'People use AI to deliver services faster, such as writing, social media content, video scripts, design and research for small businesses, and to create digital products like ebooks, templates and prompt packs. The money comes from solving a real problem for a customer; AI helps you do it faster.'],
    ['What digital products sell best online?', 'Popular digital products include ebooks and PDF guides, Canva and Notion templates, resume templates, planners and trackers, study notes and kids’ printable worksheets. Products that solve one specific problem for a specific group of people sell best.'],
    ['Is there an online earning roadmap for beginners?', 'Yes. A simple roadmap is: pick one skill, make three to five samples of your work, find your first paying client within 30–60 days, then raise prices and add a digital product you can sell many times. Our make-money-online ebooks walk through each step.'],
    ['How do I download an ebook after buying?', 'As soon as your payment is confirmed, your files appear on the order page and in My Account, and we email you a link. Download them on your phone, tablet or laptop, as many times as your product allows.'],
    ['Can I buy ebooks in India with UPI?', 'Yes. Payment is handled securely by Cashfree, with UPI, debit and credit cards, net banking and wallets. All prices are in Indian rupees.'],
    ['Do your ebooks guarantee income?', 'No. Our ebooks and guides are for education. Results depend on your skills, effort and market, and anyone promising guaranteed income online should be treated with caution.'],
  ],
}

/** Shop and categories pages. */
export const SHOP_SEO = {
  title: 'Shop Ebooks, PDF Guides, Templates & Printables',
  description: 'Shop ebooks and digital products in India: make money online ebooks, online earning roadmaps, AI side hustle guides, Canva and Notion templates, planners and printables. Instant download.',
  intro: 'Ebooks, PDF guides, templates, planners and printables, including step-by-step ebooks on how to make money online, side hustles and earning with AI. Pay securely with UPI or card and download instantly.',
}

export const COLLECTIONS_SEO = {
  title: 'Categories: Ebooks, Guides, Templates & Printables',
  description: 'Browse ebooks, PDF guides, make money online and side hustle ebooks, Canva and Notion templates, planners and printables by category. Instant download in India.',
  intro: 'Pick a category: ebooks and PDF guides, online earning and side hustle ebooks, templates, planners and printables.',
}
