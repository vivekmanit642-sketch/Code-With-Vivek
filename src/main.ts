import './style.css'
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
  const migratedTheme = savedTheme ? renamedThemes[savedTheme] || savedTheme : 'Dark'
  if (savedTheme && migratedTheme !== savedTheme) localStorage.setItem('codeWithVivekTheme', migratedTheme)
  return colorThemes.includes(migratedTheme as ColorTheme) ? migratedTheme as ColorTheme : 'Dark'
}

const tabs: { id: GameId; label: string }[] = [
  { id: 'algorithm', label: 'Algorithm' },
  { id: 'flowchart', label: 'Flowchart' },
  { id: 'code', label: 'Code' },
  { id: 'quiz', label: 'Simulation Quiz' },
]
const slideSteps: { title: string; game?: GameId }[] = [
  { title: 'Mission Introduction' },
  { title: 'Arrange Algorithm', game: 'algorithm' },
  { title: 'Build Flowchart', game: 'flowchart' },
  { title: 'Arrange Complete Code', game: 'code' },
  { title: 'Simulation Quiz', game: 'quiz' },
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
    const specific: Record<number, Quiz> = {
      0: { question: 'What output does this program print?', options: ['Hello World', 'Hello', 'World', 'No output'], answer: 0, explanation: 'The print statement sends the text Hello World to the screen.' },
      4: { question: 'If the inputs are 12 and 8, what is the sum?', options: ['20', '4', '96', '12'], answer: 0, explanation: '12 plus 8 equals 20.' },
      5: { question: 'If balance is 500 and purchase is 125, what remains?', options: ['375', '625', '125', '500'], answer: 0, explanation: '500 minus 125 equals 375.' },
      6: { question: 'If 6 boxes contain 8 items each, what is the total?', options: ['48', '14', '40', '6'], answer: 0, explanation: 'Multiplication gives 6 × 8 = 48.' },
      7: { question: 'What is 20 divided into 4 equal groups?', options: ['5', '4', '16', '80'], answer: 0, explanation: 'The integer quotient of 20 divided by 4 is 5.' },
      8: { question: 'What is the remainder when 17 is divided by 5?', options: ['2', '3', '5', '17'], answer: 0, explanation: '5 × 3 = 15, leaving a remainder of 2.' },
      9: { question: 'For 20 and 6, which value is the remainder?', options: ['2', '3', '14', '26'], answer: 0, explanation: '20 divided by 6 leaves 2.' },
    }
    const languageQuestion: Quiz = language === 'Python'
      ? { question: 'Which Python operator returns integer division?', options: ['//', '/', '%', '**'], answer: 0, explanation: '// performs integer division in Python.' }
      : { question: `Which statement is associated with output in ${language}?`, options: language === 'Java' ? ['System.out.println()', 'print()', 'cout', 'printf()'] : language === 'C++' ? ['std::cout', 'printf()', 'System.out.println()', 'print()'] : ['printf()', 'cout', 'print()', 'System.out.println()'], answer: 0, explanation: `It is the standard output statement used in ${language}.` }
    return [
      { question: `What is the purpose of ${experiment.title}?`, options: ['Process or display a basic result', 'Create a database', 'Build a network', 'Draw a picture'], answer: 0, explanation: 'This experiment introduces basic input, processing or output.' },
      { question: 'Which action receives data from the student?', options: ['Input', 'Output', 'Comment', 'Header'], answer: 0, explanation: 'Input statements read values supplied to the program.' },
      { question: 'Which part usually begins program execution?', options: ['The entry point', 'The comment', 'The last line', 'The header only'], answer: 0, explanation: 'The entry point begins program execution.' },
      specific[i] || { question: `For sample input ${experiment.inputs.join(' and ') || 'none'}, what should be displayed?`, options: [experiment.result, 'No result', 'An error', 'The input count'], answer: 0, explanation: `The program should display ${experiment.result}.` },
      languageQuestion,
    ]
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

  const saved = localStorage.getItem('codeWithVivekProgress')
  let progress: Progress = saved ? { ...defaultProgress(), ...JSON.parse(saved) } : defaultProgress()
  const state = {
    language: 'C' as Language,
    colorTheme: savedColorTheme(),
    layoutDensity: (layoutDensities.includes(localStorage.getItem('codeWithVivekLayout') as LayoutDensity)
      ? localStorage.getItem('codeWithVivekLayout')
      : 'Comfortable') as LayoutDensity,
    experiment: 1,
    game: 'algorithm' as GameId,
    slide: 1,
    slideDirection: 'forward' as 'forward' | 'backward',
    view: 'website' as 'website' | 'mobile',
    nav: 'games',
    mobilePickerOpen: false,
    attempts: {} as Record<string, any>,
    installPrompt: null as any,
    offline: !navigator.onLine,
  }

  const save = () => localStorage.setItem('codeWithVivekProgress', JSON.stringify(progress))
  const key = () => `${state.language}-${state.experiment}-${state.game}`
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

  function ensureAttempt() {
    const k = key()
    if (state.attempts[k]) return state.attempts[k]
    const exp = experiments[state.experiment - 1]
    const flowNodes = state.game === 'flowchart' ? makeFlowchart(state.experiment - 1).nodes : undefined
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
    return `<div class="brand"><div class="brand-logo">&lt;/&gt;</div><div><div class="brand-title">Code with Vivek</div><div class="brand-tagline">Learn · Play · Code · Achieve</div></div></div>`
  }

  function renderHeader() {
    return `<header class="topbar">
      <div class="preview-toggle"><button class="${state.view === 'website' ? 'active' : ''}" data-view="website">${state.view === 'mobile' ? 'Back to Website' : 'Website View'}</button><button class="${state.view === 'mobile' ? 'active' : ''}" data-view="mobile">Mobile App View</button>${renderThemeSelect()}</div>
      ${logo()}
      <div class="header-actions"><button id="installApp" class="secondary">Install App</button><button id="apkBtn" class="secondary unavailable" title="APK not configured">Android APK</button></div>
    </header>`
  }

  function renderThemeSelect() {
    return `<label class="theme-control"><span class="sr-only">Color Theme</span><select data-appearance="theme" aria-label="Color Theme">${colorThemes.map(theme => `<option ${theme === state.colorTheme ? 'selected' : ''}>${theme}</option>`).join('')}</select></label>`
  }

  function renderStats() {
    return `<section class="stats-row">
      <div class="stat"><span>Completed Experiments</span><strong>${completedCount()}</strong></div>
      <div class="stat"><span>Chapter XP</span><strong>${progress.xp[state.language] || 0}</strong></div>
      <div class="stat"><span>Certificates</span><strong>0 / 3</strong></div>
    </section>`
  }

  function renderSelects() {
    if (state.view === 'mobile' || window.matchMedia('(max-width:760px)').matches) {
      return `<button class="mobile-selection-summary" id="mobileSelectionSummary" type="button">
        <span><small>Learning Selection</small><strong>${state.language} · Chapter 01 · ${String(state.experiment).padStart(3, '0')}</strong></span>
        <span class="mobile-selection-chevron">⌄</span>
      </button>`
    }
    return `<div class="control-row">
      ${renderAppearanceSettings()}
      <label>Chapter<select id="chapterSelect"><option>01 — Programming Basics</option></select></label>
    </div>`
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
          <strong>Programming Language</strong>
          <div class="mobile-option-slider">${languages.map(language => `
            <button type="button" class="mobile-option-card ${language === state.language ? 'selected' : ''}" data-mobile-language="${language}">
              <span class="mobile-option-code">${language === 'C++' ? 'C+' : language === 'Python' ? 'Py' : language === 'Java' ? 'Ja' : 'C'}</span>
              <strong>${language}</strong>
            </button>`).join('')}</div>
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
          <div class="mobile-option-slider">${experiments.map(exp => `
            <button type="button" class="mobile-option-card experiment-card ${exp.no === state.experiment ? 'selected' : ''}" data-mobile-experiment="${exp.no}">
              <span class="mobile-option-code">${String(exp.no).padStart(3, '0')}</span>
              <strong>${exp.title}</strong>
            </button>`).join('')}</div>
        </div>
        <button type="button" class="primary mobile-picker-done" id="mobilePickerDone">Done</button>
      </section>
    </div>`
  }

  function renderNav() {
    return `<nav class="nav">${[['home','Home'],['games','Games'],['awards','Awards'],['profile','Profile']].map(([id,label]) => `<button class="${state.nav === id ? 'active' : ''}" data-nav="${id}">${label}</button>`).join('')}</nav>`
  }

  function renderHome() {
    return `<section class="page-card"><div class="section-heading"><div><span class="eyebrow">CHAPTER 01</span><h2>Programming Basics</h2></div><button class="primary" data-action="continue">Continue Learning</button></div>
      <div class="experiment-grid">${experiments.map(exp => `<button class="experiment-card ${exp.no === state.experiment ? 'selected' : ''}" data-exp="${exp.no}">
        <span class="exp-number">${experimentComplete(exp.no) ? '✓' : String(exp.no).padStart(3,'0')}</span><span><strong>${exp.title}</strong><small>${exp.mission}</small></span>
      </button>`).join('')}</div></section>`
  }

  function renderProfile() {
    return `<section class="page-card profile"><span class="eyebrow">STUDENT PROFILE</span><h2>Your Learning Profile</h2>
      <div class="profile-form">
        <label>Full Name<input id="profileName" value="${escapeHtml(progress.profile.name)}" placeholder="Enter full name"></label>
        <label>Enrollment Number<input id="profileEnrollment" value="${escapeHtml(progress.profile.enrollment)}" placeholder="Optional"></label>
        <label>Institution Name<input id="profileInstitution" value="${escapeHtml(progress.profile.institution)}" placeholder="Optional"></label>
        <button class="primary" id="saveProfile">Save Profile</button>
      </div></section>`
  }

  function renderAwards() {
    const done = completedCount()
    const milestones = [['Foundation Certificate',50,'Foundation'],['Intermediate Certificate',100,'Intermediate'],['Advanced Certificate',150,'Advanced']]
    return `<section class="page-card awards"><div class="section-heading"><div><span class="eyebrow">${state.language}</span><h2>Certificate Achievement Centre</h2></div></div>
      <div class="certificate-grid">${milestones.map(([title,need]) => `<article class="certificate-card"><div class="certificate-seal">★</div><h3>${title}</h3><p>${need} experiments</p>
        <div class="mini-progress"><span style="width:${Math.min(done / Number(need) * 100,100)}%"></span></div><strong>${done} / ${need} completed</strong><span class="locked">🔒 Locked</span>
        <button class="secondary" id="previewCertificate" disabled>Preview Certificate</button></article>`).join('')}</div></section>`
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
    return `<g class="flowchart-node node-placed" transform="translate(${x} ${y})">${shape}<text text-anchor="middle" dominant-baseline="middle">${text}</text></g>`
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

  function renderFlowchartWorkspace(attempt: any, exp: Experiment, limit: number) {
    const definition = makeFlowchart(exp.no - 1)
    const diagram = Flowchart(definition, attempt)
    const complex = definition.nodes.length > 6 || new Set(definition.nodes.map(node => node.column ?? 0)).size > 1
    return `<div class="workspace flowchart-workspace"><div class="workspace-col flowchart-available"><div class="workspace-title">AVAILABLE BLOCKS</div>
      <div class="block-list">${attempt.available.map((item: any) => {
        const status = attempt.incorrectIds.includes(item.id) ? 'incorrect' : 'available'
        return `<button class="flowchart-block-button ${status === 'incorrect' ? 'incorrect' : ''}" draggable="true" data-block="${item.id}" aria-label="Flowchart operation: ${escapeHtml(item.node.label)}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><span>${escapeHtml(item.node.label)}</span></button>`
      }).join('') || '<div class="empty-note">All blocks placed</div>'}</div></div>
      <div class="workspace-col flowchart-result"><div class="flowchart-result-heading"><div class="workspace-title">YOUR FLOWCHART</div>${complex ? '<div class="flowchart-view-controls"><button type="button" class="active" data-flow-view="fit">Fit to View</button><button type="button" data-flow-view="full">Full View</button></div>' : ''}</div>
      <div class="flowchart-scroll ${complex ? 'complex-flowchart fit-view' : ''}" style="--diagram-width:${diagram.width}px;--diagram-height:${diagram.height}px">
        <svg class="flowchart-diagram" viewBox="0 0 ${diagram.width} ${diagram.height}" role="img" aria-label="Your flowchart"><defs><marker id="flowchart-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M 0 0 L 6 3 L 0 6 z" /></marker></defs>${diagram.svg}</svg>
      </div></div></div>`
  }

  function renderArrange(attempt: any, exp: Experiment) {
    const limit = progress.mistakes[state.language][state.game] || 5
    if (state.game === 'flowchart') return renderFlowchartWorkspace(attempt, exp, limit)
    if (state.game === 'code') return renderCodeWorkspace(attempt, exp, limit)
    const base = exp.algorithm.filter(isPlayableText)
    return `<div class="workspace"><div class="workspace-col"><div class="workspace-title">AVAILABLE BLOCKS</div>
      <div class="block-list">${attempt.available.map((item: any) => `<button class="code-block" draggable="true" data-block="${item.id}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><span>${escapeHtml(item.text)}</span></button>`).join('') || '<div class="empty-note">All blocks placed</div>'}</div></div>
      <div class="workspace-col"><div class="workspace-title">${state.game === 'algorithm' ? 'YOUR ALGORITHM' : 'YOUR CODE'}</div>
      <div class="answer-list">${base.map((_: string, i: number) => {
        const item = attempt.answer[i]
        return `<div class="answer-slot ${item ? 'filled' : ''}" data-slot="${i}"><span class="slot-number">${i + 1}</span>${item ? `<span class="${state.game === 'code' ? 'code-text' : ''}">${escapeHtml(item.text)}</span>` : ''}</div>`
      }).join('')}</div></div></div>`
  }

  function renderCodeWorkspace(attempt: any, exp: Experiment, limit: number) {
    const source = exp.programs[state.language]
    const fragments = codeBlocksFor(source, progress.difficulty[state.language].code)
    const completed = isGameComplete('code')
    const arranged = completed ? fragments.map(fragment => ({ text: fragment.label })) : attempt.answer
    const availableBlocks = completed
      ? '<div class="empty-note">All blocks placed</div>'
      : attempt.available.map((item: any) => `<button class="code-block code-arrangement-block" draggable="true" data-block="${item.id}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><pre>${highlightSource(item.text)}</pre></button>`).join('') || '<div class="empty-note">All blocks placed</div>'
    return `<div class="workspace code-workspace"><div class="workspace-col"><div class="block-list-heading"><div class="workspace-title">AVAILABLE BLOCKS</div></div>
      <div class="block-list">${availableBlocks}</div></div>
      <div class="workspace-col"><div class="workspace-title">YOUR CODE</div>
      <div class="answer-list">${fragments.map((_: unknown, i: number) => {
        const item = arranged[i]
        return `<div class="answer-slot ${item ? 'filled' : ''}" data-slot="${i}"><span class="slot-number">${i + 1}</span>${item ? `<pre class="code-arranged-fragment">${highlightSource(item.text)}</pre>` : ''}</div>`
      }).join('')}</div>
      </div></div>${completed ? `<div class="code-complete-workspace">${renderCodePlayground(attempt, exp)}</div>` : ''}`
  }

  function renderCodePlayground(attempt: any, exp: Experiment) {
    const source = typeof attempt.editedSource === 'string'
      ? attempt.editedSource
      : attempt.reconstructedSource || exp.programs[state.language]
    return `<section class="code-playground" aria-labelledby="codePlaygroundTitle">
      <div class="code-playground-heading"><div><span class="eyebrow">CODE CHALLENGE COMPLETE</span><h3 id="codePlaygroundTitle">Edit and run your program</h3></div><span class="code-playground-badge">✓ Completed</span></div>
      <div class="code-playground-fields">
        <label for="codeEditor">Source code<textarea id="codeEditor" rows="${Math.min(20, Math.max(10, source.split('\n').length))}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${escapeHtml(source)}</textarea></label>
        <label for="codeRunInput">Program input<textarea id="codeRunInput" rows="${Math.max(3, exp.inputs.length)}" spellcheck="false" autocapitalize="off" autocomplete="off">${escapeHtml(exp.inputs.join('\n'))}</textarea></label>
      </div>
      <div class="code-playground-actions"><button type="button" class="primary" id="runCodeBtn">Run Code</button><button type="button" class="secondary" id="resetCodeBtn">Reset to original</button></div>
      <p class="code-playground-note">Code and input are sent to Judge0 to run. Do not enter private information.</p>
      <div class="code-run-status" id="codeRunStatus" data-state="idle" role="status" aria-live="polite">Edit your code or input, then select Run Code.</div>
    </section>`
  }

  function renderQuiz(attempt: any) {
    const quiz = makeQuiz(state.experiment - 1, state.language)
    if (attempt.complete) return `<div class="quiz-complete"><div class="success-ring">✓</div><h3>Simulation quiz complete</h3><p>All questions answered correctly.</p></div>`
    const q = quiz[attempt.quizIndex]
    const options = q.options.map((option, i) => ({ option, i })).sort(() => Math.random() - 0.5)
    const exp = experiments[state.experiment - 1]
    return `<div class="quiz-layout"><aside class="quiz-simulation">${simulationHtml(exp)}
      <div class="quiz-input"><strong>Sample input</strong><pre>${escapeHtml(exp.inputs.join('\n') || 'No input')}</pre></div>
      <details class="quiz-code-preview"><summary>Reference Program</summary><pre><code>${highlightSource(exp.programs[state.language])}</code></pre></details>
      <div class="quiz-output"><strong>Expected output</strong><pre>${escapeHtml(exp.result)}</pre></div></aside>
      <div class="quiz-panel"><div class="quiz-progress">Question ${attempt.quizIndex + 1} of ${quiz.length}</div><h3>${escapeHtml(q.question)}</h3>
        <div class="quiz-options">${options.map(({option,i}) => `<button class="quiz-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${escapeHtml(option)}</button>`).join('')}</div>
        <div id="quizFeedback" class="feedback"></div></div></div>`
  }

  function renderGame(exp: Experiment) {
    const attempt = ensureAttempt()
    const codeFragments = state.game === 'code'
      ? codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
      : undefined
    const base = state.game === 'algorithm' ? exp.algorithm.filter(isPlayableText)
      : state.game === 'flowchart' ? makeFlowchart(exp.no - 1).nodes.map(node => node.label)
      : state.game === 'code' ? codeFragments!.map(fragment => fragment.label)
      : []
    const progressPercent = state.game === 'quiz'
      ? attempt.complete ? 100 : Math.round(attempt.quizIndex / makeQuiz(exp.no - 1, state.language).length * 100)
      : isGameComplete(state.game) ? 100 : base.length ? Math.round(attempt.answer.length / base.length * 100) : 0
    const diff = progress.difficulty[state.language][state.game]
    const limit = progress.mistakes[state.language][state.game]
    return `<section class="dashboard-card slide-game-card">
      <div class="experiment-meta"><span>${String(exp.no).padStart(3,'0')}</span><div><span class="eyebrow">${state.language} · Chapter 01</span><h1>${exp.title}</h1></div></div>
      <div class="game-settings"><label>Difficulty Level<select id="difficultySelect">${['Easy','Medium','Hard'].map(v => `<option ${v === diff ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Maximum Mistakes<select id="mistakeSelect">${Array.from({length:10},(_,i)=>i+1).map(v => `<option ${v === limit ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
      <div class="game-stats"><div><span>Game XP</span><strong>${isGameComplete(state.game) ? '20' : '0'} / 20</strong></div><div><span>Mistakes</span><strong>${attempt.mistakes} / ${limit}</strong></div><div><span>Progress</span><strong>${progressPercent}%</strong></div></div>
      <div class="progress-track"><span style="width:${progressPercent}%"></span></div>
      <div class="game-body-heading"><div><span class="eyebrow">CURRENT GAME</span><h2>${tabs.find(t => t.id === state.game)?.label}</h2></div><p>${state.game === 'quiz' ? 'Answer each question to complete the simulation.' : 'Place every block in the correct order.'}</p></div>
      ${state.game === 'quiz' ? renderQuiz(attempt) : renderArrange(attempt, exp)}
      <div id="gameFeedback" class="feedback ${attempt.mistakes >= limit || (state.game === 'flowchart' && attempt.incorrectIds.length) || attempt.error ? 'error' : ''}">${attempt.error || (attempt.mistakes >= limit ? 'Mistake limit reached. Restart this attempt to try again.' : state.game === 'flowchart' && attempt.incorrectIds.length ? 'Incorrect block. Follow the arrows and choose the next step.' : isGameComplete(state.game) ? 'Correct! This game is complete.' : '')}</div>
      <div class="game-controls">${state.game === 'code' && isGameComplete('code') ? '' : '<button class="secondary" id="hintBtn">Hint</button>'}<button class="secondary" id="resetActivityBtn">Reset</button></div>
    </section>`
  }

  function renderMissionSlide(exp: Experiment) {
    return `<section class="dashboard-card mission-slide">
      <div class="experiment-meta"><span>${String(exp.no).padStart(3,'0')}</span><div><span class="eyebrow">${state.language} · Chapter 01</span><h1>${exp.title}</h1></div></div>
      <div class="mission-row"><div class="mission-art">
        <div class="mission-visual-heading"><span class="eyebrow">MISSION VISUAL</span><span class="mission-visual-number">${String(exp.no).padStart(3, '0')}</span></div>
        <div class="mission-visual-stage">${simulationHtml(exp)}</div>
        <div class="mission-visual-flow" aria-label="Program flow"><span>START</span><i></i><span>RUN</span><i></i><span>RESULT</span></div>
      </div><div class="mission-copy"><span class="eyebrow">MISSION · ${exp.mission.toUpperCase()}</span><p>${exp.description}</p></div></div>
      <div class="mission-data">
        <article class="mission-data-card"><strong>Sample input</strong><pre>${escapeHtml(exp.inputs.join('\n') || 'No input required')}</pre></article>
        <article class="mission-data-card"><strong>Expected output</strong><pre>${escapeHtml(exp.result)}</pre></article>
      </div>
      <div class="mission-start"><span>Complete the four activities in order, or use the slide navigation to explore them.</span></div>
    </section>`
  }

  function renderReferenceCode(exp: Experiment) {
    return `<details class="slide-reference-code"><summary>Reference Code · ${state.language}</summary><pre><code>${highlightSource(exp.programs[state.language])}</code></pre></details>`
  }

  function renderSlideQuickNav() {
    const labels = ['Mission', 'Algorithm', 'Flowchart', 'Code', 'Quiz']
    const compactLabels = ['Start', 'Algo', 'Flow', 'Code', 'Quiz']
    return `<nav class="slide-quick-nav" aria-label="Experiment activities">
      ${slideSteps.map((step, index) => {
        const slide = index + 1
        const complete = step.game ? isGameComplete(step.game) : false
        return `<button type="button" class="slide-quick-link ${state.slide === slide ? 'active' : ''} ${complete ? 'complete' : ''}" data-slide="${slide}" title="${step.title}" aria-label="${step.title}" aria-current="${state.slide === slide ? 'step' : 'false'}">
          <span class="quick-label-full">${labels[index]}</span><span class="quick-label-short">${compactLabels[index]}</span>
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
        <div class="slide-main-heading"><div><span class="eyebrow">EXPERIMENT ${String(exp.no).padStart(3, '0')} · SLIDE ${state.slide} OF ${slideSteps.length}</span><h2>${step.title}</h2></div>
          <div class="slide-progress-dots" aria-label="Slide ${state.slide} of ${slideSteps.length}">${slideSteps.map((_, index) => `<span class="${index + 1 === state.slide ? 'active' : index + 1 < state.slide ? 'visited' : ''}"></span>`).join('')}</div>
        </div>
        <div class="slide-swipe-handle" data-swipe-handle aria-label="Swipe up or down here to change slides"><span></span><small>Swipe up or down to change slides</small></div>
        <div class="slide-stage slide-enter-${state.slideDirection}" data-slide-content="${state.slide}">${content}</div>
        ${renderReferenceCode(exp)}
        <div class="slide-navigation"><button class="secondary" id="prevSlide" ${state.slide === 1 ? 'disabled' : ''}>Previous Slide</button><span>Slide ${state.slide} of ${slideSteps.length}</span><button class="primary" id="nextSlide" ${state.slide === slideSteps.length ? 'disabled' : ''}>${state.slide === 1 ? 'Start Algorithm' : 'Next Slide'}</button></div>
        <div class="experiment-nav"><button class="secondary" id="prevExp" ${exp.no === 1 ? 'disabled' : ''}>Previous Experiment</button><button class="primary" id="nextExp" ${exp.no === experiments.length ? 'disabled' : ''}>Next Experiment</button></div>
      </div>
    </div>`
  }

  function goToSlide(slide: number) {
    if (!Number.isInteger(slide) || slide < 1 || slide > slideSteps.length) return
    state.slideDirection = slide >= state.slide ? 'forward' : 'backward'
    state.slide = slide
    state.game = slideSteps[slide - 1].game || 'algorithm'
    state.nav = 'games'
    render()
  }

  function render() {
    const exp = experiments[state.experiment - 1]
    let page = ''
    if (state.nav === 'home') page = renderHome()
    else if (state.nav === 'profile') page = renderProfile()
    else if (state.nav === 'awards') page = renderAwards()
    else page = renderSlideFlow(exp)
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<main class="app-shell ${state.view === 'mobile' ? 'mobile-preview' : ''}">
      ${renderHeader()}
      ${renderStats()}
      ${renderSelects()}
      ${state.nav === 'games' && state.view !== 'mobile' ? `<div class="experiment-strip"><label>Experiment<select id="experimentSelect">${experiments.map(e => `<option value="${e.no}" ${e.no === state.experiment ? 'selected' : ''}>${String(e.no).padStart(3,'0')} · ${e.title}</option>`).join('')}</select></label></div>` : ''}
      ${renderNav()}
      ${page}
      <footer>Designed by Dr. Vivek Tiwari</footer>
    </main>
    ${renderMobilePicker()}
    ${state.offline ? '<div class="offline-indicator">Offline mode</div>' : ''}`
    document.documentElement.dataset.theme = state.colorTheme.toLowerCase().replace(/\s+/g, '-')
    document.querySelector<HTMLElement>('.app-shell')!.dataset.layout = state.layoutDensity.toLowerCase()
    bindEvents()
  }

  function completeGame() {
    if (isGameComplete(state.game)) return
    progress.completed[state.language] ||= {}
    progress.completed[state.language][state.experiment] ||= {}
    progress.completed[state.language][state.experiment][state.game] = true
    progress.xp[state.language] = (progress.xp[state.language] || 0) + 20
    save()
  }

  function resetCurrentActivity() {
    const currentKey = key()
    const attempt = state.attempts[currentKey]
    const completed = isGameComplete(state.game)
    const hasProgress = Boolean(attempt && (
      attempt.complete || attempt.mistakes || attempt.answer?.length || attempt.quizIndex || attempt.editedSource
    ))
    if ((completed || hasProgress) && !window.confirm('Reset this activity? Your current attempt and any XP earned for it will be cleared.')) return

    delete state.attempts[currentKey]
    if (completed) {
      const experimentProgress = progress.completed[state.language]?.[state.experiment]
      if (experimentProgress) {
        delete experimentProgress[state.game]
        if (Object.keys(experimentProgress).length === 0) delete progress.completed[state.language][state.experiment]
      }
      progress.xp[state.language] = Math.max(0, (progress.xp[state.language] || 0) - 20)
      save()
    }
    render()
  }

  function bindEvents() {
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
    document.querySelectorAll('[data-mobile-language]').forEach(el => el.addEventListener('click', () => {
      state.language = (el as HTMLElement).dataset.mobileLanguage as Language
      state.mobilePickerOpen = false
      render()
    }))
    document.querySelectorAll('[data-mobile-experiment]').forEach(el => el.addEventListener('click', () => {
      state.experiment = Number((el as HTMLElement).dataset.mobileExperiment)
      state.game = 'algorithm'
      state.slide = 1
      state.attempts = {}
      state.mobilePickerOpen = false
      render()
    }))
    document.querySelectorAll('[data-mobile-chapter]').forEach(el => el.addEventListener('click', () => {
      state.mobilePickerOpen = false
      render()
    }))
    document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => {
      state.nav = (el as HTMLElement).dataset.nav!
      render()
    }))
    document.querySelectorAll('[data-exp]').forEach(el => el.addEventListener('click', () => {
      state.experiment = Number((el as HTMLElement).dataset.exp)
      state.nav = 'games'
      state.slide = 1
      state.game = 'algorithm'
      render()
    }))
    document.querySelectorAll('[data-slide]').forEach(el => el.addEventListener('click', () => {
      goToSlide(Number((el as HTMLElement).dataset.slide))
    }))
    document.querySelector('#resetActivityBtn')?.addEventListener('click', resetCurrentActivity)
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
      render()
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

    const attempt = ensureAttempt()
    const codeEditor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
    codeEditor?.addEventListener('input', () => { attempt.editedSource = codeEditor.value })
    document.querySelector<HTMLButtonElement>('#resetCodeBtn')?.addEventListener('click', () => {
      const editor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
      if (editor) editor.value = experiments[state.experiment - 1].programs[state.language]
      attempt.editedSource = undefined
      const status = document.querySelector<HTMLElement>('#codeRunStatus')
      if (status) {
        status.dataset.state = 'idle'
        status.textContent = 'Original program restored. Select Run Code to execute it.'
      }
    })
    document.querySelector<HTMLButtonElement>('#runCodeBtn')?.addEventListener('click', async event => {
      const button = event.currentTarget as HTMLButtonElement
      const editor = document.querySelector<HTMLTextAreaElement>('#codeEditor')
      const input = document.querySelector<HTMLTextAreaElement>('#codeRunInput')
      const status = document.querySelector<HTMLElement>('#codeRunStatus')
      const resetButton = document.querySelector<HTMLButtonElement>('#resetCodeBtn')
      if (!editor || !input || !status) return

      button.disabled = true
      editor.disabled = true
      input.disabled = true
      if (resetButton) resetButton.disabled = true
      button.textContent = 'Running…'
      status.dataset.state = 'running'
      status.textContent = 'Sending program to Judge0…'
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 30000)
      try {
        const response = await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            language_id: judge0LanguageIds[state.language],
            source_code: editor.value,
            stdin: input.value,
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
        status.dataset.state = runStatus === 'Accepted' ? 'success' : 'error'
        status.textContent = `${runStatus}${result.time ? ` · ${result.time}s` : ''}\n\n${resultParts.join('\n\n') || '(No output)'}`
      } catch (error) {
        status.dataset.state = 'error'
        status.textContent = error instanceof DOMException && error.name === 'AbortError'
          ? 'Run failed: the compiler request timed out. Please try again.'
          : `Run failed: ${error instanceof Error ? error.message : 'The compiler could not run this program.'}`
      } finally {
        window.clearTimeout(timeout)
        button.disabled = false
        editor.disabled = false
        input.disabled = false
        if (resetButton) resetButton.disabled = false
        button.textContent = 'Run Code'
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
      const exp = experiments[state.experiment - 1]
      let hint = 'Place the next block in the first empty slot.'
      if (state.game === 'code') {
        const fragments = codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
        hint = `The next code block is: ${fragments[attempt.answer.length]?.label || 'all code blocks are placed'}`
      }
      if (state.game === 'flowchart') hint = `Next operation: ${makeFlowchart(exp.no - 1).nodes[attempt.answer.length]?.label || 'all operations are placed'}`
      if (state.game === 'algorithm') hint = `The next algorithm step is: ${exp.algorithm.filter(isPlayableText)[attempt.answer.length]}`
      if (state.game === 'quiz') {
        const q = makeQuiz(exp.no - 1, state.language)[attempt.quizIndex]
        hint = `Consider the explanation: ${q.explanation}`
      }
      const feedback = document.querySelector('#gameFeedback')
      if (feedback) feedback.textContent = `Hint: ${hint}`
    })

    document.querySelector('#prevSlide')?.addEventListener('click', () => goToSlide(state.slide - 1))
    document.querySelector('#nextSlide')?.addEventListener('click', () => goToSlide(state.slide + 1))
    document.querySelector('#prevExp')?.addEventListener('click', () => {
      if (state.experiment > 1) {
        state.experiment--
        state.slide = 1
        state.game = 'algorithm'
        render()
      }
    })
    document.querySelector('#nextExp')?.addEventListener('click', () => {
      if (state.experiment < experiments.length) {
        state.experiment++
        state.slide = 1
        state.game = 'algorithm'
        render()
      }
    })
    const swipeHandle = document.querySelector<HTMLElement>('[data-swipe-handle]')
    let touchStartX: number | undefined
    let touchStartY: number | undefined
    swipeHandle?.addEventListener('touchstart', event => {
      touchStartX = event.changedTouches[0]?.clientX
      touchStartY = event.changedTouches[0]?.clientY
    }, { passive: true })
    swipeHandle?.addEventListener('touchend', event => {
      const touchEndX = event.changedTouches[0]?.clientX
      const touchEndY = event.changedTouches[0]?.clientY
      if (touchStartX === undefined || touchStartY === undefined || touchEndX === undefined || touchEndY === undefined) return
      const distanceY = touchStartY - touchEndY
      const distanceX = touchStartX - touchEndX
      const isMobile = state.view === 'mobile' || window.matchMedia('(max-width:760px)').matches
      if (isMobile && Math.abs(distanceY) >= 55 && Math.abs(distanceY) > Math.abs(distanceX) * 1.25) {
        goToSlide(state.slide + (distanceY > 0 ? 1 : -1))
      }
      touchStartX = undefined
      touchStartY = undefined
    }, { passive: true })
    document.querySelector('[data-action="continue"]')?.addEventListener('click', () => { state.nav='games'; render() })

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
    const attempt = ensureAttempt()
    const exp = experiments[state.experiment - 1]
    const limit = progress.mistakes[state.language][state.game]
    if (attempt.complete || attempt.mistakes >= limit) return
    const item = attempt.available.find((x: any) => x.id === id)
    if (!item) return
    const flowNodes = state.game === 'flowchart' ? makeFlowchart(exp.no - 1).nodes : undefined
    const codeFragments = state.game === 'code'
      ? codeBlocksFor(exp.programs[state.language], progress.difficulty[state.language].code)
      : undefined
    const base = state.game === 'algorithm' ? exp.algorithm.filter(isPlayableText)
      : state.game === 'flowchart' ? flowNodes!.map(node => node.label)
      : state.game === 'code' ? codeFragments!.map(fragment => fragment.label)
      : []
    const expected = base[attempt.answer.length]
    const correct = state.game === 'flowchart'
      ? item.node?.id === flowNodes?.[attempt.answer.length]?.id
      : state.game === 'code'
        ? item.id === `${key()}-${attempt.answer.length}`
        : item.text === expected
    if (correct) {
      attempt.lastIncorrectId = undefined
      item.placed = true
      attempt.available = attempt.available.filter((x: any) => x.id !== id)
      attempt.answer.push(item)
      if (attempt.answer.length === base.length) {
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
    }
    save()
    render()
  }

  function answerQuiz(answer: number) {
    const attempt = ensureAttempt()
    if (attempt.complete) return
    const quiz = makeQuiz(state.experiment - 1, state.language)
    const q = quiz[attempt.quizIndex]
    const feedback = document.querySelector('#quizFeedback')
    if (answer === q.answer) {
      if (feedback) { feedback.className = 'feedback success'; feedback.textContent = `Correct. ${q.explanation}` }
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
      if (feedback) { feedback.className = 'feedback error'; feedback.textContent = `Incorrect. ${q.explanation}` }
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

  render()
