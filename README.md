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

Every page is prerendered except `/contact` and `/keystatic`, which run as a Cloudflare Worker (`@astrojs/cloudflare`).

1. In Cloudflare, create a Workers project from this GitHub repo. Build command `pnpm build`.
2. Add the secrets `RESEND_API_KEY`, `CONTACT_TO` and `CONTACT_FROM` to the Worker. The site reads them through `astro:env`, so they work on Cloudflare and locally.
3. Point `babatundetaiwo.com` at the Worker.

`/rss.xml` and `/sitemap-index.xml` are built with the site.

## Search engines

- Every page has a title, a description, one canonical URL (no trailing slash) and a social card. The default card is `public/og.png`, designed in Paper ("Social card – default"). A post with a cover image uses the cover instead.
- Structured data (schema.org) in `src/lib/seo.ts`: you as a Person on every page, the site on home, a ProfilePage on About, and a BlogPosting with breadcrumbs on each post.
- `/sitemap-index.xml`, `/robots.txt` and `/rss.xml` are built with the site. Drafts never reach them.
- When you change a published post, set its *Updated* date in Keystatic. Search engines read it.
- The `workers.dev` address answers with `noindex`, so only the real domain gets indexed. Nothing to undo when you add the domain.

## Edit from anywhere (GitHub mode)

Local mode writes files on your machine. To edit the live site from a browser:

1. In `keystatic.config.ts`, set `storage: { kind: 'github', repo: 'Proac-Tee/portfolio' }`.
2. Deploy, open `/keystatic` on the live site, and follow the prompt to create the Keystatic GitHub app. Add `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET` to the Worker.

Each save becomes a commit, and Cloudflare rebuilds the site.

## Code map

- `keystatic.config.ts`: the editor's schema
- `src/content.config.ts`: the same content as Astro collections, which the pages read
- `src/lib/content.ts`: posts, series, projects and roles for pages, plus date helpers
- `src/lib/highlight.ts` + `src/components/CodeBlock.astro`: Shiki with the site's own theme, wired to Markdoc in `markdoc.config.mjs`
- `src/styles/global.css`: tokens (`paper`, `code`, `rule`, `meta`, `body`, `ink`, `cursor`), the 200px name lane (`man`, `man-name`), `prose` and `code`
- `src/components/ManSection.astro`: one man page section (NAME, DESCRIPTION…)
- `src/pages/`: home, `go/`, `writing/`, `work/`, `about`, `now`, `contact`, `rss.xml`, `404`
- `src/actions/index.ts`: contact form (Astro Action → Resend), works without JavaScript
