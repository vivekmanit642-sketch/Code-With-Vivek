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

// A supplied-only row is marked complete when the entire puzzle is solved.
// A row containing blanks is complete once every blank on that row is solved.
export function completedRows(lines, mask, solved) {
  const allDone=lines.every(line=>line.every(t=>!mask.has(t.id)||solved[t.id]));
  return lines.map(line=>{
    if(!line.some(t=>!t.space))return false;
    const targets=line.filter(t=>mask.has(t.id));
    return allDone || (targets.length>0 && targets.every(t=>!!solved[t.id]));
  });
}

// Keyboard suggestions may append a space. Only normalize whitespace outside a
// token; spaces within quoted literals and all other characters remain exact.
export function normalizeTokenInput(value, answer) {
  if(value===answer)return answer;
  return value.trim()===answer ? answer : null;
}

// Complete only exact tokens, synchronously, then advance to the next unsolved token.
export function acceptToken(tokens, puzzle, id, value) {
  const token=tokens.find(t=>t.id===id);
  if(!token||puzzle.solved[id]||value!==token.text)return false;
  puzzle.values[id]=value;
  puzzle.solved[id]=true;
  if(puzzle.active===id)puzzle.active=nextPending(tokens,puzzle.values,id);
  return true;
}

// One card per hidden token, including duplicates. Shuffle only once per attempt.
export function choiceBank(tokens,puzzle,random=Math.random) {
  if(!puzzle.choiceOrder){
    const order=tokens.map(t=>t.id)
    for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
    puzzle.choiceOrder=order
  }
  puzzle.usedChoices ||= {}
  return puzzle.choiceOrder.filter(id=>!puzzle.usedChoices[id]).map(id=>tokens.find(t=>t.id===id)).filter(Boolean)
}
export function chooseAnswer(tokens,puzzle,choiceId) {
  const card=choiceBank(tokens,puzzle).find(t=>t.id===choiceId)
  const target=tokens.find(t=>t.id===puzzle.active&&!puzzle.solved[t.id])
  if(!card||!target||card.text!==target.text)return null
  puzzle.usedChoices[choiceId]=true
  puzzle.values[target.id]=target.text
  return target
}
