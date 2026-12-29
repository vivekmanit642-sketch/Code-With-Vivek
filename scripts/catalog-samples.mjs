import {createHash} from 'node:crypto'
import {experimentCatalog,createCanonicalProgram} from '../src/programs.ts'
import {programmingCatalog} from '../src/programming-chapters.ts'
import {dsaBattleEntries} from '../src/dsa-content.ts'
import {krCatalog} from '../src/kr-content.ts'
import {ppsSpecs} from '../src/pps-content.ts'
import {ppsLanguageSource} from '../src/pps-languages.ts'
import {oopSpecs} from '../src/oop-content.ts'

const languages=['C','C++','Java','Python']
export const jobs=new Map()
function add(language,source,input,title){
 if(typeof source!=='string'||!source.trim())return
 const key=createHash('sha256').update(JSON.stringify([language,source,input])).digest('hex')
 jobs.set(key,{language,source,input,title})
}
for(const language of languages){
 experimentCatalog.forEach((e,i)=>add(language,createCanonicalProgram(language,i),e.inputs.join('\n'),e.title))
 for(let ch=4;ch<=17;ch++)for(const e of programmingCatalog(ch))add(language,e.source(language,3),e.sample||(e.input?'Rahul':''),e.title)
 for(const e of dsaBattleEntries)add(language,e.programs[language],e.inputs.join('\n'),e.title)
 if(language==='C')for(const e of krCatalog)add(language,e.source(language,3),e.sample||(e.input?'Rahul':''),e.title)
 for(const e of ppsSpecs)add(language,language==='C'?e.source(language,3):ppsLanguageSource(e.lab+'-'+e.id,language,3,e.modification),e.sample||(e.input?'Rahul':''),e.title)
 if(language!=='C')for(const e of oopSpecs){
  add(language,e.source(language,3),e.input?'Rahul':'',e.title)
 }
}
