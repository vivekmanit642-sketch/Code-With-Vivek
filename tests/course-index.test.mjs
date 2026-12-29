import test from 'node:test'
import assert from 'node:assert/strict'
import { courseIndex, activities, activityProgress, markActivity, problemMarkup, courseLocation, renderIndexTree } from '../src/course-index.ts'
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
test('six course groups include every existing practical with unique chapter/index routes',()=>{
 const courses=courseIndex()
 assert.equal(courses.length,6)
 assert.deepEqual(courses.map(c=>c.topics.flatMap(t=>t.items).length),[150,150,49,97,43,24])
 const items=courses.flatMap(c=>c.topics.flatMap(t=>t.items))
 assert.equal(new Set(items.map(i=>i.chapter+':'+i.index)).size,items.length)
 assert.ok(items.every(i=>i.title.trim()))
 assert.deepEqual(courses[3].languages,['C'])
 assert.deepEqual(courses[5].languages,['Java','C++','Python'])
})
test('completion is persistent, language-specific, chapter-specific and idempotent',()=>{
 storage.clear()
 markActivity(33,0,'C','Algorithm')
 markActivity(33,0,'C','Algorithm')
 assert.deepEqual(activityProgress(33,0,'C'),['Algorithm'])
 assert.deepEqual(activityProgress(33,0,'Java'),[])
 assert.deepEqual(activityProgress(3,0,'C'),[])
 for(const mode of activities)markActivity(33,0,'C',mode)
 assert.deepEqual(activityProgress(33,0,'C'),activities)
})
test('existing baseline progress migrates without false completion',()=>{
 storage.clear()
 localStorage.setItem('codeWithVivekProgress',JSON.stringify({completed:{C:{1:{algorithm:true,code:true}}}}))
 assert.deepEqual(activityProgress(1,0,'C'),['Algorithm','Code'])
 assert.deepEqual(activityProgress(2,0,'C'),[])
})
test('problem statement escapes source data and preserves multiline samples',()=>{
 const html=problemMarkup('<Hello>','Print & display','C','1\n2','<3>')
 assert.match(html,/Problem Statement/)
 assert.match(html,/&lt;Hello&gt;/)
 assert.match(html,/Print &amp; display/)
 assert.match(html,/<pre>1\n2<\/pre>/)
 assert.match(html,/&lt;3&gt;/)
})
test('workspace picker uses the same numbering as the home index',()=>{
 assert.deepEqual(courseLocation(1,0),{course:'Programming Fundamentals',topic:'Programming Basics',title:'Hello World',courseNumber:'1',topicNumber:'1.1',practicalNumber:'1.1.1'})
 const html=renderIndexTree('C')
 assert.equal((html.match(/data-course-practical=/g)||[]).length,513)
 assert.equal((html.match(/class="index-course /g)||[]).length,6)
 assert.doesNotMatch(html,/<details[^>]*\bopen(?:\s|=|>)/)
 assert.match(html,/data-course-practical="1:0:C"/)
 assert.match(html,/data-course-practical="2:0:Java"/)
 assert.equal(courseLocation(99,0),null)
})
