// Generates the six service pages from the data below.
// Run: node build-services.mjs   (output is committed, so Netlify needs no build step)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { writeSitemap } from './sitemap.mjs';

const SITE = 'https://www.bncproductions.com';
const WA = 'https://wa.me/17473364515';
const home = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const svgDefs = home.slice(home.indexOf('<!-- Reusable product renders'), home.indexOf('<!-- NAV -->'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const services = [
  {
    slug: 'ai-product-photography',
    name: 'AI product photography',
    nav: 'Product photography',
    title: 'AI Product Photography for Ecommerce Brands | BNC Productions',
    desc: 'AI product photography with human retouching: lifestyle scenes, seasonal sets, model shots and Amazon ready white backgrounds from one packshot. Free creative audit.',
    h1: 'AI product photography that looks <em>like a real shoot.</em>',
    sub: 'Send one clean product photo. Get back a full library of lifestyle scenes, seasonal sets and marketplace ready images, retouched by hand so your label, colors and proportions stay exactly right.',
    cards: [['p-perfume', 'st-ember', 'Lifestyle · 4:5', 'Scene 04'], ['p-serum', 'st-cream', 'PDP · 1:1', 'Hero'], ['p-watch', 'st-navy', 'Seasonal', 'Set 2']],
    insight: 'Most product pages don\'t lose sales because the product is wrong. They lose them because every photo shows the same angle on the same grey background, so the buyer can\'t picture it in their life. A new photoshoot for every season or campaign costs thousands and takes weeks. AI scenes fix the volume problem. Human retouching fixes the trust problem.',
    hl: ['trust', 'volume'],
    included: [
      ['Lifestyle scenes', 'Your product placed in kitchens, bathrooms, desks, gyms or outdoors, matched to who actually buys it.'],
      ['Seasonal and campaign sets', 'Holiday, summer, Black Friday or launch themes without booking a new shoot.'],
      ['Clean white backgrounds', 'Marketplace compliant packshots for Amazon, Walmart and Google Shopping.'],
      ['Model and in hand shots', 'Products shown in use, with diverse models, for beauty, jewelry, watches and wellness.'],
      ['Detail and texture close ups', 'Macro style shots that show finish, material and quality up close.'],
      ['Hand retouching on every image', 'Labels, logos, colors and reflections corrected so nothing looks generated.'],
    ],
    visual: 'scenes',
    forList: ['You have good products but the same few photos everywhere', 'You launch new SKUs or seasonal drops often', 'Shipping samples to a studio is slow or expensive', 'You sell on Shopify, Amazon or both'],
    notFor: ['Products that need a legally exact photo, such as some regulated medical items', 'Brands that only need one photo, once'],
    price: 'Included in every monthly plan, or quoted per set.',
    faq: [
      ['Will the AI change how my product looks?', 'Not in the final files. AI builds the scene, then we retouch the product by hand against your real photos so labels, logos, colors and shape match.'],
      ['What do you need from me?', 'One or two clean, well lit photos of each product from the angles you want shown. A 3D file works too.'],
      ['Can these be used on Amazon?', 'Lifestyle images can be used in the gallery and A+ content. Main images follow Amazon\'s white background rules.'],
      ['How many images do I get?', 'It depends on the plan. Most brands start with 10 to 30 scenes per product, then add sets each season.'],
    ],
  },
  {
    slug: 'performance-ad-creatives',
    name: 'Performance ad creatives',
    nav: 'Performance ads',
    title: 'Performance Ad Creative Agency for Meta & TikTok | BNC Productions',
    desc: 'Performance ad creatives for ecommerce brands: Meta and TikTok statics, carousels and short form ads built around testable hooks. Monthly batches, no lock in.',
    h1: 'Ad creatives built to <em>be tested,</em> not just posted.',
    sub: 'Statics, carousels and short form ads for Meta and TikTok, each built around a clear hook and angle, so you learn what sells instead of guessing.',
    cards: [['p-serum', 'st-cream', 'Feed · 4:5', 'Hook A'], ['p-perfume', 'st-ember', 'Reel · 9:16', 'Hook B'], ['p-can', 'st-sage', 'Story · 9:16', 'Hook C']],
    insight: 'When ad costs climb, most brands blame the algorithm. Usually it\'s creative fatigue. The same handful of ads run until the audience stops noticing them, and every sale gets more expensive. The fix isn\'t prettier ads. It\'s more angles, tested on purpose, with winners turned into new variations.',
    hl: ['fatigue.', 'angles,'],
    included: [
      ['Hook and angle strategy', 'Angles pulled from your reviews, competitors and best sellers, written before anything is designed.'],
      ['Static and carousel ads', 'Feed ready designs in 1:1, 4:5 and 9:16, with copy variations for each.'],
      ['Short form motion ads', 'Animated product ads and UGC style edits built for the first three seconds.'],
      ['Variation testing', 'Each winning ad gets new hooks, visuals and offers so you can scale what works.'],
      ['Platform ready exports', 'Correct safe zones, sizes and formats for Meta, TikTok and Pinterest.'],
      ['Monthly creative review', 'We look at what won, retire what didn\'t and plan the next batch around the data.'],
    ],
    visual: 'ads',
    forList: ['You already run Meta or TikTok ads', 'Your results drop after a few weeks on the same ads', 'Your team has no time to produce new creative weekly', 'You want strategy, not just design files'],
    notFor: ['Brands with no clear offer yet. Fix that first, and the audit will tell you', 'Anyone expecting ads to fix a weak product page'],
    price: 'Plans from $1,500 a month. Start with a $490 one week sprint.',
    faq: [
      ['Do you run the ads too?', 'We focus on creative and strategy. We work alongside your media buyer or in house team, and share notes on what to test.'],
      ['Should I be running ads yet?', 'Not always. If your offer, product pages or positioning are weak, more spend just costs more. The free audit tells you honestly.'],
      ['How many ads do I get?', 'From 12 assets a month on Starter to 45+ on Scale, across statics and video.'],
      ['How fast is delivery?', 'Most batches are delivered within 48 to 72 hours of the brief being agreed.'],
    ],
  },
  {
    slug: 'ai-video-commercials',
    name: 'AI video commercials',
    nav: 'AI video',
    title: 'AI Video Ads & Product Commercials for Ecommerce | BNC Productions',
    desc: 'AI video commercials for ecommerce brands: product reels, motion ads and UGC style spots with voiceover, edited for Meta, TikTok and YouTube. Free creative audit.',
    h1: 'Product videos that win <em>the first three seconds.</em>',
    sub: 'Product reels, motion ads and UGC style spots with voiceover, made with AI and edited by people who know what stops a scroll.',
    cards: [['p-buds', 'st-ink', 'Reel · 9:16', '0:15'], ['p-watch', 'st-navy', 'YouTube · 16:9', '0:30'], ['p-can', 'st-sage', 'TikTok · 9:16', '0:09']],
    insight: 'Video ads usually outperform statics, but most brands can\'t afford a video shoot every month. So they run one video until it dies. AI generated scenes, motion and voiceover make it possible to produce several versions a month. Human editing is what makes them feel real and keeps the hook tight.',
    hl: ['hook', 'one'],
    included: [
      ['Product reels', 'Short, punchy product showcases for Reels, TikTok and Shorts.'],
      ['Motion graphic ads', 'Animated benefits, offers and comparisons built from your product images.'],
      ['UGC style spots', 'Testimonial and unboxing style ads with AI voiceover or your own creators.'],
      ['Voiceover and captions', 'Natural AI voices in multiple languages, with on screen captions for silent viewing.'],
      ['Hook variations', 'Several openings for the same ad so you can test what stops the scroll.'],
      ['All formats', '9:16, 1:1, 4:5 and 16:9 cuts from one edit.'],
    ],
    visual: 'wave',
    forList: ['You run paid social and need video every month', 'You have product photos but no budget for shoots', 'You sell in more than one language or market'],
    notFor: ['Long brand films or TV commercials', 'Projects that need real actors on location'],
    price: 'Included in Growth and Scale plans, or quoted per video.',
    faq: [
      ['Will it be obvious the video is AI?', 'We use AI for scenes, motion and voice, then edit by hand. The goal is ads that look native to the feed, not like a tech demo.'],
      ['Can you use my own footage or creators?', 'Yes. We often mix creator clips with product motion and AI scenes.'],
      ['Which languages can the voiceover be in?', 'Most major languages, including English, Spanish, French, German and Arabic.'],
      ['How long are the videos?', 'Usually 6 to 30 seconds for ads. Longer product explainers can be quoted.'],
    ],
  },
  {
    slug: 'amazon-a-plus-content',
    name: 'Amazon A+ content & listings',
    nav: 'Amazon A+',
    title: 'Amazon A+ Content, Main Images & Listing Design | BNC Productions',
    desc: 'Amazon A+ content design, main images, infographics and Brand Store design for brand registered sellers. Built to raise click through and conversion. Free audit.',
    h1: 'Amazon listings that win <em>the click and the cart.</em>',
    sub: 'Main images, infographics, A+ modules and Brand Stores that answer buyer questions before they ask, designed within Amazon\'s rules.',
    cards: [['p-buds', 'st-cream', 'Main image', 'White BG'], ['p-serum', 'st-sand', 'A+ module', 'Premium'], ['p-watch', 'st-navy', 'Infographic', 'Slot 3']],
    insight: 'On Amazon, your images do the selling. Shoppers scan the main image in search, then decide in seconds from the gallery. Listings with plain text descriptions, too few images or vague infographics quietly lose to competitors with the same product. The fix is visual: clearer benefits, sizes, comparisons and proof.',
    hl: ['images', 'visual:'],
    included: [
      ['Main image optimization', 'Compliant white background images designed to stand out in search results.'],
      ['Gallery and infographics', 'Benefits, dimensions, materials and comparisons, one idea per image.'],
      ['A+ and Premium A+ content', 'Module layouts and copy that answer the questions in your reviews.'],
      ['Brand Story and Brand Store', 'Cross sell your catalog and build brand trust inside Amazon.'],
      ['Review driven copy', 'We mine your reviews and competitors\' for the objections to answer.'],
      ['Split test support', 'Image variations ready for Manage Your Experiments.'],
    ],
    visual: 'aplus',
    forList: ['Brand registered sellers with 5 or more ASINs', 'Listings with good reviews but weak conversion', 'Brands launching new products on Amazon'],
    notFor: ['Sellers without Brand Registry, since A+ needs it', 'Anyone looking for PPC management only'],
    price: 'Included in the Scale plan, or quoted per ASIN.',
    faq: [
      ['Do you follow Amazon\'s image rules?', 'Yes. Main images use pure white backgrounds and show only the product, and we flag anything that could get a listing suppressed.'],
      ['Do I need Brand Registry?', 'For A+ content and Brand Stores, yes. Main and gallery images do not need it.'],
      ['Do you upload the content?', 'We can upload with user access to Seller Central, or deliver upload ready files.'],
      ['Do you take a percentage of sales?', 'No. Flat fees only.'],
    ],
  },
  {
    slug: 'ecommerce-website-cro',
    name: 'Ecommerce web design & CRO',
    nav: 'Web & CRO',
    title: 'Shopify Website Design & Conversion Rate Optimization | BNC Productions',
    desc: 'Ecommerce website design and conversion optimization for Shopify brands: product pages, landing pages and store design that turn paid clicks into orders.',
    h1: 'Turn paid clicks into <em>actual orders.</em>',
    sub: 'Shopify product pages, landing pages and store design built around one goal: helping the visitor you paid for decide to buy.',
    cards: [['p-serum', 'st-cream', 'Product page', 'Mobile'], ['p-perfume', 'st-ember', 'Landing page', 'Offer'], ['p-can', 'st-sage', 'Collection', 'Grid']],
    insight: 'Sending ad traffic to a weak product page is like paying for footfall and locking the door. Buyers leave when they can\'t quickly see what it is, why it\'s better, how it fits their life and why they should trust you. Most of those fixes are above the fold on mobile, and most of them are cheap.',
    hl: ['above', 'mobile,'],
    included: [
      ['Product page redesign', 'Gallery order, benefits, sizing, reviews and guarantees arranged the way buyers decide.'],
      ['Ad landing pages', 'Dedicated pages that match the promise in your ad, so the click keeps its momentum.'],
      ['Store and collection design', 'Navigation and collections that make browsing on mobile effortless.'],
      ['Conversion audit', 'A prioritized list of the leaks costing you the most, with fixes.'],
      ['Speed and mobile fixes', 'Images, apps and layout cleaned up for fast mobile loading.'],
      ['Email capture', 'Popups and offers that grow your list without hurting the experience.'],
    ],
    visual: 'cro',
    forList: ['Shopify brands sending paid traffic to the store', 'Stores with traffic but low conversion', 'Brands launching a new product or offer'],
    notFor: ['Large custom builds or marketplace platforms', 'Stores with no traffic yet, where the problem is reach'],
    price: 'Product page redesigns are included in Growth and Scale. Full builds are quoted.',
    faq: [
      ['Do you only work with Shopify?', 'Shopify is our focus. We also work on WooCommerce and Webflow landing pages.'],
      ['Will you change my whole theme?', 'Usually not. Most gains come from targeted changes to product pages and landing pages.'],
      ['How do we know it worked?', 'We compare conversion rate, add to cart rate and revenue per visitor before and after, or run A/B tests where traffic allows.'],
      ['Do you build new stores?', 'Yes, quoted as a project. Many brands start with a product page redesign first.'],
    ],
  },
  {
    slug: 'creative-subscription',
    name: 'Monthly creative subscriptions',
    nav: 'Creative subscription',
    title: 'Monthly Creative Subscription for Ecommerce Brands | BNC Productions',
    desc: 'A monthly creative subscription for ecommerce brands: a dedicated pod producing ads, product scenes and video every week. Month to month, no annual lock in.',
    h1: 'A creative team <em>on tap,</em> every month.',
    sub: 'A dedicated pod producing ads, product scenes, video and page updates every week, on a rolling monthly plan. No hiring, no annual contract.',
    cards: [['p-watch', 'st-navy', 'Week 1', '8 assets'], ['p-perfume', 'st-ember', 'Week 2', '6 assets'], ['p-buds', 'st-ink', 'Week 3', '11 assets']],
    insight: 'Hiring an in house designer, editor and strategist costs far more than most growing brands can justify. Generic unlimited design services are cheap, but they don\'t know your category or your ads. A dedicated ecommerce pod sits in between: the same team every month, a testing plan, and fresh creative every week.',
    hl: ['same', 'every'],
    included: [
      ['Dedicated creative pod', 'The same art director and designers every month, so nothing gets lost in briefs.'],
      ['Weekly delivery', 'New batches every one to two weeks, with 48 to 72 hour turnaround.'],
      ['Ads, scenes and video', 'Everything on this site, pulled from one monthly plan.'],
      ['Testing roadmap', 'A clear plan of what we test each month, and why.'],
      ['Shared review board', 'Every request, draft and final file in one place.'],
      ['Month to month', 'Cancel with 14 days notice. No platform fees, no annual minimum.'],
    ],
    visual: 'weeks',
    forList: ['Brands that need fresh creative every week', 'Teams without an in house designer or editor', 'Brands tired of re briefing a new freelancer each time'],
    notFor: ['One off projects, which we quote separately', 'Brands that need fewer than 10 assets a month'],
    price: 'Starter $1,500, Growth $2,500, Scale $4,000 a month.',
    faq: [
      ['Is it really unlimited?', 'No, and we think unlimited plans cause slow, rushed work. Each plan has a clear monthly asset count so quality stays high.'],
      ['Can I change plans?', 'Yes, move up or down at the start of any month.'],
      ['What if I don\'t use all my assets?', 'Unused assets do not roll over, but we plan each month with you so that rarely happens.'],
      ['Who owns the work?', 'You do. Full rights and editable source files once each month is paid.'],
    ],
  },
];

const visuals = {
  scenes: `<div class="scenes scenes--big" aria-hidden="true"><div class="scene st-ember"><svg><use href="#p-perfume"/></svg></div><div class="scene st-sand"><svg><use href="#p-perfume"/></svg></div><div class="scene st-ink"><svg><use href="#p-perfume"/></svg></div><div class="scene st-sage"><svg><use href="#p-perfume"/></svg></div></div>`,
  ads: `<div class="ads" aria-hidden="true"><div class="ad"><b>Hook A</b><span>“Your skin, at 7am.”</span><i style="--w:72%"></i></div><div class="ad"><b>Hook B</b><span>“Dermatologists asked us…”</span><i style="--w:91%"></i></div><div class="ad"><b>Hook C</b><span>“3 drops. 14 days.”</span><i style="--w:58%"></i></div><div class="ad"><b>Hook D</b><span>“Why we removed fragrance.”</span><i style="--w:66%"></i></div></div>`,
  wave: `<div class="wave wave--big" aria-hidden="true">${'<span></span>'.repeat(28)}</div>`,
  aplus: `<div class="aplus aplus--big" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
  cro: `<div class="pdp" aria-hidden="true"><div class="pdp__img st-cream"><svg><use href="#p-serum"/></svg></div><div class="pdp__info"><b>Lumi Vitamin C Serum</b><span class="pdp__stars">★★★★★ <small>Reviews</small></span><span class="pdp__line"></span><span class="pdp__line pdp__line--s"></span><div class="cro"><span>Add to cart</span><b>+</b></div></div></div>`,
  weeks: `<div class="weeks" aria-hidden="true">${['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((w, i) => `<div class="week"><span>${w}</span><i style="--w:${[60, 85, 45, 75][i]}%"></i></div>`).join('')}</div>`,
};

const navLinks = `<a href="../#services">Services</a><a href="../#work">Work</a><a href="../#process">Process</a><a href="../#pricing">Pricing</a><a href="../#faq">FAQ</a><a href="../blog/">Blog</a>`;
const footerServices = services.map(s => `<a href="../${s.slug}/">${s.nav}</a>`).join('');

function page(s) {
  const url = `${SITE}/${s.slug}/`;
  const others = services.filter(o => o !== s);
  const plainH1 = s.h1.replace(/<[^>]+>/g, '');
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.desc, url,
      provider: { '@type': 'ProfessionalService', name: 'BNC Productions', url: SITE + '/' }, areaServed: ['US', 'GB', 'CA', 'AU', 'EU'] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: s.name, item: url }] },
  ];
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(s.title)}</title>
  <meta name="description" content="${esc(s.desc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${url}" />
  <meta name="theme-color" content="#0d0e0b" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="BNC Productions" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${esc(s.title)}" />
  <meta property="og:description" content="${esc(s.desc)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="../favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,800;1,800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../styles.css" />
  <link rel="stylesheet" href="../theme.css" />
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body class="svc-page">
  <div class="grain" aria-hidden="true"></div>
  <div class="cursor" aria-hidden="true"><span></span></div>
  ${svgDefs}
  <header class="hdr" id="hdr">
    <a class="logo" href="../" aria-label="BNC Productions home">BNC<span>PRODUCTIONS</span></a>
    <nav class="hdr__nav" aria-label="Main"><a href="../#demo">Demos</a><a href="../#work">Work</a><a href="../#services" aria-current="page">Services</a><a href="../#pricing">Pricing</a><a href="../blog/">Blog</a></nav>
    <a class="pill pill--white" href="#audit">Start a project <i>↗</i></a>
    <button class="hdr__burger" id="hburger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
  </header>
  <div class="menu" id="hmenu"><a href="../#demo">Demos</a><a href="../#work">Work</a><a href="../#services">Services</a><a href="../#pricing">Pricing</a><a href="../blog/">Blog</a><a href="#audit">Free audit</a></div>

  <main id="top">
    <section class="hero hero--svc" aria-label="Intro">
      <canvas class="hero__shader" id="shader" aria-hidden="true"></canvas>
      <div class="hero__vignette" aria-hidden="true"></div>
      <div class="hero__inner">
        <nav class="crumbs reveal-up" aria-label="Breadcrumb"><a href="../">Home</a><span>/</span><a href="../#services">Services</a><span>/</span><span aria-current="page">${esc(s.name)}</span></nav>
        <h1 class="hero__title" data-split>${s.h1}</h1>
        <p class="hero__sub reveal-up" style="--d:.5s">${s.sub}</p>
        <div class="hero__ctas reveal-up" style="--d:.65s">
          <a class="btn btn--accent magnetic" href="#audit">Get a free creative audit <span class="arr">→</span></a>
          <a class="btn btn--ghost magnetic" href="#included">What's included</a>
        </div>
      </div>
      <div class="hero__float" aria-hidden="true">
        ${s.cards.map(([sym, st, a, b], i) => `<div class="fcard fcard--${'abc'[i]}" data-depth="${[0.06, 0.1, 0.04][i]}"><div class="fcard__stage ${st}"><svg><use href="#${sym}"/></svg></div><div class="fcard__meta"><span>${a}</span><b>${b}</b></div></div>`).join('\n        ')}
      </div>
    </section>

    <section class="statement container" aria-label="Why it matters">
      <p class="mono kicker">( What we noticed )</p>
      <p class="statement__text" data-words data-hl="${esc(s.hl.join('|'))}">${s.insight}</p>
    </section>

    <section class="container svc-inc" id="included" aria-labelledby="inc-h">
      <div class="svc-inc__head">
        <div class="section-head">
          <p class="mono kicker">( What's included )</p>
          <h2 id="inc-h" class="h2" data-split>What you <em>get.</em></h2>
        </div>
        <div class="svc-visual tile spot reveal">${visuals[s.visual]}</div>
      </div>
      <div class="inc-grid">
        ${s.included.map(([t, d], i) => `<article class="inc spot reveal" style="--d:${(i % 3) * 0.08}s"><span class="tag">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></article>`).join('\n        ')}
      </div>
    </section>

    <section class="container fit" aria-labelledby="fit-h">
      <div class="section-head">
        <p class="mono kicker">( Is it a fit? )</p>
        <h2 id="fit-h" class="h2" data-split>Who this is for, <em>and who it isn't.</em></h2>
      </div>
      <div class="fit__grid">
        <div class="fit__col fit__col--yes reveal"><h3>A good fit if</h3><ul class="ticks">${s.forList.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <div class="fit__col fit__col--no reveal"><h3>Probably not if</h3><ul class="crosses">${s.notFor.map(x => `<li>${x}</li>`).join('')}</ul></div>
      </div>
    </section>

    <section class="container svc-steps" aria-labelledby="steps-h">
      <div class="section-head">
        <p class="mono kicker">( How it works )</p>
        <h2 id="steps-h" class="h2" data-split>Four steps. <em>No guesswork.</em></h2>
      </div>
      <ol class="hsteps">
        <li class="reveal"><span>01</span><h3>Free audit</h3><p>A short video with the 3 to 5 things we'd fix first.</p></li>
        <li class="reveal" style="--d:.08s"><span>02</span><h3>Brief</h3><p>Angles, audiences and scenes agreed before production.</p></li>
        <li class="reveal" style="--d:.16s"><span>03</span><h3>Produce</h3><p>AI for volume, art direction for accuracy and taste.</p></li>
        <li class="reveal" style="--d:.24s"><span>04</span><h3>Improve</h3><p>We keep what wins and build the next batch on it.</p></li>
      </ol>
      <div class="sprint sprint--slim reveal spot">
        <div><span class="tag tag--hot">Pricing</span><h3>${s.price}</h3><p>Month to month, no annual lock in, cancel with 14 days notice.</p></div>
        <div class="sprint__price"><a href="../#pricing" class="btn btn--ghost magnetic">See all plans</a><a href="#audit" class="btn btn--accent magnetic">Get a free audit</a></div>
      </div>
    </section>

    <section class="faq container" aria-labelledby="faq-h">
      <div class="section-head">
        <p class="mono kicker">( FAQ )</p>
        <h2 id="faq-h" class="h2" data-split>Common <em>questions.</em></h2>
      </div>
      <div class="faq__list">
        ${s.faq.map(([q, a]) => `<details class="reveal"><summary>${q}</summary><p>${a}</p></details>`).join('\n        ')}
      </div>
    </section>

    <section class="container related" aria-labelledby="rel-h">
      <p class="mono kicker">( Works well with )</p>
      <h2 id="rel-h" class="h2 h2--sm">Other services</h2>
      <div class="rel-grid">
        ${others.map(o => `<a class="rel spot" href="../${o.slug}/"><span>${esc(o.name)}</span><b>→</b></a>`).join('\n        ')}
      </div>
    </section>

    <section class="audit" id="audit" aria-labelledby="audit-h">
      <div class="audit__glow" aria-hidden="true"></div>
      <div class="container audit__grid">
        <div class="audit__copy">
          <p class="mono kicker">( Free creative audit )</p>
          <h2 id="audit-h" class="display" data-split>See what we'd <em>fix first.</em></h2>
          <p class="lead">Send your store or Amazon link. Within 48 hours you'll get a short video walkthrough with the 3 to 5 changes we'd make first.</p>
          <ul class="ticks"><li>Personal review, not an automated report</li><li>Specific to your products and category</li><li>No call required, no obligation</li></ul>
        </div>
        <form class="aform reveal" id="auditForm" name="creative-audit" method="POST" data-netlify="true" netlify-honeypot="_honey" action="/thanks.html">
          <input type="hidden" name="form-name" value="creative-audit" />
          <input type="hidden" name="source_page" value="${s.slug}" />
          <p class="hp"><label>Leave empty <input name="_honey" /></label></p>
          <div class="field"><input id="f-name" name="name" required placeholder=" " autocomplete="name" /><label for="f-name">Your name</label></div>
          <div class="field"><input id="f-email" name="email" type="email" required placeholder=" " autocomplete="email" /><label for="f-email">Work email</label></div>
          <div class="field"><input id="f-url" name="website" required placeholder=" " inputmode="url" /><label for="f-url">Store or Amazon link</label></div>
          <input type="hidden" name="need" value="${esc(s.name)}" />
          <div class="field field--select">
            <select id="f-spend" name="ad_spend" required>
              <option value="" disabled selected></option>
              <option>Not running ads yet</option><option>Under $5k a month</option><option>$5k to $20k a month</option><option>$20k to $100k a month</option><option>$100k+ a month</option>
            </select>
            <label for="f-spend">Monthly ad spend</label>
          </div>
          <button class="btn btn--accent btn--block magnetic" type="submit">Get my free audit <span class="arr">→</span></button>
          <p class="aform__fine">Or message us on <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a>.</p>
        </form>
      </div>
    </section>
  </main>

  <footer class="ftr">
    <div class="ftr__wrap ftr__top">
      <a class="logo" href="../">BNC<span>PRODUCTIONS</span></a>
      <nav class="ftr__nav"><a href="../ai-product-photography/">Product imagery</a><a href="../performance-ad-creatives/">Ad creatives</a><a href="../ai-video-commercials/">AI video</a><a href="../amazon-a-plus-content/">Amazon A+</a><a href="../ecommerce-website-cro/">Web &amp; CRO</a><a href="../creative-subscription/">Subscription</a><a href="../blog/">Blog</a></nav>
      <div class="ftr__contact"><a href="mailto:info@bncproductionz.com">info@bncproductionz.com</a><a href="https://wa.me/17473364515" target="_blank" rel="noopener">WhatsApp ↗</a><a href="https://www.linkedin.com/in/burhanbnc/" target="_blank" rel="noopener">LinkedIn ↗</a></div>
    </div>
    <div class="ftr__word" id="ftrWord" aria-hidden="true">BNC<em>productions</em></div>
    <div class="ftr__wrap ftr__bot"><span>© <span id="yr">2026</span> BNC Productions</span><button class="totop" id="toTop">Back to top ↑</button><span>Independent studio, working worldwide</span></div>
  </footer>
  <script src="../chrome.js" defer></script>
  <script src="../main.js" defer></script>
</body>
</html>
`;
}

for (const s of services) {
  mkdirSync(new URL(`./${s.slug}/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`./${s.slug}/index.html`, import.meta.url), page(s));
}

writeSitemap();
console.log('Built', services.length, 'service pages');
