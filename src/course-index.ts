import { getProgressItem, setProgressItem, type ProgressKey } from './account-store.ts'
import { experimentCatalog, type ProgramLanguage } from './programs.ts'
import { programmingCatalog, programmingChapterNames } from './programming-chapters.ts'
import { dsaCatalog, dsaChapterNames, puDsaLabNames } from './dsa-content.ts'
import { krCatalog, krChapterNames } from './kr-content.ts'
import { ppsSpecs } from './pps-content.ts'
import { oopSpecs } from './oop-content.ts'

export const activities = ['Algorithm','Flowchart','Code','Line by Line','Notebook','Fill the Code'] as const
type Activity = typeof activities[number]
const storageKey='codeWithVivekActivityProgressV2'
type RecordMap=Record<string, Partial<Record<Activity,true>>>
type ReadProgress=(key:ProgressKey)=>string|null
function read(get:ReadProgress=getProgressItem):RecordMap {
 try { return JSON.parse(get(storageKey)||'{}') || {} } catch { return {} }
}
const key=(chapter:number,index:number,lang:ProgramLanguage)=>[chapter,index,lang].join(':')
function legacyProgress(get:ReadProgress){try{return JSON.parse(get('codeWithVivekProgress')||'{}').completed||{}}catch{return {}}}
function activityFromRecords(chapter:number,index:number,lang:ProgramLanguage,records:RecordMap,legacy:Record<string,any>){
 const recorded={...records[key(chapter,index,lang)]}
 if(chapter===1){
  const older=legacy?.[lang]?.[index+1]
  for(const mode of activities.slice(0,3))if(older?.[mode.toLowerCase()])recorded[mode]=true
 }
 return activities.filter(mode=>recorded[mode])
}
export function activityProgress(chapter:number,index:number,lang:ProgramLanguage,get:ReadProgress=getProgressItem){
 return activityFromRecords(chapter,index,lang,read(get),legacyProgress(get))
}
export function markActivity(chapter:number,index:number,lang:ProgramLanguage,mode:Activity){
 if(!activities.includes(mode))return
 const records=read(), id=key(chapter,index,lang)
 records[id]={...records[id],[mode]:true}
 try{setProgressItem(storageKey,JSON.stringify(records))}catch{}
}
export function markFillLevel(chapter:number,index:number,lang:ProgramLanguage,level:number){
 if(![1,2,3].includes(level))return
 let data:Record<string,Record<string,true>>={}
 try{data=JSON.parse(getProgressItem('codeWithVivekFillLevelsV1')||'{}')||{}}catch{}
 const id=key(chapter,index,lang)
 data[id]={...data[id],[level]:true}
 setProgressItem('codeWithVivekFillLevelsV1',JSON.stringify(data))
}
export function fillLevelCounts(language:ProgramLanguage,get:ReadProgress=getProgressItem){
 const counts=[0,0,0]
 let data:Record<string,Record<string,true>>={}
 try{data=JSON.parse(get('codeWithVivekFillLevelsV1')||'{}')||{}}catch{}
 for(const course of courseIndex())if(course.languages.includes(language))for(const topic of course.topics)for(const item of topic.items){
  const levels=data[key(item.chapter,item.index,language)]
  for(let i=1;i<=3;i++)if(levels?.[i]===true)counts[i-1]++
 }
 return counts
}
export type PracticalStatus='not-started'|'started'|'code'|'learning'
export function practicalStatus(completed:readonly Activity[]):PracticalStatus{
 if(activities.every(mode=>completed.includes(mode)))return 'learning'
 if(activities.slice(0,3).every(mode=>completed.includes(mode)))return 'code'
 return completed.length?'started':'not-started'
}
export const statusClass=(status:PracticalStatus)=>status==='learning'?'index-complete':status==='code'?'index-code-complete':status==='started'?'index-started':''
export const statusLabel=(status:PracticalStatus)=>status==='learning'?'Learning completed':status==='code'?'Code completed':status==='started'?'In progress':'Not started'
export const certificateMilestones=[50,100,150] as const
export function certificateProgress(language:ProgramLanguage,get:ReadProgress=getProgressItem){
 const stats={code:0,learning:0,total:0,silver:0,gold:0},records=read(get),legacy=legacyProgress(get)
 for(const course of courseIndex())if(course.languages.includes(language))for(const topic of course.topics)for(const item of topic.items){
  stats.total++
  const status=practicalStatus(activityFromRecords(item.chapter,item.index,language,records,legacy))
  if(status==='learning'||status==='code')stats.code++
  if(status==='learning')stats.learning++
 }
 stats.silver=certificateMilestones.filter(n=>stats.code>=n).length
 stats.gold=certificateMilestones.filter(n=>stats.learning>=n).length
 return stats
}
type Item={chapter:number;index:number;title:string}
type Topic={title:string;items:Item[]}
type Course={title:string;languages:ProgramLanguage[];topics:Topic[]}
const all:ProgramLanguage[]=['C','C++','Java','Python']
const items=(chapter:number,entries:{title:string}[])=>entries.map((e,index)=>({chapter,index,title:e.title}))
function grouped(chapter:number,entries:{title:string;lab:number}[],names:string[]):Topic[]{
 return names.map((name,i)=>({title:name,items:items(chapter,entries).filter(item=>entries[item.index].lab===i+1)})).filter(topic=>topic.items.length>0)
}
export function courseIndex():Course[]{
 return [
  {title:'Programming Fundamentals',languages:all,topics:[{title:'Programming Basics',items:items(1,experimentCatalog)},...programmingChapterNames.map((name,i)=>({title:name,items:items(i+4,programmingCatalog(i+4))}))]},
  {title:'Data Structures & Algorithms',languages:all,topics:dsaChapterNames.map((name,i)=>({title:name,items:items(i+18,dsaCatalog(i+1))}))},
  {title:'Parul University DSA Practical Lab',languages:all,topics:puDsaLabNames.map((name,i)=>({title:name,items:items(i+34,dsaCatalog(i+16))}))},
  {title:'Dennis Ritchie Programming Lab',languages:['C'],topics:grouped(33,krCatalog,krChapterNames)},
  {title:'Basic Code Practical Lab',languages:all,topics:grouped(3,ppsSpecs,Array.from({length:7},(_,i)=>'Practical Set '+(i+1)))},
  {title:'OOP Practical Lab',languages:['Java','C++','Python'],topics:grouped(2,oopSpecs,Array.from({length:10},(_,i)=>'Lab '+(i+1)))}
 ]
}
export const esc=(s:string)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
export function problemMarkup(title:string,concept:string,lang:string,input?:string,expected?:string){
 const clean=concept.replace(/\s*· Independent example inspired by K&R \(2nd edition\)\.?/g,'').trim()
 return '<section class="lesson-problem" aria-label="Problem statement"><strong>Problem Statement</strong><p>'+esc('Write a '+lang+' program for '+title.replace(/[.!?]+$/,'')+'. '+clean)+'</p>'+((input||expected!==undefined&&expected!=='')?'<details><summary>Sample input &amp; expected output</summary>'+(input?'<div><b>Sample input</b><pre>'+esc(input)+'</pre></div>':'<p>No external input required for this sample.</p>')+(expected!==undefined&&expected!==''?'<div><b>Expected output</b><pre>'+esc(expected)+'</pre></div>':'')+'</details>':'')+'</section>'
}
export function positionWorkspace(){
 requestAnimationFrame(()=>{
  const anchor=document.querySelector<HTMLElement>('#oopLabRoot .oop-tabs, .battle-live .battle-heading')
  if(!anchor)return
  const topbar=document.querySelector<HTMLElement>('.professional-topbar')
  const offset=(topbar?.getBoundingClientRect().height||56)+7
  window.scrollTo({top:Math.max(0,window.scrollY+anchor.getBoundingClientRect().top-offset),behavior:'instant' as ScrollBehavior})
 })
}

/** The same numbered hierarchy is used by Home and the workspace chooser. */
export function courseLocation(chapter:number,index:number){
 for(const [c,course] of courseIndex().entries()) for(const [t,topic] of course.topics.entries()){
  const i=topic.items.findIndex(item=>item.chapter===chapter&&item.index===index)
  if(i>=0)return {course:course.title,topic:topic.title,title:topic.items[i].title,courseNumber:String(c+1),topicNumber:(c+1)+'.'+(t+1),practicalNumber:(c+1)+'.'+(t+1)+'.'+(i+1)}
 }
 return null
}
let indexTreeSequence=0
export function renderIndexTree(language:ProgramLanguage){
 const group=++indexTreeSequence
 const records=read(),legacy=legacyProgress(getProgressItem)
 const aggregateClass=(code:number,learn:number,total:number)=>learn===total&&total>0?'index-complete':code===total&&total>0?'index-code-complete':''
 const counts=(code:number,learn:number,total:number)=>'<small class="index-counts"><span class="index-count-code">Code '+code+'/'+total+'</span><span class="index-count-learn">Learn '+learn+'/'+total+'</span></small>'
 return courseIndex().map((course,c)=>{
  const lang=course.languages.includes(language)?language:course.languages[0]
  const topics=course.topics.map((topic,t)=>{
   const completions=topic.items.map(item=>activityFromRecords(item.chapter,item.index,lang,records,legacy))
   const statuses=completions.map(practicalStatus)
   const learn=statuses.filter(status=>status==='learning').length
   const code=statuses.filter(status=>status==='learning'||status==='code').length
   const rows=topic.items.map((item,i)=>'<button type="button" class="index-practical '+statusClass(statuses[i])+'" data-course-practical="'+item.chapter+':'+item.index+':'+lang+'"><span class="index-number">'+(c+1)+'.'+(t+1)+'.'+(i+1)+'</span><span>'+esc(item.title)+'</span><small aria-label="'+statusLabel(statuses[i])+': '+completions[i].length+' of '+activities.length+' activities complete">'+(statuses[i]==='learning'?'✓ 6/6':statuses[i]==='code'?'✓ '+completions[i].length+'/6':completions[i].length+'/6')+'</small></button>').join('')
   const total=topic.items.length
   return {code,learn,total,html:'<details name="cw-topic-'+group+'" class="index-topic '+aggregateClass(code,learn,total)+'"><summary><span class="index-number">'+(c+1)+'.'+(t+1)+'</span><span>'+esc(topic.title)+'</span>'+counts(code,learn,total)+'</summary><div class="index-practicals">'+rows+'</div></details>'}
  })
  const code=topics.reduce((sum,t)=>sum+t.code,0),learn=topics.reduce((sum,t)=>sum+t.learn,0),total=topics.reduce((sum,t)=>sum+t.total,0)
  return '<details name="cw-course-'+group+'" class="index-course '+aggregateClass(code,learn,total)+'"><summary><span class="index-number">'+(c+1)+'</span><span>'+esc(course.title)+'<small class="index-course-language">'+lang+' · '+topics.length+' topics</small></span>'+counts(code,learn,total)+'</summary><div class="index-topics">'+topics.map(t=>t.html).join('')+'</div></details>'
 }).join('')
}
