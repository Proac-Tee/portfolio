# babatundetaiwo.com

My portfolio, v3 "circuit board". Astro 7, Tailwind 4, and Keystatic as the CMS.
The design lives in Paper: file "Babatunde Taiwo – portfolio", page "v3 – Circuit board".

## Run it

```bash
pnpm install
pnpm dev
```

Site: http://localhost:4321 · Editor: http://localhost:4321/keystatic

## Edit content

Everything you can see is edited in Keystatic. You never need to touch the code.

| In Keystatic | What it changes |
|---|---|
| **Site settings** | Name, intro, availability light, email and links, CV file, home test points, About, contact headline |
| **Projects** | One entry per project. Each gets a page at `/work/<slug>`. "Show on home page" puts it in the home list. "Order" sets U1, U2… |
| **Roles** | The career trace on the home page. Order oldest first. Tick "Current role" for the lit via. |
| **Posts** | The blog at `/writing`. Write in the editor (headings, links, images, code). New posts start as drafts: drafts show only while you run the site locally, so untick *Draft* to publish. The three newest posts appear on the home page. |

Every section of a project page is optional. Leave a section empty and it doesn't appear.

**Schematics** are drawn per project as SVG. Copy `public/images/schematics/pdf2qa.svg`, keep the class names (`box`, `core`, `main`, `side`, `trace`…) so it picks up the site colours and animates, then upload it in the project's "Schematic" field.

**CV:** remove your phone number before uploading the PDF.

## Contact form

`/contact` sends messages to your inbox through [Resend](https://resend.com). Copy `.env.example` to `.env` and set `RESEND_API_KEY` (and on your host's environment when you deploy). To send from your own address, verify `babatundetaiwo.com` in Resend and set `CONTACT_FROM`. Until a key is set, the form says it isn't connected and points visitors to your email. The page heading and intro are in Site settings.

Content is saved as YAML in `src/content/`. Images go to `public/images/`.

## Edit from anywhere (GitHub mode)

Local mode writes files on your machine. To edit the live site from a browser:

1. Push this repo to GitHub.
2. In `keystatic.config.ts`, set `storage: { kind: 'github', repo: 'Proac-Tee/<repo>' }`.
3. Deploy, open `/keystatic` on the live site, and follow the prompt to create the Keystatic GitHub app. It adds `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET` to your host's environment.

Each save becomes a commit, and the host rebuilds the site.

## Deploy

Pages are prerendered. Only `/keystatic` runs on the server, so the site needs an adapter. It uses `@astrojs/node` for now; swap it in `astro.config.mjs` for the host's adapter (`@astrojs/cloudflare`, `@astrojs/vercel` or `@astrojs/netlify`).

## Code map

- `keystatic.config.ts`: the CMS schema
- `src/lib/content.ts`: reads content for pages
- `src/styles/global.css`: tokens (`mask`, `raised`, `copper`, `trace`, `silk`, `silk-dim`, `gold`) and utilities (`page`, `display`, `label`, `link`, `link-gold`, `led`, `btn`, `prose-board`)
- `src/components/BoardTraces.astro`: routes the hero traces to the test-point pads at any screen size
- `src/scripts/motion.ts`: GSAP motion ("the board powers on"), ScrollSmoother on mouse/trackpad only, all of it off under `prefers-reduced-motion`
- `src/pages/writing/`: blog index and posts (Markdoc, rendered from Keystatic)
- `src/pages/contact.astro` + `src/actions/index.ts`: contact form (Astro Action → Resend), works without JavaScript
