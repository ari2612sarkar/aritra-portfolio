/** Minimal highlighter for the short Python and SQL excerpts in case studies. */

export type Lang = 'python' | 'sql';
export type Token = { text: string; kind?: 'c' | 's' | 'k' | 'n' | 'f' };

const PY_KEYWORDS =
  'and|as|assert|async|await|break|class|continue|def|elif|else|except|finally|for|from|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield|None|True|False|self';
const SQL_KEYWORDS =
  'select|from|where|with|as|over|window|partition|by|order|rows|between|preceding|and|following|current|row|group|having|filter|case|when|then|else|end|count|median|sqrt|abs|distinct|join|on|not|null|is|or';

// Group order in each pattern: comment, string, keyword, number, call.
const PATTERNS: Record<Lang, RegExp> = {
  python: new RegExp(
    `(#[^\\n]*)|([fr]?"(?:\\\\.|[^"\\\\\\n])*"|[fr]?'(?:\\\\.|[^'\\\\\\n])*')|\\b(${PY_KEYWORDS})\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?(?:e-?\\d+)?)\\b|\\b([A-Za-z_]\\w*)(?=\\()`,
    'g',
  ),
  sql: new RegExp(
    `(--[^\\n]*)|('(?:[^'])*')|\\b(${SQL_KEYWORDS})\\b|\\b(\\d+(?:\\.\\d+)?)\\b|\\b([A-Za-z_]\\w*)(?=\\()`,
    'gi',
  ),
};
const KINDS = ['c', 's', 'k', 'n', 'f'] as const;

export function highlight(code: string, lang: Lang): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(PATTERNS[lang])) {
    if (match.index > last) out.push({ text: code.slice(last, match.index) });
    const group = KINDS.findIndex((_, i) => match[i + 1] !== undefined);
    out.push({ text: match[0], kind: KINDS[group] });
    last = match.index + match[0].length;
  }
  if (last < code.length) out.push({ text: code.slice(last) });
  return out;
}
