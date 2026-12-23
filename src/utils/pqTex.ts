import katex from 'katex'

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, ch => ESCAPES[ch])

/**
 * Render a short label for components: `$...$` segments become inline KaTeX,
 * `^{...}` outside math becomes <sup>, a newline or a literal `\n` (YAML single-quoted strings keep it
 * as two characters) becomes a line break, everything else is escaped text.
 * Labels come from our own slide frontmatter, never from viewers.
 */
export function pqTex(text: string): string {
  return text
    .split(/(\$[^$]+\$)/)
    .map(part => part.startsWith('$') && part.endsWith('$') && part.length > 2
      ? katex.renderToString(part.slice(1, -1), { throwOnError: false })
      : escapeHtml(part).replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\n|\\n/g, '<br>'))
    .join('')
}
