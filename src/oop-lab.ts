import { setProgressItem } from './account-store'
import { activityProgress, markActivity, problemMarkup, positionWorkspace, courseLocation, practicalStatus, statusClass, statusLabel, markFillLevel } from './course-index'
import { krCatalog,krChapterNames,krMods } from './kr-content'
import { dsaCatalog,dsaMods,dsaSimulation,dsaComplexity,dsaTraceLength } from './dsa-content'
import './dsa.css'
import { programmingCatalog, programmingMods } from './programming-chapters'
import { oopSpecs, type OopLanguage, type OopSpec } from './oop-content'
import './oop.css'
import { ppsLanguageSource, ppsEquivalence } from './pps-languages'
import { runLocalProgram } from './local-runner'
import { mountLearn } from './learn.js'
import { createCanonicalProgram, experimentCatalog, type ProgramLanguage } from './programs'
import { ppsSpecs, type PpsSpec } from './pps-content'
export type LabModification={label:string;code:string;output:(input:string)=>string;fixedInput?:string}
const quote=(s:string)=>JSON.stringify(s)
const examples:Record<string,string[]>={
 '1-2':['7 3','12 4','5 0','-9 2'],
 '1-3':['1','3','0','4.5'],
 '1-4':['30','31','0','365'],
 '1-5':['123','999','101','456'],
 '1-7':['0','37','-40','50'],
 '1-8':['1000 1 5','2500 2 4','10000 3 7','1500 0 6'],
 '1-9':['0','15.75','100','0.99'],
 '2-1':['9 2 3','1 9 3','1 2 9','5 5 5'],
 '2-2':['A','z','9','#'],
 '2-3':['95','75','45','0'],
 '2-4':['35','39','40','90'],
 '2-5':['1','6','12','20'],
 '2-6':['0','1','5','8'],
 '2-7':['123','1000','909','7'],
 '2-8':['1 8 4','2 8 4','3','9'],
 '2-10':['153','370','407','100'],
 '2-11':['1','3','6','8'],
 '2-12A':['1','2','4','6'],'2-12B':['1','2','4','6'],'2-13A':['1','2','4','6'],'2-13B':['1','2','4','6'],
 '3-1':['1 2 3 4 5 6 7 8 9 10','9 8 7 6 5 4 3 2 1 0','5 5 3 3 2 2 1 1 0 0','-5 -4 -3 -2 -1 0 1 2 3 4'],
 '3-2':['1 8','4 9 2 9 1','5 -8 -2 -9 -3 -7','3 5 5 5'],
 '3-3':['4 2 4 6 8','4 1 3 5 7','5 0 -1 -2 3 4','1 0'],
 '3-4':['1 2 3 4 0 0 0 0','1 2 3 4 4 3 2 1','-1 -2 -3 -4 1 2 3 4','2 0 0 2 1 0 0 1'],
 '3-5':['1 2 3 4 5 6 7 8 9','-1 -2 -3 -4 -5 -6 -7 -8 -9','0 0 0 0 0 0 0 0 0','-1 0 1 -2 0 2 -3 0 3'],
 '3-6A':['Python Lab','Hello World','12345','Code With Vivek'],
 '3-6B':['Lab Lab','Lab lab','Hello World','123 123'],
 '3-6C':['Code Lab','Hello Students','Java Python','123 456'],
 '3-7':['AEIOU','rhythm','Hello World','Education'],
 '3-8':['madam','level','hello','121'],
 '4-1':['0','1','5','8'],'4-2':['5 9','-5 8','0 7','4 4'],'4-3':['2','17','21','1'],
 '5-1':['Neha Sharma\n01/01/2026\n30000','Vivek Tiwari\n01/08/2025\n55000','Asha Patel\n15/06/2026\n75000','Rahul Shah\n20/12/2026\n42000'],
 '5-2':['1 Rahul India 45.5','2 Asha India 30.5 Neha India 40.25','3 A India 10 B India 20 C India 30','1 Player Team 99.9'],
 '6-1':['5 9','-5 8','0 7','4 4'],'6-2':['5 9','-5 8','0 7','4 4'],
 '7-1':['Hello Lab','Line one\nLine two','12345','File handling\nCode With Vivek'],
 '7-2':['Hello Lab\nIgnored line','First line\nSecond line','12345\n67890','Code With Vivek\nFile handling']
}
// Explicitly change the program to read a built-in test case instead of terminal input.
function fixedSource(base:string,lang:ProgramLanguage,input:string){
 const value=quote(input+'\n')
 if(lang==='C')return base.replace(/\bscanf\s*\(/g,'fscanf(lab_input, ').replace(/\bstdin\b/g,'lab_input').replace(/\bgetchar\(\)/g,'fgetc(lab_input)').replace('int main(void) {','int main(void) {\n  FILE *lab_input = tmpfile();\n  if (!lab_input) return 1;\n  fputs('+value+', lab_input);\n  rewind(lab_input);')
 if(lang==='C++')return '#include <sstream>\n'+base.replace(/\bcin\b/g,'lab_input').replace('int main() {','int main() {\n  istringstream lab_input('+value+');')
 if(lang==='Java')return base.replace(/new Scanner\(System\.in\)/g,'new Scanner('+value+')')
 return 'import io\nimport sys\nsys.stdin = io.StringIO('+value+')\n'+base
}
export function ppsModifications(s:PpsSpec,lang:ProgramLanguage,base:string,changed:string):LabModification[]{
 const key=s.lab+'-'+s.id
 const mods:LabModification[]=[{label:s.modification,code:changed,output:input=>s.output(5,input)}]
 if(s.input){
  const tests=examples[key]||[s.alternate,s.sample,s.alternate+' ',s.sample+' ']
  for(const input of tests)mods.push({label:'Test: '+input.replace(/\n/g,' / '),code:fixedSource(base,lang,input),output:()=>s.output(3,input),fixedInput:input})
 }else if(key==='1-1'){
  for(const message of ['HELLO WORLD!','WELCOME TO PPS!','LEARN PROGRAMMING!','CODE WITH VIVEK!'])mods.push({label:'Print '+message,code:base.replace('HELLO FRIENDS!',message),output:()=>message})
 }else if(key==='1-6'){
  for(const [name,day] of [['Sunday',1],['Monday',2],['Tuesday',3],['Saturday',7]] as const){
   mods.push({label:'Select '+name,code:base.replace(/today = (Week\.)?(wednesday|Wednesday|WEDNESDAY)/,(_,prefix,original)=>( 'today = '+(prefix||'')+(original==='wednesday'?name.toLowerCase():original==='WEDNESDAY'?name.toUpperCase():name))),output:()=> 'Day = '+day})
  }
 }else if(key==='2-9'){
  for(const n of [35,70,150,350])mods.push({label:'Set upper limit to '+n,code:lang==='Python'?base.replace('range(1,101)','range(1,'+(n+1)+')'):base.replace('i<=100','i<='+n),output:()=>Array.from({length:Math.floor(n/35)},(_,i)=>String((i+1)*35)).join('\n')})
 }
 return mods
}
const topic:Record<string,string>={
 '2':'Cast decimal','3A':'Set first operand','3B':'Compare first operand','3C':'Evaluate conditions with x =','4A':'Test x =','4B':'Select case','5A':'Set loop limit to','5B':'Set loop limit to','5C':'Set loop limit to','6':'Break after','7':'Set constructor argument to','8A':'Set public member to','8B':'Set private member to','8C':'Set protected member to','9':'Return value from overriding method:','10':'Call overload with','11':'Set square side to','12':'Set child value to','13A':'Set last array element to','13B':'Set matrix A[1][0] to','14B':'Append value','14C':'Append value'
}
const appendMain=(base:string,lang:OopLanguage,body:string)=>lang==='Python'?base+'\n'+body:lang==='C++'?base.replace('  return 0;\n}',body.split('\n').map(x=>'  '+x).join('\n')+'\n  return 0;\n}'):base.replace(/\n  }\n}$/,'\n'+body.split('\n').map(x=>'    '+x).join('\n')+'\n  }\n}')
export function oopModifications(s:OopSpec,lang:OopLanguage,base:string):LabModification[]{
 if(s.id==='1')return ['Welcome','Good morning','Hi','Namaste','Happy coding'].map(g=>({label:'Change greeting to '+g,code:base.replace('"Hello','"'+g),output:input=>g+' '+input.split('\n')[0]}))
 if(s.id==='14A')return ['Hello','Programming','Java','Code With Vivek',''].map(t=>({label:t?'Measure "'+t+'"':'Measure empty string',code:base.replace('"Lab"',quote(t)),output:()=>String(t.length)}))
 if(s.id==='7'){
  const body=lang==='Java'?'Box another = new Box(8);\nSystem.out.println(another.value);':lang==='C++'?'Box another(8);\ncout << another.value << endl;':'another = Box(8)\nprint(another.value)'
  const method=lang==='Java'?base.replace('  Box(int v) { value = v; }','  Box(int v) { value = v; }\n  int doubled() { return value * 2; }').replace('println(b.value)','println(b.doubled())'):lang==='C++'?base.replace('  Box(int v) : value(v) {}','  Box(int v) : value(v) {}\n  int doubled() { return value * 2; }').replace('<< b.value','<< b.doubled()'):base.replace('b = Box(3)','    def doubled(self):\n        return self.value * 2\nb = Box(3)').replace('print(b.value)','print(b.doubled())')
  const update=lang==='Java'?base.replace('    System.out.println(b.value);','    b.value = 10;\n    System.out.println(b.value);'):lang==='C++'?base.replace('  cout << b.value','  b.value = 10;\n  cout << b.value'):base.replace('print(b.value)','b.value = 10\nprint(b.value)')
  const field=lang==='Java'?base.replace('  int value;','  int value;\n  int width = 4;').replace('println(b.value)','println(b.value * b.width)'):lang==='C++'?base.replace('  int value;','  int value;\n  int width = 4;').replace('<< b.value','<< b.value * b.width'):base.replace('self.value = v','self.value = v\n        self.width = 4').replace('print(b.value)','print(b.value * b.width)')
  return [{label:'Change constructor argument to 5',code:s.source(lang,5),output:()=>s.output(5,'')},{label:'Create and display a second object',code:appendMain(base,lang,body),output:()=> '3\n8'},{label:'Add a method to double the value',code:method,output:()=> '6'},{label:'Update the object after construction',code:update,output:()=> '10'},{label:'Add a width field and calculate area',code:field,output:()=> '12'}]
 }
 return [5,1,2,4,8].map(n=>({label:(topic[s.id]||'Change value to')+' '+(s.id==='2'?n+'.75':n),code:s.source(lang,n),output:input=>s.output(n,input)}))
}

// Chapter 1: five distinct, executable source changes per experiment.
export function basicModifications(index:number,lang:ProgramLanguage,base:string):LabModification[]{
 const outputLines=base.split('\n').filter(line=>/^\s*(?:printf\(|puts\(|std::cout\b|System\.out\.print(?:ln)?\(|print\()/.test(line))
 const last=outputLines[outputLines.length-1]
 const indent=last.match(/^\s*/)?.[0]||''
 const result:LabModification[]=[]
 const add=(label:string,code:string)=>{
  if(code===base||result.some(m=>m.code===code))throw new Error('Duplicate Chapter 1 modification: '+label)
  result.push({label,code,output:input=>runLocalProgram(lang,code,input).output})
 }
 // Emit text or an expression with the proper language syntax.
 const out=(expression:string,text=false)=>lang==='C'?'printf("'+(text?'%s':'%d')+'", '+expression+');':lang==='C++'?'std::cout << ('+expression+');':lang==='Java'?'System.out.println('+expression+');':'print('+expression+')'
 const printText=(s:string)=>out(quote(s),true)
 const write=(...statements:string[])=>base.replace(last,statements.map(s=>indent+s).join('\n'))
 const suffix=(s:string)=>write(last.trim(),printText(s))
 const prefix=(s:string)=>base.replace(outputLines[0],indent+printText(s)+'\n'+outputLines[0])
 const labeled=(label:string,expression:string,text=false)=>{
  if(lang==='C')return 'printf('+quote(label+(text?'%s':'%d'))+', '+expression+');'
  if(lang==='C++')return 'std::cout << '+quote(label)+' << ('+expression+');'
  if(lang==='Java')return 'System.out.println('+quote(label)+' + ('+expression+'));'
  return 'print('+quote(label)+' + str('+expression+'))'
 }
 const numeric=(label:string,expression:string)=>add(label,write(out(expression)))
 const labelOutput=(label:string,caption:string,expression:string,text=false)=>add(label,write(labeled(caption,expression,text)))
 if(index===0){
  add('Change greeting to Hello Vivek',base.replace('"Hello World"','"Hello Vivek"'))
  add('Print a learning goal',base.replace('"Hello World"','"I am learning programming!"'))
  add('Display a welcome message',base.replace('"Hello World"','"Welcome to Code With Vivek!"'))
  add('Print two separate messages',write(printText(lang==='C'||lang==='C++'?'Hello World\n':'Hello World'),printText('Happy coding!')))
  add('Add a course label',base.replace('"Hello World"','"Programming Basics: Hello World"'))
 }else if(index===1){
  add('Change the name to Vivek',base.replace('"Rahul"','"Vivek"'))
  add('Change age to 21',base.replace(/\b18\b/,'21'))
  add('Change city to Bhopal',base.replace('"Vadodara"','"Bhopal"'))
  add('Add course to the identity card',suffix(lang==='C++'?'\nCourse: Programming':'Course: Programming'))
  add('Add an identity card title',prefix((lang==='C'||lang==='C++')?'Student Identity Card\n':'Student Identity Card'))
 }else if(index===2){
  labelOutput('Welcome the entered student','Welcome, ','name',true)
  labelOutput('Add a name label','Name: ','name',true)
  add('Display name twice',write(out('name',true),...(lang==='C'||lang==='C++'?[printText('\n')]:[]),out('name',true)))
  add('Print a greeting before the name',write(printText((lang==='C'||lang==='C++')?'Hello!\n':'Hello!'),out('name',true)))
  add('Add a closing message',suffix((lang==='C'||lang==='C++')?'\nHappy learning!':'Happy learning!'))
 }else if(index===3){
  numeric('Calculate the square','number * number')
  numeric('Calculate the cube','number * number * number')
  numeric('Double the integer','number * 2')
  numeric('Print the next integer','number + 1')
  numeric('Print the previous integer','number - 1')
 }else if(index===4){
  const sum=lang==='Python'?'sum_value':'sum'
  labelOutput('Label the sum','Sum = ',sum)
  numeric('Add ten to the sum',sum+' + 10')
  numeric('Double the sum',sum+' * 2')
  numeric('Find the product instead','a * b')
  numeric('Find the difference instead','a - b')
 }else if(index===5){
  labelOutput('Label the remaining balance','Remaining = ','remaining')
  numeric('Add a refund of 50','remaining + 50')
  numeric('Subtract an extra expense of 20','remaining - 20')
  numeric('Calculate total spent on two purchases','purchase * 2')
  numeric('Find balance after two purchases','balance - purchase * 2')
 }else if(index===6){
  labelOutput('Label the total items','Total items = ','total')
  numeric('Pack two extra boxes','(boxes + 2) * items')
  numeric('Add one item to each box','boxes * (items + 1)')
  numeric('Pack twice as many items','total * 2')
  numeric('Remove one box','(boxes - 1) * items')
 }else if(index===7){
  labelOutput('Label slices per person','Slices per person = ','quotient')
  numeric('Calculate leftover slices','slices % recipients')
  numeric('Double slices per person','quotient * 2')
  numeric('Find total distributed slices','quotient * recipients')
  numeric('Share among one extra recipient','slices '+(lang==='Python'?'//':'/')+' (recipients + 1)')
 }else if(index===8){
  labelOutput('Label remaining candies','Remaining candies = ','remainder')
  numeric('Calculate candies per person','candies '+(lang==='Python'?'//':'/')+' recipients')
  numeric('Find total distributed candies','candies - remainder')
  numeric('Add three candies before sharing','(candies + 3) % recipients')
  numeric('Share among one extra recipient','candies % (recipients + 1)')
 }else{
  const sum=lang==='Python'?'sum_value':'sum'
  labelOutput('Display addition only','Sum = ',sum)
  labelOutput('Display subtraction only','Difference = ','difference')
  labelOutput('Display multiplication only','Product = ','product')
  labelOutput('Display division only','Quotient = ','quotient')
  add('Display all five results with labels',write(...[[ 'Sum = ',sum],['Difference = ','difference'],['Product = ','product'],['Quotient = ','quotient'],['Remainder = ','remainder']].map(([label,expr])=>labeled(label,expr)).flatMap((s,i)=>i>0&&(lang==='C'||lang==='C++')?[printText('\n'),s]:[s])))
 }
 return result
}


type Mode = 'Algorithm'|'Flowchart'|'Code'|'Learn'|'Simulation'
type ActivitySnapshot = {learn:number;chosen:string[];available:string[];hint:number;mistakes:number;feedback:string;editor:string;input:string;output:string}
const standardModes:Mode[]=['Algorithm','Flowchart','Code','Learn']
let modes:Mode[]=standardModes
const langs:OopLanguage[]=['Java','C++','Python']
const allLangs:ProgramLanguage[]=['C','C++','Java','Python']
const basicSpecs:PpsSpec[]=experimentCatalog.map((e,i)=>({id:String(i+1),lab:1,title:e.title,concept:e.description,steps:[],source:(lang,n)=>{const base=createCanonicalProgram(lang as ProgramLanguage,i);return n===5?basicModifications(i,lang as ProgramLanguage,base)[0].code:base},output:()=>'',input:e.inputs.length>0,sample:e.inputs.join('\n'),alternate:e.inputs.map(x=>Number.isFinite(Number(x))?String(Number(x)+2):'Vivek').join('\n'),modification:'Apply suggested change'}))
type BasicOptions={index:number;lang:ProgramLanguage;steps:string[][];onSelect:(index:number,lang:ProgramLanguage)=>void;onComplete:(mode:Mode)=>void}
let basicOptions:BasicOptions|undefined
const freshState=(lang:OopLanguage|'C',input:string)=>({index:0,lang,mode:'Algorithm' as Mode,learn:0,chosen:[] as string[],available:[] as string[],hint:0,mistakes:0,feedback:'',editor:'',input,output:'',running:false,snapshots:{} as Partial<Record<Mode,ActivitySnapshot>>})
const oopState=freshState('Java','Vivek'), ppsState=freshState('C',''), basicState=freshState('C','')
const advancedStates = Array.from({length:43},()=>freshState('C',''))
const krState=freshState('C','')
let state=oopState, pps=false, basic=false, advanced=0,dsa=0,kr=false
let activeChapter=2
let openDsaChapter:((chapter:number)=>void)|undefined
const isPu=()=>dsa>=16&&dsa<=28
const simulationPositions:Record<string,number>={}
const simKey=()=>dsa+'-'+state.index
let advancedCatalog:PpsSpec[]=[]
const catalog=()=>kr?krCatalog:advanced?advancedCatalog:basic?basicSpecs:pps?ppsSpecs:oopSpecs
const ppsSpec=()=>spec() as PpsSpec
const esc=(x:string)=>x.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
const spec=()=>catalog()[state.index]
const source=(n=3)=>pps&&state.lang!=='C'?ppsLanguageSource(spec().lab+'-'+spec().id,state.lang,n,ppsSpec().modification):spec().source(state.lang as OopLanguage,n)
// Compare source structure rather than merely the literal values.
function modificationShape(code:string){
 return code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'LITERAL')
  .replace(/\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g,'NUMBER')
  .replace(/\s+/g,' ').trim()
}
function modificationFamily(m:LabModification){
 if(m.fixedInput!==undefined||/^Test:|^Use sample /i.test(m.label))return 'sample'
 if(/^Set (?:.*?)(?: = | to )/i.test(m.label))return 'set:'+m.label.split(/ = | to /i)[0].toLowerCase()
 if(/^(?:Change greeting to |Print (?:HELLO|WELCOME|LEARN|CODE WITH)|Measure |Select |Append value |Change value to |Cast decimal |Evaluate conditions with x =|Compare first operand |Test x =)/i.test(m.label))return 'value:'+m.label.match(/^(?:Change greeting to |Print |Measure |Select |Append value |Change value to |Cast decimal |Evaluate conditions with x =|Compare first operand |Test x =)/i)?.[0].toLowerCase()
 return ''
}
export function distinctModifications(base:string,mods:LabModification[]):LabModification[]{
 const baseShape=modificationShape(base)
 const unique:LabModification[]=[],codes=new Set<string>(),shapes=new Set<string>(),families=new Set<string>()
 // Prefer actual control-flow, calculation, method or data-structure changes, then one sample.
 const ranked=mods.map(m=>({m,shape:modificationShape(m.code),family:modificationFamily(m)}))
  .sort((a,b)=>Number(a.shape===baseShape||!!a.family)-Number(b.shape===baseShape||!!b.family))
 for(const {m,shape,family} of ranked){
  const code=m.code.replace(/\r/g,'').trim()
  if(!code||code===base.replace(/\r/g,'').trim()||codes.has(code)||shapes.has(shape)||(family&&families.has(family)))continue
  codes.add(code);shapes.add(shape);if(family)families.add(family)
  unique.push(m)
 }
 return unique.slice(0,5)
}
// Reuse already verified equivalent examples when their algorithm genuinely changes.
// Key: programming chapter id / experiment index; target: related program in same chapter.
const logicPairs:Record<string,[number,string][]> = {
 '6/0':[[1,'Calculate the difference instead'],[2,'Calculate the product instead']],
 '6/1':[[0,'Calculate the sum instead'],[2,'Calculate the product instead']],
 '6/2':[[0,'Add the operands instead'],[1,'Subtract the operands instead']],
 '6/3':[[4,'Calculate the remainder instead']],
 '6/4':[[3,'Calculate the integer quotient instead']],
 '8/0':[[1,'Use a while loop instead of for'],[3,'Count backwards instead']],
 '8/1':[[0,'Use a for loop instead of while'],[3,'Count backwards instead']],
 '8/2':[[0,'Use a for loop instead'],[1,'Use a while loop instead']],
 '8/3':[[0,'Count upwards instead']],
 '8/4':[[6,'Accumulate a product instead of a sum']],
 '8/6':[[4,'Accumulate a sum instead of a product']],
 '8/7':[[8,'Skip the matching iteration instead of stopping']],
 '8/8':[[7,'Stop at the matching iteration instead of skipping']],
 '10/0':[[5,'Traverse the array in reverse order']],
 '10/2':[[3,'Find the maximum instead of the sum'],[4,'Find the minimum instead of the sum']],
 '10/3':[[4,'Find the minimum instead']],
 '10/4':[[3,'Find the maximum instead']],
 '10/5':[[0,'Traverse the array forwards']],
 '11/0':[[4,'Display the transposed matrix']],
 '11/1':[[2,'Subtract the two matrices instead']],
 '11/2':[[1,'Add the two matrices instead']],
 '11/5':[[6,'Calculate the row sums instead'],[7,'Calculate the column sums instead']],
 '11/6':[[7,'Calculate column sums instead']],
 '11/7':[[6,'Calculate row sums instead']],
 '12/0':[[6,'Count vowels instead of all characters']],
 '12/4':[[7,'Convert to uppercase instead of reversing']],
}
function relatedProgrammingMods(chapter:number,index:number,lang:ProgramLanguage):LabModification[]{
 const entries=programmingCatalog(chapter)
 return (logicPairs[chapter+'/'+index]||[]).map(([i,label])=>({
  label,code:entries[i].source(lang,3),output:()=>entries[i].output(3,'')
 }))
}
const rawLabMods=():LabModification[]=>kr?krMods(state.index):dsa?dsaMods(dsa,state.index,state.lang):advanced?[...relatedProgrammingMods(advanced,state.index,state.lang),...programmingMods(advanced,state.index,state.lang)]:basic?basicModifications(state.index,state.lang,source()):pps?ppsModifications(ppsSpec(),state.lang,source(),source(5)):oopModifications(spec() as OopSpec,state.lang as OopLanguage,source())
const labMods=()=>distinctModifications(source(),rawLabMods())
const selectedMod=()=>normalize(state.editor)===normalize(source())?undefined:rawLabMods().find(m=>normalize(m.code)===normalize(state.editor))
function modButtons(){const mods=labMods();return mods.length?mods.map((m,i)=>'<button data-oop-action="modify" data-oop-mod="'+i+'" aria-pressed="'+(normalize(m.code)===normalize(state.editor))+'" class="'+(normalize(m.code)===normalize(state.editor)?'selected':'')+'">'+esc(m.label)+' ↗</button>').join(''):'<span class="oop-note">Try your own changes in the editable code.</span>'}
const lines=()=>source().split('\n').filter(l=>l.trim())
const target=()=>state.mode==='Simulation'?[]:state.mode==='Algorithm'||state.mode==='Flowchart'?spec().steps:lines()
const shuffle=(a:string[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function reset(){if(pps||basic||advanced||kr) state.input=ppsSpec().sample;state.chosen=[];state.available=shuffle(target());state.hint=0;state.mistakes=0;state.feedback='';state.editor=source();state.output='';state.learn=0;state.running=false}
reset()
function switchMode(mode:Mode){
 if(mode===state.mode||!modes.includes(mode))return
 state.snapshots[state.mode]={learn:state.learn,chosen:[...state.chosen],available:[...state.available],hint:state.hint,mistakes:state.mistakes,feedback:state.feedback,editor:state.editor,input:state.input,output:state.running?'':state.output}
 state.mode=mode
 const saved=state.snapshots[mode]
 if(saved)Object.assign(state,saved,{running:false})
 else reset()
}
function rememberPractical(){try{setProgressItem('codeWithVivekLastPractical',JSON.stringify({chapter:activeChapter,index:state.index,lang:state.lang}))}catch{}}
function newPractical(){rememberPractical();if(dsa)simulationPositions[simKey()]=0;state.snapshots={};state.mode='Algorithm';reset();if(basic)basicOptions?.onSelect(state.index,state.lang)}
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
function programizPanel(){const prefilled=state.mode==='Code'&&state.lang==='C'&&/^#include\s*<stdio\.h>\s*int\s+main\s*\(\s*(?:void)?\s*\)\s*\{\s*printf\s*\(\s*"Hello World"\s*\)\s*;\s*return\s+0\s*;\s*\}\s*$/.test(state.editor.trim());const paths:Record<string,string>={C:'c-programming', 'C++':'cpp-programming',Java:'java-programming',Python:'python-programming'};const path=paths[state.lang];if(!path)return '';const url=prefilled?'https://pz.run/2vpP9SpbMaDXz?visualize=true':'https://www.programiz.com/'+path+'/online-compiler/';return '<div class="oop-programiz"><a href="'+url+'" target="_blank" rel="noopener noreferrer">Run in Programiz ↗<small>'+(prefilled?'Code preloaded · Edit &amp; Execute':'Online compiler · Paste your code')+'</small></a>'+(!prefilled?'<button data-oop-action="copy-programiz">Copy current code</button><small>Copy code, open compiler, then paste.</small>':'')+'</div>'}
function editor(){const active=selectedMod();return '<section class="oop-editor"><h3>Editable Code</h3><label class="oop-sr" for="oopEditor">Editable source code</label><textarea id="oopEditor" spellcheck="false">'+esc(state.editor)+'</textarea>'+(spec().input?((pps||basic)?'<label>'+(ppsSpec().file?'Sample file contents':'Standard input')+'<textarea id="oopInput" rows="3" style="min-height:72px;max-height:120px" spellcheck="false">'+esc(state.input)+'</textarea></label><div class="oop-actions"><button data-oop-action="sample-alt">Try another sample</button><button data-oop-action="sample-default">Default input</button></div>':'<label>Standard input <input id="oopInput" value="'+esc(state.input)+'" placeholder="Enter name"></label>'):'')+(active?.fixedInput!==undefined?'<p class="oop-note">This test uses the input embedded in the code. Restore Code to use standard input again.</p>':'')+'<div class="oop-actions"><button data-oop-action="reset">↺ Restart</button><button data-oop-action="hint" disabled>💡 Hint</button><button class="oop-primary" data-oop-action="run" '+(state.running?'disabled':'')+'>▶ Run</button></div>'+programizPanel()+'<div class="oop-output" aria-live="polite"><strong>Output</strong><pre>'+esc(state.output||'Run the code to see its output.')+'</pre></div><div class="oop-actions"><button data-oop-action="restore">Restore Code</button></div><h3>Suggested Modifications</h3><div class="oop-actions">'+modButtons()+'</div><p class="oop-note">Each suggestion changes the source directly. Similar sample-value changes appear only once. Run again to see the verified example output; custom edits need the online compiler.</p></section>'}
function view(){
 const s=spec(),list=target(),done=state.chosen.length===list.length, learn=state.mode==='Learn'
 const progress=learn?state.learn+1:state.chosen.length, section=modes.indexOf(state.mode)
 const completed=activityProgress(activeChapter,state.index,state.lang),completionStatus=practicalStatus(completed)
 let expected:string|undefined
 const sample=basic?experimentCatalog[state.index].inputs.join('\n'):(s as PpsSpec).sample||(s.input?'Vivek':'')
 try{expected=basic?experimentCatalog[state.index].expectedOutput:s.output(3,sample)}catch{}
 const location=courseLocation(activeChapter,state.index)
 return '<div class="oop-selects indexed-lesson-selects"><div class="lesson-picker-field"><span class="lesson-picker-label">Course / Topic / Practical</span><button type="button" class="lesson-picker-button" data-course-picker="'+esc(state.lang)+'" aria-haspopup="dialog" aria-controls="courseChooser"><span><small>'+esc(location?location.topicNumber+' · '+location.topic:'Choose course')+'</small><strong>'+esc(location?location.practicalNumber+' · '+location.title:s.title)+'</strong></span><span aria-hidden="true">⌄</span></button></div><label>Language<select id="oopLang">'+((kr?['C']:pps||basic||advanced?allLangs:langs).map(l=>option(l,l,l===state.lang)).join(''))+'</select></label></div><div class="oop-tabs'+(dsa?' dsa-tabs':'')+'">'+modes.map(m=>'<button class="'+(m===state.mode?'selected ':'')+(completed.includes(m as any)?'activity-done activity-code-done':m==='Learn'&&['Line by Line','Notebook','Fill the Code'].every(x=>completed.includes(x as any))?'activity-done activity-learn-done':'')+'" data-oop-mode="'+m+'">'+m+'</button>').join('')+'</div><h2>'+esc(s.title)+'</h2>'+problemMarkup(s.title,s.concept+(pps&&state.lang!=='C'?ppsEquivalence(s.lab+'-'+s.id,state.lang):''),state.lang,sample,expected)+'<div class="lesson-completion '+statusClass(completionStatus)+'" aria-label="Practical progress">'+completed.length+'/6 · '+statusLabel(completionStatus)+'</div>'+
 (dsa?dsaComplexity(dsa,state.index):'')+(state.mode==='Simulation'?dsaSimulation(dsa,state.index,simulationPositions[simKey()]||0):learn?'<section class="learn-workspace" id="sharedLearn"></section>':
 '<section class="oop-workspace">'+
 '<div class="oop-progress"><div style="width:'+100*progress/list.length+'%"></div></div>'+
 (state.hint&&!done?'<div class="oop-hint level-'+((state.hint-1)%3+1)+'"><strong>Hint '+((state.hint-1)%3+1)+'/3</strong> · '+esc((state.hint-1)%3===0?(state.mode==='Code'?explanation(list[progress]):s.concept):(state.hint-1)%3===1?'Starts with: '+list[progress].trim().slice(0,Math.max(2,Math.ceil(list[progress].trim().length/2))):'Choose: '+list[progress].trim())+'</div>':'')+
 (state.feedback?'<p class="oop-feedback" role="status">'+esc(state.feedback)+'</p>':'')+
 (state.mode==='Flowchart'?flow(state.chosen):'<div class="oop-code">'+(state.chosen.length?state.chosen.map((l,i)=>'<div class="oop-line"><span>'+(i+1)+'</span><code>'+esc(l)+'</code></div>').join(''):'')+(!done?'<div class="oop-empty">Select the next block</div>':'')+'</div>')+
 '<h3>Available '+(state.mode==='Code'?'Code ':'')+'Blocks</h3>'+(done?'<div class="oop-complete">All blocks completed!</div>':'<div class="oop-blocks">'+state.available.map((l,i)=>'<button data-oop-block="'+i+'" '+(state.mistakes>=5?'disabled':'')+' class="'+(state.hint%3===0&&state.hint&&l===list[progress]?'hinted':'')+'"><code>'+esc(l)+'</code></button>').join('')+'</div>')+(done&&state.mode==='Code'?'':'<div class="oop-actions"><span>'+progress+'/'+list.length+' Blocks · Mistakes '+state.mistakes+'/5</span><button data-oop-action="reset">↺ Restart</button><button data-oop-action="hint" '+(done||state.mistakes>=5?'disabled':'')+'>💡 Hint</button><button class="oop-primary" data-oop-action="toprun" '+(!done?'disabled':'')+'>▶ '+(state.mode==='Code'?'Run':'Check')+'</button></div>')+'</section>'+
 (done&&(state.mode==='Code')?editor():'') )+
 '<nav class="oop-actions oop-next" aria-label="Activity navigation"><button data-oop-action="section-prev" aria-label="Previous section" '+(section===0?'disabled':'')+'>← Previous</button><span style="margin:0" aria-label="Section '+(section+1)+' of '+modes.length+'">'+(section+1)+' / '+modes.length+'</span><button class="oop-primary" data-oop-action="section-next" aria-label="Next section" '+(section===modes.length-1?'disabled':'')+'>Next →</button></nav>'+
 '<div class="oop-actions oop-next"><button data-oop-action="prev" '+(state.index===0&&!(isPu()&&dsa>16)?'disabled':'')+'>← Previous Practical</button><button class="oop-primary" data-oop-action="next" '+(state.index===catalog().length-1&&!(isPu()&&dsa<28)?'disabled':'')+'>Next Practical →</button></div>'
}
export function renderOopLab(chapter=2,options?:BasicOptions,onDsaChapter?:(chapter:number)=>void, selection?:{index:number;lang:ProgramLanguage}){activeChapter=chapter;openDsaChapter=onDsaChapter;kr=chapter===33;pps=chapter===3;basic=chapter===1;advanced=(chapter>=4&&chapter<=32||chapter>=34&&chapter<=46)?chapter:0;dsa=chapter>=34&&chapter<=46?chapter-18:chapter>=18&&chapter<=32?chapter-17:0;modes=dsa?[...standardModes,'Simulation']:standardModes;advancedCatalog=dsa?dsaCatalog(dsa):advanced?programmingCatalog(advanced):[];basicOptions=options;state=kr?krState:advanced?advancedStates[advanced-4]:basic?basicState:pps?ppsState:oopState;if(basic&&options){basicSpecs.forEach((s,i)=>s.steps=options.steps[i]);if(state.index!==options.index||state.lang!==options.lang){state.index=options.index;state.lang=options.lang;newPractical()}}if(selection){state.index=Math.max(0,Math.min(catalog().length-1,selection.index));state.lang=selection.lang;newPractical()}if(!state.editor)reset();rememberPractical();return '<section id="oopLabRoot" class="oop-lab page-card">'+view()+'</section>'}
function bindLearn(){
 if(state.mode!=='Learn')return
 const s=spec(), lang=state.lang, chapter=activeChapter,index=state.index, text=source(), input=s.input?(state.input||''):''
 let expected:string|undefined
 try{expected=basic?experimentCatalog[state.index]?.expectedOutput:s.output(3,input)}catch{expected=undefined}
 mountLearn(document.querySelector('#sharedLearn'),{
  key:[kr?'kr':advanced|| (basic?1:pps?3:2),state.index].join(':'),
  language:lang,source:text,input,expected,
  question:'Write a '+lang+' program for '+s.title.replace(/[.!?]+$/,'')+'. '+s.concept,
  explain:(line:string)=>explanation(line),
  onComplete:(activity:'Line by Line'|'Notebook'|'Fill the Code',level?:number)=>{
   markActivity(chapter,index,lang,activity)
   if(activity==='Fill the Code'&&level)markFillLevel(chapter,index,lang,level)
   if(activeChapter===chapter&&state.index===index&&state.lang===lang){
    const completed=activityProgress(chapter,index,lang)
    const label=document.querySelector('.lesson-completion')
    if(label){const status=practicalStatus(completed);label.className='lesson-completion '+statusClass(status);label.textContent=completed.length+'/6 · '+statusLabel(status)}
    const learnDone=['Line by Line','Notebook','Fill the Code'].every(x=>completed.includes(x as any))
    const tab=document.querySelector('[data-oop-mode="Learn"]')
    tab?.classList.toggle('activity-done',learnDone)
    tab?.classList.toggle('activity-learn-done',learnDone)
   }
  }
 })
}
const refresh=()=>{const root=document.querySelector('#oopLabRoot');if(root){root.innerHTML=view();bindLearn()}}
const normalize=(x:string)=>x.replace(/\r/g,'').trim()
async function run(){
 if(state.running)return
 const session=state,runMode=state.mode,editorValue=state.editor,lang=state.lang,current=spec(),input=state.input
 if(basic){const local=runLocalProgram(lang,editorValue,input);if(local.kind!=='unsupported'){state.output=(local.kind==='success'?'Program output':'Run error')+'\n\n'+local.output;refresh();return}}
 const modification=basic?undefined:selectedMod()
 if(modification){state.output='Learning simulation · '+lang+'\n\n'+modification.output(input);refresh();return}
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
 bindLearn()
 root.addEventListener('input',e=>{const el=e.target as HTMLInputElement;if(el.id==='oopEditor')state.editor=el.value;else if(el.id==='oopInput')state.input=el.value})
 root.addEventListener('change',e=>{const el=e.target as HTMLSelectElement;if(el.id==='oopLab')state.index=catalog().findIndex(s=>s.lab===Number(el.value));else if(el.id==='oopChallenge')state.index=Number(el.value);else if(el.id==='oopLang')state.lang=el.value as ProgramLanguage;else return;newPractical();refresh();positionWorkspace()})
 root.addEventListener('click',e=>{
 const b=(e.target as HTMLElement).closest<HTMLButtonElement>('button');if(!b||b.disabled)return
 if(b.dataset.oopMode){switchMode(b.dataset.oopMode as Mode)}
 else if(b.dataset.oopLearn!==undefined)state.learn=Number(b.dataset.oopLearn)
 else if(b.dataset.oopBlock!==undefined){if(state.mistakes>=5)return;const i=Number(b.dataset.oopBlock),text=state.available[i];if(text===target()[state.chosen.length]){state.chosen.push(text);state.available.splice(i,1);state.feedback='';state.hint=0;if(state.chosen.length===target().length){if(state.mode==='Algorithm'||state.mode==='Flowchart'||state.mode==='Code')markActivity(activeChapter,state.index,state.lang,state.mode);if(basic)basicOptions?.onComplete(state.mode)}}else {state.mistakes++;state.feedback=state.mistakes>=5?'Mistake limit reached. Restart to try again.':'Not the next block. Try again.'}}
 else switch(b.dataset.oopAction){
 case 'sim-reset':simulationPositions[simKey()]=0;break
 case 'sim-prev':simulationPositions[simKey()]=Math.max(0,(simulationPositions[simKey()]||0)-1);break
 case 'sim-next':simulationPositions[simKey()]=Math.min(dsaTraceLength(dsa,state.index)-1,(simulationPositions[simKey()]||0)+1);break
 case 'reset':reset();break
 case 'hint':state.hint=state.hint%3+1;break
 case 'learn-prev':state.learn--;break
 case 'learn-next':state.learn++;break
 case 'section-prev':switchMode(modes[modes.indexOf(state.mode)-1]);break
 case 'section-next':switchMode(modes[modes.indexOf(state.mode)+1]);break
 case 'prev':if(state.index===0&&isPu()&&dsa>16){openDsaChapter?.(advanced-1);return}state.index--;newPractical();break
 case 'next':if(state.index===catalog().length-1&&isPu()&&dsa<28){openDsaChapter?.(advanced+1);return}state.index++;newPractical();break
 case 'restore':if(selectedMod()?.fixedInput!==undefined&&pps)state.input=ppsSpec().sample;state.editor=source();state.output='';break
 case 'sample-alt': if(pps||basic) {state.input=ppsSpec().alternate;state.output=''} break
 case 'sample-default': if(pps||basic) {state.input=ppsSpec().sample;state.output=''} break
 case 'modify':{
 const before=state.editor
 const mod=labMods()[Number(b.dataset.oopMod)];if(!mod)return;state.editor=mod.code;if(mod.fixedInput!==undefined)state.input=mod.fixedInput
 state.output='';refresh()
 const ed=root.querySelector<HTMLTextAreaElement>('#oopEditor')
 if(ed){let start=0,end=state.editor.length,oldEnd=before.length;while(start<end&&start<oldEnd&&state.editor[start]===before[start])start++;while(end>start&&oldEnd>start&&state.editor[end-1]===before[oldEnd-1]){end--;oldEnd--}ed.focus({preventScroll:true});ed.setSelectionRange(start,end);ed.scrollTop=Math.max(0,(state.editor.slice(0,start).split('\n').length-2)*22)}
 return
 }
 case 'copy-programiz':{const el=root.querySelector<HTMLTextAreaElement>('#oopEditor');if(el){el.focus();el.select();void navigator.clipboard.writeText(el.value).then(()=>{b.textContent='Copied ✓'}).catch(()=>{b.textContent='Code selected — copy manually'})}return}
 case 'run':void run();return
 case 'toprun':if(state.mode==='Code'){void run();return}state.feedback='Correct sequence!';break
 default:return
 }
 refresh()
 if(b.dataset.oopAction==='prev'||b.dataset.oopAction==='next'||b.dataset.oopMode||b.dataset.oopAction?.startsWith('section-'))positionWorkspace()
 })
}



