import { config, collection, singleton, fields } from '@keystatic/core';

// Everything on the site is edited here, at /keystatic.
// On the live site, saves are commits to Proac-Tee/portfolio (GitHub mode),
// and Cloudflare rebuilds the site. While you run `pnpm dev`, saves write the
// files in this repo instead; set PUBLIC_KEYSTATIC_STORAGE=github to try
// GitHub mode locally. Setup is in the README.
const storage =
  import.meta.env.PROD || import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github'
    ? ({ kind: 'github', repo: { owner: 'Proac-Tee', name: 'portfolio' } } as const)
    : ({ kind: 'local' } as const);

// In a collection, Keystatic keeps each entry's images in a folder named
// after the entry: public/images/<directory>/<slug>/<field>.<ext>. A value
// that points anywhere else loads as empty, and saving the entry then fails
// (GitHub refuses to delete a file that isn't there).
const image = (label: string, directory: string) =>
  fields.image({
    label,
    directory: `public/images/${directory}`,
    publicPath: `/images/${directory}/`,
  });

const testPoint = fields.object(
  {
    value: fields.text({ label: 'Value', description: 'Big number, e.g. −80% or 10×' }),
    label: fields.text({ label: 'What it measures', multiline: true }),
  },
  { label: 'Test point' },
);

export default config({
  storage,
  ui: {
    brand: { name: 'babatunde(1)' },
    navigation: {
      Site: ['site', 'now'],
      Writing: ['posts', 'series'],
      Work: ['projects'],
      Career: ['roles'],
    },
  },

  singletons: {
    now: singleton({
      label: 'Now page',
      path: 'src/content/now/',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        updated: fields.date({ label: 'Last updated', defaultValue: { kind: 'today' } }),
        content: fields.markdoc({ label: 'What I’m doing now' }),
      },
    }),

    site: singleton({
      label: 'Site settings',
      path: 'src/content/site/',
      format: { data: 'yaml' },
      schema: {
        firstName: fields.text({ label: 'First name' }),
        lastName: fields.text({ label: 'Last name' }),
        location: fields.text({ label: 'Location line', description: 'Shown top right of the hero' }),
        available: fields.checkbox({ label: 'Open to new work', defaultValue: true }),
        availableText: fields.text({ label: 'Availability text', defaultValue: 'Open to new work' }),
        tagline: fields.text({
          label: 'Tagline',
          description: 'Follows your name in the NAME line, e.g. "software engineer in London"',
        }),
        statement: fields.text({
          label: 'Statement',
          description: 'The one large sentence on the home page. A blinking cursor follows it.',
          multiline: true,
        }),
        lead: fields.text({ label: 'Summary for search engines and link previews', multiline: true }),
        intro: fields.text({ label: 'Description', description: 'First paragraph under DESCRIPTION', multiline: true }),
        learning: fields.text({
          label: 'What I’m learning',
          description: 'Second paragraph under DESCRIPTION',
          multiline: true,
        }),
        bugs: fields.text({
          label: 'Bugs',
          description: 'The BUGS section. Your email is added after it.',
          multiline: true,
        }),
        email: fields.text({ label: 'Email' }),
        linkedin: fields.url({ label: 'LinkedIn URL' }),
        github: fields.url({ label: 'GitHub URL' }),
        cv: fields.file({
          label: 'CV (PDF)',
          description: 'Remove your phone number before uploading.',
          directory: 'public/files',
          publicPath: '/files/',
        }),
        testPoints: fields.array(testPoint, {
          label: 'Home test points',
          itemLabel: (p) => p.fields.value.value || 'Test point',
        }),
        workIntro: fields.text({
          label: 'Work page statement',
          description: 'The large line at the top of /work.',
          multiline: true,
        }),
        portrait: image('Portrait', 'site'),
        aboutHeadline: fields.text({ label: 'About headline', multiline: true }),
        aboutBody: fields.text({ label: 'About body', multiline: true }),
        memberships: fields.array(fields.text({ label: 'Membership' }), {
          label: 'Memberships',
          itemLabel: (m) => m.value,
        }),
        contactPageHeading: fields.text({ label: 'Contact page heading', defaultValue: 'Say hello' }),
        contactPageIntro: fields.text({
          label: 'Contact page intro',
          multiline: true,
          defaultValue: 'Hiring, a project, or a system that costs too much to run. Tell me about it.',
        }),
        jobTitle: fields.text({
          label: 'Job title (for search engines)',
          description: 'Not shown on the page. Google reads it, with the two lists below, to know who you are.',
          defaultValue: 'Software engineer',
        }),
        education: fields.array(fields.text({ label: 'School or university' }), {
          label: 'Education (for search engines)',
          itemLabel: (e) => e.value,
        }),
        worksFor: fields.array(
          fields.object({
            name: fields.text({ label: 'Company' }),
            url: fields.url({ label: 'Website' }),
          }),
          { label: 'Companies you work for now (for search engines)', itemLabel: (o) => o.fields.name.value },
        ),
      },
    }),
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'name',
      path: 'src/content/projects/*',
      format: { data: 'yaml' },
      columns: ['name', 'year'],
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        order: fields.integer({ label: 'Order', description: '1 is first.', defaultValue: 10 }),
        featured: fields.checkbox({ label: 'Show on home page', defaultValue: true }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Product', value: 'product' },
            { label: 'Library', value: 'library' },
            { label: 'AI / ML', value: 'ai' },
            { label: 'Hardware', value: 'hardware' },
          ],
          defaultValue: 'product',
        }),
        year: fields.text({ label: 'Year', description: 'e.g. 2025 or 2023–now' }),
        summary: fields.text({ label: 'One-line summary', multiline: true }),
        stack: fields.array(fields.text({ label: 'Tech' }), { label: 'Stack', itemLabel: (t) => t.value }),

        role: fields.text({ label: 'Your role' }),
        company: fields.text({ label: 'Company / context' }),
        links: fields.array(
          fields.object({ label: fields.text({ label: 'Label' }), url: fields.url({ label: 'URL' }) }),
          { label: 'Links', itemLabel: (l) => l.fields.label.value },
        ),
        heroImage: image('Hero screenshot', 'projects'),
        heroAlt: fields.text({ label: 'Hero image description (alt text)' }),
        results: fields.array(
          fields.object({
            tag: fields.text({ label: 'Tag', description: 'e.g. COST' }),
            value: fields.text({ label: 'Value' }),
            label: fields.text({ label: 'What it means', multiline: true }),
          }),
          { label: 'Test points', itemLabel: (r) => r.fields.value.value },
        ),

        problemHeading: fields.text({ label: 'Problem heading' }),
        problemLead: fields.text({ label: 'Problem (large)', multiline: true }),
        problemBody: fields.text({ label: 'Problem (detail)', multiline: true }),

        buildHeading: fields.text({ label: 'What I built heading' }),
        parts: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            body: fields.text({ label: 'Body', multiline: true }),
          }),
          { label: 'Parts', itemLabel: (p) => p.fields.title.value },
        ),

        schematicHeading: fields.text({ label: 'Schematic heading' }),
        schematic: image('Schematic (SVG)', 'schematics'),
        schematicCaption: fields.text({ label: 'Schematic caption', multiline: true }),

        gallery: fields.array(
          fields.object({
            image: image('Image', 'projects'),
            caption: fields.text({ label: 'Caption' }),
            tall: fields.checkbox({ label: 'Phone / tall shot', defaultValue: false }),
          }),
          { label: 'Gallery', itemLabel: (g) => g.fields.caption.value || 'Image' },
        ),

        lessons: fields.array(fields.text({ label: 'Lesson', multiline: true }), {
          label: 'What I’d change',
          itemLabel: (l) => l.value,
        }),
      },
    }),

    posts: collection({
      label: 'Posts',
      slugField: 'title',
      path: 'src/content/posts/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.date({ label: 'Published', defaultValue: { kind: 'today' } }),
        updated: fields.date({ label: 'Updated', description: 'Set this when you change a published post. Search engines read it.' }),
        summary: fields.text({ label: 'Summary', description: 'One or two sentences for lists and search results.', multiline: true }),
        draft: fields.checkbox({ label: 'Draft', description: 'Drafts show only while you run the site locally.', defaultValue: true }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (t) => t.value }),
        series: fields.relationship({
          label: 'Series',
          description: 'Leave empty for a standalone post',
          collection: 'series',
        }),
        seriesNumber: fields.integer({
          label: 'Number in series',
          description: 'Matches the planned episode number in the series, e.g. 2',
        }),
        cover: image('Cover image (optional)', 'posts'),
        coverAlt: fields.text({ label: 'Cover description (alt text)' }),
        content: fields.markdoc({
          label: 'Post',
          options: {
            image: { directory: 'public/images/posts', publicPath: '/images/posts/' },
          },
        }),
      },
    }),

    series: collection({
      label: 'Series',
      slugField: 'title',
      path: 'src/content/series/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        statement: fields.text({ label: 'Statement', description: 'The large sentence at the top of the series page', multiline: true }),
        description: fields.text({ label: 'Description', multiline: true }),
        cadence: fields.text({ label: 'Cadence', description: 'Shown under the progress bar, e.g. "a new post every Monday"' }),
        parts: fields.array(
          fields.object({
            name: fields.text({ label: 'Part name' }),
            episodes: fields.array(
              fields.object({
                number: fields.integer({ label: 'Number' }),
                title: fields.text({ label: 'Planned title', description: 'The published post’s own title replaces this' }),
              }),
              { label: 'Episodes', itemLabel: (e) => `${e.fields.number.value ?? ''} ${e.fields.title.value}` },
            ),
          }),
          { label: 'Parts', itemLabel: (p) => p.fields.name.value },
        ),
        resources: fields.array(
          fields.object({ label: fields.text({ label: 'Label' }), url: fields.url({ label: 'URL' }) }),
          { label: 'See also', itemLabel: (r) => r.fields.label.value },
        ),
      },
    }),

    roles: collection({
      label: 'Roles',
      slugField: 'company',
      path: 'src/content/roles/*',
      format: { data: 'yaml' },
      columns: ['company', 'start'],
      schema: {
        company: fields.slug({ name: { label: 'Company' } }),
        start: fields.text({ label: 'Start', description: 'e.g. 2025 — now' }),
        order: fields.integer({ label: 'Order', description: 'Oldest first: 1, 2, 3…', defaultValue: 1 }),
        current: fields.checkbox({ label: 'Current role', defaultValue: false }),
        summary: fields.text({ label: 'One or two lines', multiline: true }),
      },
    }),
  },
});
