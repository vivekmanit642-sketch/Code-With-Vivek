export type ProgramLanguage = 'C' | 'C++' | 'Python' | 'Java'
export type CodeDifficulty = 'Easy' | 'Medium' | 'Hard'
export type CodeBlockFragment = { source: string; label: string }

export const experimentCatalog = [
  {
    title: 'Hello World',
    mission: 'Robot Activation',
    description: 'Activate the robot by arranging and running a program that prints a greeting.',
    inputs: [],
    expectedOutput: 'Hello World',
  },
  {
    title: 'Print Personal Details',
    mission: 'Create Identity Card',
    description: 'Build an identity card by displaying name, age and city.',
    inputs: [],
    expectedOutput: 'Rahul\n18\nVadodara',
  },
  {
    title: 'Read and Print Name',
    mission: 'Identity Scanner',
    description: 'Scan a name through input and print it back.',
    inputs: ['Rahul'],
    expectedOutput: 'Rahul',
  },
  {
    title: 'Read an Integer',
    mission: 'Number Machine',
    description: 'Pass an integer through the number machine.',
    inputs: ['42'],
    expectedOutput: '42',
  },
  {
    title: 'Addition of Two Numbers',
    mission: 'Collect Coins',
    description: 'Combine two coin groups and calculate their total.',
    inputs: ['12', '8'],
    expectedOutput: '20',
  },
  {
    title: 'Subtraction',
    mission: 'Shopping Balance',
    description: 'Subtract a purchase amount from the available balance.',
    inputs: ['500', '125'],
    expectedOutput: '375',
  },
  {
    title: 'Multiplication',
    mission: 'Packing Factory',
    description: 'Multiply boxes by items per box to find the total.',
    inputs: ['6', '8'],
    expectedOutput: '48',
  },
  {
    title: 'Division',
    mission: 'Pizza Distribution',
    description: 'Divide pizza slices equally among recipients.',
    inputs: ['20', '4'],
    expectedOutput: '5',
  },
  {
    title: 'Remainder',
    mission: 'Candy Distribution',
    description: 'Share candies equally and find the remaining candies.',
    inputs: ['17', '5'],
    expectedOutput: '2',
  },
  {
    title: 'Basic Arithmetic Operations',
    mission: 'Calculator Challenge',
    description: 'Use one pair of integers to perform five arithmetic operations.',
    inputs: ['20', '6'],
    expectedOutput: '26 14 120 3 2',
  },
] as const

const cBodies = [
  '    printf("Hello World");',
  '    puts("Rahul");\n    puts("18");\n    puts("Vadodara");',
  '    char name[50];\n    scanf("%49s", name);\n    printf("%s", name);',
  '    int number;\n    scanf("%d", &number);\n    printf("%d", number);',
  '    int a, b;\n    int sum;\n    scanf("%d %d", &a, &b);\n    sum = a + b;\n    printf("%d", sum);',
  '    int balance, purchase;\n    int remaining;\n    scanf("%d %d", &balance, &purchase);\n    remaining = balance - purchase;\n    printf("%d", remaining);',
  '    int boxes, items;\n    int total;\n    scanf("%d %d", &boxes, &items);\n    total = boxes * items;\n    printf("%d", total);',
  '    int slices, recipients;\n    int quotient;\n    scanf("%d %d", &slices, &recipients);\n    quotient = slices / recipients;\n    printf("%d", quotient);',
  '    int candies, recipients;\n    int remainder;\n    scanf("%d %d", &candies, &recipients);\n    remainder = candies % recipients;\n    printf("%d", remainder);',
  '    int a, b;\n    int sum, difference, product, quotient, remainder;\n    scanf("%d %d", &a, &b);\n    sum = a + b;\n    difference = a - b;\n    product = a * b;\n    quotient = a / b;\n    remainder = a % b;\n    printf("%d %d %d %d %d", sum, difference, product, quotient, remainder);',
]

const cppBodies = [
  '    std::cout << "Hello World";',
  '    std::cout << "Rahul" << std::endl << 18 << std::endl << "Vadodara";',
  '    std::string name;\n    std::cin >> name;\n    std::cout << name;',
  '    int number;\n    std::cin >> number;\n    std::cout << number;',
  '    int a, b;\n    int sum;\n    std::cin >> a >> b;\n    sum = a + b;\n    std::cout << sum;',
  '    int balance, purchase;\n    int remaining;\n    std::cin >> balance >> purchase;\n    remaining = balance - purchase;\n    std::cout << remaining;',
  '    int boxes, items;\n    int total;\n    std::cin >> boxes >> items;\n    total = boxes * items;\n    std::cout << total;',
  '    int slices, recipients;\n    int quotient;\n    std::cin >> slices >> recipients;\n    quotient = slices / recipients;\n    std::cout << quotient;',
  '    int candies, recipients;\n    int remainder;\n    std::cin >> candies >> recipients;\n    remainder = candies % recipients;\n    std::cout << remainder;',
  '    int a, b;\n    int sum, difference, product, quotient, remainder;\n    std::cin >> a >> b;\n    sum = a + b;\n    difference = a - b;\n    product = a * b;\n    quotient = a / b;\n    remainder = a % b;\n    std::cout << sum << " " << difference << " " << product << " " << quotient << " " << remainder;',
]

const pythonBodies = [
  'print("Hello World")',
  'print("Rahul")\nprint(18)\nprint("Vadodara")',
  'name = input()\nprint(name)',
  'number = int(input())\nprint(number)',
  'a = int(input())\nb = int(input())\nsum_value = a + b\nprint(sum_value)',
  'balance = int(input())\npurchase = int(input())\nremaining = balance - purchase\nprint(remaining)',
  'boxes = int(input())\nitems = int(input())\ntotal = boxes * items\nprint(total)',
  'slices = int(input())\nrecipients = int(input())\nquotient = slices // recipients\nprint(quotient)',
  'candies = int(input())\nrecipients = int(input())\nremainder = candies % recipients\nprint(remainder)',
  'a = int(input())\nb = int(input())\nsum_value = a + b\ndifference = a - b\nproduct = a * b\nquotient = a // b\nremainder = a % b\nprint(sum_value, difference, product, quotient, remainder)',
]

const javaBodies = [
  '        System.out.println("Hello World");',
  '        System.out.println("Rahul");\n        System.out.println(18);\n        System.out.println("Vadodara");',
  '        Scanner sc = new Scanner(System.in);\n        String name = sc.next();\n        System.out.println(name);',
  '        Scanner sc = new Scanner(System.in);\n        int number = sc.nextInt();\n        System.out.println(number);',
  '        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int sum = a + b;\n        System.out.println(sum);',
  '        Scanner sc = new Scanner(System.in);\n        int balance = sc.nextInt();\n        int purchase = sc.nextInt();\n        int remaining = balance - purchase;\n        System.out.println(remaining);',
  '        Scanner sc = new Scanner(System.in);\n        int boxes = sc.nextInt();\n        int items = sc.nextInt();\n        int total = boxes * items;\n        System.out.println(total);',
  '        Scanner sc = new Scanner(System.in);\n        int slices = sc.nextInt();\n        int recipients = sc.nextInt();\n        int quotient = slices / recipients;\n        System.out.println(quotient);',
  '        Scanner sc = new Scanner(System.in);\n        int candies = sc.nextInt();\n        int recipients = sc.nextInt();\n        int remainder = candies % recipients;\n        System.out.println(remainder);',
  '        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        int sum = a + b;\n        int difference = a - b;\n        int product = a * b;\n        int quotient = a / b;\n        int remainder = a % b;\n        System.out.println(sum + " " + difference + " " + product + " " + quotient + " " + remainder);',
]

export function createCanonicalProgram(language: ProgramLanguage, experimentIndex: number): string {
  if (!Number.isInteger(experimentIndex) || experimentIndex < 0 || experimentIndex >= experimentCatalog.length) {
    throw new RangeError(`Unknown experiment index: ${experimentIndex}`)
  }

  if (language === 'C') {
    return `#include <stdio.h>\n\nint main(void) {\n${cBodies[experimentIndex]}\n    return 0;\n}\n`
  }
  if (language === 'C++') {
    const stringHeader = experimentIndex === 2 ? '#include <string>\n' : ''
    return `#include <iostream>\n${stringHeader}\nint main() {\n${cppBodies[experimentIndex]}\n    return 0;\n}\n`
  }
  if (language === 'Python') return `${pythonBodies[experimentIndex]}\n`
  if (language === 'Java') {
    const scannerImport = experimentIndex >= 2 ? 'import java.util.Scanner;\n\n' : ''
    return `${scannerImport}public class Main {\n    public static void main(String[] args) {\n${javaBodies[experimentIndex]}\n    }\n}\n`
  }
  throw new RangeError(`Unknown language: ${language}`)
}

function sourceLines(source: string): string[] {
  return source.match(/[^\n]*\n|[^\n]+$/g) || []
}

function lineFragments(source: string, linesPerFragment: number): CodeBlockFragment[] {
  const fragments: CodeBlockFragment[] = []
  let pendingWhitespace = ''
  let linesInFragment = 0

  for (const line of sourceLines(source)) {
    if (typeof line !== 'string' || line.trim().length === 0) {
      if (fragments.length) fragments[fragments.length - 1].source += line
      else pendingWhitespace += line
      continue
    }

    if (linesInFragment === 0) {
      fragments.push({ source: pendingWhitespace + line, label: line })
      pendingWhitespace = ''
    } else {
      const fragment = fragments[fragments.length - 1]
      fragment.source += line
      fragment.label += line
    }
    linesInFragment = (linesInFragment + 1) % linesPerFragment
  }

  if (pendingWhitespace && fragments.length) fragments[fragments.length - 1].source += pendingWhitespace
  return fragments
}

function hardFragments(source: string): CodeBlockFragment[] {
  const tokenPattern = /[A-Za-z_]\w*|\d+(?:\.\d+)?|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|==|!=|<=|>=|&&|\|\||\+\+|--|->|<<|>>|[^\s]/g
  const matches = [...source.matchAll(tokenPattern)]
  return matches.map((match, i) => {
    const start = i === 0 ? 0 : match.index!
    const end = i + 1 < matches.length ? matches[i + 1].index! : source.length
    return { source: source.slice(start, end), label: match[0] }
  })
}

export function codeBlocksFor(source: string, difficulty: CodeDifficulty): CodeBlockFragment[] {
  const fragments = difficulty === 'Easy'
    ? lineFragments(source, 1)
    : difficulty === 'Medium'
      ? lineFragments(source, 2)
      : hardFragments(source)
  return fragments.filter((fragment): fragment is CodeBlockFragment =>
    Boolean(
      fragment &&
      typeof fragment.source === 'string' &&
      fragment.source.trim().length > 0 &&
      typeof fragment.label === 'string' &&
      fragment.label.trim().length > 0,
    ),
  )
}
