import { defineMarkdocConfig, component, nodes } from '@astrojs/markdoc/config';

// Code fences render through CodeBlock.astro, which highlights them with Shiki.
// The attributes are declared here so the component gets them as props
// (Markdoc's built-in fence passes the code as children instead).
export default defineMarkdocConfig({
  nodes: {
    // No <article> wrapper: the page's .prose grid needs the blocks as direct children.
    document: { ...nodes.document, render: null },
    fence: {
      render: component('./src/components/CodeBlock.astro'),
      attributes: {
        content: { type: String, required: true },
        language: { type: String },
      },
    },
  },
});
