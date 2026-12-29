// Compile/run only the repository's canonical learning examples, using their exact sample input.
// Results are keyed by a SHA-256 of language, complete source and input; never by expected output.
import {mkdtemp,writeFile,readFile,rm,rename} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {jobs} from './catalog-samples.mjs'

const destination=resolve('src/verified-results.json')
let previous={}
try{previous=JSON.parse(await readFile(destination,'utf8')).results||{}}catch{}
const results={}
for(const key of jobs.keys())if(previous[key]?.kind==='success')results[key]=previous[key]
const pending=[...jobs].filter(([key])=>!results[key])
function run(command,args,cwd,input,timeout){
 return new Promise(resolve=>{
  let out='',err='',stopped=false,missing=false
  const child=spawn(command,args,{cwd,env:{PATH:process.env.PATH,HOME:cwd,LANG:'C.UTF-8',LC_ALL:'C.UTF-8'},stdio:['pipe','pipe','pipe']})
  const kill=()=>{stopped=true;child.kill('SIGKILL')}
  const timer=setTimeout(kill,timeout)
  child.stdout.on('data',b=>{out+=b;if(out.length>12000)kill()})
  child.stderr.on('data',b=>{err+=b;if(err.length>12000)kill()})
  child.stdin.on('error',()=>{})
  child.on('error',()=>{missing=true})
  child.on('close',code=>{clearTimeout(timer);resolve({code,out,err,stopped,missing})})
  child.stdin.end(input)
 })
}
async function verify(job){
 const dir=await mkdtemp(join(tmpdir(),'cwv-verify-'))
 try{
  const {language,source,input}=job
  let command,args,compilation
  if(language==='C'||language==='C++'){
   const file=language==='C'?'main.c':'main.cpp'
   await writeFile(join(dir,file),source)
   compilation=await run(language==='C'?'gcc':'g++',[language==='C'?'-std=gnu11':'-std=gnu++17','-O0','-w',file,'-o','main','-lm'],dir,'',20000)
   if(compilation.missing||compilation.stopped)return null
   if(compilation.code!==0)return {kind:'error',output:(compilation.err||compilation.out||'Compilation failed.').slice(0,1200)}
   command=join(dir,'main');args=[]
  }else if(language==='Java'){
   // Compile all classes and explicitly launch Main, even when helper classes precede it.
   await writeFile(join(dir,'Main.java'),source)
   compilation=await run('java',['-Xmx128m','-XX:ActiveProcessorCount=1','-m','jdk.compiler/com.sun.tools.javac.Main','Main.java'],dir,'',25000)
   if(compilation.missing||compilation.stopped)return null
   if(compilation.code!==0)return {kind:'error',output:(compilation.err||compilation.out||'Java compilation failed.').slice(0,1200)}
   command='java';args=['-Xmx128m','-XX:ActiveProcessorCount=1','-cp',dir,'Main']
  }else{
   await writeFile(join(dir,'main.py'),source)
   command='python3';args=['-I','main.py']
  }
  const result=await run(command,args,dir,input,language==='Java'?25000:5000)
  if(result.missing||result.stopped)return null
  if(result.code!==0)return {kind:'error',output:(result.err||result.out||'Program exited with status '+result.code).split(dir).join('.').slice(0,1200)}
  return {kind:'success',output:result.out+(result.err?'\nDiagnostic output:\n'+result.err:'')}
 }finally{await rm(dir,{recursive:true,force:true})}
}
const limit=Number(process.env.VERIFY_LIMIT||0)
const selected=limit>0?pending.slice(0,limit):pending
console.log('Catalog:',jobs.size,'unique exact samples;',selected.length,'to execute; concurrency',process.env.VERIFY_WORKERS||'8')
let done=0
const workers=Array.from({length:Number(process.env.VERIFY_WORKERS||8)},async()=>{
 while(selected.length){
  const [key,job]=selected.shift()
  try{const result=await verify(job);if(result)results[key]=result}catch(e){console.error(job.language,job.title,String(e))}
  if(++done%50===0)console.log('Executed',done)
 }
})
await Promise.all(workers)
const sorted=Object.fromEntries(Object.entries(results).sort(([a],[b])=>a.localeCompare(b)))
const document={version:1,results:sorted}
await writeFile(destination+'.tmp',JSON.stringify(document)+'\n')
await rename(destination+'.tmp',destination)
console.log('Stored',Object.keys(results).length,'of',jobs.size,'samples;',Object.values(results).filter(r=>r.kind==='success').length,'successful;',Object.values(results).filter(r=>r.kind==='error').length,'compiler/runtime errors')
