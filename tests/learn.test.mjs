import test from 'node:test'
import assert from 'node:assert/strict'
import {tokenize,blanks,characters,reconstruct,nextPending,completedRows} from '../src/learn-model.js'
import {runLocalProgram} from '../src/local-runner.ts'
import {experimentCatalog,createCanonicalProgram} from '../src/programs.ts'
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
