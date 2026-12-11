import './style.css'

type Language = 'C' | 'C++' | 'Python' | 'Java'
type GameId = 'algorithm' | 'flowchart' | 'code' | 'quiz'

type Quiz = { question: string; options: string[]; answer: number; explanation: string }
type Experiment = {
  no: number
  title: string
  mission: string
  description: string
  inputs: string[]
  result: string
  algorithm: string[]
  quiz: Quiz[]
}

type Progress = {
  completed: Record<string, Record<number, Partial<Record<GameId, boolean>>>>
  xp: Record<string, number>
  difficulty: Record<string, Record<GameId, 'Easy' | 'Medium' | 'Hard'>>
  mistakes: Record<string, Record<GameId, number>>
  profile: { name: string; enrollment: string; institution: string }
}

const languages: Language[] = ['C', 'C++', 'Python', 'Java']
const tabs: { id: GameId; label: string }[] = [
  { id: 'algorithm', label: 'Algorithm' },
  { id: 'flowchart', label: 'Flowchart' },
  { id: 'code', label: 'Code' },
  { id: 'quiz', label: 'Simulation Quiz' },
]

const seeds = [
  ['Hello World', 'Robot Activation', 'Activate the robot by arranging and running a program that prints a greeting.', [], 'Hello World'],
  ['Print Personal Details', 'Create Identity Card', 'Build an identity card by displaying name, age and city.', ['Rahul', '18', 'Vadodara'], 'Rahul | 18 | Vadodara'],
  ['Read and Print Name', 'Identity Scanner', 'Scan a name through input and print it back.', ['Rahul'], 'Rahul'],
  ['Read an Integer', 'Number Machine', 'Pass an integer through the number machine.', ['42'], '42'],
  ['Addition of Two Numbers', 'Collect Coins', 'Combine two coin groups and calculate their total.', ['12', '8'], '20'],
  ['Subtraction', 'Shopping Balance', 'Subtract a purchase amount from the available balance.', ['500', '125'], '375'],
  ['Multiplication', 'Packing Factory', 'Multiply boxes by items per box to find the total.', ['6', '8'], '48'],
  ['Division', 'Pizza Distribution', 'Divide pizza slices equally among recipients.', ['20', '4'], '5'],
  ['Remainder', 'Candy Distribution', 'Share candies equally and find the remaining candies.', ['17', '5'], '2'],
  ['Basic Arithmetic Operations', 'Calculator Challenge', 'Use one pair of integers to perform five arithmetic operations.', ['20', '6'], '26 | 14 | 120 | 3 | 2'],
] as const

const algorithms = [
  ['Start.', 'Display Hello World.', 'End.'],
  ['Start.', 'Store name, age and city.', 'Display the identity card.', 'End.'],
  ['Start.', 'Read name.', 'Display the name.', 'End.'],
  ['Start.', 'Read an integer.', 'Display the integer.', 'End.'],
  ['Start.', 'Read two numbers.', 'Calculate sum.', 'Display result.', 'End.'],
  ['Start.', 'Read balance and purchase amount.', 'Subtract purchase amount.', 'Display remaining balance.', 'End.'],
  ['Start.', 'Read boxes and items per box.', 'Multiply the values.', 'Display total items.', 'End.'],
  ['Start.', 'Read slices and recipients.', 'Divide the values.', 'Display quotient.', 'End.'],
  ['Start.', 'Read candies and recipients.', 'Divide to find remainder.', 'Display remainder.', 'End.'],
  ['Start.', 'Read two integers.', 'Calculate sum, difference, product, quotient and remainder.', 'Display all results.', 'End.'],
]

function codeFor(lang: Language, i: number): string[] {
  if (lang === 'Python') {
    const c = [
      ['print("Hello World")'],
      ['name = "Rahul"', 'age = 18', 'city = "Vadodara"', 'print(name)', 'print(age)', 'print(city)'],
      ['name = input()', 'print(name)'],
      ['number = int(input())', 'print(number)'],
      ['a = int(input())', 'b = int(input())', 'print(a + b)'],
      ['balance = int(input())', 'purchase = int(input())', 'print(balance - purchase)'],
      ['boxes = int(input())', 'items = int(input())', 'print(boxes * items)'],
      ['slices = int(input())', 'recipients = int(input())', 'print(slices // recipients)'],
      ['candies = int(input())', 'recipients = int(input())', 'print(candies % recipients)'],
      ['a = int(input())', 'b = int(input())', 'print(a + b)', 'print(a - b)', 'print(a * b)', 'print(a // b)', 'print(a % b)'],
    ]
    return c[i]
  }
  if (lang === 'C') {
    const c = [
      ['#include <stdio.h>', 'int main(void) {', '    printf("Hello World");', '    return 0;', '}'],
      ['#include <stdio.h>', 'int main(void) {', '    printf("Rahul\\n18\\nVadodara");', '    return 0;', '}'],
      ['char name[50];', 'scanf("%49s", name);', 'printf("%s", name);'],
      ['int number;', 'scanf("%d", &number);', 'printf("%d", number);'],
      ['int a, b;', 'scanf("%d %d", &a, &b);', 'printf("%d", a + b);'],
      ['int balance, purchase;', 'scanf("%d %d", &balance, &purchase);', 'printf("%d", balance - purchase);'],
      ['int boxes, items;', 'scanf("%d %d", &boxes, &items);', 'printf("%d", boxes * items);'],
      ['int slices, recipients;', 'scanf("%d %d", &slices, &recipients);', 'printf("%d", slices / recipients);'],
      ['int candies, recipients;', 'scanf("%d %d", &candies, &recipients);', 'printf("%d", candies % recipients);'],
      ['int a, b;', 'scanf("%d %d", &a, &b);', 'printf("%d %d %d %d %d", a+b, a-b, a*b, a/b, a%b);'],
    ]
    return c[i]
  }
  if (lang === 'C++') {
    const c = [
      ['#include <iostream>', 'int main() {', '    std::cout << "Hello World";', '    return 0;', '}'],
      ['#include <iostream>', 'int main() {', '    std::cout << "Rahul\\n18\\nVadodara";', '    return 0;', '}'],
      ['std::string name;', 'std::cin >> name;', 'std::cout << name;'],
      ['int number;', 'std::cin >> number;', 'std::cout << number;'],
      ['int a, b;', 'std::cin >> a >> b;', 'std::cout << a + b;'],
      ['int balance, purchase;', 'std::cin >> balance >> purchase;', 'std::cout << balance - purchase;'],
      ['int boxes, items;', 'std::cin >> boxes >> items;', 'std::cout << boxes * items;'],
      ['int slices, recipients;', 'std::cin >> slices >> recipients;', 'std::cout << slices / recipients;'],
      ['int candies, recipients;', 'std::cin >> candies >> recipients;', 'std::cout << candies % recipients;'],
      ['int a, b;', 'std::cin >> a >> b;', 'std::cout << a+b << " " << a-b << " " << a*b << " " << a/b << " " << a%b;'],
    ]
    return c[i]
  }
  const c = [
    ['public class Main {', '    public static void main(String[] args) {', '        System.out.println("Hello World");', '    }', '}'],
    ['System.out.println("Rahul");', 'System.out.println(18);', 'System.out.println("Vadodara");'],
    ['Scanner sc = new Scanner(System.in);', 'String name = sc.next();', 'System.out.println(name);'],
    ['Scanner sc = new Scanner(System.in);', 'int number = sc.nextInt();', 'System.out.println(number);'],
    ['Scanner sc = new Scanner(System.in);', 'int a = sc.nextInt();', 'int b = sc.nextInt();', 'System.out.println(a + b);'],
    ['Scanner sc = new Scanner(System.in);', 'int balance = sc.nextInt();', 'int purchase = sc.nextInt();', 'System.out.println(balance - purchase);'],
    ['Scanner sc = new Scanner(System.in);', 'int boxes = sc.nextInt();', 'int items = sc.nextInt();', 'System.out.println(boxes * items);'],
    ['Scanner sc = new Scanner(System.in);', 'int slices = sc.nextInt();', 'int recipients = sc.nextInt();', 'System.out.println(slices / recipients);'],
    ['Scanner sc = new Scanner(System.in);', 'int candies = sc.nextInt();', 'int recipients = sc.nextInt();', 'System.out.println(candies % recipients);'],
    ['Scanner sc = new Scanner(System.in);', 'int a = sc.nextInt();', 'int b = sc.nextInt();', 'System.out.println(a+b + " " + (a-b) + " " + (a*b) + " " + (a/b) + " " + (a%b));'],
  ]
  return c[i]
}

  function makeFlowchart(i: number): string[] {
    if (i === 0) return ['Start', 'Display Hello World', 'End']
    if (i === 1) return ['Start', 'Store identity details', 'Display identity card', 'End']
    if (i === 2) return ['Start', 'Input name', 'Display name', 'End']
    if (i === 3) return ['Start', 'Input integer', 'Display integer', 'End']
    return ['Start', 'Input required values', 'Process values', 'Display result', 'End']
  }

  function makeQuiz(i: number, language: Language): Quiz[] {
    const seed = seeds[i]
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
      { question: `What is the purpose of ${seed[0]}?`, options: ['Process or display a basic result', 'Create a database', 'Build a network', 'Draw a picture'], answer: 0, explanation: 'This experiment introduces basic input, processing or output.' },
      { question: 'Which action receives data from the student?', options: ['Input', 'Output', 'Comment', 'Header'], answer: 0, explanation: 'Input statements read values supplied to the program.' },
      { question: 'Which part usually begins program execution?', options: ['The entry point', 'The comment', 'The last line', 'The header only'], answer: 0, explanation: 'The entry point begins program execution.' },
      specific[i] || { question: `For sample input ${seed[3].join(' and ') || 'none'}, what should be displayed?`, options: [seed[4], 'No result', 'An error', 'The input count'], answer: 0, explanation: `The program should display ${seed[4]}.` },
      languageQuestion,
    ]
  }

  const experiments: Experiment[] = seeds.map((s, i) => ({
    no: i + 1,
    title: s[0],
    mission: s[1],
    description: s[2],
    inputs: [...s[3]],
    result: s[4],
    algorithm: [...algorithms[i]],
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
    experiment: 1,
    game: 'algorithm' as GameId,
    view: 'website' as 'website' | 'mobile',
    nav: 'games',
    attempts: {} as Record<string, any>,
    installPrompt: null as any,
    offline: !navigator.onLine,
  }

  const save = () => localStorage.setItem('codeWithVivekProgress', JSON.stringify(progress))
  const key = () => `${state.language}-${state.experiment}-${state.game}`
  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

  function ensureAttempt() {
    const k = key()
    if (state.attempts[k]) return state.attempts[k]
    const exp = experiments[state.experiment - 1]
    const base = state.game === 'algorithm' ? exp.algorithm
      : state.game === 'flowchart' ? makeFlowchart(state.experiment - 1)
      : state.game === 'code' ? codeFor(state.language, state.experiment - 1)
      : []
    const items = base.map((text, i) => ({ id: `${k}-${i}`, text, placed: false }))
    state.attempts[k] = {
      available: [...items].sort(() => Math.random() - 0.5),
      answer: [] as typeof items,
      mistakes: 0,
      complete: false,
      quizIndex: 0,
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
      <div class="preview-toggle"><button class="${state.view === 'website' ? 'active' : ''}" data-view="website">Website View</button><button class="${state.view === 'mobile' ? 'active' : ''}" data-view="mobile">Mobile App View</button></div>
      ${logo()}
      <div class="header-actions"><button id="installApp" class="secondary">Install App</button><button id="apkBtn" class="secondary unavailable" title="APK not configured">Android APK</button></div>
    </header>`
  }

  function renderStats() {
    return `<section class="stats-row">
      <div class="stat"><span>Completed Experiments</span><strong>${completedCount()}</strong></div>
      <div class="stat"><span>Chapter XP</span><strong>${progress.xp[state.language] || 0}</strong></div>
      <div class="stat"><span>Certificates</span><strong>0 / 3</strong></div>
    </section>`
  }

  function renderSelects() {
    return `<div class="control-row">
      <label>Programming Language<select id="languageSelect">${languages.map(l => `<option ${l === state.language ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Chapter<select id="chapterSelect"><option>01 — Programming Basics</option></select></label>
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
    return `<div class="simulation calculator"><div class="calculator-screen"><span>20 6</span><strong>26 · 14 · 120 · 3 · 2</strong></div></div>`
  }

  function renderArrange(attempt: any, exp: Experiment) {
    const base = state.game === 'algorithm' ? exp.algorithm
      : state.game === 'flowchart' ? makeFlowchart(exp.no - 1)
      : codeFor(state.language, exp.no - 1)
    const limit = progress.mistakes[state.language][state.game] || 5
    return `<div class="workspace"><div class="workspace-col"><div class="workspace-title">AVAILABLE BLOCKS</div>
      <div class="block-list">${attempt.available.map((item: any) => `<button class="code-block" draggable="true" data-block="${item.id}" ${attempt.complete || attempt.mistakes >= limit ? 'disabled' : ''}><span>${escapeHtml(item.text)}</span></button>`).join('') || '<div class="empty-note">All blocks placed</div>'}</div></div>
      <div class="workspace-col"><div class="workspace-title">${state.game === 'algorithm' ? 'YOUR ALGORITHM' : state.game === 'flowchart' ? 'YOUR FLOWCHART' : 'YOUR CODE'}</div>
      <div class="answer-list">${base.map((_: string, i: number) => {
        const item = attempt.answer[i]
        return `<div class="answer-slot ${item ? 'filled' : ''}" data-slot="${i}"><span class="slot-number">${i + 1}</span>${item ? `<span class="${state.game === 'code' ? 'code-text' : ''}">${escapeHtml(item.text)}</span>` : ''}</div>`
      }).join('')}</div></div></div>`
  }

  function renderQuiz(attempt: any) {
    const quiz = makeQuiz(state.experiment - 1, state.language)
    if (attempt.complete) return `<div class="quiz-complete"><div class="success-ring">✓</div><h3>Simulation quiz complete</h3><p>All questions answered correctly.</p></div>`
    const q = quiz[attempt.quizIndex]
    const options = q.options.map((option, i) => ({ option, i })).sort(() => Math.random() - 0.5)
    return `<div class="quiz-layout"><aside class="quiz-simulation">${simulationHtml(experiments[state.experiment - 1])}<div class="quiz-input"><strong>Sample input</strong><span>${experiments[state.experiment - 1].inputs.join(' · ') || 'No input'}</span></div></aside>
      <div class="quiz-panel"><div class="quiz-progress">Question ${attempt.quizIndex + 1} of ${quiz.length}</div><h3>${escapeHtml(q.question)}</h3>
        <div class="quiz-options">${options.map(({option,i}) => `<button class="quiz-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${escapeHtml(option)}</button>`).join('')}</div>
        <div id="quizFeedback" class="feedback"></div></div></div>`
  }

  function renderGame(exp: Experiment) {
    const attempt = ensureAttempt()
    const base = state.game === 'algorithm' ? exp.algorithm
      : state.game === 'flowchart' ? makeFlowchart(exp.no - 1)
      : state.game === 'code' ? codeFor(state.language, exp.no - 1)
      : []
    const progressPercent = state.game === 'quiz'
      ? attempt.complete ? 100 : Math.round(attempt.quizIndex / makeQuiz(exp.no - 1, state.language).length * 100)
      : base.length ? Math.round(attempt.answer.length / base.length * 100) : 0
    const diff = progress.difficulty[state.language][state.game]
    const limit = progress.mistakes[state.language][state.game]
    return `<section class="dashboard-card">
      <div class="experiment-meta"><span>${String(exp.no).padStart(3,'0')}</span><div><span class="eyebrow">${state.language} · Chapter 01</span><h1>${exp.title}</h1></div></div>
      ${state.game !== 'quiz' ? `<div class="mission-row"><div class="mission-art">${simulationHtml(exp)}</div><div class="mission-copy"><span class="eyebrow">MISSION · ${exp.mission.toUpperCase()}</span><p>${exp.description}</p></div></div>` : ''}
      <div class="game-tabs">${tabs.map(tab => `<button class="${state.game === tab.id ? 'active' : ''}" data-game="${tab.id}">${tab.label}${isGameComplete(tab.id) ? '<span class="tab-check">✓</span>' : ''}</button>`).join('')}</div>
      <div class="game-settings"><label>Difficulty Level<select id="difficultySelect">${['Easy','Medium','Hard'].map(v => `<option ${v === diff ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Maximum Mistakes<select id="mistakeSelect">${Array.from({length:10},(_,i)=>i+1).map(v => `<option ${v === limit ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
      <div class="game-stats"><div><span>Game XP</span><strong>${isGameComplete(state.game) ? '20' : '0'} / 20</strong></div><div><span>Mistakes</span><strong>${attempt.mistakes} / ${limit}</strong></div><div><span>Progress</span><strong>${progressPercent}%</strong></div></div>
      <div class="progress-track"><span style="width:${progressPercent}%"></span></div>
      <div class="game-body-heading"><div><span class="eyebrow">CURRENT GAME</span><h2>${tabs.find(t => t.id === state.game)?.label}</h2></div><p>${state.game === 'quiz' ? 'Answer each question to complete the simulation.' : 'Place every block in the correct order.'}</p></div>
      ${state.game === 'quiz' ? renderQuiz(attempt) : renderArrange(attempt, exp)}
      <div id="gameFeedback" class="feedback ${attempt.mistakes >= limit ? 'error' : ''}">${attempt.mistakes >= limit ? 'Mistake limit reached. Restart this attempt to try again.' : attempt.complete ? 'Correct! This game is complete.' : ''}</div>
      <div class="game-controls"><button class="secondary" id="hintBtn">Hint</button><button class="secondary" id="restartBtn">Restart</button><button class="primary" id="nextGameBtn" ${!attempt.complete ? 'disabled' : ''}>${state.game === 'code' ? 'Next: Quiz' : state.game === 'algorithm' ? 'Next: Flowchart' : state.game === 'flowchart' ? 'Next: Code' : 'Experiment Complete'}</button></div>
    </section>
    <div class="experiment-nav"><button class="secondary" id="prevExp" ${exp.no === 1 ? 'disabled' : ''}>Previous Experiment</button><button class="primary" id="nextExp" ${exp.no === 10 ? 'disabled' : ''}>Next Experiment</button></div>`
  }

  function render() {
    const exp = experiments[state.experiment - 1]
    let page = ''
    if (state.nav === 'home') page = renderHome()
    else if (state.nav === 'profile') page = renderProfile()
    else if (state.nav === 'awards') page = renderAwards()
    else page = renderGame(exp)
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<main class="app-shell ${state.view === 'mobile' ? 'mobile-preview' : ''}">
      ${renderHeader()}
      ${renderStats()}
      ${renderSelects()}
      ${state.nav === 'games' ? `<div class="experiment-strip"><label>Experiment<select id="experimentSelect">${experiments.map(e => `<option value="${e.no}" ${e.no === state.experiment ? 'selected' : ''}>${String(e.no).padStart(3,'0')} · ${e.title}</option>`).join('')}</select></label></div>` : ''}
      ${renderNav()}
      ${page}
      <footer>Designed by Dr. Vivek Tiwari</footer>
    </main>
    ${state.offline ? '<div class="offline-indicator">Offline mode</div>' : ''}`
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

  function bindEvents() {
    document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => {
      state.view = (el as HTMLElement).dataset.view as 'website' | 'mobile'
      render()
    }))
    document.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => {
      state.nav = (el as HTMLElement).dataset.nav!
      render()
    }))
    document.querySelectorAll('[data-exp]').forEach(el => el.addEventListener('click', () => {
      state.experiment = Number((el as HTMLElement).dataset.exp)
      state.nav = 'games'
      state.game = 'algorithm'
      render()
    }))
    document.querySelectorAll('[data-game]').forEach(el => el.addEventListener('click', () => {
      state.game = (el as HTMLElement).dataset.game as GameId
      render()
    }))

    document.querySelector('#languageSelect')?.addEventListener('change', (e) => {
      state.language = (e.target as HTMLSelectElement).value as Language
      state.game = 'algorithm'
      state.attempts = {}
      render()
    })
    document.querySelector('#experimentSelect')?.addEventListener('change', (e) => {
      state.experiment = Number((e.target as HTMLSelectElement).value)
      state.game = 'algorithm'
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
    document.querySelectorAll('[data-block]').forEach(el => {
      const block = el as HTMLElement
      block.addEventListener('click', () => placeBlock(block.dataset.block!))
      block.addEventListener('dragstart', e => (e as DragEvent).dataTransfer?.setData('text/plain', block.dataset.block!))
    })
    document.querySelectorAll('[data-slot]').forEach(el => {
      el.addEventListener('dragover', e => e.preventDefault())
      el.addEventListener('drop', e => {
        e.preventDefault()
        const id = (e as DragEvent).dataTransfer?.getData('text/plain')
        if (id) placeBlock(id)
      })
    })

    document.querySelectorAll('[data-answer]').forEach(el => el.addEventListener('click', () => answerQuiz(Number((el as HTMLElement).dataset.answer))))

    document.querySelector('#restartBtn')?.addEventListener('click', () => { delete state.attempts[key()]; render() })
    document.querySelector('#hintBtn')?.addEventListener('click', () => {
      const exp = experiments[state.experiment - 1]
      let hint = 'Place the next block in the first empty slot.'
      if (state.game === 'code') hint = `The next line begins with: ${codeFor(state.language, exp.no - 1)[attempt.answer.length] || 'the closing block'}`
      if (state.game === 'flowchart') hint = `The next flowchart block is: ${makeFlowchart(exp.no - 1)[attempt.answer.length]}`
      if (state.game === 'algorithm') hint = `The next algorithm step is: ${exp.algorithm[attempt.answer.length]}`
      if (state.game === 'quiz') {
        const q = makeQuiz(exp.no - 1, state.language)[attempt.quizIndex]
        hint = `Consider the explanation: ${q.explanation}`
      }
      const feedback = document.querySelector('#gameFeedback')
      if (feedback) feedback.textContent = `Hint: ${hint}`
    })

    document.querySelector('#nextGameBtn')?.addEventListener('click', () => {
      if (!attempt.complete) return
      const order: GameId[] = ['algorithm','flowchart','code','quiz']
      const i = order.indexOf(state.game)
      if (i < order.length - 1) { state.game = order[i + 1]; render() }
    })
    document.querySelector('#prevExp')?.addEventListener('click', () => { if (state.experiment > 1) { state.experiment--; state.game='algorithm'; render() } })
    document.querySelector('#nextExp')?.addEventListener('click', () => { if (state.experiment < 10) { state.experiment++; state.game='algorithm'; render() } })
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
    const base = state.game === 'algorithm' ? exp.algorithm
      : state.game === 'flowchart' ? makeFlowchart(exp.no - 1)
      : codeFor(state.language, exp.no - 1)
    const expected = base[attempt.answer.length]
    if (item.text === expected) {
      item.placed = true
      attempt.available = attempt.available.filter((x: any) => x.id !== id)
      attempt.answer.push(item)
      if (attempt.answer.length === base.length) {
        attempt.complete = true
        completeGame()
      }
    } else {
      attempt.mistakes++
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
