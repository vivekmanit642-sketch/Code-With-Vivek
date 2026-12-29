// Execute the exact reconstructed code; never report expected output as execution.
import type { ProgramLanguage } from './programs'
import verified from './verified-results.json' with { type: 'json' }
export type BattleExecution = { kind:'success'|'verified'|'error'|'unavailable'; label:string; output:string; retryable?:boolean; detail?:string }
type Request = { language:ProgramLanguage; canonical:string; fragments:string[]; input:string }
type VerifiedSample={kind:'success'|'error';output:string}
const cachedSamples:Record<string,VerifiedSample>=verified.results as Record<string,VerifiedSample>
export async function findVerifiedSample(language:ProgramLanguage,source:string,input:string):Promise<VerifiedSample|undefined>{
  const bytes=new TextEncoder().encode(JSON.stringify([language,source,input]))
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  const key=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')
  return cachedSamples[key]
}
function verifiedResult(sample:VerifiedSample,detail?:string):BattleExecution{
  return {kind:sample.kind==='success'?'verified':'error',label:sample.kind==='success'?'Verified sample run':'Verified compiler / runtime error',output:sample.output,retryable:true,detail:detail||'Exact code and sample input were executed using the language runtime when preparing this website. This is a saved result, not a live run.'}
}
type LocalRunner = (language:ProgramLanguage,source:string,input:string)=>{kind:'success'|'error'|'unsupported';output:string}
const languageIds:Record<ProgramLanguage,number>={C:103,'C++':105,Python:109,Java:91}
export async function executeArrangedBattleCode(request:Request,localRun:LocalRunner,onlineFetch:typeof fetch=fetch,preferLive=false):Promise<BattleExecution>{
  const source=request.fragments.join('')
  if(!source.trim()||source!==request.canonical)return {kind:'error',label:'Code arrangement mismatch',output:'The arranged code does not match the original program. No execution was attempted.'}
  let cached:VerifiedSample|undefined
  try{cached=await findVerifiedSample(request.language,source,request.input)}catch{/* Hashing unavailable: use live execution. */}
  try{
    const local=localRun(request.language,source,request.input)
    // A real compiler result takes precedence over a partial interpreter when they disagree.
    if(local.kind==='success'&&(!cached||(cached.kind==='success'&&cached.output.trimEnd()===local.output.trimEnd())))return {kind:'success',label:'Program output · Browser runner',output:local.output}
    if(cached&&!preferLive)return verifiedResult(cached)
    const endpoint='https://ce.judge0.com/submissions'
    const body=JSON.stringify({language_id:languageIds[request.language],source_code:source,stdin:request.input,cpu_time_limit:2,wall_time_limit:5,memory_limit:128000,max_file_size:1024,enable_network:false})
    const signal=AbortSignal.timeout(25000)
    type Result={token?:string;status?:{id?:number;description?:string};stdout?:string|null;stderr?:string|null;compile_output?:string|null;message?:string|null}
    const submit=async(wait:boolean)=>{
      const response=await onlineFetch(endpoint+'?base64_encoded=false&wait='+wait,{method:'POST',headers:{'Content-Type':'application/json'},signal,body})
      return {ok:response.ok,data:await response.json() as Result}
    }
    let {ok,data}=await submit(true)
    // Some Judge0 installations disable synchronous submissions.
    if(!ok&&/wait/i.test(JSON.stringify(data))){({ok,data}=await submit(false))}
    if(!ok)throw new Error('Compiler service request failed.')
    if(data.token&&(!data.status||[1,2].includes(data.status.id??0))){
      const token=data.token
      for(let i=0;i<16;i++){
        if(i)await new Promise(resolve=>setTimeout(resolve,1000))
        const response=await onlineFetch(endpoint+'/'+encodeURIComponent(token)+'?base64_encoded=false',{signal})
        if(!response.ok)throw new Error('Compiler status unavailable.')
        data=await response.json() as Result
        if(data.status&&!([1,2].includes(data.status.id??0)))break
      }
      if(!data.status||[1,2].includes(data.status.id??0))throw new Error('Compiler timed out.')
    }
    const status=data.status?.description||'Unknown compiler result'
    const accepted=status==='Accepted'
    const output=[data.stdout?data.stdout:'',data.compile_output?'Compiler output:\n'+data.compile_output:'',data.stderr?'Error output:\n'+data.stderr:'',data.message||''].filter(Boolean).join('\n')
    return {kind:accepted?'success':'error',label:accepted?'Program output · Online compiler':status,output:output||(accepted?'(No output)':'The compiler returned no additional details.')}
  }catch{
    if(cached)return verifiedResult(cached,'Live compiler unavailable. Showing the saved result from an actual previous execution of this exact code and sample input.')
    return {kind:'unavailable',label:'Online compiler unavailable',output:'This program could not be executed. The arrangement and battle scores are saved for this round; no sample output is shown as a result.'}
  }
}
