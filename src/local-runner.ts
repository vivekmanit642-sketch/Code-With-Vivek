import type { ProgramLanguage } from './programs'

type Value = number | string
type RunResult = { kind: 'success' | 'error' | 'unsupported'; output: string }
class Unsupported extends Error {}
const unsupported = (message: string): never => { throw new Unsupported(message) }
const fail = (message: string): never => { throw new Error(message) }

function split(text: string, delimiter: string): string[] {
  const parts: string[] = []
  let start = 0, depth = 0, quote = '', escaped = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") { quote = ch; continue }
    if (ch === '(' || ch === '[') depth++
    if (ch === ')' || ch === ']') depth--
    if (depth === 0 && text.startsWith(delimiter, i)) {
      parts.push(text.slice(start, i).trim())
      i += delimiter.length - 1
      start = i + 1
    }
  }
  if (quote || depth !== 0) fail('Unclosed quote or bracket.')
  parts.push(text.slice(start).trim())
  return parts
}

function decode(s: string): string {
  return s.slice(1, -1).replace(/\\(n|r|t|\\|'|"|0)/g, (_, c: string) =>
    ({ n: '\n', r: '\r', t: '\t', '\\': '\\', "'": "'", '"': '"', '0': '\0' })[c] ?? c)
}

export type LearningTrace = { statement: string; before: Record<string, Value | undefined>; after: Record<string, Value | undefined>; output: string }
export function runLocalProgram(language: ProgramLanguage, source: string, stdin: string, trace?: (frame: LearningTrace) => void): RunResult {
  try {
    if (source.length > 20000 || stdin.length > 10000) unsupported('Program exceeds local learning limits.')
    const python = language === 'Python'
    const vars = new Map<string, Value | undefined>()
    const types = new Map<string, string>()
    const inputTokens = stdin.trim() ? stdin.trim().split(/\s+/) : []
    const inputLines = stdin.split(/\r?\n/)
    let tokenPos = 0, linePos = 0, output = '', scanner = ''
    const emit = (s: string) => { output += s; if (output.length > 20000) fail('Output limit exceeded.') }
    const readToken = (): string => inputTokens[tokenPos++] ?? fail('Not enough program input.')
    const readLine = (): string => linePos < inputLines.length && !(linePos === inputLines.length - 1 && inputLines[linePos] === '') ? inputLines[linePos++] : fail('Not enough program input.')
    const number = (v: Value): number => typeof v === 'number' && Number.isFinite(v) ? v : fail('Expected a number.')
    const parseNumber = (v: Value, integer: boolean): number => {
      const s = String(v).trim()
      if (!s || !Number.isFinite(Number(s)) || (integer && !/^[+-]?\d+$/.test(s))) fail('Invalid numeric input: ' + s)
      return Number(s)
    }
    const assign = (name: string, value: Value) => {
      if (!python && !vars.has(name)) fail('Undeclared variable: ' + name)
      const type = types.get(name)
      if (type === 'int' || type === 'long') {
        const n = number(value)
        if (n > 2147483647 || n < -2147483648) unsupported('Integer overflow requires the full compiler.')
        value = Math.trunc(n)
      } else if (type === 'float' || type === 'double') value = number(value)
      else if (type && typeof value !== 'string') fail('Expected text for ' + name)
      vars.set(name, value)
    }
    const expr = (s: string): Value => {
      const tokens: string[] = []
      const pat = /\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|\/\/|[+*/%(),-])/y
      let i = 0
      while (i < s.length) {
        if (!s.slice(i).trim()) break
        pat.lastIndex = i
        const match = pat.exec(s)
        if (!match) unsupported('Expression needs the full compiler: ' + s)
        tokens.push(match![0].trim()); i = pat.lastIndex
      }
      let p = 0
      let depth = 0
      const expect = (v: string) => { if (tokens[p++] !== v) fail('Expected ' + v + ' in ' + s) }
      const parse = (min = 0): Value => {
        if (++depth > 100) unsupported('Expression nesting limit.')
        const t = tokens[p++]
        let v: Value
        if (!t) return fail('Missing expression.')
        if (t === '+' || t === '-') v = (t === '-' ? -1 : 1) * number(parse(30))
        else if (t === '(') {
          if(!python&&['int','long','float','double'].includes(tokens[p])&&tokens[p+1]===')'){
            const type=tokens[p];p+=2;const n=number(parse(30))
            if((type==='int'||type==='long')&&(n>2147483647||n< -2147483648))unsupported('Cast requires full compiler.')
            v=type==='int'||type==='long'?Math.trunc(n):n
          }else{v=parse();expect(')')}
        }
        else if (/^["']/.test(t)) v = decode(t)
        else if (/^\d/.test(t)) v = Number(t)
        else if (tokens[p] === '(') {
          p++
          const args: Value[] = []
          if (tokens[p] !== ')') {
            args.push(parse())
            while (tokens[p] === ',') { p++; args.push(parse()) }
          }
          expect(')')
          if (python && t === 'input' && args.length <= 1) { if (args.length) emit(String(args[0])); v = readLine() }
          else if (python && ['int','float','str'].includes(t) && args.length === 1) v = t === 'str' ? String(args[0]) : parseNumber(args[0], t === 'int')
          else if (language === 'Java' && scanner && t === scanner + '.nextInt' && !args.length) v = parseNumber(readToken(), true)
          else if (language === 'Java' && scanner && t === scanner + '.next' && !args.length) v = readToken()
          else if (language === 'Java' && scanner && t === scanner + '.nextDouble' && !args.length) v = parseNumber(readToken(), false)
          else return unsupported('Function needs the full compiler: ' + t)
        } else {
          if (!vars.has(t) || vars.get(t) === undefined) return fail('Undefined variable: ' + t)
          v = vars.get(t)!
        }
        const prec: Record<string, number> = { '+': 10, '-': 10, '*': 20, '/': 20, '//': 20, '%': 20 }
        while ((prec[tokens[p]] ?? -1) >= min) {
          const op = tokens[p++], right = parse(prec[op] + 1)
          if (op === '+' && (typeof v === 'string' || typeof right === 'string')) {
            if (language === 'Java' || (typeof v === 'string' && typeof right === 'string' && python)) v = String(v) + String(right)
            else return unsupported('String operation needs the full compiler.')
            continue
          }
          const a = number(v), b = number(right)
          if ((op === '/' || op === '//' || op === '%') && b === 0) fail('Division by zero.')
          if (op === '+') v = a + b
          else if (op === '-') v = a - b
          else if (op === '*') v = a * b
          else if (op === '//') { if (!python) unsupported('Unsupported operator.'); v = Math.floor(a/b) }
          else if (op === '%') v = python ? ((a % b) + b) % b : a % b
          else v = !python && Number.isInteger(a) && Number.isInteger(b) && !/\d\.\d/.test(s) && ![...types].some(([name,type])=>['float','double'].includes(type)&&new RegExp('\\b'+name+'\\b').test(s)) ? Math.trunc(a/b) : a/b
          if (!Number.isFinite(v)) fail('Numeric overflow.')
        }
        depth--
        return v
      }
      const result = parse()
      if (p !== tokens.length) unsupported('Expression needs the full compiler: ' + s)
      return result
    }
    let body = source.replace(/\r/g, '').trim()
    if (python) {
      // Preserve quoted hashes; comments are removed only outside strings.
      body = body.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*/g, match => match.startsWith('#') ? '' : match)
    } else {
      body = body.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, match => match.startsWith('/') ? '' : match)
      if (language === 'Java') {
        body = body.replace(/^\s*import\s+java\.(?:util\.(?:Scanner|\*)|io\.\*)\s*;\s*/gm, '').trim()
        const wrapped = body.match(/^public\s+class\s+Main\s*\{\s*public\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s*\w+\s*\)\s*(?:throws\s+Exception\s*)?\{([\s\S]*)\}\s*\}$/)
        if (!wrapped) return unsupported('Java class or method needs the full compiler.')
        body = wrapped[1]
      } else {
        body = body.replace(/^\s*#include\s*<(?:stdio\.h|stdlib\.h|string\.h|iostream|string|cstdio|cstdlib|cstring|vector)>\s*(?:\n|$)/gm, '').replace(/^\s*using\s+namespace\s+std\s*;/, '').trim()
        const wrapped = body.match(/^int\s+main\s*\(\s*(?:void)?\s*\)\s*\{([\s\S]*)\}$/)
        if (!wrapped) return unsupported('C/C++ main function needs the full compiler.')
        body = wrapped[1]
      }
    }
    const statements = python ? split(body, '\n').flatMap(s => split(s, ';')) : split(body, ';')
    if (!python && statements[statements.length-1]) return unsupported('A statement may be missing a semicolon.')
    for (const line of statements) {
      if (!line) continue
      const before = trace ? Object.fromEntries(vars) : {}
      const previousOutput = output
      try {
      let match: RegExpMatchArray | null
      if (python && (match = line.match(/^print\((.*)\)$/s))) {
        let end = '\n', sep = ' '; const values: Value[] = []
        if (match[1].trim()) for (const a of split(match[1], ',')) {
          const option = a.match(/^(end|sep)\s*=\s*(.*)$/s)
          if (option) { const v = expr(option[2]); if (typeof v !== 'string') fail('Print option must be a string.'); if (option[1] === 'end') end = String(v); else sep = String(v) }
          else values.push(expr(a))
        }
        emit(values.join(sep) + end); continue
      }
      if (!python && /^return\s+0$/.test(line) && language !== 'Java') break
      if (language === 'C' && (match = line.match(/^printf\((.*)\)$/s))) {
        const args = split(match[1], ','); const fmt = expr(args.shift() || '')
        if (typeof fmt !== 'string') fail('Printf needs a format string.')
        if (/%(?!%|(?:\.\d{1,2})?[dsifc])/.test(String(fmt).replace(/%%/g,''))) unsupported('Printf format needs the full compiler.')
        let n = 0
        emit(String(fmt).replace(/%%|%(?:\.(\d{1,2}))?([dsifc])/g, (token, precision: string, code: string) => {
          if (token === '%%') return '%'
          if (n >= args.length) fail('Missing printf argument.')
          const v = expr(args[n++])
          if (code === 's') { if (typeof v !== 'string') fail('Expected string for %s.'); return String(v) }
          if (code === 'f') return number(v).toFixed(precision === undefined ? 6 : Number(precision))
          if (code === 'c') return typeof v === 'string' ? v[0] || '' : String.fromCharCode(number(v))
          return String(Math.trunc(number(v)))
        })); if (n !== args.length) unsupported('Extra printf arguments need the full compiler.'); continue
      }
      if (language === 'C' && (match = line.match(/^puts\((.*)\)$/s))) { const v = expr(match[1]); if (typeof v !== 'string') fail('puts expects text.'); emit(String(v)+'\n'); continue }
      if (language === 'C' && (match = line.match(/^scanf\((.*)\)$/s))) {
        const args = split(match[1], ','); const fmt = expr(args.shift() || '')
        if (typeof fmt !== 'string' || !/^(?:\s*%\d*[dsif]\s*)+$/.test(String(fmt))) unsupported('Scanf format needs the full compiler.')
        const codes = [...String(fmt).matchAll(/%(\d*)([dsif])/g)]
        if (codes.length !== args.length) fail('Input argument count mismatch.')
        codes.forEach((code,k) => {
          const name = args[k].replace(/^&\s*/,''); if (!/^[A-Za-z_]\w*$/.test(name)) unsupported('Input target needs the full compiler.')
          const token = readToken(); assign(name, code[2] === 's' ? (code[1] ? token.slice(0, Number(code[1])) : token) : parseNumber(token, code[2] !== 'f'))
        }); continue
      }
      if (language === 'C++' && /^(?:std::)?cout\s*<</.test(line)) {
        for (const a of split(line, '<<').slice(1)) emit(/^(?:std::)?endl$/.test(a) ? '\n' : String(expr(a)))
        continue
      }
      if (language === 'C++' && /^(?:std::)?cin\s*>>/.test(line)) {
        for (const a of split(line, '>>').slice(1)) {
          if (!/^[A-Za-z_]\w*$/.test(a)) unsupported('Input target needs the full compiler.')
          const type = types.get(a), val = readToken()
          assign(a, ['int','long','float','double'].includes(type || '') ? parseNumber(val, type === 'int' || type === 'long') : val)
        } continue
      }
      if (language === 'Java' && (match = line.match(/^Scanner\s+(\w+)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)$/))) { scanner = match[1]; continue }
      if (language === 'Java' && (match = line.match(/^System\.out\.print(ln)?\((.*)\)$/s))) { emit((match[2].trim() ? String(expr(match[2])) : '') + (match[1] ? '\n' : '')); continue }
      if (!python && (match = line.match(/^(int|long|float|double|char|std::string|string|String)\s+(.+)$/s))) {
        const type = match[1]
        for (const item of split(match[2], ',')) {
          const decl = item.match(/^(\w+)(?:\[\d+\])?(?:\s*=\s*(.*))?$/s)
          if (!decl) unsupported('Declaration needs the full compiler.')
          const name = decl![1]; if (vars.has(name)) fail('Duplicate variable: ' + name)
          vars.set(name, undefined); types.set(name,type)
          if (decl![2] !== undefined) assign(name, expr(decl![2]))
        } continue
      }
      if ((match=line.match(/^(\w+)\s*([+-])=\s*(.+)$/s))) {
        if(!vars.has(match[1])||vars.get(match[1])===undefined)fail('Undefined variable: '+match[1])
        const old=number(vars.get(match[1])!),right=number(expr(match[3]))
        assign(match[1],match[2]==='+'?old+right:old-right);continue
      }
      if (!python && (match = line.match(/^(\w+)\s*(\+\+|--)$/))) {
        if(!vars.has(match[1])||vars.get(match[1])===undefined)fail('Undefined variable: '+match[1])
        assign(match[1],number(vars.get(match[1])!)+(match[2]==='++'?1:-1));continue
      }
      if ((match = line.match(/^(\w+)\s*=\s*(.+)$/s))) { assign(match[1], expr(match[2])); continue }
      unsupported('Statement needs the full compiler: ' + line.slice(0,100))
      } finally { if (trace) trace({ statement: line, before, after: Object.fromEntries(vars), output: output.slice(previousOutput.length) }) }
    }
    return { kind: 'success', output }
  } catch (err) {
    return { kind: err instanceof Unsupported ? 'unsupported' : 'error', output: err instanceof Error ? err.message : 'Unable to execute program.' }
  }
}
