import type { ProgramLanguage } from './programs'

export type Modification = { label: string; description: string; before: string; after: string; input?: string }

function printMessage(language: ProgramLanguage, message: string): string {
  const quoted = JSON.stringify(message)
  return language === 'C' ? 'printf("%s", ' + quoted + ');'
    : language === 'C++' ? 'std::cout << ' + quoted + ';'
    : language === 'Java' ? 'System.out.print(' + quoted + ');'
    : 'print(' + quoted + ', end="")'
}

export function modificationsFor(source: string, language: ProgramLanguage, experiment: number): Modification[] {
  const lines = source.split('\n')
  const outputs = lines.filter(line => /^\s*(?:printf\(|puts\(|std::cout\b|System\.out\.print(?:ln)?\(|print\()/.test(line))
  const output = outputs[0]
  if (!output) return []
  const indent = output.match(/^\s*/)?.[0] || ''
  const choices: Modification[] = []
  const add = (label: string, description: string, before: string, after: string, input?: string) => {
    if (before !== after && source.split(before).length === 2) choices.push({ label, description, before, after, input })
  }
  if (experiment === 1) {
    add('Change the greeting', 'Replace Hello World with Hello Vivek.', '"Hello World"', '"Hello Vivek"')
    add('Print your learning goal', 'Display a new message instead of the original greeting.', '"Hello World"', '"I am learning programming!"')
  } else if (experiment === 2) {
    add('Change the name', 'Replace Rahul with Vivek.', '"Rahul"', '"Vivek"')
    add('Change the city', 'Show Bhopal instead of Vadodara.', '"Vadodara"', '"Bhopal"')
  } else if (experiment === 3) {
    add('Welcome a different student', 'Add a Welcome message and use a different name as input.', output, indent + printMessage(language, 'Welcome, ') + '\n' + output, 'Vivek')
  } else if (experiment === 4) {
    add('Print the square', 'Multiply the entered integer by itself.', output, output.replace(/\bnumber\b/g, 'number * number'), '7')
  } else if (experiment >= 5) {
    const calculation = lines.find(line => /(?:=\s*\w+\s*(?:\/\/|[+*%/-])\s*\w+\s*;?\s*)$/.test(line))
    if (calculation) {
      const match = calculation.match(/(=\s*)(\w+)\s*(\/\/|[+*%/-])\s*(\w+)/)!
      const nextOperator = match[3] === '+' ? '*' : '+'
      add(nextOperator === '*' ? 'Try multiplication' : 'Try addition', 'Change the arithmetic operator and run the new calculation.', calculation, calculation.replace(match[0], match[1] + match[2] + ' ' + nextOperator + ' ' + match[4]))
      add('Double the calculated result', 'Multiply the calculated value by 2 before displaying it.', calculation, calculation.replace(match[0], match[1] + '(' + match[2] + ' ' + match[3] + ' ' + match[4] + ') * 2'))
    }
  }
  add('Add an output label', 'Print a short label before the result.', output, indent + printMessage(language, 'Result: ') + '\n' + output)
  const lastOutput = outputs[outputs.length - 1]
  add('Print a completion message', 'Add another output statement after the original result.', lastOutput, lastOutput + '\n' + indent + printMessage(language, '\nDone!'))
  return choices
}

export function applyModification(source: string, modification: Modification): { source: string; start: number; end: number } | null {
  if (source.includes(modification.after)) return null
  const start = source.indexOf(modification.before)
  if (start < 0 || source.indexOf(modification.before, start + modification.before.length) >= 0) return null
  return {
    source: source.slice(0, start) + modification.after + source.slice(start + modification.before.length),
    start,
    end: start + modification.after.length,
  }
}

export function stepConcept(text: string): string {
  const value = text.trim().toLowerCase()
  if (/^start[.!]?$/.test(value)) return 'Begin the program before reading or processing any data.'
  if (/^end[.!]?$/.test(value) || /^return\b/.test(value)) return 'Finish the program after completing its work.'
  if (/^#include|^import\b/.test(value)) return 'Bring in the library needed by the program.'
  if (/^(?:int\s+)?main\b|public\s+(?:static\s+void\s+main|class)/.test(value)) return 'Define where program execution begins.'
  if (/\bread\b|\bscanf\b|\bcin\b|\binput\b|\bnextint\b|\bnext\b|new scanner/.test(value)) return 'Read and store the input before using it.'
  if (/\bdisplay\b|\bprint\w*\b|\bputs\b|\bcout\b/.test(value)) return 'Send the message or calculated result to the console.'
  if (/\bcalculate\b|\bmultiply\b|\bdivide\b|\bremaining\b|=\s*\w+\s*[+*%/-]/.test(value)) return 'Process the available values to calculate the required result.'
  if (/^(?:int|char|string|std::string)\b/.test(value)) return 'Declare the variables that will store data.'
  if (/^[{}();]+$/.test(value)) return 'Find the punctuation needed to keep the program structure valid.'
  return 'Use the previous block and the program objective to identify what belongs next.'
}

