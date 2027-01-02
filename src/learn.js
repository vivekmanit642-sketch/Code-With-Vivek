import './learn.css'
import { tokenize, blanks, characters, reconstruct, completedRows, acceptToken, normalizeTokenInput, choiceBank, chooseAnswer } from './learn-model.js'
import { runLocalProgram } from './local-runner'
import { executeArrangedBattleCode } from './battle-runner'

const sessions = new Map()
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const button = (action,label,disabled=false,primary=false) => '<button type="button" data-learn-action="'+action+'" class="'+(primary?'learn-primary':'')+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const freshPuzzle = () => ({values:{}, solved:{}, hints:{}, active:'', result:null, running:false, generation:0,mistakes:0})
const progress = (n,total) => '<div class="learn-progress" role="progressbar" aria-valuenow="'+n+'" aria-valuemax="'+total+'" aria-valuemin="0"><span style="width:'+(total?100*n/total:100)+'%"></span></div>'
const terminal = result => result ? '<section class="learn-terminal" role="status"><strong>'+esc(result.label)+'</strong><pre>'+esc(result.output || '(No output)')+'</pre>'+(result.detail?'<p class="learn-execution-detail">'+esc(result.detail)+'</p>':'')+'</section>' : ''
const codeLine = (line,index,selected,clickable) => {
  const body='<span class="learn-number">'+(index+1)+'</span><code>'+esc(line)+'</code>'
  return clickable ? '<button type="button" class="learn-code-line '+(selected?'selected':'')+'" data-learn-line="'+index+'" aria-pressed="'+selected+'">'+body+'</button>' : '<div class="learn-code-line '+(selected?'selected':'')+'">'+body+'</div>'
}
const box=(label,value='')=>'<span class="learn-memory"><small>'+esc(label)+'</small><b>'+esc(value)+'</b></span>'
const arrow='<span class="learn-arrow" aria-hidden="true">→</span>'

function traceFor(config) {
  const frames = []
  const result = runLocalProgram(config.language,config.source,config.input,frame=>frames.push(frame))
  return result.kind==='success' ? frames : []
}
function matchingFrames(line,frames) {
  const trimmed=line.trim()
  return frames.filter(frame=>trimmed===frame.statement || trimmed===frame.statement+';' ||
    (frame.statement.length>2 && trimmed.includes(frame.statement) && (trimmed.includes(';') || trimmed.startsWith('print('))))
}
function illustration(config,line,index,frames) {
  const matched=matchingFrames(line,frames)
  if(matched.length) {
    const first=matched[0], last=matched[matched.length-1]
    const delta=Object.entries(last.after).filter(([name,value])=>!(name in first.before)||first.before[name]!==value)
    const output=matched.map(f=>f.output).join('')
    if(output) return box('Statement',line.trim())+arrow+box('Console',output)
    if(delta.length) return box('Statement',line.trim())+arrow+delta.map(([name,value])=>box(name,value===undefined?'unassigned':value)).join('')
    if(Object.keys(last.after).length) return box('Statement',line.trim())+arrow+Object.entries(last.after).slice(0,5).map(([name,value])=>box(name,value===undefined?'unassigned':value)).join('')
  }
  const v=line.trim()
  // When the local interpreter cannot trace a program, show a concept diagram rather than invented runtime values.
  if (/^(?:#include|import\b|from\b|using\b)/.test(v)) return box('Library',v)+arrow+box('Program')
  if (/\b(?:for|while|do)\b/.test(v)) return box('Loop',v)+arrow+box('Condition','check')+arrow+box('Body','repeat ↺')
  if (/\b(?:if|else|switch|case|match)\b/.test(v)) return box('Condition',v)+arrow+box('True','branch')+box('False','other branch')
  if (/\b(?:print|printf|println|puts|cout|putchar|fputs)\b/.test(v)) return box('Output statement',v)+arrow+box('Console','result')
  if (/\b(?:input|scanf|cin|nextInt|nextLine|read|fgets|getchar)\b/.test(v)) return box('Input',config.input||'user value')+arrow+box('Read',v)
  if (/\b(?:class|interface|struct|enum)\b/.test(v)) return box('Type',v)+arrow+box('Members','data / methods')
  if (/\b(?:return)\b/.test(v)) return box('Function',v)+arrow+box('Caller')
  if (/\[[^\]]*\]/.test(v)) return box('Array / Index',v)+arrow+box('Element','access')
  if (/\b(?:def|void|main)\b/.test(v)||/^\w+\s*\(/.test(v)) return box('Function',v)+arrow+box('Body','instructions')
  const assignment=v.match(/([A-Za-z_$][\w$]*)\s*=(?!=)\s*(.+?);?$/)
  if(assignment) return box('Expression',assignment[2])+arrow+box('Memory',assignment[1])
  if (/^[{}();]+$/.test(v)) return box('Block',v)+arrow+box('Structure','boundary')
  return box('Statement',v)+arrow+box('Purpose',config.explain(line,index))
}

async function execute(config, source) {
  const result=await executeArrangedBattleCode({language:config.language,canonical:config.source.replace(/\r\n/g,'\n'),fragments:[source],input:config.input},runLocalProgram)
  return {label:result.label,output:result.output,success:result.kind==='success'||result.kind==='verified',verified:result.kind==='verified',detail:result.detail}
}

export function mountLearn(root,config) {
  if(!root) return
  const key=config.key+'\0'+config.language+'\0'+config.source+'\0'+config.input
  let session=sessions.get(key)
  if(!session) {
    session={mode:'line',line:0,note:0,noteResult:null,noteRunning:false,noteGeneration:0,level:1,puzzles:{1:freshPuzzle(),2:freshPuzzle(),3:freshPuzzle()},frames:traceFor(config)}
    sessions.set(key,session)
  }
  // Bound memory while allowing mode switches to retain progress.
  if(sessions.size>80) { const oldest=sessions.keys().next().value; if(oldest!==key)sessions.delete(oldest) }
  const source=config.source.replace(/\r\n/g,'\n')
  const rows=source.split('\n')
  const steps=rows.map((text,index)=>({text,index})).filter(x=>x.text.trim())
  const lines=tokenize(source,config.language)
  const current=()=>session.puzzles[session.level]
  const masks=[null,blanks(lines,1),blanks(lines,2),blanks(lines,3)]
  const tokenLists=masks.map(mask=>mask?lines.flat().filter(t=>mask.has(t.id)):[])
  const hidden=()=>masks[session.level]
  const targets=()=>tokenLists[session.level]
  const remaining=()=>targets().filter(t=>!current().solved[t.id])
  function select(id,focus=false) {
    const p=current()
    if((session.level===1&&p.mistakes>=5)||!targets().some(t=>t.id===id&&!p.solved[id])) return
    p.active=id
    root.querySelectorAll('[data-learn-token]').forEach(el=>{
      const selected=el.dataset.learnToken===id
      el.closest('.learn-token').classList.toggle('active',selected)
      const hint=el.closest('.learn-token').querySelector('.learn-answer')
      hint.hidden=!(selected&&p.hints[el.dataset.learnToken]&&p.values[el.dataset.learnToken]!==targets().find(t=>t.id===el.dataset.learnToken)?.text)
      if(selected&&focus) {
        el.focus({preventScroll:true})
        const scroller=el.closest('.learn-fill-code')
        if(scroller){
          const field=el.getBoundingClientRect(), viewport=scroller.getBoundingClientRect()
          if(field.left<viewport.left)scroller.scrollLeft+=field.left-viewport.left-4
          else if(field.right>viewport.right)scroller.scrollLeft+=field.right-viewport.right+4
        }
        const field=el.getBoundingClientRect()
        const visibleBottom=window.visualViewport?.height||window.innerHeight
        if(field.top<60||field.bottom>visibleBottom-65)el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'})
      }
    })
    const hint=root.querySelector('[data-learn-action="hint"]')
    if(hint) hint.disabled=!!p.hints[id]||p.values[id]===targets().find(t=>t.id===id)?.text
    syncBank()
  }
  function letterFeedback(value, answer) {
    return characters(value,answer).map(({char,correct})=>'<span class="'+(correct?'learn-correct':'learn-wrong')+'">'+esc(char)+'</span>').join('')
  }
  function puzzleHtml() {
    const p=current(), mask=hidden(), all=targets()
    if(!remaining().some(t=>t.id===p.active))p.active=remaining()[0]?.id||''
    const count=all.filter(t=>p.solved[t.id]).length
    const complete=completedRows(lines,mask,p.solved)
    return '<div class="learn-fill-code'+(count===all.length?' completed':'')+'" role="region" aria-label="Fill the Code" tabindex="0">'+lines.map((line,i)=>'<div class="learn-fill-line'+(complete[i]?' line-complete':'')+'" data-fill-row="'+i+'"><span class="learn-number">'+(i+1)+'</span><div class="learn-token-row">'+line.map(t=>{
      if(!mask.has(t.id)||p.solved[t.id])return '<code class="'+(p.solved[t.id]?'learn-correct':'')+'">'+esc(t.text)+'</code>'
      const val=p.values[t.id]||''
      return '<label class="learn-token '+(p.active===t.id?'active ':'')+(val&&!t.text.startsWith(val)?'wrong':'')+'"><input data-learn-token="'+t.id+'" aria-label="Line '+(i+1)+' blank '+(line.indexOf(t)+1)+'" '+(session.level===1?'readonly inputmode="none" aria-readonly="true"':'')+' autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="next" spellcheck="false" value="'+esc(val)+'"><span class="learn-feedback" aria-hidden="true">'+letterFeedback(val,t.text)+'</span><span class="learn-answer" '+(p.hints[t.id]&&p.active===t.id&&val!==t.text?'':'hidden')+'>'+esc(t.text)+'</span></label>'
    }).join('')+'</div></div>').join('')+'</div>'+
    '<span class="learn-sr" aria-live="polite">'+count+' of '+all.length+' completed</span>'
  }
  function bankHtml(){
    if(session.level!==1)return ''
    const p=current(),cards=choiceBank(targets(),p)
    if(!cards.length)return ''
    const active=targets().find(t=>t.id===p.active)
    return '<section class="learn-choices" aria-label="Available Answers"><div class="learn-choice-head"><strong>Available Answers</strong><span>'+cards.length+' remaining</span></div><p class="learn-choice-status" role="status">'+(active?'Select the answer for line '+(Number(active.id.split(':')[0])+1):'Select a blank')+'</p><div class="learn-choice-list">'+cards.map(t=>'<button type="button" data-learn-choice="'+t.id+'" '+(p.mistakes>=5?'disabled':'')+'><code>'+esc(t.text)+'</code></button>').join('')+'</div></section>'
  }
  function syncBank(){
    if(session.level!==1)return
    const bank=root.querySelector('.learn-choices')
    if(!bank)return
    const cards=choiceBank(targets(),current())
    if(!cards.length){bank.remove();return}
    const ids=new Set(cards.map(t=>t.id))
    bank.querySelectorAll('[data-learn-choice]').forEach(card=>{
      if(!ids.has(card.dataset.learnChoice))card.remove()
      else card.classList.remove('wrong-choice')
    })
    bank.querySelector('.learn-choice-head span').textContent=cards.length+' remaining'
    const active=targets().find(t=>t.id===current().active)
    bank.querySelector('.learn-choice-status').textContent=active?'Select the answer for line '+(Number(active.id.split(':')[0])+1):'Select a blank'
  }
  function render() {
    if(!root.isConnected)return
    let paper='',panel='',toolbar=''
    if(session.mode==='line') {
      session.visitedLines ||= new Set(); session.visitedLines.add(session.line); if(session.visitedLines.size>=steps.length)config.onComplete?.('Line by Line')
      const item=steps[session.line]||{text:'',index:0}
      paper=rows.map((line,i)=>codeLine(line,i,i===item.index&&!!steps.length,!!line.trim())).join('')+
      (config.expected!==undefined?'<div class="learn-expected"><strong>Output</strong><pre>'+esc(config.expected)+'</pre></div>':'')
      panel='<section class="learn-panel"><div class="learn-panel-head"><strong>Line by Line Explanation</strong><span>'+(steps.length?session.line+1:0)+' / '+steps.length+'</span></div><code class="learn-selected-code">'+esc(item.text)+'</code><p>'+esc(config.explain(item.text,item.index))+'</p>'+progress(steps.length?session.line+1:0,steps.length)+'<div class="learn-controls">'+button('line-prev','← Previous',session.line===0)+button('line-next','Next →',session.line>=steps.length-1,true)+'</div></section>'
    }else if(session.mode==='note') {
      const item=steps[session.note]||{text:'',index:0}
      paper=rows.slice(0,session.noteResult?rows.length:item.index+1).map((line,i)=>codeLine(line,i,i===item.index&&!session.noteResult,false)).join('')
      if(!session.noteResult&&steps.length)paper+='<div class="learn-diagram"><small class="learn-diagram-label">'+(matchingFrames(item.text,session.frames).length?'Memory / output trace':'Concept diagram')+'</small><div class="learn-visual">'+illustration(config,item.text,item.index,session.frames)+'</div><p>'+esc(config.explain(item.text,item.index))+'</p></div>'
      paper+=terminal(session.noteResult)
      panel='<section class="learn-panel"><div class="learn-panel-head"><strong>Notebook</strong><span>'+(steps.length?session.note+1:0)+' / '+steps.length+'</span></div>'+progress(steps.length?session.note+1:0,steps.length)+'<div class="learn-controls">'+button('note-reset','↺ Reset',session.noteRunning)+button('note-prev','← Previous',session.note===0||session.noteRunning)+(session.note<steps.length-1?button('note-next','Next →',false,true):button('note-run',session.noteRunning?'Running…':'Run Code',session.noteRunning,true))+'</div></section>'
    }else {
      const p=current(),all=targets(),count=all.filter(t=>p.solved[t.id]).length
      paper=puzzleHtml()+bankHtml()+(config.expected!==undefined?'<div class="learn-expected"><strong>Expected Output</strong><pre>'+esc(config.expected)+'</pre></div>':'')
      toolbar='<section class="learn-fill-toolbar" aria-label="Fill the Code controls"><div class="learn-panel-head"><strong>Practice Progress</strong><span>'+count+' / '+all.length+'</span></div>'+progress(count,all.length)+(session.level===1?'<p role="status">Mistakes: '+p.mistakes+' / 5'+(p.mistakes>=5?' · Restart to try again.':'')+'</p>':'')+'<div class="learn-controls">'+button('fill-reset','↺ Restart',p.running)+button('hint','Hint',(session.level===1&&p.mistakes>=5)||!p.active||!!p.hints[p.active]||p.values[p.active]===all.find(t=>t.id===p.active)?.text)+button('fill-run',p.running?'Running…':'▶ Run',count!==all.length||p.running,true)+'</div></section>'
      panel=p.result?'<section class="learn-panel">'+terminal(p.result)+(p.result.success?'<div class="learn-finished">✓ Level '+session.level+' completed!'+(session.level<3?button('next-level','Next Level →'): '')+'</div>':'')+'</section>':''
    }
    root.innerHTML='<nav class="learn-tabs" aria-label="Learn modes">'+[['line','Line by Line'],['note','Notebook'],['fill','Fill the Code']].map(([id,label])=>'<button type="button" data-learn-mode="'+id+'" aria-pressed="'+(session.mode===id)+'" class="'+(session.mode===id?'selected':'')+'">'+label+'</button>').join('')+'</nav>'+
    (session.mode==='fill'?'<nav class="learn-levels" aria-label="Difficulty">'+[1,2,3].map(i=>'<button type="button" data-learn-level="'+i+'" aria-pressed="'+(session.level===i)+'" class="'+(session.level===i?'selected':'')+'">Level '+i+'</button>').join('')+'</nav>':'')+
    '<article class="learn-paper"><div class="learn-binding" aria-hidden="true">'+ '<i></i>'.repeat(9)+'</div><h3>'+esc(config.language)+' Programming</h3><div class="learn-question"><strong>Question</strong><p>'+esc(config.question)+'</p></div>'+(config.input?'<details class="learn-input"><summary>Sample Input</summary><pre>'+esc(config.input)+'</pre></details>':'')+'<h3>Solution</h3>'+toolbar+(session.mode==='fill'?panel:'')+paper+'</article>'+(session.mode==='fill'?'':panel)
  }
  function syncCompletedLines(p,level) {
    const complete=completedRows(lines,masks[level],p.solved)
    root.querySelectorAll('[data-fill-row]').forEach(el=>el.classList.toggle('line-complete',complete[Number(el.dataset.fillRow)]))
    root.querySelector('.learn-fill-code')?.classList.toggle('completed',tokenLists[level].every(t=>p.solved[t.id]))
  }
  function finishNow(p,t,level) {
    if(!root.isConnected)return
    const wasActive=p.active===t.id
    const input=[...root.querySelectorAll('[data-learn-token]')].find(el=>el.dataset.learnToken===t.id)
    const focused=document.activeElement===input
    if(!acceptToken(tokenLists[level],p,t.id,p.values[t.id]))return
    if(session.mode!=='fill'||session.level!==level||current()!==p)return
    if(input){
      const replacement=document.createElement('code')
      replacement.className='learn-correct'
      replacement.textContent=t.text
      input.closest('.learn-token').replaceWith(replacement)
    }
    const count=targets().filter(x=>p.solved[x.id]).length,total=targets().length
    const panel=root.querySelector('.learn-fill-toolbar')
    if(panel){
      panel.querySelector('.learn-panel-head span').textContent=count+' / '+total
      const bar=panel.querySelector('.learn-progress')
      bar.setAttribute('aria-valuenow',String(count))
      bar.firstElementChild.style.width=100*count/total+'%'
      panel.querySelector('[data-learn-action="fill-run"]').disabled=count!==total||p.running
      panel.querySelector('[data-learn-action="hint"]').disabled=count===total||!p.active||!!p.hints[p.active]
    }
    const announced=root.querySelector('.learn-sr')
    if(announced)announced.textContent=count+' of '+total+' completed'
    syncCompletedLines(p,level)
    syncBank()
    if(wasActive&&p.active)select(p.active,focused)
    else if(focused&&count===total){const run=panel?.querySelector('[data-learn-action="fill-run"]');run?.focus({preventScroll:true});run?.scrollIntoView({block:'nearest',behavior:'auto'})}
  }
  root.addEventListener('focusin',e=>{if(e.target.dataset?.learnToken)select(e.target.dataset.learnToken)})
  function validateInput(e) {
    const input=e.target,id=input.dataset?.learnToken
    if(!id||!root.contains(input)||session.mode!=='fill'||session.level===1)return
    const p=current(),t=targets().find(x=>x.id===id)
    if(!t||p.solved[id])return
    p.values[id]=input.value;p.result=null
    const accepted=normalizeTokenInput(input.value,t.text)
    if(accepted!==null){
      select(id)
      p.values[id]=accepted
      finishNow(p,t,session.level)
      return
    }
    const wrong=!!input.value&&!t.text.startsWith(input.value)
    input.setAttribute('aria-invalid',String(wrong))
    const label=input.closest('.learn-token')
    label.classList.toggle('wrong',wrong)
    label.querySelector('.learn-feedback').innerHTML=letterFeedback(input.value,t.text)
    select(id)
  }
  // Android keyboards can keep an exact token in composition. Accept it immediately;
  // events from the removed input are ignored and the next input receives focus.
  for(const event of ['input','compositionend','change','keyup'])root.addEventListener(event,validateInput)
  root.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.dataset?.learnToken){e.preventDefault();validateInput(e)}
  })
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return
    if(b.dataset.learnMode){session.mode=b.dataset.learnMode;render();return}
    if(b.dataset.learnLevel){session.level=Number(b.dataset.learnLevel);render();return}
    if(b.dataset.learnLine!==undefined){session.line=Math.max(0,steps.findIndex(x=>x.index===Number(b.dataset.learnLine)));render();return}
    const p=current()
    if(b.dataset.learnChoice!==undefined&&session.mode==='fill'&&session.level===1){
      if(p.mistakes>=5)return
      const target=chooseAnswer(targets(),p,b.dataset.learnChoice)
      if(target){
        p.result=null
        finishNow(p,target,1)
        // Keep the choices in view; the next blank is highlighted without opening a keyboard.
        root.querySelector('.learn-choices [data-learn-choice]')?.focus({preventScroll:true})
        if(!remaining().length)root.querySelector('[data-learn-action="fill-run"]')?.focus({preventScroll:true})
      }else{
        p.mistakes++;render();if(p.mistakes>=5)return
        root.querySelectorAll('.wrong-choice').forEach(el=>el.classList.remove('wrong-choice'))
        root.querySelectorAll('[data-learn-choice]').forEach(el=>{if(el.dataset.learnChoice===b.dataset.learnChoice)el.classList.add('wrong-choice')})
        const message=root.querySelector('.learn-choice-status')
        if(message)message.textContent='Not the selected blank. Try again.'
      }
      return
    }
    switch(b.dataset.learnAction){
      case 'line-prev':session.line=Math.max(0,session.line-1);break
      case 'line-next':session.line=Math.min(steps.length-1,session.line+1);break
      case 'note-reset':session.note=0;session.noteResult=null;session.noteGeneration++;break
      case 'note-prev':session.note=Math.max(0,session.note-1);session.noteResult=null;break
      case 'note-next':session.note=Math.min(steps.length-1,session.note+1);session.noteResult=null;break
      case 'note-run':{
        session.noteRunning=true;session.noteResult=null;render()
        const generation=++session.noteGeneration,result=await execute(config,source)
        if(generation===session.noteGeneration){session.noteRunning=false;session.noteResult=result;if(result.success)config.onComplete?.('Notebook');if(session.mode==='note')session.refresh?.()}return
      }
      case 'hint':if(p.active&&!p.hints[p.active]){p.hints[p.active]=true;select(p.active)}return
      case 'fill-reset':p.generation++;session.puzzles[session.level]=freshPuzzle();break
      case 'next-level':session.level=Math.min(3,session.level+1);break
      case 'fill-run':{
        const mask=hidden()
        if(targets().some(t=>!p.solved[t.id]||p.values[t.id]!==t.text))return
        const level=session.level;p.running=true;p.result=null;render()
        p.result=await execute(config,reconstruct(lines,mask,p.values));p.running=false;if(p.result.success)config.onComplete?.('Fill the Code',level)
        if(session.mode==='fill'&&session.level===level&&current()===p)session.refresh?.();return
      }
      default:return
    }
    render()
  })
  session.refresh=render
  render()
  // Reconcile any exact values before continuing after a remount.
  for(const level of [1,2,3]){
    const p=session.puzzles[level]
    for(const t of tokenLists[level])if(p.values[t.id]===t.text&&!p.solved[t.id])finishNow(p,t,level)
  }
}
