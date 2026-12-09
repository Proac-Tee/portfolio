import { createHighlighterCore, type HighlighterCore, type ThemeRegistration, type ShikiTransformer } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { bundledLanguages } from 'shiki/langs';

// Code highlighting in the man page style: ink text, bold keywords,
// cursor-orange strings and numbers, grey comments. Runs at build time only.
const manPage: ThemeRegistration = {
  name: 'man-page',
  type: 'light',
  colors: { 'editor.background': '#f5f5f4', 'editor.foreground': '#111111' },
  tokenColors: [
    { settings: { foreground: '#111111' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#6b6b6b', fontStyle: 'italic' } },
    {
      scope: ['string', 'string.quoted', 'constant.character', 'constant.numeric', 'constant.language'],
      settings: { foreground: '#c2410c' },
    },
    {
      scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.package', 'keyword.import'],
      settings: { fontStyle: 'bold' },
    },
  ],
};

const SHELL = new Set(['sh', 'bash', 'shell', 'zsh', 'console', 'shellsession', 'terminal']);
const LANGS = ['go', 'shellscript', 'json', 'yaml', 'toml', 'sql', 'typescript', 'tsx', 'javascript', 'diff', 'dockerfile', 'makefile', 'http', 'proto'] as const;

// The JavaScript regex engine needs no WebAssembly, so it runs anywhere,
// including Cloudflare's runtime in dev.
let highlighter: Promise<HighlighterCore> | undefined;

/** The label above a code block: "terminal" for shell, else the language. */
export function codeLabel(language: string | undefined) {
  if (!language) return '';
  return SHELL.has(language) ? 'terminal' : language;
}

// In terminal blocks, colour the `$` prompt and grey out command output.
const terminal: ShikiTransformer = {
  line(node) {
    const first = node.children[0];
    const text = first && 'children' in first && first.children[0]?.type === 'text' ? first.children[0].value : '';
    if (text.startsWith('$')) {
      const prompt = first?.type === 'element' ? first : undefined;
      if (prompt && prompt.children[0]?.type === 'text') {
        const rest = prompt.children[0].value.slice(1);
        prompt.children = [
          { type: 'element', tagName: 'span', properties: { style: 'color:#c2410c' }, children: [{ type: 'text', value: '$' }] },
          { type: 'text', value: rest },
        ];
      }
    } else {
      node.properties.style = 'color:#6b6b6b';
      for (const child of node.children) {
        if (child.type === 'element') child.properties.style = 'color:#6b6b6b';
      }
    }
  },
};

export async function highlight(code: string, language: string | undefined) {
  highlighter ??= createHighlighterCore({
    themes: [manPage],
    langs: LANGS.map((l) => bundledLanguages[l]),
    engine: createJavaScriptRegexEngine(),
  });
  const h = await highlighter;
  const isShell = language ? SHELL.has(language) : false;
  const lang = isShell ? 'shellscript' : language && h.getLoadedLanguages().includes(language) ? language : 'text';
  return h.codeToHtml(code.replace(/\n$/, ''), {
    lang,
    theme: 'man-page',
    transformers: isShell ? [terminal] : [],
  });
}
