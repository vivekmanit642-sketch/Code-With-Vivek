import test from 'node:test'
import assert from 'node:assert/strict'
import {tokenize,blanks,characters,reconstruct,nextPending,completedRows,acceptToken} from '../src/learn-model.js'
import {runLocalProgram} from '../src/local-runner.ts'
import {executeArrangedBattleCode} from '../src/battle-runner.ts'
import {experimentCatalog,createCanonicalProgram,codeBlocksFor} from '../src/programs.ts'
import {oopSpecs} from '../src/oop-content.ts'
import {ppsSpecs} from '../src/pps-content.ts'
import {ppsLanguageSource} from '../src/pps-languages.ts'
import {krCatalog} from '../src/kr-content.ts'
import {programmingCatalog} from '../src/programming-chapters.ts'
import {dsaCatalog} from '../src/dsa-content.ts'

const languages=['C','C++','Java','Python']
test('Every catalog source round-trips at all three difficulty levels',()=>{
 let count=0
 function verify(source,lang){
  assert.ok(source.trim())
  const lines=tokenize(source,lang),tokens=lines.flat().filter(t=>!t.space)
  let last=0
  for(const level of [1,2,3]){
    const mask=blanks(lines,level)
    assert.ok(mask.size>=last)
    last=mask.size
    const values=Object.fromEntries(tokens.filter(t=>mask.has(t.id)).map(t=>[t.id,t.text]))
    assert.equal(reconstruct(lines,mask,values),source.replace(/\r\n/g,'\n'))
    if(level===3)assert.equal(mask.size,tokens.length)
  }
  // Battle fragments must preserve every source character, including whitespace.
  for(const difficulty of ['Easy','Medium','Hard'])assert.equal(codeBlocksFor(source,difficulty).map(b=>b.source).join(''),source)
  count++
 }
 for(const lang of languages){
  experimentCatalog.forEach((_,i)=>verify(createCanonicalProgram(lang,i),lang))
  ppsSpecs.forEach(s=>verify(lang==='C'?s.source(lang,3):ppsLanguageSource(s.lab+'-'+s.id,lang,3,s.modification),lang))
  for(let ch=4;ch<=17;ch++)programmingCatalog(ch).forEach(s=>verify(s.source(lang,3),lang))
  for(let ch=1;ch<=28;ch++)dsaCatalog(ch).forEach(s=>verify(s.source(lang,3),lang))
 }
 for(const lang of ['C++','Java','Python'])oopSpecs.forEach(s=>verify(s.source(lang,3),lang))
 krCatalog.forEach(s=>verify(s.source('C',3),'C'))
 assert.ok(count>1000)
 console.log('Verified '+count+' program/language combinations across all levels')
})
test('Letter feedback, including single letters, wrong positions and symbols',()=>{
 assert.deepEqual(characters('a','a'),[{char:'a',correct:true}])
 assert.deepEqual(characters('b','a'),[{char:'b',correct:false}])
 assert.deepEqual(characters('prx','print').map(c=>c.correct),[true,true,false])
 assert.deepEqual(characters('=','='),[{char:'=',correct:true}])
 assert.deepEqual(characters('a!','a').map(c=>c.correct),[true,false])
})
test('Next box skips solved entries and cycles',()=>{
 const tokens=[{id:'a',text:'a'},{id:'b',text:'b'},{id:'c',text:'c'}]
 assert.equal(nextPending(tokens,{b:'b'},'a'),'c')
 assert.equal(nextPending(tokens,{b:'b'},'c'),'a')
 assert.equal(nextPending(tokens,{a:'a',b:'b',c:'c'},'a'),'')
})
test('Local runner produces genuine output and memory trace in four languages',()=>{
 for(const lang of languages){
  const frames=[]
  const result=runLocalProgram(lang,createCanonicalProgram(lang,4),'12\n8',frame=>frames.push(frame))
  assert.equal(result.kind,'success',lang)
  assert.equal(result.output.trim(),'20',lang)
  assert.ok(frames.some(f=>Object.values(f.after).includes(20)),lang)
 }
})
test('Whitespace, indentation, escaped strings and operators remain unchanged',()=>{
 const source='    print("a\\n b", end="")\n\tvalue += 1\n\n# comment'
 const tokens=tokenize(source,'Python'),mask=blanks(tokens,3)
 assert.equal(reconstruct(tokens,mask,Object.fromEntries(tokens.flat().map(t=>[t.id,t.text]))),source)
})

test('Rows turn green only after every blank in that row is solved, and the whole source turns green after completion',()=>{
 const lines=tokenize('header\n    a = b\n    c = d\n\nend','Python')
 const targets=[lines[1][1],lines[1][5],lines[2][1]]
 const mask=new Set(targets.map(t=>t.id))
 const solved={}
 assert.deepEqual(completedRows(lines,mask,solved),[false,false,false,false,false])
 solved[targets[0].id]=true
 assert.equal(completedRows(lines,mask,solved)[1],false)
 solved[targets[1].id]=true
 assert.deepEqual(completedRows(lines,mask,solved),[false,true,false,false,false])
 solved[targets[2].id]=true
 assert.deepEqual(completedRows(lines,mask,solved),[true,true,true,false,true])
 assert.deepEqual(completedRows(lines,mask,{}),[false,false,false,false,false])
})

test('An exact blank is accepted and the next blank selected in the same call',()=>{
 const tokens=[{id:'a',text:'int'},{id:'b',text:'main'},{id:'c',text:'('}]
 const puzzle={active:'a',values:{},solved:{}}
 assert.equal(acceptToken(tokens,puzzle,'a','in'),false)
 assert.equal(puzzle.active,'a')
 assert.equal(acceptToken(tokens,puzzle,'a','int'),true)
 assert.equal(puzzle.solved.a,true)
 assert.equal(puzzle.active,'b')
 assert.equal(acceptToken(tokens,puzzle,'a','int'),false)
 assert.equal(acceptToken(tokens,puzzle,'b','main'),true)
 assert.equal(puzzle.active,'c')
 assert.equal(acceptToken(tokens,puzzle,'c','('),true)
 assert.equal(puzzle.active,'')
})
test('Battle executes the exact arrangement with sample input, in each of the four languages',async()=>{
 for(const language of languages){
  const canonical=createCanonicalProgram(language,4)
  const fragments=codeBlocksFor(canonical,'Easy').map(b=>b.source)
  const result=await executeArrangedBattleCode({language,canonical,fragments,input:'12\n8'},runLocalProgram,async()=>{throw Error('Unexpected online request')})
  assert.equal(result.kind,'success',language)
  assert.equal(result.output.trim(),'20',language)
 }
})
test('Battle rejects mismatched source, sends actual source to compiler, and reports compiler errors honestly',async()=>{
 const req={language:'Python',canonical:'print(3)',fragments:['print(3)'],input:''}
 const unsupported=()=>({kind:'unsupported',output:''})
 let called=0
 const mismatch=await executeArrangedBattleCode({...req,fragments:['print(4)']},()=>{called++;return unsupported()})
 assert.equal(mismatch.kind,'error');assert.equal(called,0)
 const online=await executeArrangedBattleCode(req,unsupported,async(_url,options)=>{
  const payload=JSON.parse(options.body);assert.equal(payload.source_code,req.canonical);assert.equal(payload.enable_network,false);assert.equal(payload.stdin,'')
  return {ok:true,json:async()=>({status:{description:'Accepted'},stdout:'3\n'})}
 })
 assert.equal(online.kind,'success');assert.equal(online.output,'3\n')
 const error=await executeArrangedBattleCode(req,unsupported,async()=>({ok:true,json:async()=>({status:{description:'Compilation Error'},compile_output:'syntax error'})}))
 assert.equal(error.kind,'error');assert.match(error.output,/syntax error/)
 const offline=await executeArrangedBattleCode(req,unsupported,async()=>{throw Error('offline')})
 assert.equal(offline.kind,'unavailable');assert.doesNotMatch(offline.output,/^3$/)
})

test('Android keyboard whitespace accepted only outside exact tokens',async()=>{
 const {normalizeTokenInput}=await import('../src/learn-model.js')
 assert.equal(normalizeTokenInput('string ','string'),'string')
 assert.equal(normalizeTokenInput('strin','string'),null)
 assert.equal(normalizeTokenInput('"a b" ','"a b"'),'"a b"')
 assert.equal(normalizeTokenInput('"a  b"','"a b"'),null)
})
test('DSA constant-time example actually runs in browser, with a cast and increment',()=>{
 const code='#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void) {\n int n=5;\n int steps=0;\n steps++;\n printf("%d\\n",(int)(steps));\n return 0;\n}'
 const result=runLocalProgram('C',code,'')
 assert.equal(result.kind,'success');assert.equal(result.output.trim(),'1')
})
test('Battle polls asynchronous compiler submissions if wait is forbidden',async()=>{
 const calls=[]
 const req={language:'Python',canonical:'print(3)',fragments:['print(3)'],input:''}
 const result=await executeArrangedBattleCode(req,()=>({kind:'unsupported',output:''}),async(url)=>{
  calls.push(url)
  if(calls.length===1)return {ok:false,json:async()=>({message:'wait not allowed'})}
  if(calls.length===2)return {ok:true,json:async()=>({token:'test-token'})}
  return {ok:true,json:async()=>({status:{id:3,description:'Accepted'},stdout:'3\n'})}
 })
 assert.equal(result.kind,'success');assert.equal(result.output,'3\n');assert.equal(calls.length,3)
})

test('Actual catalog constant-time exercise executes in all four languages',()=>{
 for(const language of languages){
  const example=dsaCatalog(1)[0]
  const result=runLocalProgram(language,example.source(language,3),'')
  assert.equal(result.kind,'success',language+': '+result.output)
  assert.equal(result.output.trim(),'1',language)
 }
})

test('Every Battle catalog case has a genuine successful compiler-run record for its exact source and input',async()=>{
 const {jobs}=await import('../scripts/catalog-samples.mjs')
 const {findVerifiedSample}=await import('../src/battle-runner.ts')
 assert.ok(jobs.size>1300)
 for(const {language,source,input,title} of jobs.values()){
  const sample=await findVerifiedSample(language,source,input)
  assert.equal(sample?.kind,'success',language+': '+title)
  assert.equal(typeof sample.output,'string')
 }
})
test('Complex DSA code receives verified output in every language without online compiler access',async()=>{
 const {dsaBattleEntries}=await import('../src/dsa-content.ts')
 const exercise=dsaBattleEntries[1]
 for(const language of languages){
  const canonical=exercise.programs[language],input=exercise.inputs.join('\n')
  const request={language,canonical,fragments:codeBlocksFor(canonical,'Medium').map(b=>b.source),input}
  const unsupported=()=>({kind:'unsupported',output:''})
  let online=0
  const blocked=async()=>{online++;throw new Error('offline')}
  const result=await executeArrangedBattleCode(request,unsupported,blocked)
  assert.equal(result.kind,'verified');assert.equal(result.output.trim(),'5');assert.equal(online,0)
  assert.match(result.detail,/not a live run/)
  const retry=await executeArrangedBattleCode(request,unsupported,blocked,true)
  assert.equal(retry.kind,'verified');assert.equal(online,1);assert.match(retry.detail,/Live compiler unavailable/)
  const changed=canonical+'\n// changed'
  const miss=await executeArrangedBattleCode({...request,canonical:changed,fragments:[changed]},unsupported,blocked)
  assert.equal(miss.kind,'unavailable')
  const differentInput=await executeArrangedBattleCode({...request,input:'unverified input'},unsupported,blocked)
  assert.equal(differentInput.kind,'unavailable')
 }
})

test('Level 1 has exactly one shuffled answer per actual blank, including duplicates',async()=>{
 const {choiceBank,chooseAnswer}=await import('../src/learn-model.js')
 const tokens=[{id:'0:0',text:'int'},{id:'0:2',text:'main'},{id:'1:0',text:'int'}]
 const puzzle={active:'0:0',values:{},solved:{}}
 const cards=choiceBank(tokens,puzzle,()=>0)
 assert.deepEqual(cards.map(t=>t.text).sort(),['int','int','main'])
 assert.notDeepEqual(cards.map(t=>t.id),tokens.map(t=>t.id))
 assert.deepEqual(choiceBank(tokens,puzzle,()=>.9).map(t=>t.id),cards.map(t=>t.id))
 assert.equal(chooseAnswer(tokens,puzzle,'0:2'),null)
 assert.equal(choiceBank(tokens,puzzle).length,3)
 // The two identical words can be used interchangeably without consuming the wrong occurrence.
 const first=chooseAnswer(tokens,puzzle,'1:0')
 assert.equal(first.id,'0:0');assert.equal(acceptToken(tokens,puzzle,first.id,first.text),true)
 assert.equal(puzzle.active,'0:2');assert.equal(choiceBank(tokens,puzzle).length,2)
 const second=chooseAnswer(tokens,puzzle,'0:2')
 assert.equal(acceptToken(tokens,puzzle,second.id,second.text),true)
 const last=chooseAnswer(tokens,puzzle,'0:0')
 assert.equal(acceptToken(tokens,puzzle,last.id,last.text),true)
 assert.equal(choiceBank(tokens,puzzle).length,0)
 assert.equal(puzzle.active,'')
})
