/**
 * Only this code-owned style map is accepted. Embedded Word style maps remain
 * disabled because they are document-controlled input.
 */
export const WORD_STYLE_MAP = [
  "p[style-name='Title'] => h1:fresh",
  "p[style-name='Heading 1'] => h1:fresh",
  "p[style-name='heading 1'] => h1:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='heading 2'] => h2:fresh",
  "p[style-name='List Bullet'] => ul > li:fresh",
]
