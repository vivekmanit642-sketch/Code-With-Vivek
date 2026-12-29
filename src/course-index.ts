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
function read():RecordMap {
 try { return JSON.parse(localStorage.getItem(storageKey)||'{}') || {} } catch { return {} }
}
const key=(chapter:number,index:number,lang:ProgramLanguage)=>[chapter,index,lang].join(':')
export function activityProgress(chapter:number,index:number,lang:ProgramLanguage){
 const recorded={...read()[key(chapter,index,lang)]}
 if(chapter===1)try{
  const older=JSON.parse(localStorage.getItem('codeWithVivekProgress')||'{}').completed?.[lang]?.[index+1]
  for(const mode of activities.slice(0,3))if(older?.[mode.toLowerCase()])recorded[mode]=true
 }catch{}
 return activities.filter(mode=>recorded[mode])
}
export function markActivity(chapter:number,index:number,lang:ProgramLanguage,mode:Activity){
 if(!activities.includes(mode))return
 const records=read(), id=key(chapter,index,lang)
 records[id]={...records[id],[mode]:true}
 try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{}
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
export function renderIndexTree(language:ProgramLanguage){
 return courseIndex().map((course,c)=>{
  const lang=course.languages.includes(language)?language:course.languages[0]
  const topics=course.topics.map((topic,t)=>{
   const statuses=topic.items.map(item=>activityProgress(item.chapter,item.index,lang).length)
   const count=statuses.filter(n=>n===activities.length).length
   const rows=topic.items.map((item,i)=>'<button type="button" class="index-practical '+(statuses[i]===activities.length?'index-complete':statuses[i]?'index-started':'')+'" data-course-practical="'+item.chapter+':'+item.index+':'+lang+'"><span class="index-number">'+(c+1)+'.'+(t+1)+'.'+(i+1)+'</span><span>'+esc(item.title)+'</span><small aria-label="'+statuses[i]+' of '+activities.length+' activities complete">'+(statuses[i]===activities.length?'✓':statuses[i]+'/'+activities.length)+'</small></button>').join('')
   return {count,total:topic.items.length,html:'<details class="index-topic '+(count===topic.items.length?'index-complete':'')+'"><summary><span class="index-number">'+(c+1)+'.'+(t+1)+'</span><span>'+esc(topic.title)+'</span><small>'+count+'/'+topic.items.length+'</small></summary><div class="index-practicals">'+rows+'</div></details>'}
  })
  const count=topics.reduce((sum,t)=>sum+t.count,0),total=topics.reduce((sum,t)=>sum+t.total,0)
  return '<details class="index-course '+(count===total?'index-complete':'')+'"><summary><span class="index-number">'+(c+1)+'</span><span>'+esc(course.title)+'<small class="index-course-language">'+lang+' · '+topics.length+' topics</small></span><small>'+count+'/'+total+'</small></summary><div class="index-topics">'+topics.map(t=>t.html).join('')+'</div></details>'
 }).join('')
}
