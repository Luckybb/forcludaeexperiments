// Generates /blog/ and each post from the data below.
// Run: node build-blog.mjs   (output is committed, so Netlify needs no build step)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { writeSitemap } from './sitemap.mjs';

const SITE = 'https://www.bncproductions.com';
const WA = 'https://wa.me/17473364515';
const home = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const svgDefs = home.slice(home.indexOf('<!-- Reusable product renders'), home.indexOf('<!-- NAV -->'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

/* ---------- POSTS ---------- */
const posts = [
  {
    slug: 'ai-product-photography-vs-photoshoot',
    date: '2026-12-18',
    read: 7,
    tag: 'Product photography',
    service: ['ai-product-photography', 'AI product photography'],
    symbol: ['p-perfume', 'st-ember'],
    title: 'AI Product Photography vs a Photoshoot: What Actually Works for Ecommerce',
    h1: 'AI product photography vs a photoshoot: <em>what actually works</em>',
    desc: 'When AI product photography beats a traditional photoshoot, when it doesn\'t, and how ecommerce brands combine both to get more images for less without losing trust.',
    excerpt: 'AI scenes are fast and cheap, real shoots are trusted. Here is when to use each, and the hybrid most growing brands should run.',
    body: `
<p class="lede">Most ecommerce brands ask the wrong question. It isn't "AI or photoshoot?" It's "which images need to be real, and which just need to exist?" Get that split right and you can have a far bigger image library for less than one traditional shoot.</p>

<h2 id="problem">The real problem is volume, not quality</h2>
<p>A typical product page needs a hero shot, a few angles, a scale or in hand shot, a texture close up and a couple of lifestyle scenes. Then your ads need fresh visuals every few weeks, your email needs seasonal images, and Amazon needs its own compliant set.</p>
<p>Very few brands can afford to shoot all of that, every season, for every product. So they reuse the same five photos everywhere. That is what makes product pages feel flat and ads stop working: not bad photography, just not enough of it.</p>

<h2 id="where-ai-wins">Where AI product photography wins</h2>
<ul>
  <li><b>Lifestyle scenes.</b> Your serum on a marble bathroom shelf, your watch on a leather desk, your can in a summer cooler. AI is excellent at believable environments.</li>
  <li><b>Seasonal and campaign variations.</b> The same product, re-staged for spring, Black Friday or a launch, without booking anything.</li>
  <li><b>Ad testing volume.</b> When you need 20 visual angles to find the two that work, generating them is far cheaper than shooting them.</li>
  <li><b>Speed.</b> New scenes in days instead of weeks, which matters when a product is trending or a season is short.</li>
  <li><b>No samples to ship.</b> Clean photos or a 3D file are often enough.</li>
</ul>

<h2 id="where-shoots-win">Where a real photoshoot still wins</h2>
<ul>
  <li><b>Your main hero shot.</b> The image buyers use to judge quality should be a real, well lit photo of the real product.</li>
  <li><b>Texture and fit.</b> Fabric drape, cream consistency, the weight of metal. AI can approximate these, but buyers notice when it's wrong.</li>
  <li><b>People using the product on camera.</b> Real hands, real skin and real reactions still build more trust, especially in beauty and wellness.</li>
  <li><b>Regulated categories.</b> If the photo must be legally exact, such as some supplements or medical products, shoot it.</li>
</ul>

<div class="callout"><b>Rule of thumb:</b> if a buyer could feel misled when the product arrives, use a real photo. If the image is setting a mood or context, AI is usually fine.</div>

<h2 id="the-catch">The catch nobody mentions: accuracy</h2>
<p>The biggest risk with AI product images isn't that they look fake. It's that they look great and are slightly wrong. A label with warped letters, a logo that changed shape, a bottle that's taller than the real one, a gold finish that became brass. Buyers notice, and returns and bad reviews follow.</p>
<p>This is where most cheap AI image services fall down. The fix is simple but manual: every generated image gets checked against the real product and retouched by hand. Labels are replaced with the real artwork, colors are matched to the brand guide, and proportions are corrected. It is the slow part, and it's the part that makes the images usable.</p>

<h2 id="hybrid">The hybrid most growing brands should run</h2>
<ol class="steps-list">
  <li><b>Shoot a small core set once.</b> A clean hero, key angles and one or two detail shots per product. This is your source of truth.</li>
  <li><b>Use AI to multiply it.</b> Build lifestyle scenes, seasonal sets and ad visuals from those core photos.</li>
  <li><b>Retouch every AI image against the core set.</b> Nothing ships until the product matches.</li>
  <li><b>Test, then refresh.</b> Use ad results to see which scenes sell, and generate more of those.</li>
</ol>
<p>The result is a library that keeps growing every month, built on photos you can trust, without a new shoot every time marketing needs something fresh.</p>

<h2 id="checklist">Quick checklist before you use any AI product image</h2>
<ul class="check">
  <li>Is the label text exactly right, letter by letter?</li>
  <li>Does the logo match your brand file?</li>
  <li>Are the colors and finish true to the real product?</li>
  <li>Is the size believable next to the objects around it?</li>
  <li>Does it follow the platform's rules (for example, Amazon main images must be on pure white)?</li>
  <li>Would a buyer feel misled when the box arrives?</li>
</ul>
`,
  },
  {
    slug: 'meta-ads-creative-fatigue',
    date: '2026-12-18',
    read: 6,
    tag: 'Performance ads',
    service: ['performance-ad-creatives', 'performance ad creatives'],
    symbol: ['p-serum', 'st-cream'],
    title: 'Creative Fatigue on Meta Ads: How to Spot It and What to Test Next',
    h1: 'Creative fatigue on Meta ads: <em>how to spot it and fix it</em>',
    desc: 'How to tell if rising Meta ad costs are creative fatigue, the signs in Ads Manager, and a simple system for testing new hooks and angles before results drop.',
    excerpt: 'Costs creeping up on ads that used to work? It\'s often creative fatigue. Here are the signs, and a testing system that stays ahead of it.',
    body: `
<p class="lede">When an ad that used to work starts getting expensive, most founders blame the algorithm, the season or iOS. Sometimes they're right. But very often the cause is simpler: your audience has seen the same creative too many times, and they've stopped noticing it.</p>

<h2 id="what-it-is">What creative fatigue actually is</h2>
<p>Creative fatigue is what happens when the people you're targeting have seen an ad so often that it stops earning attention. Fewer people stop scrolling, fewer click, and Meta has to show it to more people to get the same result. Your cost per purchase rises even though nothing about your product, price or targeting changed.</p>
<p>It happens faster to smaller brands, because smaller audiences see the same ad more often.</p>

<h2 id="signs">The signs in Ads Manager</h2>
<p>No single number proves fatigue. Look for these moving together on the same ad over a couple of weeks:</p>
<ul>
  <li><b>Frequency climbing</b> while results drop.</li>
  <li><b>Click through rate falling</b> from where it was in the first week or two.</li>
  <li><b>Cost per result rising</b> with no change to budget, offer or audience.</li>
  <li><b>Thumb stop or hook rate dropping</b> on video ads, meaning fewer people watch past the first seconds.</li>
</ul>
<div class="callout"><b>Check first:</b> if every ad in the account got worse on the same day, it's more likely a tracking, landing page, stock or seasonal issue than fatigue. Fatigue shows up ad by ad, gradually.</div>

<h2 id="why-new-designs-fail">Why "make a new version" usually doesn't fix it</h2>
<p>The common response is to change the colors, swap the photo or rewrite a line. To the audience, it's still the same ad. Same promise, same angle, same reason to care. It gets a short bump, then fades again.</p>
<p>What actually resets attention is a <b>new angle</b>: a different reason for a different kind of buyer to stop. A skincare brand might have ads about the result, the ingredient, the routine, the founder story, a comparison with what buyers use now, and a review. Those are six different ads, not six versions of one.</p>

<h2 id="system">A simple testing system that stays ahead of fatigue</h2>
<ol class="steps-list">
  <li><b>Mine your angles.</b> Read your best reviews, your competitors' worst reviews and your customer emails. Write down every reason people buy and every worry they have. Each one is a possible angle.</li>
  <li><b>Write hooks before designing.</b> For each angle, write three opening lines or first frames. The hook is what gets tested, so decide it first.</li>
  <li><b>Test angles, not tweaks.</b> Launch a small batch of genuinely different angles, with a fair budget each, and give them enough time to get a read.</li>
  <li><b>Iterate on the winner.</b> Once an angle wins, make variations of it: new hooks, new visuals, new formats. This is where small changes do help.</li>
  <li><b>Refresh before you need to.</b> Keep a new batch in testing every one to two weeks, so a replacement is ready when the winner starts to tire.</li>
</ol>

<h2 id="not-ads">When the problem isn't the ad at all</h2>
<p>Fresh creative can't fix a weak offer or a confusing product page. If people click and then don't buy, the leak is after the ad. Before spending more on creative, check that your product page answers the basics above the fold on mobile: what it is, who it's for, why it's better, what it costs, and why they should trust you.</p>
<p>And if you don't yet have a clear offer, strong product pages and a defined audience, it's usually worth fixing those before scaling ad spend at all.</p>

<h2 id="checklist">Fatigue checklist</h2>
<ul class="check">
  <li>Is frequency rising on this ad while results fall?</li>
  <li>Has click through rate dropped from its first weeks?</li>
  <li>Did only this ad get worse, not the whole account?</li>
  <li>Do you have at least three genuinely different angles running?</li>
  <li>Is a new batch already in testing?</li>
  <li>Does your product page convert the clicks you do get?</li>
</ul>
`,
  },
  {
    slug: 'amazon-a-plus-content-guide',
    date: '2026-12-18',
    read: 7,
    tag: 'Amazon',
    service: ['amazon-a-plus-content', 'Amazon A+ content'],
    symbol: ['p-watch', 'st-navy'],
    title: 'Amazon A+ Content Guide: What to Put in Each Module (With a Template)',
    h1: 'Amazon A+ content: <em>what to put in each module</em>',
    desc: 'A practical Amazon A+ content guide for brand registered sellers: what each module should do, a simple layout template, and the mistakes that waste the space.',
    excerpt: 'Most A+ content is a pretty brochure nobody reads. Here is a module by module template built around the questions buyers actually ask.',
    body: `
<p class="lede">A+ content is one of the few places on Amazon where you control the story. Yet most brands use it like a brochure: big lifestyle banners, a slogan, a logo. It looks nice and answers nothing. Buyers who scroll that far are close to deciding, and they're looking for reasons to trust you.</p>

<h2 id="job">The job of A+ content</h2>
<p>By the time someone scrolls to your A+ section, they've already seen your title, price, main image and gallery. They're interested but not convinced. Your A+ content has one job: answer the questions and doubts that are still stopping them from buying.</p>
<p>The best source for those questions is your own reviews, and your competitors'. Three and four star reviews are gold: they tell you exactly what buyers wish they had known before ordering.</p>

<h2 id="template">A simple module by module template</h2>
<p>Amazon offers many module types, and Premium A+ adds more. You don't need all of them. This order works for most products:</p>
<ol class="steps-list">
  <li><b>Header: the main promise.</b> One clear image and one line that says what the product does better than the alternatives. Not a slogan, a benefit.</li>
  <li><b>Key benefits: three to four.</b> One benefit per tile, each with an image that shows it rather than tells it. Short headlines, one sentence each.</li>
  <li><b>How it works or how to use it.</b> Steps, routine or setup. This removes the "will I be able to use it?" doubt.</li>
  <li><b>Specs, sizes and what's included.</b> Dimensions next to a familiar object, materials, compatibility, what's in the box. The most common source of returns is buyers misjudging size or fit.</li>
  <li><b>Comparison chart.</b> Compare your own products to each other, which helps cross sell, or compare against the generic alternative.</li>
  <li><b>Proof and brand story.</b> Certifications you actually hold, guarantees, and who's behind the brand.</li>
</ol>

<div class="callout"><b>Tip:</b> design for mobile first. Most Amazon shoppers browse on their phones, where text inside images can become too small to read. Keep text in images large and short.</div>

<h2 id="mistakes">Mistakes that waste the space</h2>
<ul>
  <li><b>Lifestyle images with no information.</b> Beautiful, but they don't answer anything.</li>
  <li><b>Repeating the bullet points.</b> If the buyer already read it above, say something new.</li>
  <li><b>Tiny text in images.</b> Unreadable on a phone.</li>
  <li><b>Claims you can't back up.</b> Amazon's guidelines restrict things like unsupported claims, pricing, promotions and some comparisons. Content that breaks the rules can be rejected.</li>
  <li><b>Ignoring the main image.</b> A+ only helps once someone clicks. If your main image doesn't win the click in search, fix that first.</li>
</ul>

<h2 id="test">Test it, don't guess</h2>
<p>If your brand is eligible, Amazon's Manage Your Experiments tool lets you test different versions of A+ content and main images against each other. Even without it, you can compare unit session percentage (Amazon's conversion rate) for a few weeks before and after a change, keeping in mind that seasons and promotions affect it too.</p>

<h2 id="checklist">A+ content checklist</h2>
<ul class="check">
  <li>Does the first module state a clear benefit, not a slogan?</li>
  <li>Have you answered the top three doubts from your reviews?</li>
  <li>Are size, materials and what's included shown visually?</li>
  <li>Is every line of text readable on a phone?</li>
  <li>Does a comparison chart help buyers choose within your range?</li>
  <li>Is every claim something you can support?</li>
</ul>
`,
  },
];

/* ---------- SHELL ---------- */
function shell({ base, title, desc, url, schema, body, ogType = 'website' }) {
  const nav = `<a href="${base}#services">Services</a><a href="${base}#work">Work</a><a href="${base}#pricing">Pricing</a><a href="${base}#faq">FAQ</a><a href="${base}blog/">Blog</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#0d0e0b" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="BNC Productions" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,800;1,800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${base}styles.css" />
  <link rel="stylesheet" href="${base}theme.css" />
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="blog-page">
  <div class="grain" aria-hidden="true"></div>
  <div class="cursor" aria-hidden="true"><span></span></div>
  ${svgDefs}
  <div class="read-progress" aria-hidden="true"><span id="readBar"></span></div>
  <header class="hdr" id="hdr">
    <a class="logo" href="${base}" aria-label="BNC Productions home">BNC<span>PRODUCTIONS</span></a>
    <nav class="hdr__nav" aria-label="Main"><a href="${base}#demo">Demos</a><a href="${base}#work">Work</a><a href="${base}#services">Services</a><a href="${base}#pricing">Pricing</a><a href="${base}blog/" aria-current="page">Blog</a></nav>
    <a class="pill pill--white" href="${base}#audit">Start a project <i>↗</i></a>
    <button class="hdr__burger" id="hburger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
  </header>
  <div class="menu" id="hmenu"><a href="${base}#demo">Demos</a><a href="${base}#work">Work</a><a href="${base}#services">Services</a><a href="${base}#pricing">Pricing</a><a href="${base}blog/">Blog</a><a href="${base}#audit">Free audit</a></div>
  <main id="top">
${body}
  </main>
  <footer class="ftr">
    <div class="ftr__wrap ftr__top">
      <a class="logo" href="${base}">BNC<span>PRODUCTIONS</span></a>
      <nav class="ftr__nav"><a href="${base}ai-product-photography/">Product imagery</a><a href="${base}performance-ad-creatives/">Ad creatives</a><a href="${base}ai-video-commercials/">AI video</a><a href="${base}amazon-a-plus-content/">Amazon A+</a><a href="${base}ecommerce-website-cro/">Web &amp; CRO</a><a href="${base}creative-subscription/">Subscription</a><a href="${base}blog/">Blog</a></nav>
      <div class="ftr__contact"><a href="mailto:info@bncproductionz.com">info@bncproductionz.com</a><a href="https://wa.me/17473364515" target="_blank" rel="noopener">WhatsApp ↗</a><a href="https://www.linkedin.com/in/burhanbnc/" target="_blank" rel="noopener">LinkedIn ↗</a></div>
    </div>
    <div class="ftr__word" id="ftrWord" aria-hidden="true">BNC<em>productions</em></div>
    <div class="ftr__wrap ftr__bot"><span>© <span id="yr">2026</span> BNC Productions</span><button class="totop" id="toTop">Back to top ↑</button><span>Independent studio, working worldwide</span></div>
  </footer>
  <script src="${base}chrome.js" defer></script>
  <script src="${base}main.js" defer></script>
</body>
</html>
`;
}

const card = (p, base) => `<a class="pcard spot reveal" href="${base}${p.slug}/">
        <div class="pcard__img ${p.symbol[1]}"><svg><use href="#${p.symbol[0]}"/></svg><span class="chip">${esc(p.tag)}</span></div>
        <div class="pcard__body"><span class="pcard__meta">${fmt(p.date)} · ${p.read} min read</span><h3>${esc(p.title.split(':')[0])}</h3><p>${esc(p.excerpt)}</p><span class="tile__more">Read article</span></div>
      </a>`;

/* ---------- POST PAGES ---------- */
for (const p of posts) {
  const url = `${SITE}/blog/${p.slug}/`;
  const base = '../../';
  const toc = [...p.body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2]}</a>`).join('');
  const others = posts.filter(o => o !== p);
  const schema = [
    { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.date,
      mainEntityOfPage: url, author: { '@type': 'Organization', name: 'BNC Productions', url: SITE + '/' },
      publisher: { '@type': 'Organization', name: 'BNC Productions', url: SITE + '/' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + '/blog/' },
      { '@type': 'ListItem', position: 3, name: p.title, item: url }] },
  ];
  const body = `
    <article class="post">
      <header class="post__hero">
        <canvas class="hero__shader" id="shader" aria-hidden="true"></canvas>
        <div class="hero__vignette" aria-hidden="true"></div>
        <div class="container post__head">
          <nav class="crumbs reveal-up" aria-label="Breadcrumb"><a href="${base}">Home</a><span>/</span><a href="../">Blog</a><span>/</span><span aria-current="page">${esc(p.tag)}</span></nav>
          <h1 class="post__title" data-split>${p.h1}</h1>
          <p class="post__meta reveal-up" style="--d:.4s"><span>BNC Productions</span><span>${fmt(p.date)}</span><span>${p.read} min read</span></p>
        </div>
      </header>
      <div class="container post__wrap">
        <aside class="post__toc" aria-label="On this page"><p class="mono">On this page</p>${toc}</aside>
        <div class="prose">
${p.body}
          <div class="post-cta spot">
            <p class="mono kicker">( Free creative audit )</p>
            <h2>Want a second pair of eyes on yours?</h2>
            <p>Send your store or Amazon link. You'll get a short video with the 3 to 5 things we'd fix first, specific to your products. No call needed.</p>
            <div class="post-cta__btns"><a class="btn btn--accent magnetic" href="${base}#audit">Get a free creative audit <span class="arr">→</span></a><a class="btn btn--ghost magnetic" href="${base}${p.service[0]}/">See our ${p.service[1]}</a></div>
          </div>
        </div>
      </div>
    </article>
    <section class="container more-posts" aria-labelledby="more-h">
      <p class="mono kicker">( Keep reading )</p>
      <h2 id="more-h" class="h2 h2--sm">More from the blog</h2>
      <div class="pgrid">
      ${others.map(o => card(o, '../')).join('\n      ')}
      </div>
    </section>`;
  mkdirSync(new URL(`./blog/${p.slug}/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`./blog/${p.slug}/index.html`, import.meta.url),
    shell({ base, title: `${p.title} | BNC Productions`, desc: p.desc, url, schema, body, ogType: 'article' }));
}

/* ---------- BLOG INDEX ---------- */
{
  const url = `${SITE}/blog/`;
  const schema = { '@context': 'https://schema.org', '@type': 'Blog', name: 'BNC Productions Blog', url,
    blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}/`, datePublished: p.date })) };
  const body = `
    <section class="post__hero post__hero--index">
      <canvas class="hero__shader" id="shader" aria-hidden="true"></canvas>
      <div class="hero__vignette" aria-hidden="true"></div>
      <div class="container post__head">
        <p class="eyebrow reveal-up"><span class="dot"></span> The BNC Productions blog</p>
        <h1 class="post__title" data-split>Notes on creative that <em>actually sells.</em></h1>
        <p class="hero__sub reveal-up" style="--d:.4s">Practical guides on product photography, ad creative, Amazon listings and conversion, for ecommerce brands that want to grow without guessing.</p>
      </div>
    </section>
    <section class="container blog-list">
      <div class="pgrid pgrid--index">
      ${posts.map(p => card(p, '')).join('\n      ')}
      </div>
    </section>`;
  writeFileSync(new URL('./blog/index.html', import.meta.url),
    shell({ base: '../', title: 'Blog: Ecommerce Creative, Ads & Amazon Guides | BNC Productions', desc: 'Practical guides on AI product photography, Meta ad creative, Amazon A+ content and ecommerce conversion from BNC Productions.', url, schema, body }));
}

console.log('Built blog with', posts.length, 'posts; sitemap URLs:', writeSitemap());
