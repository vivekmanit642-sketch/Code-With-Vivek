import { getProgressItem,setProgressItem,guestSnapshot,importGuestProgress } from './account-store'
import { account,initializeCloud,googleSignIn,logout,syncNow,loadStudentRows,type StudentRow } from './cloud-account'
import { renderIndexTree, problemMarkup, positionWorkspace, certificateProgress, certificateMilestones, fillLevelCounts } from './course-index'
import { krCatalog } from './kr-content'
import { ppsSpecs } from './pps-content'
import { ppsLanguageSource } from './pps-languages'
import { oopSpecs, type OopLanguage } from './oop-content'
import { dsaChapterNames,dsaBattleEntries,puDsaLabNames } from './dsa-content'
import { programmingChapterNames,programmingCatalog } from './programming-chapters'
import './style.css'
import { renderOopLab, bindOopLab } from './oop-lab'
import './professional.css'
import { runLocalProgram } from './local-runner'
import { executeArrangedBattleCode, type BattleExecution } from './battle-runner'
import { applyModification, modificationsFor, stepConcept } from './learning-assist'
import { codeBlocksFor, createCanonicalProgram, experimentCatalog, type ProgramLanguage } from './programs'

type Language = ProgramLanguage
type ColorTheme = 'Dark' | 'Light' | 'High Contrast' | 'Green' | 'Yellow' | 'Red' | 'Purple' | 'Pink'
type LayoutDensity = 'Comfortable' | 'Compact'
type GameId = 'algorithm' | 'flowchart' | 'code' | 'quiz'
type FlowchartNodeType = 'terminator' | 'inputOutput' | 'process' | 'decision' | 'predefinedProcess' | 'connector'
type FlowchartNode = {
  id: string
  label: string
  type: FlowchartNodeType
  row?: number
  column?: number
}
type FlowchartEdge = { from: string; to: string; label?: string }
type FlowchartDefinition = { nodes: FlowchartNode[]; edges: FlowchartEdge[] }

type Quiz = { question: string; options: string[]; answer: number; explanation: string }
type Experiment = {
  no: number
  title: string
  mission: string
  description: string
  inputs: string[]
  result: string
  algorithm: string[]
  flowchart: FlowchartDefinition
  programs: Record<Language, string>
  quiz: Quiz[]
}

type Progress = {
  completed: Record<string, Record<number, Partial<Record<GameId, boolean>>>>
  xp: Record<string, number>
  difficulty: Record<string, Record<GameId, 'Easy' | 'Medium' | 'Hard'>>
  mistakes: Record<string, Record<GameId, number>>
  profile: { name: string; enrollment: string; institution: string }
}
type Judge0Result = {
  status?: { description?: string }
  stdout?: string | null
  stderr?: string | null
  compile_output?: string | null
  message?: string | null
  time?: string | null
}

const languages: Language[] = ['C', 'C++', 'Python', 'Java']
const colorThemes: ColorTheme[] = ['Dark', 'Light', 'High Contrast', 'Green', 'Yellow', 'Red', 'Purple', 'Pink']
const layoutDensities: LayoutDensity[] = ['Comfortable', 'Compact']
const judge0LanguageIds: Record<Language, number> = { C: 103, 'C++': 105, Python: 109, Java: 91 }

function savedColorTheme(): ColorTheme {
  const savedTheme = localStorage.getItem('codeWithVivekTheme')
  const renamedThemes: Record<string, ColorTheme> = {
    'Green & White': 'Green',
    'Yellow & Black': 'Yellow',
    'Red & White': 'Red',
    'Red & Black': 'Red',
  }
  const migratedTheme = savedTheme ? renamedThemes[savedTheme] || savedTheme : 'Light'
  if (savedTheme && migratedTheme !== savedTheme) localStorage.setItem('codeWithVivekTheme', migratedTheme)
  return colorThemes.includes(migratedTheme as ColorTheme) ? migratedTheme as ColorTheme : 'Dark'
}

const tabs: { id: GameId; label: string }[] = [
  { id: 'algorithm', label: 'Algorithm' },
  { id: 'flowchart', label: 'Flowchart' },
  { id: 'code', label: 'Code' },
]
const slideSteps: { title: string; game?: GameId }[] = [
  { title: 'Arrange Algorithm', game: 'algorithm' },
  { title: 'Build Flowchart', game: 'flowchart' },
  { title: 'Arrange Complete Code', game: 'code' },
  { title: 'Learn' },
]

const algorithms = [
  ['Start.', 'Display Hello World.', 'End.'],
  ['Start.', 'Display name Rahul.', 'Display age 18.', 'Display city Vadodara.', 'End.'],
  ['Start.', 'Read name.', 'Display the name.', 'End.'],
  ['Start.', 'Read an integer.', 'Display the integer.', 'End.'],
  ['Start.', 'Read two numbers.', 'Calculate sum.', 'Display result.', 'End.'],
  ['Start.', 'Read balance and purchase amount.', 'Calculate remaining = balance - purchase.', 'Display remaining balance.', 'End.'],
  ['Start.', 'Read boxes and items per box.', 'Multiply the values.', 'Display total items.', 'End.'],
  ['Start.', 'Read slices and recipients.', 'Divide the values.', 'Display quotient.', 'End.'],
  ['Start.', 'Read candies and recipients.', 'Divide to find remainder.', 'Display remainder.', 'End.'],
  ['Start.', 'Read two integers.', 'Calculate sum.', 'Calculate difference.', 'Calculate product.', 'Calculate integer quotient.', 'Calculate remainder.', 'Display all results.', 'End.'],
]

const sequentialFlowchart = (...nodes: FlowchartNode[]): FlowchartDefinition => ({
  nodes,
  edges: nodes.slice(0, -1).map((node, i) => ({ from: node.id, to: nodes[i + 1].id })),
})

const flowchartData: FlowchartDefinition[] = [
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'display', label: 'Print Hello World', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'name', label: 'Print Name: Rahul', type: 'inputOutput' },
    { id: 'age', label: 'Print Age: 18', type: 'inputOutput' },
    { id: 'city', label: 'Print City: Vadodara', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-name', label: 'Read Name', type: 'inputOutput' },
    { id: 'display-name', label: 'Print Name', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-number', label: 'Read Integer', type: 'inputOutput' },
    { id: 'display-number', label: 'Print Integer', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read A, B', type: 'inputOutput' },
    { id: 'calculate-sum', label: 'Sum = A + B', type: 'process' },
    { id: 'display-sum', label: 'Print Sum', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read Balance, Purchase', type: 'inputOutput' },
    { id: 'calculate-balance', label: 'Remaining = Balance - Purchase', type: 'process' },
    { id: 'display-balance', label: 'Print Remaining', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read Boxes, Items per Box', type: 'inputOutput' },
    { id: 'calculate-total', label: 'Total = Boxes × Items', type: 'process' },
    { id: 'display-total', label: 'Print Total Items', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read Slices, Recipients', type: 'inputOutput' },
    { id: 'calculate-quotient', label: 'Quotient = Slices / Recipients', type: 'process' },
    { id: 'display-quotient', label: 'Print Quotient', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read Candies, Recipients', type: 'inputOutput' },
    { id: 'calculate-remainder', label: 'Remainder = Candies % Recipients', type: 'process' },
    { id: 'display-remainder', label: 'Print Remainder', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
  sequentialFlowchart(
    { id: 'start', label: 'Start', type: 'terminator' },
    { id: 'input-values', label: 'Read A, B', type: 'inputOutput' },
    { id: 'sum', label: 'Sum = A + B', type: 'process' },
    { id: 'difference', label: 'Difference = A - B', type: 'process' },
    { id: 'product', label: 'Product = A × B', type: 'process' },
    { id: 'quotient', label: 'Quotient = A / B', type: 'process' },
    { id: 'remainder', label: 'Remainder = A % B', type: 'process' },
    { id: 'display-results', label: 'Print All Results', type: 'inputOutput' },
    { id: 'end', label: 'End', type: 'terminator' },
  ),
]

  function makeFlowchart(i: number): FlowchartDefinition {
    const definition = experiments[i].flowchart
    const nodes = definition.nodes.filter(node => isPlayableText(node.label))
    const nodeIds = new Set(nodes.map(node => node.id))
    return {
      nodes,
      edges: definition.edges.filter(edge => nodeIds.has(edge.from) && nodeIds.has(edge.to)),
    }
  }

  function makeQuiz(i: number, language: Language): Quiz[] {
    const experiment = experiments[i]
    const quizzes: Quiz[][] = [
      [
        { question: 'What exact text is printed by this Hello World program?', options: ['Hello World', 'World Hello', 'Hello', 'Goodbye'], answer: 0, explanation: 'The output statement prints Hello World exactly.' },
        { question: 'Which operation is the main task in this program?', options: ['Display output', 'Read two numbers', 'Calculate division', 'Sort a list'], answer: 0, explanation: 'Hello World only displays text and does not require input or calculation.' },
        { question: 'What happens when the print statement is removed?', options: ['Nothing is displayed', 'Rahul is displayed', 'The program asks for input', 'A number is calculated'], answer: 0, explanation: 'Without the output statement, the program produces no output.' },
      ],
      [
        { question: 'How many lines are printed by this personal details program?', options: ['3', '1', '4', '2'], answer: 0, explanation: 'The program prints name, age and city on three lines.' },
        { question: 'Which value belongs to the age field?', options: ['18', 'Rahul', 'Vadodara', 'None'], answer: 0, explanation: 'The sample details define 18 as the age.' },
        { question: 'What is the first line of the identity card output?', options: ['Rahul', '18', 'Vadodara', 'ID CARD'], answer: 0, explanation: 'Rahul is printed as the first detail.' },
      ],
      [
        { question: 'What value is read and printed back by this program?', options: ['Rahul', '42', '18', 'Vadodara'], answer: 0, explanation: 'The program stores Rahul as the entered name and prints it.' },
        { question: 'Which input operation reads the name?', options: ['Input statement', 'Output statement', 'Header', 'Comment'], answer: 0, explanation: 'The input statement receives the name before it is printed.' },
        { question: 'What happens if the name input is Vivek?', options: ['Vivek is printed', 'Rahul is printed', 'No output appears', 'A number is printed'], answer: 0, explanation: 'The program prints the name entered by the user.' },
      ],
      [
        { question: 'If 42 is entered, what does this program display?', options: ['42', '24', '0', 'Nothing'], answer: 0, explanation: 'The integer entered is stored and then printed unchanged.' },
        { question: 'Which data type is used for the entered integer?', options: ['Integer', 'String', 'Boolean', 'Character'], answer: 0, explanation: 'The program reads and stores the value as an integer.' },
        { question: 'What is the purpose of the input statement here?', options: ['Receive a number', 'Print the heading', 'Calculate the sum', 'End the program'], answer: 0, explanation: 'The input statement receives the integer from the user.' },
      ],
      [
        { question: 'If the inputs are 12 and 8, what is their sum?', options: ['20', '4', '96', '12'], answer: 0, explanation: '12 plus 8 equals 20.' },
        { question: 'Which arithmetic operation is used?', options: ['Addition', 'Subtraction', 'Multiplication', 'Division'], answer: 0, explanation: 'The program adds the two entered numbers.' },
        { question: 'Which variable should contain the final sum?', options: ['sum', 'difference', 'remainder', 'input'], answer: 0, explanation: 'The sum variable stores a plus b.' },
      ],
      [
        { question: 'If balance is 500 and purchase is 125, what remains?', options: ['375', '625', '125', '500'], answer: 0, explanation: '500 minus 125 equals 375.' },
        { question: 'Which formula is used in this program?', options: ['Balance - Purchase', 'Balance + Purchase', 'Balance × Purchase', 'Balance / Purchase'], answer: 0, explanation: 'The remaining amount is balance minus purchase.' },
        { question: 'What should be printed after a 125 purchase from 500?', options: ['375', '125', '500', '625'], answer: 0, explanation: 'Subtracting 125 from 500 leaves 375.' },
      ],
      [
        { question: 'If 6 boxes contain 8 items each, what is the total?', options: ['48', '14', '40', '6'], answer: 0, explanation: 'Multiplication gives 6 × 8 = 48.' },
        { question: 'Which operation finds the total items?', options: ['Multiplication', 'Addition', 'Division', 'Remainder'], answer: 0, explanation: 'Multiplying boxes by items per box gives the total.' },
        { question: 'What should the result variable represent?', options: ['Total items', 'Number of boxes', 'Items in one box', 'Remaining items'], answer: 0, explanation: 'The result variable stores boxes multiplied by items per box.' },
      ],
      [
        { question: 'What is 20 divided into 4 equal groups?', options: ['5', '4', '16', '80'], answer: 0, explanation: 'The integer quotient of 20 divided by 4 is 5.' },
        { question: 'Which value is the dividend here?', options: ['20', '4', '5', '80'], answer: 0, explanation: '20 is divided by 4, so 20 is the dividend.' },
        { question: 'If slices is 20 and recipients is 4, what is the quotient?', options: ['5', '16', '24', '80'], answer: 0, explanation: 'The quotient is 20 / 4, which equals 5.' },
      ],
      [
        { question: 'What is the remainder when 17 is divided by 5?', options: ['2', '3', '5', '17'], answer: 0, explanation: '5 × 3 = 15, leaving a remainder of 2.' },
        { question: 'Which operator is used to find the remainder?', options: ['%', '/', '*', '++'], answer: 0, explanation: 'The remainder operator (%) returns the leftover value.' },
        { question: 'If candies is 17 and recipients is 5, how many remain?', options: ['2', '3', '5', '12'], answer: 0, explanation: 'After 15 candies are distributed, 2 remain.' },
      ],
      [
        { question: 'For 20 and 6, what is the remainder?', options: ['2', '3', '14', '26'], answer: 0, explanation: '20 divided by 6 leaves a remainder of 2.' },
        { question: 'Which result should be 26 for inputs 20 and 6?', options: ['Sum', 'Difference', 'Quotient', 'Remainder'], answer: 0, explanation: '20 plus 6 equals 26.' },
        { question: 'Which arithmetic result is 120 for inputs 20 and 6?', options: ['Product', 'Sum', 'Difference', 'Remainder'], answer: 0, explanation: '20 multiplied by 6 equals 120.' },
      ],
    ]
    const languageQuestion: Quiz = language === 'Python'
      ? { question: `Which Python operation is used by the ${experiment.title} program where needed?`, options: ['int(input())', 'print()', '//', 'Both input and output may be used'], answer: 3, explanation: 'Python programs use input(), int(), and print() according to the experiment.' }
      : language === 'Java'
        ? { question: `Which Java output statement is used in ${experiment.title}?`, options: ['System.out.println()', 'cout', 'printf()', 'print()'], answer: 0, explanation: 'Java uses System.out.println() to print a complete output line.' }
        : language === 'C++'
          ? { question: `Which C++ output statement is used in ${experiment.title}?`, options: ['std::cout', 'System.out.println()', 'print()', 'puts()'], answer: 0, explanation: 'C++ uses std::cout with the output stream operator.' }
          : { question: `Which C output function is used in ${experiment.title}?`, options: ['printf()', 'cout', 'print()', 'System.out.println()'], answer: 0, explanation: 'C uses printf() to display formatted output.' }
    return [...quizzes[i], languageQuestion]
  }

  const experiments: Experiment[] = experimentCatalog.map((item, i) => ({
    no: i + 1,
    title: item.title,
    mission: item.mission,
    description: item.description,
    inputs: [...item.inputs],
    result: item.expectedOutput,
    algorithm: [...algorithms[i]],
    flowchart: flowchartData[i],
    programs: {
      C: createCanonicalProgram('C', i),
      'C++': createCanonicalProgram('C++', i),
      Python: createCanonicalProgram('Python', i),
      Java: createCanonicalProgram('Java', i),
    },
    quiz: [],
  }))

  function defaultProgress(): Progress {
    const completed: Progress['completed'] = {}
    const xp: Progress['xp'] = {}
    const difficulty: Progress['difficulty'] = {}
    const mistakes: Progress['mistakes'] = {}
    languages.forEach(lang => {
      completed[lang] = {}
      xp[lang] = 0
      difficulty[lang] = {} as Record<GameId, 'Easy' | 'Medium' | 'Hard'>
      mistakes[lang] = {} as Record<GameId, number>
      tabs.forEach(tab => { difficulty[lang][tab.id] = 'Easy'; mistakes[lang][tab.id] = 5 })
    })
    return { completed, xp, difficulty, mistakes, profile: { name: '', enrollment: '', institution: '' } }
  }

  function readProgress():Progress {
    const baseline=defaultProgress()
    try{
      const saved=JSON.parse(getProgressItem('codeWithVivekProgress')||'{}')
      return {...baseline,...saved,profile:{...baseline.profile,...saved.profile},completed:{...baseline.completed,...saved.completed},xp:{...baseline.xp,...saved.xp},difficulty:{...baseline.difficulty,...saved.difficulty},mistakes:{...baseline.mistakes,...saved.mistakes}}
    }catch{return baseline}
  }
  let progress:Progress=readProgress()
  let teacherRows:StudentRow[]=[]
  let teacherLoaded=false,teacherError='',teacherLoading=false
  const state = {
    chapter: 1,
    dsaChapter: 18,
    language: 'C' as Language,
    colorTheme: savedColorTheme(),
    layoutDensity: (layoutDensities.includes(localStorage.getItem('codeWithVivekLayout') as LayoutDensity)
      ? localStorage.getItem('codeWithVivekLayout')
      : 'Comfortable') as LayoutDensity,
    experiment: 1,
    game: 'algorithm' as GameId,
    slide: 1,
    slideDirection: 'forward' as 'forward' | 'backward',
    introLine: 0,
    introLineKey: '',
    view: 'website' as 'website' | 'mobile',
    nav: 'home',
    mobilePickerOpen: false,
    sidebarCollapsed: false,
    mobileNavOpen: false,
    indexLanguage: 'C' as Language,
    labSelection: undefined as {index:number;lang:Language}|undefined,
    workspaceFocus: false,
    attempts: {} as Record<string, any>,
    battle: {
      active: false,
      topic: 'programming' as 'all'|'programming'|'dsa'|'kr'|'pps'|'oop',
      activePool: [] as Experiment[],
      poolLanguages: [] as Language[],
      dsaRound: 0,
      seenDsa: [] as number[],
      languageChoice: 'C' as Language | 'Random',
      turnStartedAt: 0,
      stageDeadline: 0,
      mode: 'local' as 'device' | 'local' | 'online',
      round: 0,
      stage: 0,
      rounds: [] as number[],
      games: [] as ('algorithm' | 'flowchart' | 'code')[],
      playerScore: 0,
      playerTwoScore: 0,
      stepStartScore: [0, 0] as [number, number],
      streaks: [0, 0] as [number, number],
      feedback: '',
      feedbackType: '' as '' | 'correct' | 'incorrect',
      timedOut: false,
      battleTurn: 'player1' as 'player1' | 'player2',
      sharedMoves: [] as { owner: 'P1' | 'P2'; text: string }[],
      seconds: 60,
      timerRunning: false,
      complete: false,
      roundResolved: false,
      stepComplete: false,
      stepWinner: '' as '' | 'Player 1' | 'Player 2' | 'Draw',
      execution: null as BattleExecution | null,
      executionRunning: false,
      executionGeneration: 0,
    },
    installPrompt: null as any,
    offline: !navigator.onLine,
  }
  let battleCountdownHandle: number | undefined

  const save = () => setProgressItem('codeWithVivekProgress', JSON.stringify(progress))
  const key = () => (state.nav==='battle'?'battle-'+state.battle.dsaRound+'-':'')+`${state.language}-${state.experiment}-${state.game}`
  function isPlayableText(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0
  }

  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

  function highlightSource(source: string) {
    const tokenPattern = /#include\s*<[^>]+>|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*|\b(?:int|void|return|include|public|private|class|static|String|new|import|from|as|def|print|input|if|else|for|while|Scanner|std)\b/g
    let output = ''
    let cursor = 0
    for (const match of source.matchAll(tokenPattern)) {
      const start = match.index!
      const token = match[0]
      const kind = token.startsWith('#include') || token.startsWith('import ') ? 'syntax-preprocessor'
        : token.startsWith('"') || token.startsWith("'") ? 'syntax-string'
        : token.startsWith('//') ? 'syntax-comment'
        : 'syntax-keyword'
      output += escapeHtml(source.slice(cursor, start))
      output += `<span class="${kind}">${escapeHtml(token)}</span>`
      cursor = start + token.length
    }
    return output + escapeHtml(source.slice(cursor))
  }

  function currentExperiment():Experiment { return state.nav==='battle'&&state.battle.active?state.battle.activePool[state.battle.dsaRound]||experiments[0]:experiments[state.experiment-1] }
  function currentFlowchart(exp:Experiment){return exp.no>10?exp.flowchart:makeFlowchart(exp.no-1)}
  function ensureAttempt() {
    const k = key()
    if (state.attempts[k]) return state.attempts[k]
    const exp = currentExperiment()
    const flowNodes = state.game === 'flowchart' ? currentFlowchart(exp).nodes : undefined
    const codeFragments = state.game === 'code'
      ? codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
      : undefined
    const base = state.game === 'algorithm' ? exp.algorithm.filter(isPlayableText)
      : state.game === 'flowchart' ? flowNodes!.map(node => node.label)
      : state.game === 'code' ? codeFragments!.map(fragment => fragment.label)
      : []
    const items = base.map((text, i) => ({
      id: `${k}-${i}`,
      text,
      source: codeFragments?.[i].source,
      node: flowNodes?.[i],
      placed: false,
    }))
    state.attempts[k] = {
      available: [...items].sort(() => Math.random() - 0.5),
      answer: [] as typeof items,
      mistakes: 0,
      complete: false,
      quizIndex: 0,
      incorrectIds: [],
      hintLevel: 0,
    }
    return state.attempts[k]
  }

  function isGameComplete(game: GameId) {
    return progress.completed[state.language]?.[state.experiment]?.[game] === true
  }

  function experimentComplete(expNo: number, language = state.language) {
    return tabs.every(t => progress.completed[language]?.[expNo]?.[t.id] === true)
  }

  function completedCount(language = state.language) {
    let count = 0
    for (let i = 1; i <= 10; i++) if (experimentComplete(i, language)) count++
    return count
  }

  function logo() {
    return `<div class="brand"><div class="brand-logo" aria-hidden="true">&lt;/&gt;</div><div class="brand-title">Code with Vivek</div></div>`
  }

  function renderHeader() {
    return `<header class="topbar professional-topbar">
      <button type="button" class="chrome-button sidebar-toggle" id="sidebarToggle" aria-label="Toggle navigation" aria-controls="mainNav" title="Toggle navigation"><span aria-hidden="true">☰</span></button>
      ${logo()}
      <button type="button" class="chrome-button focus-toggle" id="workspaceFocus" aria-label="Full screen workspace" aria-pressed="${state.workspaceFocus}" title="Full screen workspace"><span aria-hidden="true">${state.workspaceFocus?'⤢':'⛶'}</span><span class="focus-label">${state.workspaceFocus?'Exit focus':'Focus'}</span></button>
      <div class="preview-toggle" aria-label="Display mode"><button class="${state.view === 'website' ? 'active' : ''}" data-view="website" aria-pressed="${state.view === 'website'}" aria-label="Website View" title="Website View"><span aria-hidden="true">▣</span> Web</button><button class="${state.view === 'mobile' ? 'active' : ''}" data-view="mobile" aria-pressed="${state.view === 'mobile'}" aria-label="Mobile App View" title="Mobile App View"><span aria-hidden="true">▯</span> App</button></div>
      ${renderThemeSelect()}
    </header>`
  }

  function renderThemeSelect() {
    return `<label class="theme-control" title="Color Theme"><span class="sr-only">Color Theme</span><select data-appearance="theme" aria-label="Color Theme">${colorThemes.map(theme => `<option ${theme === state.colorTheme ? 'selected' : ''}>${theme}</option>`).join('')}</select></label>`
  }

  function renderStats() {
    const language=state.nav==='awards'?state.indexLanguage:state.language
    const stats=certificateProgress(language)
    return `<section class="stats-row account-stats progress-stats" aria-label="Learning progress">
      <div class="stat stat-blue"><span>Code completed</span><strong>${stats.code}</strong></div>
      <div class="stat stat-green"><span>Learning completed</span><strong>${stats.learning}</strong></div>
      <div class="stat"><span>Silver / Gold</span><strong>${stats.silver} / ${stats.gold}</strong></div>
      <div class="stat"><span>Score</span><strong>${progress.xp[language] || 0}</strong></div>
    </section>`
  }

  function renderSelects() {
    return `<div class="control-row compact-lesson-selects oop-chapter-select">
      <label><span class="sr-only">Chapter</span><select id="chapterSelect" aria-label="Chapter"><optgroup label="Programming Chapters"><option value="1" ${state.chapter === 1 ? 'selected' : ''}>01 · Programming Basics</option>${programmingChapterNames.map((name,i)=>`<option value="${i+4}" ${state.chapter===i+4?'selected':''}>${String(i+2).padStart(2,'0')} · ${name}</option>`).join('')}</optgroup><optgroup label="Practical Labs"><option value="2" ${state.chapter === 2 ? 'selected' : ''}>OOP Practical Lab</option><option value="3" ${state.chapter === 3 ? 'selected' : ''}>Basic Code Practical Lab</option><option value="33" ${state.chapter===33?'selected':''}>Dennis Ritchie Programming Lab</option><option value="34" ${state.chapter>=34&&state.chapter<=46?'selected':''}>Parul University DSA Practical Lab</option></optgroup></select></label>
      ${state.chapter>=34&&state.chapter<=46?`<label><span class="sr-only">Parul University DSA Lab</span><select id="puLabSelect" aria-label="Parul University DSA Lab">${puDsaLabNames.map((name,i)=>`<option value="${i+34}" ${state.chapter===i+34?'selected':''}>Lab ${String(i+1).padStart(2,'0')} · ${escapeHtml(name)}</option>`).join('')}</select></label>`:''}
    </div>`
  }

  function renderDsaSelects(){
    return '<div class="control-row compact-lesson-selects oop-chapter-select"><label><span class="sr-only">DSA Chapter</span><select id="dsaChapterSelect" aria-label="DSA Chapter">'+'<optgroup label="DSA Chapters · 150 Experiments">'+dsaChapterNames.map((name,i)=>'<option value="'+(i+18)+'" '+(state.dsaChapter===i+18?'selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+escapeHtml(name)+'</option>').join('')+'</optgroup></select></label></div>'
  }
  function renderAppearanceSettings() {
    return `<label>Layout<select data-appearance="layout">${layoutDensities.map(layout => `<option ${layout === state.layoutDensity ? 'selected' : ''}>${layout}</option>`).join('')}</select></label>`
  }

  function renderMobilePicker() {
    if (!state.mobilePickerOpen) return ''
    return `<div class="mobile-picker-backdrop" role="presentation">
      <section class="mobile-picker-sheet" role="dialog" aria-modal="true" aria-label="Choose learning content">
        <div class="mobile-picker-grip"></div>
        <div class="mobile-picker-heading">
          <div><span class="eyebrow">LEARNING SELECTION</span><h2>Choose your lesson</h2></div>
          <button type="button" class="mobile-picker-close" id="mobilePickerClose" aria-label="Close selection">×</button>
        </div>
        <div class="mobile-picker-section">
          <strong>Chapter</strong>
          <div class="mobile-option-slider">
            <button type="button" class="mobile-option-card chapter-card selected" data-mobile-chapter="1">
              <span class="mobile-option-code">01</span>
              <strong>Programming Basics</strong>
            </button>
          </div>
        </div>
        <div class="mobile-picker-section appearance-settings">
          ${renderAppearanceSettings()}
        </div>
        <div class="mobile-picker-section">
          <strong>Experiment</strong>
          <div class="mobile-option-slider experiment-options">${experiments.map(exp => `
            <button type="button" class="mobile-option-card experiment-card ${exp.no === state.experiment ? 'selected' : ''}" data-mobile-experiment="${exp.no}" aria-pressed="${exp.no === state.experiment}">
              <span class="mobile-option-code">${String(exp.no).padStart(3, '0')}</span>
              <strong>${exp.title}</strong>${exp.no === state.experiment ? '<span class="selected-experiment-check" aria-hidden="true">✓</span>' : ''}
            </button>`).join('')}</div>
        </div>
        <button type="button" class="primary mobile-picker-done" id="mobilePickerDone">Done</button>
      </section>
    </div>`
  }

  function navIcon(id:string) {
    const paths:Record<string,string> = {
      home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
      games:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
      dsa:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
      battle:'<path d="m3 3 7 2 11 14-2 2L5 10 3 3Zm18 0-7 2-4 5m-2 4-5 5 2 2 5-4"/>',
      awards:'<path d="M8 3h8v6a4 4 0 0 1-8 0zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 1v5m-5 3h10"/>',
      profile:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'
    }
    return '<svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg>'
  }
  function renderNav() {
    const items = [['home','Home','Home'],['games','Programming','Code'],['dsa','DSA','DSA'],['battle','Battle','Battle'],['awards','Awards','Awards'],['profile','Profile','Profile']]
    return `<nav id="mainNav" class="nav professional-nav" aria-label="Main navigation">${items.map(([id,label,short]) => `<button type="button" class="${state.nav === id ? 'active' : ''}" data-nav="${id}" aria-label="${label}" title="${label}" ${state.nav===id?'aria-current="page"':''}>${navIcon(id)}<span class="nav-label">${label}</span><span class="nav-short">${short}</span></button>`).join('')}<button type="button" class="nav-more ${['awards','profile'].includes(state.nav)?'active':''}" id="navMore" aria-label="More navigation" aria-expanded="${state.mobileNavOpen}"><span class="nav-more-icon" aria-hidden="true">⋯</span><span>More</span></button></nav>`
  }

  function syncChrome() {
    const shell = document.querySelector<HTMLElement>('.professional-shell')
    if(!shell)return
    shell.classList.toggle('sidebar-collapsed',state.sidebarCollapsed)
    shell.classList.toggle('mobile-nav-open',state.mobileNavOpen)
    shell.classList.toggle('workspace-focus',state.workspaceFocus)
    const drawer=shell.querySelector<HTMLElement>('.mobile-drawer');if(drawer)drawer.inert=!state.mobileNavOpen
    const mobile=window.matchMedia('(max-width: 760px)').matches||state.view==='mobile'
    document.querySelector('#sidebarToggle')?.setAttribute('aria-expanded',String(mobile?state.mobileNavOpen:!state.sidebarCollapsed))
    document.querySelector('#navMore')?.setAttribute('aria-expanded',String(state.mobileNavOpen))
    const focus=document.querySelector<HTMLButtonElement>('#workspaceFocus')
    if(focus){
      focus.setAttribute('aria-pressed',String(state.workspaceFocus))
      focus.setAttribute('aria-label',state.workspaceFocus?'Exit full screen workspace':'Full screen workspace')
      focus.querySelector('.focus-label')!.textContent=state.workspaceFocus?'Exit focus':'Focus'
      focus.querySelector('span[aria-hidden]')!.textContent=state.workspaceFocus?'⤢':'⛶'
    }
  }

  function stopBattleTimers() {
    if (battleCountdownHandle !== undefined) window.clearInterval(battleCountdownHandle)
    battleCountdownHandle = undefined
  }

  function startBattleTimers() {
    stopBattleTimers()
    battleCountdownHandle = window.setInterval(() => {
      if (state.nav !== 'battle' || !state.battle.active || state.battle.roundResolved) return
      const now = performance.now()
      state.battle.seconds = Math.max(0, Math.ceil((state.battle.stageDeadline - now) / 1000))
      if (state.battle.seconds <= 0) {
        state.battle.seconds = 0
        state.battle.timerRunning = false
        resolveBattleSequence()
        stopBattleTimers()
        render()
        return
      }
      const timer = document.querySelector('#battleTimer')
      if (timer) {
        timer.textContent = `⏱ ${state.battle.seconds}s`
        timer.classList.toggle('danger', state.battle.seconds <= 10)
      }
      const response = document.querySelector('#battleResponseTimer')
      if (response) {
        const elapsed = Math.max(0, (now - state.battle.turnStartedAt) / 1000)
        response.textContent = `⚡ ${elapsed.toFixed(1)}s · +${10 + battleSpeedBonus(elapsed)} possible`
        response.setAttribute('data-bonus', String(battleSpeedBonus(elapsed)))
      }
    }, 250)

  }

  type BattleTopic='all'|'programming'|'dsa'|'kr'|'pps'|'oop'
  function buildBattlePool(topic:BattleTopic,lang:Language):Experiment[]{
    const adapt=(e:{id:string;title:string;concept:string;steps:string[];sample?:string;input?:boolean},source:string,no:number):Experiment=>{
      const nodes:FlowchartNode[]=e.steps.map((label,i)=>({id:'b-'+i,label,type:i===0||i===e.steps.length-1?'terminator':/Check|Compare|Repeat|Choose|Test/.test(label)?'decision':/Read|Display/.test(label)?'inputOutput':'process'}))
      return {no,title:e.title,mission:e.concept,description:e.concept,inputs:e.sample?[e.sample]:e.input?['Rahul']:[],result:'',algorithm:e.steps,flowchart:{nodes,edges:nodes.slice(1).map((n,i)=>({from:nodes[i].id,to:n.id}))},programs:{C:source,'C++':source,Java:source,Python:source},quiz:[]}
    }
    const out:Experiment[]=[]
    if(topic==='all'||topic==='programming'){
      out.push(...experiments)
      for(let ch=4;ch<=17;ch++)out.push(...programmingCatalog(ch).map((e,i)=>adapt(e,e.source(lang,3),500+ch*10+i)))
    }
    if(topic==='all'||topic==='dsa')out.push(...dsaBattleEntries)
    if((topic==='all'||topic==='kr')&&lang==='C')out.push(...krCatalog.map((e,i)=>adapt(e,e.source('C',3),1000+i)))
    if(topic==='all'||topic==='pps')out.push(...ppsSpecs.map((e,i)=>adapt(e,lang==='C'?e.source('C',3):ppsLanguageSource(e.lab+'-'+e.id,lang,3,e.modification),2000+i)))
    if((topic==='all'||topic==='oop')&&lang!=='C')out.push(...oopSpecs.map((e,i)=>adapt(e,e.source(lang as OopLanguage,3),3000+i)))
    return out
  }
  function startBattle() {
    const languages: Language[] = ['C', 'C++', 'Python', 'Java']
    const allowed=state.battle.topic==='kr'?(['C'] as Language[]):state.battle.topic==='oop'?languages.filter(l=>l!=='C'):languages
    state.language = state.battle.languageChoice === 'Random' ? allowed[Math.floor(Math.random() * allowed.length)] : allowed.includes(state.battle.languageChoice)?state.battle.languageChoice:allowed[0]
    if(state.battle.languageChoice==='Random'){
      const grouped=new Map<number,{exp:Experiment;lang:Language}[]>()
      for(const lang of allowed)for(const exp of buildBattlePool(state.battle.topic,lang)){
        const candidates=grouped.get(exp.no)||[];candidates.push({exp,lang});grouped.set(exp.no,candidates)
      }
      const selected=[...grouped.values()].map(c=>c[Math.floor(Math.random()*c.length)])
      state.battle.activePool=selected.map(c=>c.exp)
      state.battle.poolLanguages=selected.map(c=>c.lang)
    }else{
      state.battle.activePool=buildBattlePool(state.battle.topic,state.language)
      state.battle.poolLanguages=state.battle.activePool.map(()=>state.language)
    }
    state.battle.dsaRound=0
    state.battle.mode = 'local'
    state.battle.seenDsa=[]
    state.battle.round = 1
    state.battle.stage = 0
    state.battle.playerScore = 0
    state.battle.playerTwoScore = 0
    state.battle.streaks = [0, 0]
    state.battle.battleTurn = 'player1'
    state.battle.sharedMoves = []
    state.battle.seconds = 60
    state.battle.timerRunning = true
    state.battle.complete = false
    state.battle.roundResolved = false
    state.battle.stepComplete = false
    state.battle.stepWinner = ''
    state.battle.active = true
    state.attempts = {}
    prepareBattleRound()
    startBattleTimers()
  }

  function prepareBattleRound() {
    const battleGames: ('algorithm' | 'flowchart' | 'code')[] = ['algorithm', 'flowchart', 'code']
    if (state.battle.stage === 0) {
      let pool=state.battle.activePool.map((_,i)=>i).filter(i=>!state.battle.seenDsa.includes(i))
      if(!pool.length){state.battle.seenDsa=[];pool=state.battle.activePool.map((_,i)=>i)}
      // Prefer a different programming chapter from the previous round, while preserving all 150 entries.
      if(state.battle.topic==='programming'&&state.battle.round>1){
        const chapterOf=(i:number)=>{const no=state.battle.activePool[i].no;return no<=10?1:Math.floor((no-500)/10)-2}
        const previous=chapterOf(state.battle.dsaRound)
        const different=pool.filter(i=>chapterOf(i)!==previous)
        if(different.length)pool=different
      }
      state.battle.dsaRound=pool[Math.floor(Math.random()*pool.length)]
      state.battle.seenDsa.push(state.battle.dsaRound)
      state.language=state.battle.poolLanguages[state.battle.dsaRound]
    }
    state.game = battleGames[state.battle.stage]
    state.battle.battleTurn = (state.battle.round + state.battle.stage) % 2 === 1 ? 'player1' : 'player2'
    state.battle.sharedMoves = []
    state.battle.executionGeneration++
    state.battle.execution=null
    state.battle.executionRunning=false
    state.battle.stepStartScore = [state.battle.playerScore, state.battle.playerTwoScore]
    state.battle.streaks = [0, 0]
    state.battle.feedback = ''
    state.battle.feedbackType = ''
    state.battle.timedOut = false
    state.battle.roundResolved = false
    state.battle.stepComplete = false
    state.battle.stepWinner = ''
    state.battle.seconds = 60
    state.battle.turnStartedAt = performance.now()
    state.battle.stageDeadline = state.battle.turnStartedAt + 60000
    state.battle.timerRunning = true
    state.slide = 1
    state.attempts = {}
  }

  function advanceBattleRound() {
    if (state.battle.stage < 2) {
      state.battle.stage++
    } else {
      state.battle.stage = 0
      state.battle.round++
    }
    prepareBattleRound()
    startBattleTimers()
    render()
  }

  async function autoRunBattleCode(retry=false) {
    if(state.game!=='code'||state.battle.timedOut||state.battle.executionRunning||(!retry&&state.battle.execution))return
    const exp=currentExperiment(),attempt=ensureAttempt()
    const base=getBattleBase(exp)
    if(!base.length||attempt.answer.length!==base.length||state.battle.sharedMoves.length!==base.length)return
    const generation=++state.battle.executionGeneration
    state.battle.executionRunning=true
    if(retry){state.battle.execution=null;render()}
    const result=await executeArrangedBattleCode({
      language:state.language,
      canonical:exp.programs[state.language],
      fragments:attempt.answer.map((block:{source?:string})=>block.source??''),
      input:exp.inputs.join('\n')
    },runLocalProgram,fetch,retry)
    // Never let an old compiler response overwrite a new or exited battle.
    if(generation!==state.battle.executionGeneration||state.nav!=='battle'||!state.battle.active||state.battle.complete)return
    state.battle.execution=result
    state.battle.executionRunning=false
    render()
    requestAnimationFrame(()=>document.querySelector('#battleExecution')?.scrollIntoView({block:'nearest',behavior:'auto'}))
  }

  function resolveBattleSequence() {
    if (state.battle.stepComplete) return
    const p1 = state.battle.playerScore - state.battle.stepStartScore[0]
    const p2 = state.battle.playerTwoScore - state.battle.stepStartScore[1]
    state.battle.stepComplete = true
    state.battle.roundResolved = true
    state.battle.timedOut = state.battle.seconds <= 0
    state.battle.stepWinner = p1 === p2 ? 'Draw' : p1 > p2 ? 'Player 1' : 'Player 2'
    state.battle.timerRunning = false
    // A completed code round automatically runs the verified assembled source.
    if(state.game==='code'&&!state.battle.timedOut)void autoRunBattleCode()
  }

  function finishBattle() {
    if(state.battle.executionRunning)return
    stopBattleTimers()
    state.battle.timerRunning = false
    state.battle.complete = true
    setProgressItem('codeWithVivekLastBattle', JSON.stringify({
      playerScore: state.battle.playerScore, playerTwoScore: state.battle.playerTwoScore, date: new Date().toISOString()
    }))
    render()
  }

  function battleSpeedBonus(seconds: number) {
    return seconds <= 3 ? 5 : seconds <= 6 ? 3 : seconds <= 10 ? 1 : 0
  }

  function scoreBattleMove(correct: boolean) {
    const turn = state.battle.battleTurn
    const index = turn === 'player1' ? 0 : 1
    const elapsed = Math.max(0, (performance.now() - state.battle.turnStartedAt) / 1000)
    const speed = correct ? battleSpeedBonus(elapsed) : 0
    let points = correct ? 10 + speed : -5
    let bonus = false
    if (correct) {
      state.battle.streaks[index]++
      if (state.battle.streaks[index] % 3 === 0) { points += 5; bonus = true }
    } else state.battle.streaks[index] = 0
    if (index === 0) state.battle.playerScore += points
    else state.battle.playerTwoScore += points
    state.battle.feedback = correct
      ? `Player ${index + 1} · +${points} Score · ${elapsed.toFixed(1)}s${speed ? ` · ⚡ Speed +${speed}` : ''}${bonus ? ' · Combo +5!' : ''}`
      : `Player ${index + 1} · −5 · Incorrect block`
    state.battle.feedbackType = correct ? 'correct' : 'incorrect'
    state.battle.battleTurn = index === 0 ? 'player2' : 'player1'
    state.battle.turnStartedAt = performance.now()
  }

  function getBattleBase(exp: Experiment) {
    if (state.game === 'algorithm') return exp.algorithm.filter(isPlayableText)
    if (state.game === 'flowchart') return currentFlowchart(exp).nodes.map(node => node.label)
    return codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code).map(fragment => fragment.label)
  }

  function renderBattle() {
    if (!state.battle.active) {
      return `<section class="page-card battle-page">
        <div class="battle-hero"><span class="eyebrow">CONTINUOUS CHALLENGE</span><h1>Code Battle</h1>
        <div class="battle-language-select"><strong>Choose topic</strong><div class="battle-language-options">${(['all','programming','dsa','kr','pps','oop'] as const).map(topic=>`<button class="battle-language-option ${state.battle.topic===topic?'selected':''}" data-battle-topic="${topic}">${({all:'All Topics',programming:'Programming (150)',dsa:'DSA',kr:'Dennis Ritchie',pps:'Basic Lab',oop:'OOP Lab'})[topic]}</button>`).join('')}</div></div><div class="battle-language-select"><strong>Choose language</strong><small>Random changes the language each round. Programming draws from all 15 chapters without repeating a program until all 150 are played.</small><div class="battle-language-options">${ (state.battle.topic==='kr'?['C'] as const:state.battle.topic==='oop'?['C++','Python','Java','Random'] as const:['C','C++','Python','Java','Random'] as const).map(lang => `<button class="battle-language-option ${state.battle.languageChoice === lang ? 'selected' : ''}" data-battle-language="${lang}" aria-pressed="${state.battle.languageChoice === lang}">${lang}</button>`).join('')}</div></div>
        <div class="battle-mode-grid">
          <button class="battle-mode-card selected" id="startBattleBtn"><span class="battle-mode-icon">🎮</span><strong>Play with 2 Players</strong><small>Take turns on this device</small></button>
          <button class="battle-mode-card" disabled><span class="battle-mode-icon">🌐</span><strong>Play Online</strong><small>Coming soon</small></button>
        </div></div>
      </section>`
    }

    if (state.battle.complete) {
      const winner = state.battle.playerScore === state.battle.playerTwoScore
        ? 'Draw'
        : state.battle.playerScore > state.battle.playerTwoScore ? 'Player 1 Wins' : 'Player 2 Wins'
      return `<section class="page-card battle-page">
        <div class="battle-result"><span class="eyebrow">BATTLE COMPLETE</span><h1>${winner}</h1>
        <div class="battle-score"><div><span>Player 1 · Score</span><strong>${state.battle.playerScore}</strong></div><div><span>Player 2 · Score</span><strong>${state.battle.playerTwoScore}</strong></div></div>
        <button class="primary" id="battleAgainBtn">Play Again</button></div>
      </section>`
    }

    const exp = currentExperiment()
    const attempt = ensureAttempt()
    const base = getBattleBase(exp)
    if (!state.battle.stepComplete && base.length > 0 && state.battle.sharedMoves.length >= base.length) {
      resolveBattleSequence()
      stopBattleTimers()
    }
    const playerOneMoves = state.battle.sharedMoves.filter(move => move.owner === 'P1').length
    const playerTwoMoves = state.battle.sharedMoves.filter(move => move.owner === 'P2').length
    const gameLabel = tabs.find(tab => tab.id === state.game)?.label || 'Algorithm'
    const activeOne = !state.battle.stepComplete && state.battle.battleTurn === 'player1'
    const activeTwo = !state.battle.stepComplete && state.battle.battleTurn === 'player2'
    const turnLabel = state.battle.stepComplete ? (state.battle.timedOut ? 'Time is up' : 'Step complete')
      : `Player ${activeOne ? '1' : '2'}'s turn`
    const placedCount=state.battle.sharedMoves.length
    const assembled=state.game==='code' ? attempt.answer.map((block:any)=>block.source??'').join('') : ''
    const sharedSlots = state.battle.sharedMoves.map((move,i) => {
      const content = state.game === 'code' ? `<pre>${highlightSource((attempt.answer[i]?.source??move.text).replace(/\r?\n$/,''))}</pre>` : `<strong>${escapeHtml(move.text)}</strong>`
      return `<div class="battle-shared-slot filled ${move.owner === 'P1' ? 'p1-block' : 'p2-block'}"><span class="battle-slot-number">${i + 1}</span>${content}<b class="${move.owner === 'P1' ? 'owner-player-one' : 'owner-player-two'}">${move.owner}</b></div>`
    }).join('') + (!state.battle.stepComplete&&placedCount<base.length?`<div class="battle-shared-slot pending-slot"><span class="battle-slot-number">${placedCount+1}</span><span>Select the next block</span></div>`:'')
    const codeBoard=state.game==='code'&&placedCount===base.length&&base.length>0
      ? `<div class="battle-code-board" aria-label="Complete source code">${assembled.replace(/\r\n/g,'\n').split('\n').map((line:string,i:number)=>`<div class="battle-code-line"><span>${i+1}</span><pre>${highlightSource(line)||' '}</pre></div>`).join('')}</div>` : sharedSlots
    const progress = base.length ? state.battle.sharedMoves.length / base.length * 100 : 0

    return `<section class="page-card battle-page battle-live" data-battle-stage="${state.battle.dsaRound}:${state.battle.stage}" data-placed="${state.battle.sharedMoves.length}">
      <div class="battle-heading"><div><span class="eyebrow">ROUND ${state.battle.round} · ${state.battle.stage + 1}/3</span><h1>${exp.title}</h1></div><div class="battle-heading-right"><span class="battle-language-badge">${state.language}</span><span class="battle-game-type">${gameLabel}</span><span class="battle-timer ${state.battle.seconds <= 10 ? 'danger' : ''}" id="battleTimer">⏱ ${state.battle.seconds}s</span></div></div>
      ${problemMarkup(exp.title,exp.description,state.language,exp.inputs.join('\n'),exp.result||undefined)}
      <div class="battle-scoreboard" aria-label="Scoreboard">
        <div class="battle-score-card p1 ${activeOne ? 'active-turn' : ''}"><span class="battle-participant"><span class="battle-avatar player-avatar">P1</span><span>Player 1</span></span><strong class="battle-score-value" aria-label="Player 1 score">${state.battle.playerScore}</strong><small>${activeOne ? 'Your turn' : state.battle.stepComplete ? playerOneMoves + ' correct' : 'Waiting'}</small></div>
        <div class="battle-score-card p2 ${activeTwo ? 'active-turn' : ''}"><span class="battle-participant"><span class="battle-avatar player-two-avatar">P2</span><span>Player 2</span></span><strong class="battle-score-value" aria-label="Player 2 score">${state.battle.playerTwoScore}</strong><small>${activeTwo ? 'Your turn' : state.battle.stepComplete ? playerTwoMoves + ' correct' : 'Waiting'}</small></div>
      </div>
      <div class="battle-turn-row ${activeOne ? 'p1-turn' : activeTwo ? 'p2-turn' : ''}"><strong>${turnLabel}</strong>${!state.battle.stepComplete ? `<span class="battle-response" id="battleResponseTimer" data-bonus="${battleSpeedBonus((performance.now() - state.battle.turnStartedAt) / 1000)}">⚡ ${((performance.now() - state.battle.turnStartedAt) / 1000).toFixed(1)}s · +${10 + battleSpeedBonus((performance.now() - state.battle.turnStartedAt) / 1000)} possible</span>` : ''}<span>${state.battle.sharedMoves.length}/${base.length} blocks</span></div>
      <div class="battle-stage-progress" role="progressbar" aria-label="Blocks completed" aria-valuenow="${state.battle.sharedMoves.length}" aria-valuemax="${base.length}" aria-valuemin="0"><span style="width:${progress}%"></span></div>
      <div class="battle-workspace ${state.battle.stepComplete?'step-finished':''}">
        ${!state.battle.stepComplete ? renderBattleAvailableBlocks(attempt) : ''}
        ${state.game === 'flowchart' ? renderBattleFlowchart(exp) : `<section class="battle-arranged" aria-label="Arrange blocks"><h2>${state.game==='code'?(placedCount===base.length?'Complete Code ✓':'Arrange Code'):(placedCount===base.length?'Complete Algorithm ✓':'Arrange Algorithm')}</h2><div class="battle-shared-list" data-battle-scroll="arranged" tabindex="0" aria-label="Placed blocks">${state.game==='code'?codeBoard:sharedSlots}</div></section>`}
      </div>
      ${state.battle.feedback ? `<div class="battle-move-feedback ${state.battle.feedbackType}" role="status">${escapeHtml(state.battle.feedback)}</div>` : ''}
      ${state.game==='code'&&exp.inputs.length?'<div class="battle-stdin"><strong>Sample input</strong><pre>'+escapeHtml(exp.inputs.join('\n'))+'</pre></div>':''}
      ${state.game==='code'&&(state.battle.executionRunning||state.battle.execution)?`<section id="battleExecution" class="battle-execution ${state.battle.execution?.kind||'running'}" role="status" aria-live="polite" aria-busy="${state.battle.executionRunning}"><h2>${state.battle.executionRunning?'Running arranged code…':escapeHtml(state.battle.execution!.label)}</h2><pre>${state.battle.executionRunning?'Executing the completed program automatically.':escapeHtml(state.battle.execution!.output||'(No output)')}</pre>${!state.battle.executionRunning&&state.battle.execution?.detail?`<p class="battle-execution-detail">${escapeHtml(state.battle.execution.detail)}</p>`:''}${!state.battle.executionRunning&&(state.battle.execution?.retryable||state.battle.execution?.kind==='unavailable')?`<button type="button" class="secondary battle-retry" id="retryBattleRun">↻ ${state.battle.execution?.kind==='verified'?'Try Live Run':'Retry Run'}</button>`:''}</section>`:''}
      ${state.battle.stepComplete ? `<div class="battle-congratulations"><span class="battle-trophy" aria-hidden="true">${state.battle.stepWinner === 'Draw' ? '🤝' : '🏆'}</span><h2>${state.battle.timedOut ? 'Time is up' : state.game==='code'?'Code arrangement complete!':'Step complete!'}</h2><p>${state.battle.stepWinner === 'Draw' ? 'Draw' : state.battle.stepWinner + ' wins this step'}</p><div class="battle-finish-actions"><button class="primary" id="nextBattleStepBtn" ${state.battle.executionRunning?'disabled':''}>${state.battle.executionRunning?'Running Code…':state.battle.stage === 2 ? 'Next Round →' : 'Next Step →'}</button>${state.battle.stage === 2 ? '<button class="secondary" id="finishBattleBtn" '+(state.battle.executionRunning?'disabled':'')+'>Finish Battle</button>' : ''}</div></div>` : ''}
      <div class="battle-round-status"><span>Correct +10–15 by speed · Wrong −5 · 3 correct +5 combo</span><button class="secondary" id="exitBattleBtn">Exit Battle</button></div>
    </section>`
  }

  function renderHome() {
    const index=renderIndexTree(state.indexLanguage)
    return '<section class="course-home">'+accountBar()+'<div class="course-home-head"><h1>Course Index</h1><button class="primary" data-action="continue">Continue Learning</button></div><div class="index-controls"><label>Progress language <select id="indexLanguage">'+languages.map(lang=>'<option '+(lang===state.indexLanguage?'selected':'')+'>'+lang+'</option>').join('')+'</select></label><div class="index-legend"><small>○ Not started</small><small class="legend-code">✓ Code completed</small><small class="legend-learn">✓ Learning completed</small></div></div><div class="course-index">'+index+'</div></section>'
  }

  function openPractical(chapter:number,index:number,lang:Language){
    if(state.battle.active){stopBattleTimers();state.battle.active=false;state.battle.timerRunning=false}
    state.nav=chapter>=18&&chapter<=32?'dsa':'games'
    if(state.nav==='dsa')state.dsaChapter=chapter
    else state.chapter=chapter
    if(chapter===1){state.experiment=index+1;state.language=lang}
    state.labSelection={index,lang}
    state.mobileNavOpen=false
    render()
    positionWorkspace()
  }

  function renderDrawer(){
    return '<button type="button" class="drawer-backdrop" aria-label="Close navigation"></button><aside class="mobile-drawer" aria-label="Navigation menu" inert><div class="drawer-head"><strong>Code with Vivek</strong><button type="button" id="drawerClose" aria-label="Close navigation">×</button></div>'+[['home','Home'],['games','Programming'],['dsa','Data Structures & Algorithms'],['battle','Battle'],['awards','Awards & Progress'],['profile','Profile & Settings']].map(([id,label])=>'<button type="button" data-nav="'+id+'">'+navIcon(id)+'<span>'+label+'</span></button>').join('')+'<button type="button" data-index-labs> '+navIcon('games')+'<span>Practical Labs</span></button></aside>'
  }

  function accountBar(){
    const user=account.user
    return `<section class="account-bar"><div><strong>${user?escapeHtml(user.name||user.email):'Your learning account'}</strong><small data-cloud-status role="status">${escapeHtml(account.enabled?account.status:'Guest · Google login setup pending')}</small></div>${user?'<button type="button" class="secondary" data-nav="profile">Profile</button>':`<button type="button" class="secondary" data-account-action="signin" ${account.enabled?'':'disabled'}>Continue with Google</button>`}</section>`
  }
  function renderAccountDetails(){
    const user=account.user
    return `<section class="account-details"><div class="account-bar"><div><strong>${user?escapeHtml(user.name||'Student'):'Guest learner'}</strong><small>${user?escapeHtml(user.email):'Sign in to use the same progress on multiple devices.'}</small><small data-cloud-status role="status">${escapeHtml(account.status)}</small></div>${user?'<button class="secondary" data-account-action="logout">Sign out</button>':`<button class="primary" data-account-action="signin" ${account.enabled?'':'disabled'}>Continue with Google</button>`}</div>
    ${!account.enabled?'<p>Google login requires Firebase configuration. You can continue using local progress.</p>':''}
    ${user?`<div class="account-actions"><button class="secondary" data-account-action="sync">Sync progress</button>${Object.keys(guestSnapshot()).length?'<button class="secondary" data-account-action="import">Import my guest progress</button>':''}</div>`:'<p>Google supplies your name and email. Authorized teachers can view learning progress and export records. No Gmail mailbox access is requested.</p>'}</section>`
  }
  function renderLanguageProgress(){
    return `<section class="profile-language-progress"><h3>Language-wise Progress</h3>${languages.map(lang=>{const stats=certificateProgress(lang),levels=fillLevelCounts(lang);return `<article class="profile-language"><div><strong>${lang}</strong><small>${stats.total} practicals</small></div><div class="profile-progress-track"><span style="width:${stats.total?stats.code/stats.total*100:0}%"></span><i style="width:${stats.total?stats.learning/stats.total*100:0}%"></i></div><small>Code ${stats.code} · Learn ${stats.learning} · Silver ${stats.silver} · Gold ${stats.gold}</small><small>Fill levels: 1 · ${levels[0]} | 2 · ${levels[1]} | 3 · ${levels[2]}</small></article>`}).join('')}</section>`
  }
  function teacherStats(row:StudentRow,language:Language){
    return certificateProgress(language,key=>row.progress[key]?.value??null)
  }
  function renderTeacher(){
    if(!account.user?.admin)return ''
    const stats=teacherRows.map(row=>teacherStats(row,state.indexLanguage))
    return `<section class="teacher-dashboard"><h3>Teacher Dashboard</h3><p>Read-only, self-reported learning progress for signed-in students. These records are not proctored grades.</p><div class="teacher-tools"><label>Language <select id="teacherLanguage">${languages.map(lang=>`<option ${lang===state.indexLanguage?'selected':''}>${lang}</option>`).join('')}</select></label><button class="secondary" data-account-action="teacher-load" ${teacherLoading?'disabled':''}>${teacherLoading?'Loading…':'Load students'}</button><button class="secondary" data-account-action="teacher-export" ${!teacherLoaded?'disabled':''}>Export CSV</button></div>
    ${teacherError?`<p role="alert">${escapeHtml(teacherError)}</p>`:''}
    ${teacherLoaded?`<div class="teacher-totals"><span>Students <b>${teacherRows.length}</b></span><span>Code <b>${stats.reduce((n,s)=>n+s.code,0)}</b></span><span>Learn <b>${stats.reduce((n,s)=>n+s.learning,0)}</b></span></div><label>Search students <input id="teacherSearch" placeholder="Name or email"></label><div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>Student</th><th>Code</th><th>Learn</th><th>Silver</th><th>Gold</th></tr></thead><tbody>${teacherRows.map((row,i)=>`<tr data-student-row><td><strong>${escapeHtml(row.name||'Student')}</strong><small>${escapeHtml(row.email)}</small></td><td>${stats[i].code}</td><td>${stats[i].learning}</td><td>${stats[i].silver}</td><td>${stats[i].gold}</td></tr>`).join('')}</tbody></table></div><small>Up to 2,000 students per load; export contains loaded records for selected language.</small>`:''}</section>`
  }
  function exportTeacherCsv(){
    if(!account.user?.admin||!teacherLoaded)return
    const cell=(value:unknown)=>{let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
    const rows=[['Name','Email','Language','Code Completed','Learning Completed','Silver','Gold'],...teacherRows.map(row=>{const s=teacherStats(row,state.indexLanguage);return [row.name,row.email,state.indexLanguage,s.code,s.learning,s.silver,s.gold]})]
    const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a');link.href=url;link.download='Code-with-Vivek-student-progress.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function renderProfile() {
    return `<section class="page-card profile"><span class="eyebrow">STUDENT PROFILE</span><h2>Your Learning Profile</h2>
      ${renderAccountDetails()}
      <div class="profile-form">
        <label>Full Name<input id="profileName" value="${escapeHtml(progress.profile.name||account.user?.name||'')}" placeholder="Enter full name"></label>
        <label>Enrollment Number<input id="profileEnrollment" value="${escapeHtml(progress.profile.enrollment)}" placeholder="Optional"></label>
        <label>Institution Name<input id="profileInstitution" value="${escapeHtml(progress.profile.institution)}" placeholder="Optional"></label>
        <button class="primary" id="saveProfile">Save Profile</button>
      </div>${renderLanguageProgress()}${renderTeacher()}<div class="profile-settings"><h3>Appearance &amp; app</h3>${renderAppearanceSettings()}<div class="profile-app-actions"><button id="installApp" class="secondary">Install App</button><button id="apkBtn" class="secondary unavailable" title="APK not configured">Android APK</button></div></div></section>`
  }

  function renderAwards() {
    const language=state.indexLanguage,stats=certificateProgress(language)
    const lastBattle = JSON.parse(getProgressItem('codeWithVivekLastBattle') || 'null') as { playerScore?: number; playerTwoScore?: number; playerXP?: number; playerTwoXP?: number; computerXP?: number; date: string } | null
    const lastBattlePlayerScore = lastBattle?.playerScore ?? lastBattle?.playerXP ?? 0
    const lastBattlePlayerTwoScore = lastBattle?.playerTwoScore ?? lastBattle?.playerTwoXP ?? lastBattle?.computerXP ?? 0
    const names=['Foundation','Intermediate','Advanced']
    const tier=(kind:'silver'|'gold',need:number)=>{
      const count=kind==='silver'?stats.code:stats.learning,earned=count>=need
      return `<article class="certificate-card certificate-${kind} ${earned?'earned':''}"><div class="certificate-seal" aria-hidden="true">★</div><h3>${kind==='silver'?'Silver':'Gold'} Certificate</h3><p>${kind==='silver'?'Algorithm · Flowchart · Code':'All 6 learning activities'}</p><div class="mini-progress" role="progressbar" aria-label="${kind} progress" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${Math.min(count,need)}"><span style="width:${Math.min(count/need*100,100)}%"></span></div><strong>${Math.min(count,need)} / ${need} practicals</strong><span class="certificate-state">${earned?(kind==='silver'&&stats.learning>=need?'✓ Gold also earned':'✓ Earned'):'Locked'}</span><button class="secondary" data-certificate="${kind}:${need}" ${earned?'':'disabled'}>Download Certificate</button></article>`
    }
    return `<section class="page-card awards"><div class="section-heading"><div><h2>Certificate Achievement Centre</h2></div><label class="award-language">Progress language <select id="awardLanguage">${languages.map(lang=>`<option ${lang===language?'selected':''}>${lang}</option>`).join('')}</select></label></div>
     <p class="certificate-info">Silver for Code completion; Gold for full Learning completion. Progress is counted per language across all applicable courses and practical labs.</p>
     ${lastBattle ? `<article class="battle-award"><div class="certificate-seal">⚔</div><div><span class="eyebrow">LAST BATTLE</span><h3>${lastBattlePlayerScore === lastBattlePlayerTwoScore ? 'Draw' : lastBattlePlayerScore > lastBattlePlayerTwoScore ? 'Player 1 Victory' : 'Player 2 Victory'}</h3><p>Player 1 ${lastBattlePlayerScore} · Player 2 ${lastBattlePlayerTwoScore}</p></div></article>` : ''}
     <div class="certificate-milestones">${certificateMilestones.map((need,i)=>`<section class="certificate-milestone"><h3>${names[i]} · ${need} practicals</h3><div class="certificate-tier-grid">${tier('silver',need)}${tier('gold',need)}</div></section>`).join('')}</div></section>`
  }

  async function downloadCertificate(kind:string,need:number){
    const language=state.indexLanguage,stats=certificateProgress(language)
    if(!certificateMilestones.some(n=>n===need)||!['silver','gold'].includes(kind)||(kind==='silver'?stats.code:stats.learning)<need)return
    const {jsPDF}=await import('jspdf')
    const doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'})
    const isGold=kind==='gold',color=isGold?[161,113,22]:[99,116,139]
    doc.setFillColor(250,250,246);doc.rect(0,0,297,210,'F')
    doc.setDrawColor(color[0],color[1],color[2]);doc.setLineWidth(2);doc.rect(9,9,279,192)
    doc.setLineWidth(.4);doc.rect(13,13,271,184)
    doc.setTextColor(23,43,73);doc.setFont('helvetica','bold');doc.setFontSize(22);doc.text('Code with Vivek',148.5,34,{align:'center'})
    doc.setTextColor(color[0],color[1],color[2]);doc.setFontSize(33);doc.text((isGold?'GOLD':'SILVER')+' CERTIFICATE',148.5,58,{align:'center'})
    doc.setTextColor(23,43,73);doc.setFont('helvetica','normal');doc.setFontSize(15);doc.text('Awarded to',148.5,78,{align:'center'})
    doc.setFont('helvetica','bold');doc.setFontSize(25)
    const name=progress.profile.name.trim()||account.user?.name||'Learner'
    doc.text(doc.splitTextToSize(name,240).slice(0,2),148.5,94,{align:'center'})
    doc.setFont('helvetica','normal');doc.setFontSize(15)
    doc.text('for completing '+need+' practicals in '+language,148.5,123,{align:'center'})
    doc.text(isGold?'Algorithm, Flowchart, Code and all Learn activities':'Algorithm, Flowchart and Code',148.5,135,{align:'center'})
    doc.setFontSize(12);doc.text('Issued '+new Date().toLocaleDateString('en-IN'),148.5,153,{align:'center'})
    doc.setFontSize(11);doc.text('Learning achievement from Code with Vivek  |  Based on the learner\'s saved progress',148.5,178,{align:'center'})
    doc.save('Code-with-Vivek-'+kind+'-'+need+'-'+language.replace(/[^a-zA-Z0-9]/g,'_')+'.pdf')
  }

  function simulationHtml(exp: Experiment) {
    const i = exp.no - 1
    if (i === 0) return `<div class="simulation robot"><div class="robot-body"><div class="antenna"></div><div class="robot-head"><i></i><i></i></div><div class="robot-screen">Hello World</div></div></div>`
    if (i === 1) return `<div class="simulation identity-card"><span>ID CARD</span><div class="avatar">R</div><dl><dt>Name</dt><dd>Rahul</dd><dt>Age</dt><dd>18</dd><dt>City</dt><dd>Vadodara</dd></dl></div>`
    if (i === 2) return `<div class="simulation scanner"><div class="scanner-line"></div><div class="scanner-display"><span>NAME</span><strong>${escapeHtml(exp.inputs[0] || 'Rahul')}</strong></div></div>`
    if (i === 3) return `<div class="simulation machine"><div class="machine-box"><span>${exp.inputs[0]}</span></div><div class="arrow">→</div><div class="machine-output">${exp.inputs[0]}</div></div>`
    if (i === 4) return `<div class="simulation coins"><div class="coin-group">${Array.from({length:12},()=>'<b></b>').join('')}</div><strong>+</strong><div class="coin-group">${Array.from({length:8},()=>'<b></b>').join('')}</div><strong>= 20</strong></div>`
    if (i === 5) return `<div class="simulation balance"><span>₹500</span><strong>− ₹125</strong><span class="balance-out">₹375</span></div>`
    if (i === 6) return `<div class="simulation factory">${Array.from({length:6},()=>'<div class="box">8</div>').join('')}<strong>6 × 8 = 48</strong></div>`
    if (i === 7) return `<div class="simulation pizza"><div class="pizza"><i></i><i></i><i></i><i></i><i></i><i></i></div><strong>20 ÷ 4 = 5</strong></div>`
    if (i === 8) return `<div class="simulation candy"><div class="candy-group">${Array.from({length:15},()=>'<b></b>').join('')}</div><strong>Remainder: 2</strong></div>`
    return `<div class="simulation calculator"><div class="calculator-screen"><span>${escapeHtml(exp.inputs.join(' '))}</span><strong>${escapeHtml(exp.result)}</strong></div></div>`
  }

  function flowchartLines(label: string, width: number) {
    const maxChars = Math.max(12, Math.floor((width - 34) / 8))
    const words = label.split(/\s+/)
    const lines: string[] = []
    let line = ''
    words.forEach(word => {
      if (line && `${line} ${word}`.length > maxChars) {
        lines.push(line)
        line = word
      } else {
        line = line ? `${line} ${word}` : word
      }
    })
    if (line) lines.push(line)
    return lines
  }

  function flowchartMetrics(node: FlowchartNode) {
    const width = node.type === 'terminator' ? 200 : node.type === 'decision' ? 224 : 248
    const lines = flowchartLines(node.label, width)
    const height = Math.max(node.type === 'decision' ? 88 : 62, lines.length * 17 + 26)
    return { width, height, lines }
  }

  function FlowchartNode(node: FlowchartNode, x: number, y: number) {
    const { width, height, lines } = flowchartMetrics(node)
    const halfWidth = width / 2
    const halfHeight = height / 2
    const shape = node.type === 'terminator'
      ? `<ellipse cx="0" cy="0" rx="${halfWidth}" ry="${halfHeight}" />`
      : node.type === 'inputOutput'
        ? `<polygon points="${-halfWidth + 18},${-halfHeight} ${halfWidth},${-halfHeight} ${halfWidth - 18},${halfHeight} ${-halfWidth},${halfHeight}" />`
        : node.type === 'decision'
          ? `<polygon points="0,${-halfHeight} ${halfWidth},0 0,${halfHeight} ${-halfWidth},0" />`
          : node.type === 'connector'
            ? `<circle cx="0" cy="0" r="${Math.min(halfWidth, halfHeight)}" />`
            : `<rect x="${-halfWidth}" y="${-halfHeight}" width="${width}" height="${height}" />${node.type === 'predefinedProcess' ? `<path class="process-edge" d="M ${-halfWidth + 16} ${-halfHeight} V ${halfHeight} M ${halfWidth - 16} ${-halfHeight} V ${halfHeight}" />` : ''}`
    const lineStart = -((lines.length - 1) * 17) / 2
    const text = lines.map((line, i) => `<tspan x="0" y="${lineStart + i * 17}">${escapeHtml(line)}</tspan>`).join('')
    return `<g class="flowchart-node node-placed shape-${node.type}" transform="translate(${x} ${y})">${shape}<text text-anchor="middle" dominant-baseline="middle">${text}</text></g>`
  }

  function FlowchartPlaceholder(slot: number, x: number, y: number) {
    const width = 248
    const height = 58
    return `<g class="flowchart-placeholder" transform="translate(${x} ${y})" data-slot="${slot}" tabindex="0" role="group" aria-label="Empty flowchart slot ${slot + 1}"><rect x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="6" /><text class="flowchart-placeholder-number" text-anchor="middle" dominant-baseline="middle">${slot + 1}</text></g>`
  }

  function flowchartLayout(definition: FlowchartDefinition) {
    const columns = definition.nodes.map(node => node.column ?? 0)
    const minColumn = Math.min(...columns)
    const maxColumn = Math.max(...columns)
    const width = 320 + (maxColumn - minColumn) * 250
    const rowHeights = new Map<number, number>()
    definition.nodes.forEach((node, i) => {
      const row = node.row ?? i
      rowHeights.set(row, Math.max(rowHeights.get(row) || 0, flowchartMetrics(node).height))
    })
    const orderedRows = [...rowHeights.keys()].sort((a, b) => a - b)
    const rowCenters = new Map<number, number>()
    let nextTop = 30
    orderedRows.forEach(row => {
      const height = rowHeights.get(row)!
      rowCenters.set(row, nextTop + height / 2)
      nextTop += height + 28
    })
    const positions = new Map<string, { x: number; y: number; width: number; height: number }>()
    definition.nodes.forEach((node, i) => {
      const metrics = flowchartMetrics(node)
      positions.set(node.id, {
        x: 160 + ((node.column ?? 0) - minColumn) * 250,
        y: rowCenters.get(node.row ?? i)!,
        width: metrics.width,
        height: metrics.height,
      })
    })
    return { width, height: nextTop + 2, positions }
  }

  function Flowchart(definition: FlowchartDefinition, attempt: any) {
    const layout = flowchartLayout(definition)
    const arrows = definition.edges.map(edge => {
      const from = layout.positions.get(edge.from)
      const to = layout.positions.get(edge.to)
      if (!from || !to) return ''
      const fromNode = definition.nodes.find(node => node.id === edge.from)!
      const toNode = definition.nodes.find(node => node.id === edge.to)!
      const fromPlaced = attempt.answer[definition.nodes.indexOf(fromNode)] !== undefined
      const toPlaced = attempt.answer[definition.nodes.indexOf(toNode)] !== undefined
      const fromHeight = fromPlaced ? from.height : 58
      const toHeight = toPlaced ? to.height : 58
      const sourceY = from.y + fromHeight / 2
      const targetY = to.y - toHeight / 2
      if (fromNode.type === 'decision' && edge.label && toNode.column !== fromNode.column) {
        const direction = to.x > from.x ? 1 : -1
        const sourceX = from.x + direction * (fromPlaced ? from.width / 2 : 124)
        const labelX = (sourceX + to.x) / 2
        return `<path class="flowchart-arrow flowchart-branch-arrow" d="M ${sourceX} ${from.y} H ${to.x} V ${targetY}" marker-end="url(#flowchart-arrowhead)" /><text class="flowchart-edge-label" x="${labelX}" y="${from.y - 8}">${escapeHtml(edge.label)}</text>`
      }
      if (to.y > from.y) {
        const midY = sourceY + Math.max(14, (targetY - sourceY) / 2)
        const path = from.x === to.x
          ? `M ${from.x} ${sourceY} V ${targetY}`
          : `M ${from.x} ${sourceY} V ${midY} H ${to.x} V ${targetY}`
        return `<path class="flowchart-arrow" d="${path}" marker-end="url(#flowchart-arrowhead)" />${edge.label ? `<text class="flowchart-edge-label" x="${(from.x + to.x) / 2}" y="${midY - 5}">${escapeHtml(edge.label)}</text>` : ''}`
      }
      const routeX = layout.width - 16
      const sourceX = from.x + (fromPlaced ? from.width / 2 : 124)
      const targetX = to.x + (toPlaced ? to.width / 2 : 124)
      return `<path class="flowchart-arrow loop-arrow" d="M ${sourceX} ${from.y} H ${routeX} V ${to.y} H ${targetX}" marker-end="url(#flowchart-arrowhead)" />${edge.label ? `<text class="flowchart-edge-label" x="${routeX - 4}" y="${(from.y + to.y) / 2 - 5}" text-anchor="end">${escapeHtml(edge.label)}</text>` : ''}`
    }).join('')
    const nodes = definition.nodes.map((node, i) => {
      const position = layout.positions.get(node.id)!
      return attempt.answer[i]
        ? FlowchartNode(node, position.x, position.y)
        : FlowchartPlaceholder(i, position.x, position.y)
    }).join('')
    return { ...layout, svg: `${arrows}${nodes}` }
  }

  function renderBattleFlowchart(exp: Experiment) {
    const moves = state.battle.sharedMoves
    const full = currentFlowchart(exp)
    // Keep a stable full-size canvas with numbered placeholders. Reveal node content and edges only when correctly placed.
    if(!full.nodes.length)return '<section class="battle-flowchart"><p class="battle-empty">No flowchart blocks available.</p></section>'
    const nodes = full.nodes.slice(0, moves.length)
    const ids = new Set(nodes.map(node => node.id))
    const definition = { nodes:full.nodes, edges: full.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to)) }
    const diagram = Flowchart(definition, { answer: moves })
    const complete = nodes.length === full.nodes.length
    const ownerTags = nodes.map((node, i) => {
      const position = diagram.positions.get(node.id)!
      const owner = moves[i].owner
      const x = position.x + position.width / 2 + 6
      const y = position.y - 10
      return `<g class="battle-flow-owner ${owner === 'P1' ? 'p1' : 'p2'}" aria-label="${owner}"><rect x="${x}" y="${y}" width="26" height="20" rx="7"/><text x="${x + 13}" y="${y + 10}" text-anchor="middle" dominant-baseline="central">${owner}</text></g>`
    }).join('')
    const description = nodes.map((node, i) => `${node.label} (${moves[i].owner})`).join(' → ')
    return `<section class="battle-flowchart ${complete ? 'diagram-complete' : 'diagram-growing'}" aria-label="Battle flowchart">
      <div class="battle-flowchart-heading"><strong>${complete ? 'Complete Flowchart' : 'Build Flowchart'}</strong><span>${nodes.length}/${full.nodes.length}</span></div>
      <div class="battle-flowchart-scroll" data-battle-scroll="flow" tabindex="0" aria-label="Scrollable flowchart">
        <svg class="battle-flowchart-diagram" style="--battle-diagram-width:${diagram.width+44}px;--battle-diagram-height:${diagram.height}px" width="${diagram.width+44}" height="${diagram.height}" viewBox="0 0 ${diagram.width + 44} ${diagram.height}" role="img" aria-label="${complete ? 'Complete flowchart' : 'Flowchart in progress'}"><desc>${escapeHtml(description)}</desc>
          <defs><marker id="flowchart-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M 0 0 L 6 3 L 0 6 z" /></marker></defs>
          ${diagram.svg}${ownerTags}
        </svg>
      </div>
    </section>`
  }

  function renderFlowchartWorkspace(attempt: any, exp: Experiment, limit: number) {
    const definition = currentFlowchart(exp)
    const diagram = Flowchart(definition, attempt)
    const complex = definition.nodes.length > 6 || new Set(definition.nodes.map(node => node.column ?? 0)).size > 1
    return `<div class="workspace flowchart-workspace html-arrangement">
      <div class="workspace-col flowchart-result arrangement-board"><div class="flowchart-result-heading"><div class="workspace-title">Your Flowchart</div>${complex ? '<div class="flowchart-view-controls"><button type="button" class="active" data-flow-view="fit">Fit to View</button><button type="button" data-flow-view="full">Full View</button></div>' : ''}</div>
      <div class="flowchart-scroll ${complex ? 'complex-flowchart fit-view' : ''}" style="--diagram-width:${diagram.width}px;--diagram-height:${diagram.height}px">
        <svg class="flowchart-diagram" viewBox="0 0 ${diagram.width} ${diagram.height}" role="img" aria-label="Your flowchart"><defs><marker id="flowchart-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M 0 0 L 6 3 L 0 6 z" /></marker></defs>${diagram.svg}</svg>
      </div></div>
      <div class="workspace-col flowchart-available arrangement-available"><div class="workspace-title">Available Flowchart Blocks</div>
      <div class="block-list">${attempt.available.map((item: any) => {
        const status = attempt.lastIncorrectId === item.id ? 'incorrect' : 'available'
        return `<button class="flowchart-block-button shape-${item.node.type} ${status}" draggable="true" data-block="${item.id}" aria-label="Flowchart operation: ${escapeHtml(item.node.label)}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><span>${escapeHtml(item.node.label)}</span></button>`
      }).join('') || '<div class="arrangement-done" role="status">✓ All flowchart blocks completed!</div>'}</div></div></div>`
  }

  function renderBattleAvailableBlocks(attempt: any) {
    const disabled = attempt.complete || state.battle.stepComplete
    return `<section class="battle-block-picker" aria-label="Available blocks"><h2>Available Blocks <small>${attempt.available.length} remaining</small></h2><div class="battle-block-list" data-battle-scroll="available" tabindex="0" aria-label="Scrollable available blocks">${attempt.available.map((item: any) => {
      const label = state.game === 'flowchart' ? item.node?.label : item.text
      const incorrect = attempt.lastIncorrectId === item.id
      return `<button type="button" class="battle-block ${state.game === 'flowchart' ? 'battle-flow-choice shape-' + item.node.type : ''} ${incorrect ? 'incorrect' : ''}" data-block="${item.id}" ${disabled ? 'disabled' : ''}>${state.game === 'code' ? `<pre>${highlightSource(label.replace(/\r?\n$/,""))}</pre>` : `<span>${escapeHtml(label)}</span>`}</button>`
    }).join('') || '<div class="empty-note">No blocks remaining</div>'}</div></section>`
  }

  function renderArrange(attempt: any, exp: Experiment) {
    const limit = 5
    if (state.game === 'flowchart') return renderFlowchartWorkspace(attempt, exp, limit)
    if (state.game === 'code') return renderCodeWorkspace(attempt, exp, limit)
    const base = exp.algorithm.filter(isPlayableText)
    return `<div class="workspace html-arrangement algorithm-workspace">
      <div class="workspace-col arrangement-board"><div class="workspace-title">Your Algorithm</div>
      <div class="answer-list">${base.map((_: string, i: number) => {
        const item = attempt.answer[i]
        return `<div class="answer-slot ${item ? 'filled' : ''}" data-slot="${i}"><span class="slot-number">${i + 1}</span>${item ? `<span class="arranged-text">${escapeHtml(item.text)}</span><span class="sr-only">Correct</span>` : '<span class="blank-block" aria-label="Empty block"></span>'}</div>`
      }).join('')}</div></div>
      <div class="workspace-col arrangement-available"><div class="workspace-title">Available Algorithm Blocks</div>
      <div class="block-list">${attempt.available.map((item: any) => `<button class="code-block algorithm-choice ${attempt.lastIncorrectId === item.id ? 'incorrect' : ''}" draggable="true" data-block="${item.id}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><span>${escapeHtml(item.text)}</span></button>`).join('') || '<div class="arrangement-done" role="status">✓ All algorithm blocks completed!</div>'}</div></div></div>`
  }

  function renderCodeWorkspace(attempt: any, exp: Experiment, limit: number) {
    const source = exp.programs[state.language]
    const fragments = codeBlocksFor(source, progress.difficulty[state.language].code)
    const completed = attempt.complete
    const arranged = completed ? fragments.map(fragment => ({ text: fragment.label })) : attempt.answer
    const fileNames: Record<Language,string> = { C:'main.c', 'C++':'main.cpp', Python:'main.py', Java:'Main.java' }
    const availableBlocks = completed
      ? '<div class="arrangement-done" role="status">✓ All code blocks completed!</div>'
      : attempt.available.map((item: any) => `<button class="code-block code-arrangement-block ${attempt.lastIncorrectId === item.id ? 'incorrect' : ''}" draggable="true" data-block="${item.id}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><pre>${highlightSource(item.text)}</pre></button>`).join('') || '<div class="arrangement-done">✓ All blocks placed</div>'
    return `<div class="workspace code-workspace html-arrangement">
      <div class="workspace-col arrangement-board"><div class="workspace-title">▧ ${fileNames[state.language]}</div>
      <div class="answer-list">${fragments.map((_: unknown, i: number) => {
        const item = arranged[i]
        return `<div class="answer-slot ${item ? 'filled' : ''}" data-slot="${i}"><span class="slot-number">${i + 1}</span>${item ? `<pre class="code-arranged-fragment">${highlightSource(item.text)}</pre><span class="placed-check" aria-label="Correct">✓</span>` : '<span class="blank-block" aria-label="Empty block"></span>'}</div>`
      }).join('')}</div></div>
      <div class="workspace-col arrangement-available"><div class="workspace-title">Available Code Blocks</div><div class="block-list">${availableBlocks}</div></div>
      </div>${completed ? `<div class="code-complete-workspace">${renderCodePlayground(attempt, exp)}</div>` : ''}`
  }

  function renderHintPanel(attempt: any, exp: Experiment) {
    const index = attempt.answer.length
    const level = attempt.hintLevel || 0
    if (!level || attempt.complete || state.game === 'quiz') return ''
    let next = ''
    let context = ''
    let direction = ''
    if (state.game === 'algorithm') {
      next = exp.algorithm.filter(isPlayableText)[index] || ''
      direction = 'Look for the operation beginning with "' + next.split(/\s+/)[0] + '".'
    } else if (state.game === 'flowchart') {
      const node = currentFlowchart(exp).nodes[index]
      if (!node) return ''
      next = node.label
      const shapes: Record<FlowchartNodeType, string> = { terminator: 'oval (Start/End)', inputOutput: 'parallelogram (input/output)', process: 'rectangle (processing)', decision: 'diamond (decision)', predefinedProcess: 'predefined process', connector: 'connector' }
      direction = 'Follow the arrows and choose the ' + shapes[node.type] + ' operation.'
    } else {
      const source = exp.programs[state.language]
      const fragment = codeBlocksFor(source, progress.difficulty[state.language].code)[index]
      if (!fragment) return ''
      next = fragment.label.trim()
      const offset = attempt.answer.reduce((sum: number, block: any) => sum + (block.source || '').length, 0)
      const start = source.lastIndexOf('\n', offset - 1) + 1
      const end = source.indexOf('\n', offset)
      context = source.slice(start, end === -1 ? source.length : end).trim()
      direction = next.length > 3 ? 'Look for code beginning with "' + next.slice(0, Math.min(14, Math.ceil(next.length / 2))) + '…".' : 'Choose the next token that continues the current statement.'
    }
    if (!next) return ''
    const hint = level === 1
      ? '<div class="learning-hint hint-concept"><strong>💡 Hint 1/3 · Concept</strong><span>' + escapeHtml(stepConcept(context || next)) + '</span></div>'
      : level === 2
        ? '<div class="learning-hint hint-direction"><strong>💡 Hint 2/3 · Direction</strong><span>' + escapeHtml(direction) + '</span></div>'
        : '<div class="learning-hint hint-answer"><strong>💡 Hint 3/3 · Correct block</strong><code>' + escapeHtml(next) + '</code></div>'
    return '<div id="activeHintPanel" class="learning-hints" role="status" aria-live="polite" aria-atomic="true">' + hint + '</div>'
  }

  function renderModifications(exp: Experiment) {
    const choices = modificationsFor(exp.programs[state.language], state.language, exp.no)
    if (!choices.length) return ''
    return '<section class="learning-modifications" aria-label="Suggested modifications"><h4>💡 Suggested Modifications</h4><div class="modification-grid">'
      + choices.map((choice, i) => '<button type="button" class="modification-choice" data-modification="' + i + '"><strong>' + escapeHtml(choice.label) + '</strong><small>' + escapeHtml(choice.description) + '</small></button>').join('')
      + '</div><p class="modification-status" id="modificationStatus" aria-live="polite">Tap a suggestion to apply it directly to the editable code, then Run Edited Code.</p></section>'
  }

  function renderCodePlayground(attempt: any, exp: Experiment) {
    const source = typeof attempt.editedSource === 'string'
      ? attempt.editedSource
      : attempt.reconstructedSource || exp.programs[state.language]
    const hasProgramInput = exp.inputs.length > 0
    return `<section class="code-playground" aria-labelledby="codePlaygroundTitle">
      <div class="code-playground-heading"><div><h3 id="codePlaygroundTitle">Editable Code</h3><span class="editor-language">${state.language}</span></div><span class="code-playground-badge">✓ Completed</span></div><p class="editor-instruction">Edit the code, then Run to see the updated output.</p>
      <div class="code-playground-fields ${hasProgramInput ? '' : 'single-field'}">
        <label for="codeEditor">Source code<textarea id="codeEditor" rows="${Math.min(20, Math.max(1, source.split('\n').length))}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${escapeHtml(source)}</textarea></label>
        ${hasProgramInput ? `<label for="codeRunInput">Program input<textarea id="codeRunInput" rows="${Math.max(1, exp.inputs.length)}" spellcheck="false" autocapitalize="off" autocomplete="off">${escapeHtml(attempt.editedInput ?? exp.inputs.join('\n'))}</textarea></label>` : ''}
      </div>
      <div class="editor-output"><h4>Output</h4><div class="code-run-status" id="codeRunStatus" data-state="${attempt.outputState || 'idle'}" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(attempt.outputText || 'Select Run Edited Code to see the output.')}</div></div>
      <div class="code-playground-actions"><button type="button" class="primary arrangement-run" id="runCodeBtn">▶ Run Edited Code</button><button type="button" class="secondary" id="resetCodeBtn">↻ Restore Code</button></div>
      ${state.language === 'C' && /^hello world$/i.test(exp.title.trim()) && /^#include\s*<stdio\.h>\s*int\s+main\s*\(\s*(?:void)?\s*\)\s*\{\s*printf\s*\(\s*"Hello World"\s*\)\s*;\s*return\s+0\s*;\s*\}\s*$/.test(exp.programs.C.trim()) ? '<p><a class="secondary" href="https://pz.run/2vpP9SpbMaDXz?visualize=true" target="_blank" rel="noopener noreferrer">Run original code in Programiz ↗</a></p>' : ''}
      ${renderModifications(exp)}
      <p class="code-playground-note">Basic programs execute locally in your browser. Advanced code requires the online compiler (Judge0); do not enter private information.</p>
    </section>`
  }

  function renderQuiz(attempt: any) {
    const quiz = makeQuiz(state.experiment - 1, state.language)
    if (attempt.complete) return `<div class="quiz-complete"><div class="success-ring">✓</div><h3>Quiz complete</h3><p>All questions answered correctly.</p></div>`
    const q = quiz[attempt.quizIndex]
    const options = q.options.map((option, i) => ({ option, i })).sort(() => Math.random() - 0.5)
    return `<div class="quiz-layout"><div class="quiz-panel"><div class="quiz-progress">Question ${attempt.quizIndex + 1} of ${quiz.length}</div><h3>${escapeHtml(q.question)}</h3>
      <div class="quiz-options">${options.map(({option,i}) => `<button class="quiz-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${escapeHtml(option)}</button>`).join('')}</div></div></div>`
  }

  function renderSampleWalkthrough(exp: Experiment, steps: string[]) {
    return '<section class="arrangement-walkthrough" id="arrangementPreview" aria-live="polite"><h3>Sample walkthrough</h3>'
      + '<ol>' + steps.map(step => '<li>' + escapeHtml(step) + '</li>').join('') + '</ol>'
      + (exp.inputs.length ? '<p><strong>Sample input:</strong> ' + escapeHtml(exp.inputs.join(', ')) + '</p>' : '')
      + '<strong>Expected output</strong><pre>' + escapeHtml(exp.result) + '</pre><small>Illustrates the arranged steps using the experiment’s sample data. Run the Code section to execute the program.</small></section>'
  }

  function renderGame(exp: Experiment) {
    const attempt = ensureAttempt()
    const codeFragments = state.game === 'code'
      ? codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
      : undefined
    const base = state.game === 'algorithm' ? exp.algorithm.filter(isPlayableText)
      : state.game === 'flowchart' ? currentFlowchart(exp).nodes.map(node => node.label)
      : state.game === 'code' ? codeFragments!.map(fragment => fragment.label)
      : []
    const progressPercent = state.game === 'quiz'
      ? attempt.complete ? 100 : Math.round(attempt.quizIndex / makeQuiz(exp.no - 1, state.language).length * 100)
      : attempt.complete ? 100 : base.length ? Math.round(attempt.answer.length / base.length * 100) : 0
    const diff = progress.difficulty[state.language][state.game]
    const limit = 5
    return `<section class="dashboard-card slide-game-card ${state.game === 'quiz' ? '' : 'html-learning-card'}">
      <div class="experiment-meta"><span>${String(exp.no).padStart(3,'0')}</span><div><span class="eyebrow">${state.language} · Chapter 01</span><h1>${exp.title}</h1></div></div>
      <div class="game-settings"><label>Difficulty<select id="difficultySelect">${['Easy','Medium','Hard'].map(v => `<option ${v === diff ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        ${state.game !== 'quiz' ? '<label>Max mistakes <strong>5</strong></label>' : ''}</div>
      <div class="game-stats compact-game-stats"><div><span>Mistakes</span><strong>${attempt.mistakes} / ${limit}</strong></div><div><span>Progress</span><strong>${progressPercent}%</strong></div></div>
      <div class="game-body-heading"><div><h2>${tabs.find(t => t.id === state.game)?.label}</h2></div><p>${state.game === 'quiz' ? 'Answer each question to complete this program quiz.' : 'Place every block in the correct order.'}</p></div>
      ${state.game === 'quiz' ? `<div class="progress-track"><span style="width:${progressPercent}%"></span></div>${renderQuiz(attempt)}<div class="game-controls"><button class="secondary" id="restartActivityBtn">Restart</button></div>` : `
        <div class="arrangement-toolbar"><span class="block-count">${attempt.answer.length}/${base.length} Blocks</span><div class="arrangement-actions">
          <button type="button" class="secondary" id="restartActivityBtn">↻ Reset</button>
          <button type="button" class="secondary hint-action" id="hintBtn" aria-label="Show next hint level" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}>💡 Hint ${attempt.hintLevel || 1}/3</button>
          <button type="button" class="primary arrangement-run" id="runArrangementBtn" ${attempt.complete ? '' : 'disabled'}>▶ Run</button></div></div>
        <div class="progress-track arrangement-progress" role="progressbar" aria-label="Blocks completed" aria-valuenow="${attempt.answer.length}" aria-valuemax="${base.length}"><span style="width:${progressPercent}%"></span></div>
        ${renderHintPanel(attempt, exp)}
        <div id="gameFeedback" class="feedback ${attempt.mistakes >= limit || attempt.lastIncorrectId || attempt.error ? 'error' : ''}" role="status">${attempt.error || (attempt.mistakes >= limit ? 'Mistake limit reached. Reset this attempt to try again.' : attempt.lastIncorrectId ? 'Incorrect block. Try the next step or use Hint.' : '')}</div>
        ${renderArrange(attempt, exp)}
        ${attempt.runPreview && state.game !== 'code' ? renderSampleWalkthrough(exp, base) : ''}
      `}
    </section>`
  }

  function renderMissionSlide(exp: Experiment) {
    return renderLineByLineIntroduction(exp)
  }

  function lineExplanation(exp: Experiment, line: string): { explanation: string; visual: string } {
    const trimmed = line.trim()
    const lower = trimmed.toLowerCase()
    const inputText = exp.inputs.join(', ') || 'sample value'
    const outputText = exp.result.replace(/\n/g, ' ')

    if (/^#include|^import\b|^using\b/.test(trimmed) || lower.startsWith('package ')) {
      return {
        explanation: 'Adds the library or package this program needs.',
        visual: '<span class="intro-visual-pill">Library</span><span class="intro-visual-arrow">→</span><span class="intro-visual-pill">Program</span>',
      }
    }
    if (/^(int\s+)?main\s*\(/.test(trimmed) || /^public\s+static\s+void\s+main/.test(trimmed)) {
      return {
        explanation: 'This is the starting point where program execution begins.',
        visual: '<span class="intro-visual-start">START</span><span class="intro-visual-arrow">→</span><span class="intro-visual-pill">Program</span>',
      }
    }
    if (/\b(input|cin|scanf|nextInt|next)\b/.test(lower)) {
      return {
        explanation: 'Receives a value from the user and stores it for the program to use.',
        visual: `<span class="intro-visual-input">User: ${escapeHtml(inputText)}</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">variable</span>`,
      }
    }
    if (/\b(print|puts|printf|cout|println)\b/.test(lower)) {
      return {
        explanation: 'Displays the result or message on the console.',
        visual: `<span class="intro-visual-memory">result</span><span class="intro-visual-arrow">→</span><span class="intro-visual-console">Console: ${escapeHtml(outputText)}</span>`,
      }
    }
    if (/(^|\W)(if|else\s+if)\b/.test(lower)) {
      return {
        explanation: 'Checks a condition and decides which statement should run.',
        visual: '<span class="intro-visual-condition">Condition?</span><span class="intro-visual-arrow">→</span><span class="intro-visual-yes">Yes</span><span class="intro-visual-no">/ No</span>',
      }
    }
    if (/(^|\W)(while|for)\b/.test(lower)) {
      return {
        explanation: 'Repeats a set of statements while the loop condition continues.',
        visual: '<span class="intro-visual-memory">Iteration 1</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">Iteration 2</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">Iteration 3</span>',
      }
    }
    if (/(\[[0-9]+\]|\barray\b|\blist\b)/.test(lower)) {
      return {
        explanation: 'Stores related values in an array and accesses each value by its index.',
        visual: '<span class="intro-visual-memory">[0]<small>value</small></span><span class="intro-visual-memory">[1]<small>value</small></span><span class="intro-visual-memory">[2]<small>value</small></span>',
      }
    }
    if (/\*\s*[A-Za-z_]|&[A-Za-z_]\w*/.test(trimmed)) {
      return {
        explanation: 'Works with a memory address or reads the value stored at that address.',
        visual: '<span class="intro-visual-memory">Address 0x100<small>value</small></span><span class="intro-visual-arrow">↔</span><span class="intro-visual-pill">Pointer</span>',
      }
    }
    if (/^[A-Za-z_]\w*\s*\([^;]*\);?$/.test(trimmed)) {
      return {
        explanation: 'Calls a function and may pass values to it for processing.',
        visual: '<span class="intro-visual-pill">Call function</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">result</span>',
      }
    }
    if (/[\+\-*\/%]=?|=/.test(trimmed) && !/==|<=|>=|!=/.test(trimmed)) {
      const match = trimmed.match(/([A-Za-z_]\w*)\s*(?:=)\s*(.+?);?$/)
      if (match) {
        const variable = match[1]
        const expression = match[2].replace(/[;]/g, '').trim()
        const arithmetic = expression.match(/^(\d+|\w+)\s*([+\-*\/%])\s*(\d+|\w+)/)
        if (arithmetic) {
          const left = arithmetic[1]
          const operator = arithmetic[2]
          const right = arithmetic[3]
          let result = `${left} ${operator} ${right}`
          if (/^\d+$/.test(left) && /^\d+$/.test(right)) {
            const leftNumber = Number(left)
            const rightNumber = Number(right)
            if (operator === '+') result = String(leftNumber + rightNumber)
            else if (operator === '-') result = String(leftNumber - rightNumber)
            else if (operator === '*') result = String(leftNumber * rightNumber)
            else if (operator === '/') result = String(leftNumber / rightNumber)
            else if (operator === '%') result = String(leftNumber % rightNumber)
          } else {
            const leftValue = exp.inputs[0]
            const rightValue = exp.inputs[1] || exp.inputs[0]
            if (leftValue !== undefined) {
              const leftNumber = Number(leftValue)
              const rightNumber = Number(rightValue)
              if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
                let calculated: number
                if (operator === '+') calculated = leftNumber + rightNumber
                else if (operator === '-') calculated = leftNumber - rightNumber
                else if (operator === '*') calculated = leftNumber * rightNumber
                else if (operator === '/') calculated = leftNumber / rightNumber
                else calculated = leftNumber % rightNumber
                result = String(calculated)
              }
            }
          }
          return {
            explanation: `Calculates ${expression} and stores the value in ${variable}.`,
            visual: `<span class="intro-visual-calculation">${escapeHtml(expression)} → ${escapeHtml(result)}</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">${escapeHtml(variable)}</span>`,
          }
        }
        return {
          explanation: `Stores the value from ${expression} inside the ${variable} variable.`,
          visual: `<span class="intro-visual-value">${escapeHtml(expression)}</span><span class="intro-visual-arrow">→</span><span class="intro-visual-memory">${escapeHtml(variable)}</span>`,
        }
      }
    }
    if (/int|float|double|char|string|bool|var|let|const/.test(lower)) {
      const match = trimmed.match(/\b([A-Za-z_]\w*)\b\s*(?:=|[;,])/)
      const variable = match?.[1] || 'variable'
      return {
        explanation: `Creates a ${variable} variable and allocates space to store its value.`,
        visual: `<span class="intro-visual-memory">${escapeHtml(variable)}<small>empty</small></span><span class="intro-visual-caption">memory box</span>`,
      }
    }
    if (/return\b/.test(lower)) {
      return {
        explanation: 'Returns the function result and exits the current function.',
        visual: '<span class="intro-visual-pill">function result</span><span class="intro-visual-arrow">←</span><span class="intro-visual-memory">return</span>',
      }
    }
    if (/^\}|^\{/.test(trimmed)) {
      return {
        explanation: 'Marks the opening or closing boundary of a code block.',
        visual: '<span class="intro-visual-caption">Code block boundary</span>',
      }
    }
    return {
      explanation: 'This statement performs one step of the program in the correct sequence.',
      visual: '',
    }
  }

  function renderLineByLineIntroduction(exp: Experiment) {
    const key = `${state.language}-${exp.no}`
    if (state.introLineKey !== key) {
      state.introLineKey = key
      state.introLine = 0
    }
    const sourceLines = exp.programs[state.language]
      .split('\n')
      .map((text, index) => ({ text, number: index + 1 }))
      .filter(line => line.text.trim().length > 0)
    state.introLine = Math.max(0, Math.min(state.introLine, sourceLines.length - 1))
    const selected = sourceLines[state.introLine]
    const detail = lineExplanation(exp, selected.text)
    const isFinal = state.introLine === sourceLines.length - 1
    const code = selected.text.trim().toLowerCase()
    const tone = /^(#include|import|from)\b/.test(code) ? 'blue'
      : /\b(print|printf|println|puts|cout)\b/.test(code) ? 'green'
      : /\b(scanf|cin|input|nextint|next)\b/.test(code) ? 'amber'
      : /\b(return|if|else|for|while)\b|[+*%/=-]/.test(code) ? 'purple'
      : 'blue'

    return `<section class="dashboard-card mission-slide intro-line-simulator" data-learn-tone="${tone}">
      <div class="experiment-meta intro-experiment-meta">
        <span>${String(exp.no).padStart(3,'0')}</span>
        <div><span class="eyebrow">${state.language} · Chapter 01</span><h1>${exp.title}</h1></div>
      </div>
      <div class="intro-learning-grid"><div class="intro-code-list" aria-label="Source code lines">
        ${sourceLines.map((line, index) => `<button type="button"
          class="intro-code-line ${index === state.introLine ? 'selected' : ''}"
          data-intro-code="${index}"
          aria-label="Line ${line.number}"
          aria-pressed="${index === state.introLine ? 'true' : 'false'}">
          <span class="intro-line-number">${line.number}</span>
          <pre>${highlightSource(line.text)}</pre>
        </button>`).join('')}
      </div>
      <article class="intro-explanation-box" aria-live="polite">
        <div class="intro-explanation-heading">
          <strong>Line ${selected.number} · Explanation</strong>
          <span>${state.introLine + 1} / ${sourceLines.length}</span>
        </div>
        <div class="intro-explanation-copy"><p>${detail.explanation}</p></div>
        <div class="intro-line-progress" aria-label="Line progress"><span style="width:${((state.introLine + 1) / sourceLines.length) * 100}%"></span></div>
        <div class="intro-line-navigation">
          <button type="button" class="secondary" id="prevIntroLine" ${state.introLine === 0 ? 'disabled' : ''}>Previous Line</button>
          <button type="button" class="primary" id="nextIntroLine">${isFinal ? (state.experiment < experiments.length ? 'Next Experiment →' : 'Finish') : 'Next Line'}</button>
        </div>
      </article></div>
    </section>`
  }

  function renderReferenceCode(exp: Experiment) {
    if (!slideSteps[state.slide - 1]?.game) return ''
    return `<details class="slide-reference-code"><summary>Reference Code · ${state.language}</summary><pre><code>${highlightSource(exp.programs[state.language])}</code></pre></details>`
  }

  function renderSlideQuickNav() {
    const labels = ['Algorithm', 'Flowchart', 'Code', 'Learn']
    const compactLabels = ['Algo', 'Flow', 'Code', 'Learn']
    const icons = ['☷', '◇', '&lt;/&gt;', '▤']
    return `<nav class="slide-quick-nav" aria-label="Experiment activities">
      ${slideSteps.map((step, index) => {
        const slide = index + 1
        const complete = step.game ? isGameComplete(step.game) : false
        return `<button type="button" class="slide-quick-link ${state.slide === slide ? 'active' : ''} ${complete ? 'complete' : ''}" data-slide="${slide}" title="${step.title}" aria-label="${step.title}" aria-current="${state.slide === slide ? 'step' : 'false'}">
          <span class="quick-nav-icon" aria-hidden="true">${icons[index]}</span><span class="quick-label-full">${labels[index]}</span><span class="quick-label-short">${compactLabels[index]}</span>${complete ? '<span class="quick-complete-mark" aria-hidden="true">✓</span>' : ''}
        </button>`
      }).join('')}
      <label class="slide-language-select"><span class="sr-only">Programming Language</span><select id="slideLanguageSelect" aria-label="Programming Language">${languages.map(language => `<option ${language === state.language ? 'selected' : ''}>${language}</option>`).join('')}</select></label>
    </nav>`
  }

  function renderSlideFlow(exp: Experiment) {
    const step = slideSteps[state.slide - 1] || slideSteps[0]
    state.game = step.game || 'algorithm'
    const content = step.game ? renderGame(exp) : renderMissionSlide(exp)
    return `<div class="slide-layout">
      ${renderSlideQuickNav()}
      <div class="slide-main">
        <div class="slide-main-heading compact-slide-anchor"><h2 class="sr-only">${step.title}</h2></div>
        <div class="slide-stage slide-enter-${state.slideDirection}" data-slide-content="${state.slide}">${content}</div>
        ${renderReferenceCode(exp)}
        <div class="slide-navigation" aria-label="Slide navigation"><button class="secondary nav-previous" id="prevSlide" aria-label="Previous Slide" ${state.slide === 1 ? 'disabled' : ''}><span aria-hidden="true">←</span> Previous</button><span class="slide-number" aria-label="Slide ${state.slide} of ${slideSteps.length}">${state.slide} / ${slideSteps.length}</span><button class="primary nav-next" id="nextSlide" aria-label="Next Slide" ${state.slide === slideSteps.length ? 'disabled' : ''}>Next <span aria-hidden="true">→</span></button></div>
        <div class="experiment-nav" aria-label="Experiment navigation"><button class="secondary nav-previous" id="prevExp" ${exp.no === 1 ? 'disabled' : ''}>← Previous Experiment</button><button class="primary nav-next-experiment" id="nextExp" ${exp.no === experiments.length ? 'disabled' : ''}>Next Experiment →</button></div>
      </div>
    </div>`
  }

  function goToSlide(slide: number) {
    if (!Number.isInteger(slide) || slide < 1 || slide > slideSteps.length) return
    const step = slideSteps[slide - 1]
    state.slideDirection = slide >= state.slide ? 'forward' : 'backward'
    state.slide = slide
    state.game = step.game || 'algorithm'
    if (step.game && isGameComplete(step.game)) delete state.attempts[key()]
    state.nav = 'games'
    render()
    requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
  }

  function render() {
    const previousBattle=document.querySelector<HTMLElement>('.battle-live')
    const previousStage=previousBattle?.dataset.battleStage
    const previousPlaced=Number(previousBattle?.dataset.placed||0)
    const previousScroll=Array.from(previousBattle?.querySelectorAll<HTMLElement>('[data-battle-scroll]')||[]).map(el=>({id:el.dataset.battleScroll,top:el.scrollTop,left:el.scrollLeft,bottom:el.scrollHeight-el.clientHeight-el.scrollTop<28}))
    const exp = currentExperiment()
    let page = ''
    if (state.nav === 'home') page = renderHome()
    else if (state.nav === 'profile') page = renderProfile()
    else if (state.nav === 'awards') page = renderAwards()
    else if (state.nav === 'battle') page = renderBattle()
    else if(state.nav==='dsa') page=renderOopLab(state.dsaChapter,undefined,(chapter)=>{state.dsaChapter=chapter;render();positionWorkspace()},state.labSelection)
    else if(state.chapter>=34&&state.chapter<=46) page=renderOopLab(state.chapter,undefined,(chapter)=>{state.chapter=chapter;render();positionWorkspace()},state.labSelection)
    else page = renderOopLab(state.chapter, {index:state.experiment-1,lang:state.language,steps:experiments.map(e=>e.algorithm),onSelect:(index,lang)=>{state.experiment=index+1;state.language=lang},onComplete:(mode)=>{if(mode==='Learn')return;state.game=mode.toLowerCase() as GameId;completeGame()}},undefined,state.labSelection)
    state.labSelection=undefined
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<main class="app-shell professional-shell ${state.view === 'mobile' ? 'mobile-preview' : ''}" data-section="${state.nav}">
      ${renderHeader()}
      ${renderNav()}
      ${renderDrawer()}
      <div class="workspace-main" id="workspaceMain">
      ${state.nav === 'awards' || state.nav === 'profile' ? renderStats() : ''}
      ${page}
      <footer>Designed by Dr. Vivek Tiwari</footer>
      </div>
    </main>
    <dialog id="courseChooser" class="course-chooser" aria-labelledby="courseChooserTitle"><div class="chooser-header"><h2 id="courseChooserTitle">Choose a practical</h2><button type="button" id="closeCourseChooser" autofocus aria-label="Close course index">×</button></div><div class="chooser-scroll" tabindex="0"><div class="course-index"></div></div></dialog>
    ${renderMobilePicker()}
    ${state.offline ? '<div class="offline-indicator">Offline mode</div>' : ''}`
    document.documentElement.dataset.theme = state.colorTheme.toLowerCase().replace(/\s+/g, '-')
    document.querySelector<HTMLElement>('.app-shell')!.dataset.layout = state.layoutDensity.toLowerCase()
    syncChrome()
    bindEvents()
    if (state.nav === 'games'||state.nav==='dsa') bindOopLab()
    const battle=document.querySelector<HTMLElement>('.battle-live')
    if(battle && previousStage===battle.dataset.battleStage){
      for(const saved of previousScroll){
        const el=battle.querySelector<HTMLElement>('[data-battle-scroll="'+saved.id+'"]')
        if(el){el.scrollLeft=saved.left;el.scrollTop=saved.id!=='available'&&saved.bottom&&Number(battle.dataset.placed)>previousPlaced?el.scrollHeight:saved.top}
      }
    }
  }

  function completeGame() {
    if (isGameComplete(state.game)) return
    progress.completed[state.language] ||= {}
    progress.completed[state.language][state.experiment] ||= {}
    progress.completed[state.language][state.experiment][state.game] = true
    progress.xp[state.language] = (progress.xp[state.language] || 0) + 20
    save()
  }

  function restartCurrentActivity() {
    delete state.attempts[key()]
    render()
  }

  function bindEvents() {
    document.querySelector('#sidebarToggle')?.addEventListener('click',()=>{
      const mobile=window.matchMedia('(max-width: 760px)').matches||state.view==='mobile'
      if(state.workspaceFocus)state.workspaceFocus=false
      else if(mobile)state.mobileNavOpen=!state.mobileNavOpen
      else state.sidebarCollapsed=!state.sidebarCollapsed
      syncChrome()
    })
    const closeDrawer=()=>{state.mobileNavOpen=false;syncChrome();document.querySelector<HTMLElement>('#sidebarToggle')?.focus({preventScroll:true})}
    document.querySelector('#drawerClose')?.addEventListener('click',closeDrawer)
    document.querySelector('.drawer-backdrop')?.addEventListener('click',closeDrawer)
    document.querySelector<HTMLElement>('.professional-shell')?.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.mobileNavOpen)closeDrawer()})
    document.querySelector('[data-index-labs]')?.addEventListener('click',()=>{state.nav='home';state.mobileNavOpen=false;render();window.scrollTo(0,0);document.querySelectorAll<HTMLDetailsElement>('.index-course')[2]?.setAttribute('open','')})
    const chooser=document.querySelector<HTMLDialogElement>('#courseChooser')!
    const chooserScroll=chooser.querySelector<HTMLElement>('.chooser-scroll')!
    const choose=(el:HTMLElement)=>{const [chapter,index,lang]=el.dataset.coursePractical!.split(':');if(chooser.open)chooser.close();openPractical(Number(chapter),Number(index),lang as Language)}
    document.querySelector('#workspaceMain')?.addEventListener('click',event=>{
      const target=(event.target as Element).closest<HTMLElement>('[data-course-picker],[data-course-practical]')
      if(!target)return
      if(target.dataset.coursePractical){choose(target);return}
      const lang=target.dataset.coursePicker as Language
      chooser.querySelector('.course-index')!.innerHTML=renderIndexTree(lang)
      chooser.showModal()
      chooserScroll.scrollTop=0
      requestAnimationFrame(()=>{chooserScroll.scrollTop=0})
    })
    chooser.addEventListener('click',event=>{
      const target=(event.target as Element).closest<HTMLElement>('[data-course-practical]')
      if(target)choose(target)
      else if(event.target===chooser|| (event.target as Element).closest('#closeCourseChooser'))chooser.close()
    })
    document.querySelectorAll<HTMLButtonElement>('[data-account-action]').forEach(button=>button.addEventListener('click',async()=>{
      const action=button.dataset.accountAction
      if(action==='signin'){await googleSignIn();return}
      if(action==='logout'){if(confirm('Sign out? Progress already saved to this account stays available on this device.'))await logout();return}
      if(action==='sync'){button.disabled=true;await syncNow();progress=readProgress();render();return}
      if(action==='import'){if(confirm('Import guest completion records into your own account? Guest records will not be erased.')){importGuestProgress();await syncNow();progress=readProgress();render()}return}
      if(action==='teacher-load'&&account.user?.admin){
        teacherLoading=true;teacherError='';render()
        try{teacherRows=await loadStudentRows();teacherLoaded=true}catch{teacherError='Unable to load students. Check teacher authorization and connection.'}
        finally{teacherLoading=false;render()}return
      }
      if(action==='teacher-export')exportTeacherCsv()
    }))
    document.querySelector('#teacherLanguage')?.addEventListener('change',e=>{state.indexLanguage=(e.target as HTMLSelectElement).value as Language;render()})
    document.querySelector('#teacherSearch')?.addEventListener('input',e=>{const q=(e.target as HTMLInputElement).value.trim().toLowerCase();document.querySelectorAll<HTMLElement>('[data-student-row]').forEach(row=>row.hidden=!row.textContent?.toLowerCase().includes(q))})
    document.querySelector('#awardLanguage')?.addEventListener('change',e=>{state.indexLanguage=(e.target as HTMLSelectElement).value as Language;render()})
    document.querySelectorAll<HTMLButtonElement>('[data-certificate]').forEach(button=>button.addEventListener('click',async()=>{
      const [kind,need]=button.dataset.certificate!.split(':');button.disabled=true
      try{await downloadCertificate(kind,Number(need))}catch{button.textContent='Retry download'}finally{button.disabled=false}
    }))
    document.querySelector('#indexLanguage')?.addEventListener('change',e=>{const opened=Array.from(document.querySelectorAll<HTMLDetailsElement>('.course-index details')).map(el=>el.open);state.indexLanguage=(e.target as HTMLSelectElement).value as Language;render();document.querySelectorAll<HTMLDetailsElement>('.course-index details').forEach((el,i)=>el.open=opened[i])})
    document.querySelector('#navMore')?.addEventListener('click',()=>{state.mobileNavOpen=!state.mobileNavOpen;syncChrome()})
    document.querySelector('#workspaceFocus')?.addEventListener('click',()=>{state.workspaceFocus=!state.workspaceFocus;state.mobileNavOpen=false;syncChrome()})
    document.querySelector('#puLabSelect')?.addEventListener('change',e=>{state.chapter=Number((e.target as HTMLSelectElement).value);render();positionWorkspace()})
    document.querySelector('#dsaChapterSelect')?.addEventListener('change',e=>{state.dsaChapter=Number((e.target as HTMLSelectElement).value);render();positionWorkspace()})
    document.querySelectorAll<HTMLElement>('[data-battle-topic]').forEach(el=>el.addEventListener('click',()=>{state.battle.topic=el.dataset.battleTopic as BattleTopic;if(state.battle.topic==='kr')state.battle.languageChoice='C';if(state.battle.topic==='oop'&&state.battle.languageChoice==='C')state.battle.languageChoice='Java';render()}))
    document.querySelector('#openDsaLab')?.addEventListener('click',()=>{state.nav='dsa';render()})
    document.querySelectorAll<HTMLElement>('[data-open-chapter]').forEach(el=>el.addEventListener('click',()=>{state.chapter=Number(el.dataset.openChapter);state.nav='games';render()}))
    document.querySelector('#chapterSelect')?.addEventListener('change', event => {
      state.chapter = Number((event.target as HTMLSelectElement).value)
      state.mobilePickerOpen = false
      render();positionWorkspace()
    })
    document.querySelector('#openPpsLab')?.addEventListener('click', () => { state.chapter = 3; state.nav = 'games'; render() })
    document.querySelector('#openOopLab')?.addEventListener('click', () => {
      state.chapter = 2
      state.nav = 'games'
      render()
    })
    document.querySelectorAll<HTMLElement>('[data-battle-language]').forEach(el => el.addEventListener('click', () => {
      state.battle.languageChoice = el.dataset.battleLanguage as Language | 'Random'
      render()
    }))
    document.querySelector('#startBattleBtn')?.addEventListener('click', () => {
      startBattle()
      render();positionWorkspace()
    })
    document.querySelector('#battleAgainBtn')?.addEventListener('click', () => {
      stopBattleTimers()
      state.battle.active = false
      state.battle.complete = false
      render()
    })
    document.querySelector('#exitBattleBtn')?.addEventListener('click', () => {
      stopBattleTimers()
      state.battle.active = false
      state.battle.timerRunning = false
      state.battle.complete = false
      render()
    })
    document.querySelector('#retryBattleRun')?.addEventListener('click', () => {void autoRunBattleCode(true)})
    document.querySelector('#finishBattleBtn')?.addEventListener('click', finishBattle)
    document.querySelector('#nextBattleStepBtn')?.addEventListener('click', () => {
      if(state.battle.executionRunning)return
      stopBattleTimers()
      advanceBattleRound()
    })
    document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => {
      state.view = (el as HTMLElement).dataset.view as 'website' | 'mobile'
      state.mobilePickerOpen = false
      render()
    }))
    document.querySelector('#mobileSelectionSummary')?.addEventListener('click', () => {
      state.mobilePickerOpen = true
      render()
    })
    document.querySelector('#mobilePickerClose')?.addEventListener('click', () => {
      state.mobilePickerOpen = false
      render()
    })
    document.querySelector('#mobilePickerDone')?.addEventListener('click', () => {
      state.mobilePickerOpen = false
      render()
    })
    document.querySelector('.mobile-picker-backdrop')?.addEventListener('click', event => {
      if ((event.target as Element).classList.contains('mobile-picker-backdrop')) {
        state.mobilePickerOpen = false
        render()
      }
    })
    document.querySelectorAll('[data-mobile-experiment]').forEach(el => el.addEventListener('click', () => {
      if (state.battle.active) stopBattleTimers()
      state.chapter = 1
      state.experiment = Number((el as HTMLElement).dataset.mobileExperiment)
      state.nav = 'games'
      state.game = 'algorithm'
      state.slide = 1
      state.attempts = {}
      state.introLine = 0
      state.introLineKey = ''
      state.mobilePickerOpen = false
      render()
      requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
    }))
    document.querySelectorAll('[data-mobile-chapter]').forEach(el => el.addEventListener('click', () => {
      state.mobilePickerOpen = false
      render()
    }))
    document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => {
      const nextNav = (el as HTMLElement).dataset.nav!
      if (nextNav !== 'battle' && state.battle.active) { stopBattleTimers(); state.battle.active = false; state.battle.timerRunning = false }
      state.nav = nextNav
      state.mobileNavOpen=false
      state.workspaceFocus=false
      render()
      if(nextNav==='games'||nextNav==='dsa')positionWorkspace();else window.scrollTo({top:0,behavior:'auto'})
    }))
    document.querySelectorAll('[data-exp]').forEach(el => el.addEventListener('click', () => {
      state.chapter = 1
      state.experiment = Number((el as HTMLElement).dataset.exp)
      state.nav = 'games'
      state.slide = 1
      state.game = 'algorithm'
      state.introLine = 0
      state.introLineKey = ''
      render()
      requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
    }))
    document.querySelectorAll('[data-slide]').forEach(el => el.addEventListener('click', () => {
      goToSlide(Number((el as HTMLElement).dataset.slide))
    }))
    document.querySelector('#restartActivityBtn')?.addEventListener('click', restartCurrentActivity)
    document.querySelectorAll('[data-flow-view]').forEach(el => el.addEventListener('click', () => {
      const wrapper = document.querySelector('.flowchart-scroll')
      if (!wrapper) return
      const view = (el as HTMLElement).dataset.flowView
      wrapper.classList.toggle('fit-view', view === 'fit')
      wrapper.classList.toggle('full-view', view === 'full')
      document.querySelectorAll('[data-flow-view]').forEach(button => button.classList.toggle('active', button === el))
    }))

    document.querySelector('#slideLanguageSelect')?.addEventListener('change', (e) => {
      state.language = (e.target as HTMLSelectElement).value as Language
      state.introLine = 0
      state.introLineKey = ''
      render()
    })
    document.querySelectorAll<HTMLSelectElement>('[data-appearance]').forEach(select => select.addEventListener('change', () => {
      if (select.dataset.appearance === 'theme') {
        state.colorTheme = select.value as ColorTheme
        localStorage.setItem('codeWithVivekTheme', state.colorTheme)
      } else {
        state.layoutDensity = select.value as LayoutDensity
        localStorage.setItem('codeWithVivekLayout', state.layoutDensity)
      }
      render()
    }))
    document.querySelector('#experimentSelect')?.addEventListener('change', (e) => {
      state.experiment = Number((e.target as HTMLSelectElement).value)
      state.game = 'algorithm'
      state.slide = 1
      state.attempts = {}
      state.introLine = 0
      state.introLineKey = ''
      render()
      requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
    })
    document.querySelector('#difficultySelect')?.addEventListener('change', (e) => {
      progress.difficulty[state.language][state.game] = (e.target as HTMLSelectElement).value as 'Easy' | 'Medium' | 'Hard'
      delete state.attempts[key()]
      save()
      render()
    })
    document.querySelector('#mistakeSelect')?.addEventListener('change', (e) => {
      progress.mistakes[state.language][state.game] = Number((e.target as HTMLSelectElement).value)
      delete state.attempts[key()]
      save()
      render()
    })

    if (state.nav === 'games'||state.nav==='dsa') return
    const attempt = ensureAttempt()
    const topRun = document.querySelector<HTMLButtonElement>('#runArrangementBtn')
    topRun?.addEventListener('click', () => {
      if (!attempt.complete) return
      if (state.game === 'code') {
        document.querySelector<HTMLButtonElement>('#runCodeBtn')?.click()
        document.querySelector('#codeRunStatus')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      } else {
        attempt.runPreview = true
        render()
        document.querySelector('#arrangementPreview')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    })
    const codeEditor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
    const setEditorOutput = (stateName: string, message: string) => {
      attempt.outputState = stateName
      attempt.outputText = message
      const status = document.querySelector<HTMLElement>('#codeRunStatus')
      if (status && state.nav === 'games' && state.attempts[key()] === attempt) { status.dataset.state = stateName; status.textContent = message }
    }
    const resizeCodeEditor = () => {
      if (!codeEditor) return
      codeEditor.rows = Math.min(20, Math.max(1, codeEditor.value.split('\n').length))
      codeEditor.style.height = 'auto'
      codeEditor.style.height = `${Math.min(codeEditor.scrollHeight, Math.max(160, window.innerHeight * 0.6))}px`
    }
    if (codeEditor) {
      resizeCodeEditor()
      codeEditor.addEventListener('input', () => {
        attempt.editedSource = codeEditor.value
        attempt.lastSuggestedSource = undefined
        codeEditor.classList.remove('suggestion-applied')
        document.querySelectorAll('.modification-choice').forEach(button => button.classList.remove('applied'))
        setEditorOutput('idle', 'Code edited. Run Edited Code to see the updated output.')
        resizeCodeEditor()
      })
    }
    const codeRunInput = document.querySelector<HTMLTextAreaElement>('#codeRunInput')
    codeRunInput?.addEventListener('input', () => {
      attempt.editedInput = codeRunInput.value
      setEditorOutput('idle', 'Input edited. Run Edited Code to see the updated output.')
    })
    document.querySelectorAll<HTMLButtonElement>('[data-modification]').forEach(button => button.addEventListener('click', () => {
      if (!codeEditor || codeEditor.disabled) return
      const exp = currentExperiment()
      const choice = modificationsFor(exp.programs[state.language], state.language, exp.no)[Number(button.dataset.modification)]
      const message = document.querySelector<HTMLElement>('#modificationStatus')
      if (!choice || !message) return
      let modified = applyModification(codeEditor.value, choice)
      let replacedPreviousSuggestion = false
      // Switch conflicting built-in examples only when the student has not manually edited the code.
      if (!modified && !codeEditor.value.includes(choice.after) && attempt.lastSuggestedSource === codeEditor.value) {
        modified = applyModification(exp.programs[state.language], choice)
        replacedPreviousSuggestion = Boolean(modified)
      }
      if (!modified) {
        message.textContent = codeEditor.value.includes(choice.after) ? 'This change is already applied.' : 'The target code has changed. Reset to original if you want to try this suggestion.'
        return
      }
      codeEditor.value = modified.source
      attempt.editedSource = modified.source
      attempt.lastSuggestedSource = modified.source
      if (replacedPreviousSuggestion) document.querySelectorAll('.modification-choice').forEach(item => item.classList.remove('applied'))
      if (choice.input !== undefined && codeRunInput) {
        codeRunInput.value = choice.input
        attempt.editedInput = choice.input
      }
      button.classList.add('applied')
      resizeCodeEditor()
      codeEditor.classList.add('suggestion-applied')
      codeEditor.setSelectionRange(modified.start, modified.end)
      codeEditor.scrollTop = Math.max(0, modified.source.slice(0, modified.start).split('\n').length - 3) * (parseFloat(getComputedStyle(codeEditor).lineHeight) || 22)
      codeEditor.scrollIntoView({ behavior: 'smooth', block: 'center' })
      message.textContent = '✓ Applied to code: ' + choice.label + (replacedPreviousSuggestion ? '. Replaced the previous conflicting suggestion.' : '.')
      setEditorOutput('idle', 'Code modified. Select Run Edited Code to execute the new version.')
    }))
    document.querySelector<HTMLButtonElement>('#resetCodeBtn')?.addEventListener('click', () => {
      const editor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
      if (editor) {
        editor.value = experiments[state.experiment - 1].programs[state.language]
        resizeCodeEditor()
      }
      editor?.classList.remove('suggestion-applied')
      attempt.lastSuggestedSource = undefined
      attempt.editedSource = undefined
      attempt.editedInput = undefined
      if (codeRunInput) codeRunInput.value = experiments[state.experiment - 1].inputs.join('\n')
      document.querySelectorAll('.modification-choice').forEach(button => button.classList.remove('applied'))
      const message = document.querySelector('#modificationStatus')
      if (message) message.textContent = 'Tap a suggestion to apply it directly to the editable code, then Run Edited Code.'
      setEditorOutput('idle', 'Original program restored. Select Run Edited Code to execute it.')
    })
    document.querySelector<HTMLButtonElement>('#runCodeBtn')?.addEventListener('click', async event => {
      const button = event.currentTarget as HTMLButtonElement
      const editor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
      const input = document.querySelector<HTMLTextAreaElement>('#codeRunInput')
      const status = document.querySelector<HTMLElement>('#codeRunStatus')
      const resetButton = document.querySelector<HTMLButtonElement>('#resetCodeBtn')
      if (!editor || !status) return

      button.disabled = true
      if (topRun) topRun.disabled = true
      editor.disabled = true
      if (input) input.disabled = true
      if (resetButton) resetButton.disabled = true
      const modificationButtons = document.querySelectorAll<HTMLButtonElement>('[data-modification]')
      modificationButtons.forEach(item => item.disabled = true)
      button.textContent = 'Running…'
      setEditorOutput('running', 'Running program…')
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 30000)
      let unsupportedReason = ''
      try {
        const local = runLocalProgram(state.language, editor.value, input?.value || '')
        if (local.kind !== 'unsupported') {
          setEditorOutput(local.kind, local.kind === 'success' ? `✓ Browser learning runner · Program output:\n\n${local.output || '(No output)'}` : `Program error · Browser learning runner\n\n${local.output}`)
          return
        }
        unsupportedReason = local.output
        setEditorOutput('running', 'Advanced code: connecting to the online compiler…')
        const response = await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            language_id: judge0LanguageIds[state.language],
            source_code: editor.value,
            stdin: input?.value || '',
            cpu_time_limit: 2,
            wall_time_limit: 5,
            memory_limit: 128000,
            max_file_size: 1024,
            enable_network: false,
          }),
        })
        const result = await response.json() as Judge0Result
        if (!response.ok) throw new Error(result.message || `Compiler request failed (${response.status}).`)

        const resultParts = [
          result.compile_output ? `Compiler output:\n${result.compile_output.trim()}` : '',
          result.stdout ? `Program output:\n${result.stdout.trimEnd()}` : '',
          result.stderr ? `Error output:\n${result.stderr.trim()}` : '',
          result.message || '',
        ].filter(Boolean)
        const runStatus = result.status?.description || 'Execution finished'
        setEditorOutput(runStatus === 'Accepted' ? 'success' : 'error', `${runStatus === 'Accepted' ? '✓ ' : ''}${runStatus}${result.time ? ` · ${result.time}s` : ''}\n\n${resultParts.join('\n\n') || '(No output)'}`)
      } catch (error) {
        setEditorOutput('error', `Online compiler unavailable. ${unsupportedReason || 'This program needs the full compiler.'}\n\n${error instanceof DOMException && error.name === 'AbortError' ? 'Connection timed out.' : error instanceof Error ? error.message : 'Connection failed.'}\nBasic input, output and arithmetic programs can run locally.`)
      } finally {
        window.clearTimeout(timeout)
        button.disabled = false
        if (topRun) topRun.disabled = false
        editor.disabled = false
        if (input) input.disabled = false
        if (resetButton) resetButton.disabled = false
        modificationButtons.forEach(item => item.disabled = false)
        button.textContent = '▶ Run Edited Code'
      }
    })
    document.querySelectorAll('[data-block]').forEach(el => {
      const block = el as HTMLElement
      block.addEventListener('click', () => placeBlock(block.dataset.block!))
      block.addEventListener('dragstart', e => (e as DragEvent).dataTransfer?.setData('text/plain', block.dataset.block!))
    })
    const flowchartScroll = document.querySelector('.flowchart-scroll')
    if (flowchartScroll) {
      flowchartScroll.addEventListener('dragover', e => {
        if ((e.target as Element).closest('[data-slot]')) e.preventDefault()
      })
      flowchartScroll.addEventListener('drop', e => {
        const slot = (e.target as Element).closest('[data-slot]')
        if (!slot) return
        e.preventDefault()
        const id = (e as DragEvent).dataTransfer?.getData('text/plain')
        if (id) placeBlock(id)
      })
    } else {
      document.querySelectorAll('[data-slot]').forEach(el => {
        el.addEventListener('dragover', e => e.preventDefault())
        el.addEventListener('drop', e => {
          e.preventDefault()
          const id = (e as DragEvent).dataTransfer?.getData('text/plain')
          if (id) placeBlock(id)
        })
      })
    }

    document.querySelectorAll('[data-answer]').forEach(el => el.addEventListener('click', () => answerQuiz(Number((el as HTMLElement).dataset.answer))))

    document.querySelector('#hintBtn')?.addEventListener('click', () => {
      if (state.game === 'quiz' || attempt.complete) return
      attempt.hintLevel = ((attempt.hintLevel || 0) % 3) + 1
      render()
      document.querySelector<HTMLButtonElement>('#hintBtn')?.focus({ preventScroll: true })
    })

    document.querySelector('#prevSlide')?.addEventListener('click', () => goToSlide(state.slide - 1))
    document.querySelector('#nextSlide')?.addEventListener('click', () => goToSlide(state.slide + 1))
    document.querySelectorAll('[data-intro-code]').forEach(el => el.addEventListener('click', () => {
      state.introLine = Number((el as HTMLElement).dataset.introCode)
      render()
    }))
    document.querySelector('#prevIntroLine')?.addEventListener('click', () => {
      state.introLine = Math.max(0, state.introLine - 1)
      render()
    })
    document.querySelector('#nextIntroLine')?.addEventListener('click', () => {
      const exp = currentExperiment()
      const sourceLines = exp.programs[state.language].split('\n').filter(line => line.trim().length > 0)
      if (state.introLine >= sourceLines.length - 1) {
        if (state.slide < slideSteps.length) goToSlide(state.slide + 1)
        else if (state.experiment < experiments.length) document.querySelector<HTMLButtonElement>('#nextExp')?.click()
        else { state.nav = 'home'; render() }
      } else {
        state.introLine++
        render()
      }
    })
    requestAnimationFrame(() => {
      document.querySelector('[data-intro-code].selected')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
    document.querySelector('#prevExp')?.addEventListener('click', () => {
      if (state.experiment > 1) {
        state.experiment--
        state.slide = 1
        state.game = 'algorithm'
        state.introLine = 0
        state.introLineKey = ''
        render()
        requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
      }
    })
    document.querySelector('#nextExp')?.addEventListener('click', () => {
      if (state.experiment < experiments.length) {
        state.experiment++
        state.slide = 1
        state.game = 'algorithm'
        state.introLine = 0
        state.introLineKey = ''
        render()
        requestAnimationFrame(() => document.querySelector('.slide-main-heading')?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
      }
    })
    document.querySelector('[data-action="continue"]')?.addEventListener('click', () => {
      try{const last=JSON.parse(getProgressItem('codeWithVivekLastPractical')||'null');if(last){openPractical(last.chapter,last.index,last.lang);return}}catch{}
      state.nav='games';render();positionWorkspace()
    })

    document.querySelector('#saveProfile')?.addEventListener('click', () => {
      progress.profile.name = (document.querySelector('#profileName') as HTMLInputElement).value
      progress.profile.enrollment = (document.querySelector('#profileEnrollment') as HTMLInputElement).value
      progress.profile.institution = (document.querySelector('#profileInstitution') as HTMLInputElement).value
      save()
      const btn = document.querySelector('#saveProfile') as HTMLButtonElement
      btn.textContent = 'Saved'
    })

    document.querySelector('#installApp')?.addEventListener('click', async () => {
      if (state.installPrompt) {
        state.installPrompt.prompt()
        await state.installPrompt.userChoice
        state.installPrompt = null
      } else if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        alert('In Safari, tap Share, then Add to Home Screen.')
      } else {
        alert('Install from your browser menu. The app is ready for installation.')
      }
    })
    document.querySelector('#apkBtn')?.addEventListener('click', () => alert('Android APK is coming soon. Configure a real APK build before enabling download.'))
  }

  function placeBlock(id: string) {
    if (state.game === 'quiz') return
    if (state.nav === 'battle' && state.battle.active && !state.battle.stepComplete && performance.now() >= state.battle.stageDeadline) {
      state.battle.seconds = 0
      resolveBattleSequence()
      stopBattleTimers()
      render()
      return
    }
    const attempt = ensureAttempt()
    const exp = currentExperiment()
    const limit = 5
    if (state.nav === 'battle' ? (!state.battle.active || state.battle.stepComplete) : (attempt.complete || attempt.mistakes >= limit)) return
    let item = attempt.available.find((x: any) => x.id === id)
    if (!item) return
    const flowNodes = state.game === 'flowchart' ? currentFlowchart(exp).nodes : undefined
    const codeFragments = state.game === 'code'
      ? codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
      : undefined
    const base = state.game === 'algorithm' ? exp.algorithm.filter(isPlayableText)
      : state.game === 'flowchart' ? flowNodes!.map(node => node.label)
      : state.game === 'code' ? codeFragments!.map(fragment => fragment.label)
      : []
    const expectedIndex = state.nav === 'battle' ? state.battle.sharedMoves.length : attempt.answer.length
    const expected = base[expectedIndex]
    // Identical visible labels are interchangeable. Place the canonical fragment
    // (including its original whitespace) rather than rejecting a duplicate card.
    if(state.game==='code'&&state.nav==='battle'&&item.text===expected){
      item=attempt.available.find((x:any)=>x.id===`${key()}-${expectedIndex}`)||item
    }
    const correct = state.game === 'flowchart'
      ? item.node?.id === flowNodes?.[expectedIndex]?.id
      : state.game === 'code'
        ? item.id === `${key()}-${expectedIndex}`
        : item.text === expected
    if (correct) {
      attempt.lastIncorrectId = undefined
      attempt.hintLevel = 0
      item.placed = true
      attempt.available = attempt.available.filter((x: any) => x.id !== item.id)
      attempt.answer.push(item)
      if (state.nav === 'battle') {
        const owner = state.battle.battleTurn === 'player1' ? 'P1' : 'P2'
        state.battle.sharedMoves.push({ owner, text: item.text })
        scoreBattleMove(true)
        if (state.battle.sharedMoves.length >= base.length) {
          resolveBattleSequence()
          stopBattleTimers()
        }
      }
      if (state.nav !== 'battle' && attempt.answer.length === base.length) {
        if (state.game === 'code') {
          const reconstructed = attempt.answer.map((block: any) => block.source || '').join('')
          if (reconstructed !== exp.programs[state.language]) {
            attempt.error = 'The reconstructed program does not match the canonical source. Restart this attempt and report this issue.'
          } else {
            attempt.reconstructedSource = reconstructed
            attempt.complete = true
            completeGame()
          }
        } else {
          attempt.complete = true
          completeGame()
        }
      }
    } else {
      attempt.mistakes++
      attempt.lastIncorrectId = id
      attempt.incorrectIds.push(id)
      if (state.nav === 'battle') scoreBattleMove(false)
    }
    save()
    render()
  }

  function answerQuiz(answer: number) {
    const attempt = ensureAttempt()
    if (attempt.complete) return
    const quiz = makeQuiz(state.experiment - 1, state.language)
    const q = quiz[attempt.quizIndex]
    if (answer === q.answer) {
      const btn = document.querySelector(`[data-answer="${answer}"]`) as HTMLElement
      if (btn) btn.classList.add('correct')
      setTimeout(() => {
        attempt.quizIndex++
        if (attempt.quizIndex >= quiz.length) {
          attempt.complete = true
          completeGame()
        }
        save()
        render()
      }, 650)
    } else {
      attempt.mistakes++
      const btn = document.querySelector(`[data-answer="${answer}"]`) as HTMLElement
      if (btn) btn.classList.add('incorrect')
      save()
    }
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    state.installPrompt = event
  })
  window.addEventListener('appinstalled', () => {
    state.installPrompt = null
    render()
  })
  window.addEventListener('online', () => { state.offline = false; render() })
  window.addEventListener('offline', () => { state.offline = true; render() })

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'))
  }

  window.addEventListener('cwv-account-state',()=>{
    document.querySelectorAll<HTMLElement>('[data-cloud-status]').forEach(el=>el.textContent=account.status)
    // Teacher access can arrive asynchronously after the initial authenticated render.
    if(state.nav==='profile'&&account.user?.admin&&!document.querySelector('.teacher-dashboard'))render()
  })
  document.querySelector('#app')!.innerHTML='<main class="account-startup"><strong>Code with Vivek</strong><p>Loading your learning workspace…</p></main>'
  void initializeCloud().finally(()=>{
    progress=readProgress()
    if(account.user&&!progress.profile.name)progress.profile.name=account.user.name
    render()
  })





