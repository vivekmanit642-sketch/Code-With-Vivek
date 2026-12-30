// Only authenticated Firebase UID scopes can access account data. Guest keys stay intact.
export const progressKeys=['codeWithVivekProgress','codeWithVivekActivityProgressV2','codeWithVivekLastPractical','codeWithVivekLastBattle','codeWithVivekFillLevelsV1'] as const
export type ProgressKey=typeof progressKeys[number]
export type Entry={value:string;at:number}
export type Snapshot=Partial<Record<ProgressKey,Entry>>
let uid:string|null=null
let memory:Snapshot={}
let durable=true
export const accountScope=()=>uid
const storageName=(id:string)=>'cwvAccountV1:'+id
const parse=(value:string|undefined|null,fallback:unknown={})=>{try{return JSON.parse(value||'null')??fallback}catch{return fallback}}
const obj=(value:unknown):Record<string,any>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,any>:{}
export function sanitizeSnapshot(value:unknown):Snapshot{
 const result:Snapshot={}
 for(const key of progressKeys){
  const entry=obj(obj(value)[key])
  if(typeof entry.value==='string'&&entry.value.length<=700000&&Number.isFinite(entry.at)&&entry.at>=0){
   try{JSON.parse(entry.value);result[key]={value:entry.value,at:entry.at}}catch{}
  }
 }
 return result
}
export function activateAccount(id:string|null){
 uid=id;memory={};durable=true
 if(id)try{memory=sanitizeSnapshot(parse(localStorage.getItem(storageName(id))))}catch{durable=false}
}
export function getProgressItem(key:ProgressKey):string|null{
 if(uid)return memory[key]?.value??null
 try{return localStorage.getItem(key)}catch{return null}
}
function persist(){
 if(!uid)return
 try{localStorage.setItem(storageName(uid),JSON.stringify(memory));durable=true}catch{durable=false}
}
function signals(){
 if(typeof window!=='undefined')window.dispatchEvent(new Event('cwv-progress-changed'))
}
export function setProgressItem(key:ProgressKey,value:string){
 if(!uid){try{localStorage.setItem(key,value)}catch{};return}
 if(memory[key]?.value===value)return
 memory=mergeSnapshots(memory,{[key]:{value,at:Math.max(Date.now(),(memory[key]?.at||0)+1)}})
 persist();signals()
}
export const localCacheAvailable=()=>durable
export function clearSyncedAccountCache(){
 if(!uid)return
 try{localStorage.removeItem(storageName(uid))}catch{}
}
export function localSnapshot():Snapshot{return sanitizeSnapshot(memory)}
export function guestSnapshot():Snapshot{
 const guest:Snapshot={}
 for(const key of progressKeys)try{
  const value=localStorage.getItem(key);if(value)guest[key]={value,at:0}
 }catch{}
 return sanitizeSnapshot(guest)
}
// Union completion flags (never delete previously earned progress), and select
// most recently edited profile/settings and last activity. No account identity is imported.
function unionFlags(a:unknown,b:unknown,depth:number):Record<string,any>{
 const out:Record<string,any>={}
 for(const source of [obj(a),obj(b)])for(const [key,value] of Object.entries(source)){
  if(['__proto__','prototype','constructor'].includes(key))continue
  if(depth===1){if(value===true)out[key]=true}
  else out[key]=unionFlags(out[key],value,depth-1)
 }
 return out
}
export function mergeSnapshots(left:Snapshot,right:Snapshot):Snapshot{
 const a=sanitizeSnapshot(left),b=sanitizeSnapshot(right),result:Snapshot={}
 for(const key of progressKeys){
  const l=a[key],r=b[key]
  if(!l||!r){if(l||r)result[key]=l||r;continue}
  const recent=l.at>r.at?l:r
  if(key==='codeWithVivekActivityProgressV2'||key==='codeWithVivekFillLevelsV1'){
   result[key]={value:JSON.stringify(unionFlags(parse(l.value),parse(r.value),2)),at:Math.max(l.at,r.at)}
  }else if(key==='codeWithVivekProgress'){
   const lv=obj(parse(l.value)),rv=obj(parse(r.value)),current=obj(parse(recent.value)),xp:Record<string,number>={}
   for(const lang of ['C','C++','Java','Python'])xp[lang]=Math.max(Number(lv.xp?.[lang])||0,Number(rv.xp?.[lang])||0)
   result[key]={value:JSON.stringify({...current,completed:unionFlags(lv.completed,rv.completed,3),xp}),at:Math.max(l.at,r.at)}
  }else result[key]=recent
 }
 return result
}
export function applySnapshot(incoming:Snapshot){
 if(!uid)return
 memory=mergeSnapshots(memory,incoming)
 persist()
}
export function importGuestProgress(){
 if(!uid)return false
 const guest=guestSnapshot()
 // Deliberately exclude the guest's personal profile, battle details and last practical.
 delete guest.codeWithVivekLastBattle;delete guest.codeWithVivekLastPractical
 const old=guest.codeWithVivekProgress
 if(old){const data=obj(parse(old.value));guest.codeWithVivekProgress={value:JSON.stringify({completed:data.completed||{},xp:data.xp||{}}),at:0}}
 memory=mergeSnapshots(guest,memory);persist();signals();return true
}
