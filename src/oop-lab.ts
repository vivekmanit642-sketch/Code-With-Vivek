import { oopSpecs, type OopLanguage } from './oop-content'
import './oop.css'
import { ppsLanguageSource, ppsEquivalence } from './pps-languages'
import { runLocalProgram } from './local-runner'
import { modificationsFor, applyModification } from './learning-assist'
import { createCanonicalProgram, experimentCatalog, type ProgramLanguage } from './programs'
import { ppsSpecs, type PpsSpec } from './pps-content'
type Mode = 'Algorithm'|'Flowchart'|'Code'|'Learn'
type ActivitySnapshot = {learn:number;chosen:string[];available:string[];hint:number;feedback:string;editor:string;input:string;output:string}
const modes:Mode[]=['Algorithm','Flowchart','Code','Learn']
const langs:OopLanguage[]=['Java','C++','Python']
const allLangs:ProgramLanguage[]=['C','C++','Java','Python']
const basicSpecs:PpsSpec[]=experimentCatalog.map((e,i)=>({id:String(i+1),lab:1,title:e.title,concept:e.description,steps:[],source:(lang,n)=>{const base=createCanonicalProgram(lang as ProgramLanguage,i);const mod=modificationsFor(base,lang as ProgramLanguage,i+1)[0];return n===5&&mod?applyModification(base,mod)?.source||base:base},output:()=>'',input:e.inputs.length>0,sample:e.inputs.join('\n'),alternate:e.inputs.map(x=>Number.isFinite(Number(x))?String(Number(x)+2):'Vivek').join('\n'),modification:'Apply suggested change'}))
type BasicOptions={index:number;lang:ProgramLanguage;steps:string[][];onSelect:(index:number,lang:ProgramLanguage)=>void;onComplete:(mode:Mode)=>void}
let basicOptions:BasicOptions|undefined
const freshState=(lang:OopLanguage|'C',input:string)=>({index:0,lang,mode:'Algorithm' as Mode,learn:0,chosen:[] as string[],available:[] as string[],hint:0,feedback:'',editor:'',input,output:'',running:false,snapshots:{} as Partial<Record<Mode,ActivitySnapshot>>})
const oopState=freshState('Java','Vivek'), ppsState=freshState('C',''), basicState=freshState('C','')
let state=oopState, pps=false, basic=false
const catalog=()=>basic?basicSpecs:pps?ppsSpecs:oopSpecs
const ppsSpec=()=>spec() as PpsSpec
const esc=(x:string)=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
const spec=()=>catalog()[state.index]
const source=(n=3)=>pps&&state.lang!=='C'?ppsLanguageSource(spec().lab+'-'+spec().id,state.lang,n,ppsSpec().modification):spec().source(state.lang as OopLanguage,n)
const suggested=()=>basic?modificationsFor(source(),state.lang,state.index+1)[0]?.label||'Apply suggested change':pps?ppsSpec().modification:spec().id==='1'?'Change Hello to Welcome':spec().id==='14A'?'Change text to Hello':'Change sample value to 5'
const lines=()=>source().split('\n').filter(l=>l.trim())
const target=()=>state.mode==='Algorithm'||state.mode==='Flowchart'?spec().steps:lines()
const shuffle=(a:string[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function reset(){if(pps||basic) state.input=ppsSpec().sample;state.chosen=[];state.available=shuffle(target());state.hint=0;state.feedback='';state.editor=source();state.output='';state.learn=0;state.running=false}
reset()
function switchMode(mode:Mode){
 if(mode===state.mode||!modes.includes(mode))return
 state.snapshots[state.mode]={learn:state.learn,chosen:[...state.chosen],available:[...state.available],hint:state.hint,feedback:state.feedback,editor:state.editor,input:state.input,output:state.running?'':state.output}
 state.mode=mode
 const saved=state.snapshots[mode]
 if(saved)Object.assign(state,saved,{running:false})
 else reset()
}
function newPractical(){state.snapshots={};state.mode='Algorithm';reset();if(basic)basicOptions?.onSelect(state.index,state.lang)}
const option=(value:string,label:string,selected:boolean)=>'<option value="'+esc(value)+'" '+(selected?'selected':'')+'>'+esc(label)+'</option>'
function explanation(line:string){
 const v=line.trim()
 if(/^import |^#include|^from |^using namespace/.test(v))return 'Load the library or namespace needed by the program.'
 if(/^(public )?class |^abstract class |^interface /.test(v))return 'Define a class or interface and its behavior.'
 if(/__init__|\bBox\(|\bChild\(/.test(v))return 'Initialize the object when it is created.'
 if(/main\(|^int main/.test(v))return 'Entry point where execution starts.'
 if(/printf\(|puts\(|putchar\(|fputs\(|print\(|cout|println/.test(v))return 'Display the result in the output console.'
 if(/scanf\(|getchar\(|fgets\(|input\(|nextLine|getline/.test(v))return 'Read the input supplied by the user.'
 if(/@Override|override/.test(v))return 'Override a method inherited from the base class.'
 if(/for\s|while|^do\s/.test(v))return 'Repeat the instructions according to the loop condition.'
 if(/if\s|else|switch|case |match /.test(v))return 'Select the appropriate branch using a condition or choice.'
 if(/tmpfile\(|fopen\(/.test(v))return 'Open a temporary or named file stream.'
 if(/rewind\(/.test(v))return 'Move the file position back to the beginning.'
 if(/fclose\(/.test(v))return 'Close the file and release its resources.'
 if(/strcpy\(|strcat\(|strcmp\(/.test(v))return 'Use a standard C string operation.'
 if(/struct |enum /.test(v))return 'Define a custom C data type or declare a variable of that type.'
 if(/return /.test(v))return 'Return the result to the caller.'
 if(/^(public|private|protected):/.test(v))return 'Set the access level of the following members.'
 if(/^[{}];?$/.test(v))return 'Open or close a block of related instructions.'
 if(/def |\bvoid |\bint \w+\(/.test(v))return 'Declare a method and its parameters.'
 if(/=/.test(v))return 'Assign or update a value.'
 return spec().concept
}
function flow(steps:string[]){return '<div class="oop-flow">'+steps.map((step,i)=>'<div class="oop-shape '+(/^Start\.?$|^End\.?$/.test(step)?'terminator':/Read|Display/.test(step)?'io':/Check|Match|Repeat|Skip/.test(step)?'decision':'process')+'">'+esc(step)+'</div>'+(i<steps.length-1?'<div class="oop-arrow">↓</div>':'')).join('')+'</div>'}
function editor(){return '<section class="oop-editor"><h3>Editable Code</h3><label class="oop-sr" for="oopEditor">Editable source code</label><textarea id="oopEditor" spellcheck="false">'+esc(state.editor)+'</textarea>'+(spec().input?((pps||basic)?'<label>'+(ppsSpec().file?'Sample file contents':'Standard input')+'<textarea id="oopInput" rows="3" style="min-height:72px;max-height:120px" spellcheck="false">'+esc(state.input)+'</textarea></label><div class="oop-actions"><button data-oop-action="sample-alt">Try another sample</button><button data-oop-action="sample-default">Default input</button></div>':'<label>Standard input <input id="oopInput" value="'+esc(state.input)+'" placeholder="Enter name"></label>'):'')+'<div class="oop-output" aria-live="polite"><strong>Output</strong><pre>'+esc(state.output||'Run the code to see its output.')+'</pre></div><div class="oop-actions"><button class="oop-primary" data-oop-action="run" '+(state.running?'disabled':'')+'>'+(state.running?'Running…':'▶ Run Edited Code')+'</button><button data-oop-action="restore">Restore Code</button></div><h3>Suggested Modifications</h3><div class="oop-actions"><button data-oop-action="modify">'+esc(suggested())+' ↗</button></div><p class="oop-note">Click to update the source code, then run it again. Provided examples run in the learning simulator; other edits need the online compiler.</p></section>'}
function view(){
 const s=spec(),list=target(),done=state.chosen.length===list.length, learn=state.mode==='Learn'
 const progress=learn?state.learn+1:state.chosen.length, section=modes.indexOf(state.mode)
 return '<div class="oop-selects"'+(basic?' style="grid-template-columns:minmax(0,1fr) minmax(95px,0.4fr)"':'')+'>'+(basic?'':'<label>'+(pps?'Practical Set':'Lab')+'<select id="oopLab">'+Array.from({length:pps?7:10},(_,i)=>option(String(i+1),(pps?'Set ':'Lab ')+(i+1),s.lab===i+1)).join('')+'</select></label>')+'<label>'+(basic?'Experiment':pps?'Practical':'Challenge')+'<select id="oopChallenge">'+catalog().map((x,i)=>x.lab===s.lab?option(String(i),x.id+' · '+x.title,i===state.index):'').join('')+'</select></label><label>Language<select id="oopLang">'+((pps||basic?allLangs:langs).map(l=>option(l,l,l===state.lang)).join(''))+'</select></label></div><div class="oop-tabs">'+modes.map(m=>'<button class="'+(m===state.mode?'selected':'')+'" data-oop-mode="'+m+'">'+m+'</button>').join('')+'</div><h2>'+esc(s.title)+'</h2><p class="oop-concept">'+esc(s.concept+(pps&&state.lang!=='C'?ppsEquivalence(s.lab+'-'+s.id,state.lang):''))+'</p>'+
 (learn?'<section class="oop-workspace"><div class="oop-code">'+lines().map((l,i)=>'<button class="oop-line '+(i===state.learn?'focus':'')+'" data-oop-learn="'+i+'"><span>'+ (i+1)+'</span><code>'+esc(l)+'</code></button>').join('')+'</div><div class="oop-explanation"><strong>Line '+(state.learn+1)+'</strong><p>'+esc(explanation(lines()[state.learn]||''))+'</p></div><div class="oop-actions"><button data-oop-action="learn-prev" '+(state.learn===0?'disabled':'')+'>← Previous Line</button><span>'+progress+' / '+lines().length+'</span><button class="oop-primary" data-oop-action="learn-next" '+(state.learn===lines().length-1?'disabled':'')+'>Next Line →</button></div></section>':
 '<section class="oop-workspace">'+
 '<div class="oop-actions"><span>'+progress+'/'+list.length+' Blocks</span><button data-oop-action="reset">↺ Reset</button><button data-oop-action="hint" '+(done?'disabled':'')+'>💡 Hint</button><button class="oop-primary" data-oop-action="toprun" '+(!done?'disabled':'')+'>▶ '+(state.mode==='Code'?'Run':'Check')+'</button></div><div class="oop-progress"><div style="width:'+100*progress/list.length+'%"></div></div>'+
 (state.hint&&!done?'<div class="oop-hint level-'+((state.hint-1)%3+1)+'"><strong>Hint '+((state.hint-1)%3+1)+'/3</strong> · '+esc((state.hint-1)%3===0?(state.mode==='Code'?explanation(list[progress]):s.concept):(state.hint-1)%3===1?'Starts with: '+list[progress].trim().slice(0,Math.max(2,Math.ceil(list[progress].trim().length/2))):'Choose: '+list[progress].trim())+'</div>':'')+
 (state.feedback?'<p class="oop-feedback" role="status">'+esc(state.feedback)+'</p>':'')+
 (state.mode==='Flowchart'?flow(state.chosen):'<div class="oop-code">'+(state.chosen.length?state.chosen.map((l,i)=>'<div class="oop-line"><span>'+(i+1)+'</span><code>'+esc(l)+'</code></div>').join(''):'')+(!done?'<div class="oop-empty">Select the next block</div>':'')+'</div>')+
 '<h3>Available '+(state.mode==='Code'?'Code ':'')+'Blocks</h3>'+(done?'<div class="oop-complete">All blocks completed!</div>':'<div class="oop-blocks">'+state.available.map((l,i)=>'<button data-oop-block="'+i+'" class="'+(state.hint%3===0&&state.hint&&l===list[progress]?'hinted':'')+'"><code>'+esc(l)+'</code></button>').join('')+'</div>')+'</section>'+
 (done&&(state.mode==='Code')?editor():'') )+
 '<nav class="oop-actions oop-next" aria-label="Activity navigation"><button data-oop-action="section-prev" aria-label="Previous section" '+(section===0?'disabled':'')+'>← Previous</button><span style="margin:0" aria-label="Section '+(section+1)+' of '+modes.length+'">'+(section+1)+' / '+modes.length+'</span><button class="oop-primary" data-oop-action="section-next" aria-label="Next section" '+(section===modes.length-1?'disabled':'')+'>Next →</button></nav>'+
 '<div class="oop-actions oop-next"><button data-oop-action="prev" '+(state.index===0?'disabled':'')+'>← Previous Practical</button><button class="oop-primary" data-oop-action="next" '+(state.index===catalog().length-1?'disabled':'')+'>Next Practical →</button></div>'
}
export function renderOopLab(chapter=2,options?:BasicOptions){pps=chapter===3;basic=chapter===1;basicOptions=options;state=basic?basicState:pps?ppsState:oopState;if(basic&&options){basicSpecs.forEach((s,i)=>s.steps=options.steps[i]);if(state.index!==options.index||state.lang!==options.lang){state.index=options.index;state.lang=options.lang;newPractical()}}if(!state.editor)reset();return '<section id="oopLabRoot" class="oop-lab page-card">'+view()+'</section>'}
const refresh=()=>{const root=document.querySelector('#oopLabRoot');if(root)root.innerHTML=view()}
const normalize=(x:string)=>x.replace(/\r/g,'').trim()
async function run(){
 if(state.running)return
 const session=state,runMode=state.mode,editorValue=state.editor,lang=state.lang,current=spec(),input=state.input
 if(basic){const local=runLocalProgram(lang,editorValue,input);if(local.kind!=='unsupported'){state.output=(local.kind==='success'?'Program output':'Run error')+'\n\n'+local.output;refresh();return}}
 const variant=basic?undefined:[3,5].find(n=>normalize(source(n))===normalize(editorValue))
 if(variant!==undefined){state.output='Learning simulation · '+lang+'\n\n'+current.output(variant,input);refresh();return}
 state.running=true;state.output='Connecting to online compiler…';refresh()
 try{
 const result=await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language_id:{Java:91,'C++':105,Python:109,C:103}[lang],source_code:editorValue,stdin:input+'\n',cpu_time_limit:2,wall_time_limit:5,memory_limit:128000,enable_network:false}),signal:AbortSignal.timeout(20000)})
 const data=await result.json();if(!result.ok)throw new Error(data.message||'Compiler unavailable')
 if(state===session&&state.mode===runMode&&spec()===current&&state.lang===lang&&state.editor===editorValue)state.output='Online compiler · '+(data.status?.description||'Result')+'\n\n'+[data.stdout,data.stderr,data.compile_output,data.message].filter(Boolean).join('\n')
 }catch{if(state===session&&state.mode===runMode&&spec()===current&&state.lang===lang&&state.editor===editorValue)state.output='Online compiler unavailable. Restore the provided code or use a suggested modification to run the learning simulation.'}
 finally{if(session.mode===runMode)session.running=false;if(state===session&&state.mode===runMode)refresh()}
}
export function bindOopLab(){
 const root=document.querySelector('#oopLabRoot');if(!root)return
 root.addEventListener('input',e=>{const el=e.target as HTMLInputElement;if(el.id==='oopEditor')state.editor=el.value;else if(el.id==='oopInput')state.input=el.value})
 root.addEventListener('change',e=>{const el=e.target as HTMLSelectElement;if(el.id==='oopLab')state.index=catalog().findIndex(s=>s.lab===Number(el.value));else if(el.id==='oopChallenge')state.index=Number(el.value);else if(el.id==='oopLang')state.lang=el.value as ProgramLanguage;else return;newPractical();refresh()})
 root.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest<HTMLButtonElement>('button');if(!b||b.disabled)return
 if(b.dataset.oopMode){switchMode(b.dataset.oopMode as Mode)}
 else if(b.dataset.oopLearn!==undefined)state.learn=Number(b.dataset.oopLearn)
 else if(b.dataset.oopBlock!==undefined){const i=Number(b.dataset.oopBlock),text=state.available[i];if(text===target()[state.chosen.length]){state.chosen.push(text);state.available.splice(i,1);state.feedback='';state.hint=0;if(basic&&state.chosen.length===target().length)basicOptions?.onComplete(state.mode)}else state.feedback='Not the next block. Try again.'}
 else switch(b.dataset.oopAction){
 case 'reset':reset();break
 case 'hint':state.hint=state.hint%3+1;break
 case 'learn-prev':state.learn--;break
 case 'learn-next':state.learn++;break
 case 'section-prev':switchMode(modes[modes.indexOf(state.mode)-1]);break
 case 'section-next':switchMode(modes[modes.indexOf(state.mode)+1]);break
 case 'prev':state.index--;newPractical();break
 case 'next':state.index++;newPractical();break
 case 'restore':state.editor=source();state.output='';break
 case 'sample-alt': if(pps||basic) {state.input=ppsSpec().alternate;state.output=''} break
 case 'sample-default': if(pps||basic) {state.input=ppsSpec().sample;state.output=''} break
 case 'modify':if(basic){const mod=modificationsFor(source(),state.lang,state.index+1)[0];if(mod?.input)state.input=mod.input}state.editor=source(5);state.output='';break
 case 'run':void run();return
 case 'toprun':if(state.mode==='Code'){void run();return}state.feedback='Correct sequence!';break
 default:return
 }
 refresh()
 })
}
