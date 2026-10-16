import { config, collection, singleton, fields } from '@keystatic/core';

// Everything on the site is edited here, at /keystatic.
// `local` writes to the files in this repo while you run `pnpm dev`.
// Switch to `github` (see README) to edit the live site from a browser.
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
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'BT-01' },
    navigation: {
      Site: ['site'],
      Work: ['projects'],
      Writing: ['posts'],
      Career: ['roles'],
    },
  },

  singletons: {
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
        lead: fields.text({ label: 'Intro (large)', multiline: true }),
        intro: fields.text({ label: 'Intro (small)', multiline: true }),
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
        workHeading: fields.text({ label: 'Work heading', defaultValue: 'Things I’ve built' }),
        workIntro: fields.text({ label: 'Work intro', multiline: true }),
        careerHeading: fields.text({ label: 'Career heading', defaultValue: 'Where I’ve worked' }),
        portrait: image('Portrait', 'site'),
        aboutHeadline: fields.text({ label: 'About headline', multiline: true }),
        aboutBody: fields.text({ label: 'About body', multiline: true }),
        memberships: fields.array(fields.text({ label: 'Membership' }), {
          label: 'Memberships',
          itemLabel: (m) => m.value,
        }),
        contactHeadline: fields.text({ label: 'Contact headline' }),
        contactPageHeading: fields.text({ label: 'Contact page heading', defaultValue: 'Say hello' }),
        contactPageIntro: fields.text({
          label: 'Contact page intro',
          multiline: true,
          defaultValue: 'Hiring, a project, or a system that costs too much to run. Tell me about it.',
        }),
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
        order: fields.integer({ label: 'Order', description: '1 is first. Sets the U1, U2… label.', defaultValue: 10 }),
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
        summary: fields.text({ label: 'Summary', description: 'One or two sentences for lists and search results.', multiline: true }),
        draft: fields.checkbox({ label: 'Draft', description: 'Drafts show only while you run the site locally.', defaultValue: true }),
        tags: fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (t) => t.value }),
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
