// Tokenize without changing a single character of the original program.
export function tokenize(source, language) {
  const pattern = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\s+|[A-Za-z_$][\w$]*|(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(?:>>=|<<=|\*\*=|\/\/=|==|!=|<=|>=|\+\+|--|&&|\|\||\+=|-=|\*=|\/=|%=|<<|>>|::|->|\*\*|\/\/)|./gu;
  return source.replace(/\r\n/g, '\n').split('\n').map((line, row) =>
    [...line.matchAll(pattern)].map((m, col) => ({
      text: m[0], id: row + ':' + col, space: /^\s+$/.test(m[0]),
      comment: language === 'Python' && /^\s*#/.test(line)
    }))
  );
}
export function blanks(lines, level) {
  const eligible = lines.flat().filter(t => !t.space);
  if (level === 3) return new Set(eligible.map(t => t.id));
  const scored = eligible.map((t, i) => ({t, score: (/^[\w$]+$|^['"]/.test(t.text) ? 0 : 2) + (i * 97 % 101) / 101}));
  scored.sort((a,b)=>a.score-b.score);
  const count = Math.max(eligible.length ? 1 : 0, Math.ceil(eligible.length * (level === 1 ? .30 : .68)));
  return new Set(scored.slice(0,count).map(x=>x.t.id));
}
export function characters(value, answer) {
  const expected = Array.from(answer);
  return Array.from(value).map((char,i)=>({char, correct:char===expected[i]}));
}
export function reconstruct(lines, hidden, values) {
  return lines.map(line => line.map(t => hidden.has(t.id) ? (values[t.id] ?? '') : t.text).join('')).join('\n');
}
export function nextPending(tokens, values, active) {
  const pending = tokens.filter(t=>values[t.id]!==t.text);
  if (!pending.length) return '';
  const index = tokens.findIndex(t=>t.id===active);
  return tokens.slice(index+1).find(t=>values[t.id]!==t.text)?.id || pending[0].id;
}
