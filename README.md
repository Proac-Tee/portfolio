# babatundetaiwo.com

My portfolio, v5 "man page": a minimal, writing-first site, set like a Unix manual page. Astro 7, Tailwind 4, Markdoc and Keystatic, hosted on Cloudflare.
The design lives in Paper: file "Babatunde Taiwo – portfolio", page "v5 – Man page".

## Run it

```bash
pnpm install
pnpm dev
```

Site: http://localhost:4321 · Editor: http://localhost:4321/keystatic

`pnpm check` type-checks the site. `pnpm build` writes it to `dist/`.

## Edit content

Everything you can see is edited in Keystatic.

| In Keystatic | What it changes |
|---|---|
| **Site** | Name, tagline, the home statement, description, what you're learning, the BUGS note, email and links, CV, About, contact page |
| **Now** | The `/now` page. Change the date when you update it. |
| **Posts** | The blog at `/writing`. New posts start as drafts: drafts show only while you run the site locally, so untick *Draft* to publish. Pick a series and a number to make a post an episode. |
| **Series** | A series of posts, such as *Go from zero* at `/go`. List the planned episodes by number and title. An episode links once a published post has that number. |
| **Projects** | One entry per project, each with a page at `/work/<slug>`. "Show on home page" puts it in the home list. |
| **Roles** | The HISTORY section on About. |

Every section of a project page is optional. Leave a section empty and it doesn't appear.

**Code in posts:** use a fenced block with a language (` ```go `). Shell blocks (`sh`, `bash`, `console`) show as a terminal: lines that start with `$ ` get the orange prompt, and the rest reads as output.

**Schematics** are SVGs in `public/images/schematics/`. Keep the class names (`box`, `core`, `main`, `side`, `trace`…) so they pick up the site colours.

**CV:** remove your phone number before uploading the PDF.

Content is saved in `src/content/` (YAML and Markdoc). Images go to `public/images/`.

## Contact form

`/contact` sends messages through [Resend](https://resend.com). Copy `.env.example` to `.env` and set `RESEND_API_KEY`. To send from your own address, verify `babatundetaiwo.com` in Resend and set `CONTACT_FROM`. Until a key is set, the form points visitors to your email.

## Deploy to Cloudflare

Every page is prerendered except `/contact` and `/keystatic`, which run as a Cloudflare Worker (`@astrojs/cloudflare`), named `babatunde-portfolio`.

- **By hand:** `pnpm build && npx wrangler deploy`. Run `npx wrangler login` once first.
- **On every push (needed for GitHub mode):** in the Cloudflare dashboard, open the Worker, then *Settings → Build*, and connect `Proac-Tee/portfolio`, branch `main`. Build command `pnpm build`, deploy command `npx wrangler deploy`.

Secrets go on the Worker (*Settings → Variables and secrets*, or `npx wrangler secret put NAME`). The site reads them through `astro:env`:

| Secret | For |
|---|---|
| `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` | the contact form |
| `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` | editing the live site |

`PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` is not a secret. It's read at build time, so add it under *Settings → Build → Variables*.

When you add your domain, attach `babatundetaiwo.com` and `www.babatundetaiwo.com` to the Worker under *Settings → Domains & Routes*.

## Search engines

- Every page has a title, a description, one canonical URL (no trailing slash) and a social card. The default card is `public/og.png`, designed in Paper ("Social card – default"). A post with a cover image uses the cover instead.
- Structured data (schema.org) in `src/lib/seo.ts`: you as a Person on every page, plus WebSite (home), ProfilePage (About), Blog (Writing), CollectionPage (Work), CreativeWorkSeries (Go), a CreativeWork per project and a BlogPosting per post, with breadcrumbs.
- What Google reads about you that isn't on the page (job title, education, companies) is in Keystatic → Site settings, at the bottom.
- `/sitemap-index.xml` dates posts (Updated, else Published) and `/now`. `/robots.txt` and `/rss.xml` are built with the site. Drafts never reach any of them.
- When you change a published post, set its *Updated* date in Keystatic.
- The old site's addresses (`/project/…`, `/blog`, `/resume`) redirect to the new pages (`public/_redirects`).
- The `workers.dev` address and the editor (`/keystatic`) answer with `noindex`.
- After the domain is live: add the site in Google Search Console and Bing Webmaster Tools, and submit `https://www.babatundetaiwo.com/sitemap-index.xml`.

## Edit from anywhere (GitHub mode)

The live site's editor at `/keystatic` saves to GitHub: each save is a commit to `main`, and Cloudflare rebuilds the site. `pnpm dev` still writes local files.

One-time setup:

1. Create the Keystatic GitHub app from your machine. GitHub only allows this from `pnpm dev`:
   ```bash
   PUBLIC_KEYSTATIC_STORAGE=github pnpm dev
   ```
   Open http://127.0.0.1:4321/keystatic/setup. Set *Deployed App URL* to the live address (the `workers.dev` one for now), leave the organization blank, and choose *Create GitHub App*. Install it on `Proac-Tee/portfolio` only. Keystatic creates `.env` (ignored by git) and writes the app's values into it.
2. On github.com, check the app's callback URL is the live one, and add the domain's later:
   `https://<worker>.workers.dev/api/keystatic/github/oauth/callback`
3. Copy the three secrets from `.env` to the Worker, and the slug to the build variables (see "Deploy to Cloudflare").
4. Connect the repo to Cloudflare so each save redeploys.

## Code map

- `keystatic.config.ts`: the editor's schema
- `src/content.config.ts`: the same content as Astro collections, which the pages read
- `src/lib/content.ts`: posts, series, projects and roles for pages, plus date helpers
- `src/lib/highlight.ts` + `src/components/CodeBlock.astro`: Shiki with the site's own theme, wired to Markdoc in `markdoc.config.mjs`
- `src/styles/global.css`: tokens (`paper`, `code`, `rule`, `meta`, `body`, `ink`, `cursor`), the 200px name lane (`man`, `man-name`), `prose` and `code`
- `src/components/ManSection.astro`: one man page section (NAME, DESCRIPTION…)
- `src/pages/`: home, `go/`, `writing/`, `work/`, `about`, `now`, `contact`, `rss.xml`, `404`
- `src/actions/index.ts`: contact form (Astro Action → Resend), works without JavaScript
