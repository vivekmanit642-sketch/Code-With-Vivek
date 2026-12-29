// Execute the exact reconstructed code; never report expected output as execution.
import type { ProgramLanguage } from './programs'
export type BattleExecution = { kind:'success'|'error'|'unavailable'; label:string; output:string }
type Request = { language:ProgramLanguage; canonical:string; fragments:string[]; input:string }
type LocalRunner = (language:ProgramLanguage,source:string,input:string)=>{kind:'success'|'error'|'unsupported';output:string}
const languageIds:Record<ProgramLanguage,number>={C:103,'C++':105,Python:109,Java:91}
export async function executeArrangedBattleCode(request:Request,localRun:LocalRunner,onlineFetch:typeof fetch=fetch):Promise<BattleExecution>{
  const source=request.fragments.join('')
  if(!source.trim()||source!==request.canonical)return {kind:'error',label:'Code arrangement mismatch',output:'The arranged code does not match the original program. No execution was attempted.'}
  try{
    const local=localRun(request.language,source,request.input)
    if(local.kind!=='unsupported')return {kind:local.kind,label:local.kind==='success'?'Program output · Browser runner':'Program error · Browser runner',output:local.output}
    const response=await onlineFetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true',{
      method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),
      body:JSON.stringify({language_id:languageIds[request.language],source_code:source,stdin:request.input,cpu_time_limit:2,wall_time_limit:5,memory_limit:128000,max_file_size:1024,enable_network:false})
    })
    const data=await response.json() as {status?:{description?:string};stdout?:string|null;stderr?:string|null;compile_output?:string|null;message?:string|null}
    if(!response.ok)throw new Error(data.message||'Compiler service request failed.')
    const status=data.status?.description||'Unknown compiler result'
    const ok=status==='Accepted'
    const output=[data.stdout?data.stdout:'',data.compile_output?'Compiler output:\n'+data.compile_output:'',data.stderr?'Error output:\n'+data.stderr:'',data.message||''].filter(Boolean).join('\n')
    return {kind:ok?'success':'error',label:ok?'Program output · Online compiler':status,output:output||(ok?'(No output)':'The compiler returned no additional details.')}
  }catch{
    return {kind:'unavailable',label:'Online compiler unavailable',output:'This program could not be executed. The arrangement and battle scores are saved for this round; no sample output is shown as a result.'}
  }
}
