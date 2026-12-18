# BNC Productions website

Static site for www.bncproductions.com, the AI powered creative agency for ecommerce brands. No build step and no libraries: `index.html`, `styles.css`, `main.js`.

## Deploy (Netlify)
Create a new Netlify site from this repo with **Base directory** set to `bncproductions`. Add the domain bncproductions.com, then point bncproductionz.com to it with a 301 redirect after migration.

## Leads
The audit form is a Netlify Form named `creative-audit`. Turn on form detection, then add an email notification in Site configuration > Forms. Visitors without JavaScript land on `thanks.html`.

## Service pages
Six pages live in their own folders (for example `ai-product-photography/`). Their copy is in `build-services.mjs`: edit the text there, run `node build-services.mjs`, and commit the result. It also rewrites `sitemap.xml`. Netlify needs no build step.

## Blog
Posts live in `blog/<slug>/`. Their text is in `build-blog.mjs`: add or edit a post there, run `node build-blog.mjs`, and commit the result. The sitemap updates itself.

## Notes
- Product visuals are SVG concept renders, labelled "Concept" on the site. Swap in real client work as it comes in.
- Pricing, WhatsApp number and copy live in `index.html`.
