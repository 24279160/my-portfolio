import assert from 'node:assert/strict'
import {groups,allTags,describe,shotCues} from '../src/motionTerms.js'
import {readFile} from 'node:fs/promises'
const img=await readFile('public/images/ActorStages.png')
assert.equal(img.subarray(1,4).toString(),'PNG')
const width=img.readUInt32BE(16),height=img.readUInt32BE(20)
assert.equal(width,3*height,'Three square poses are spaced evenly across the same image')
assert(height>=700,'Each pose should be sharp at double display density')
for(const en of [false,true]){
 const lang=en?1:0
 assert.equal(describe([],en),en?'Kneel':'跪下')
 assert.equal(shotCues(allTags,en).join(' → '),en?'Walk forward → Stop → Drop to one knee':'往前走 → 停步 → 單膝跪地')
 for(let n=0;n<8;n++){
   const ts=allTags.filter((k,i)=>n&(1<<i))
   const description=describe(ts,en)
   assert.equal(description,describe([...ts].reverse(),en))
   const cues=shotCues(ts,en)
   assert.deepEqual(cues,shotCues([...ts].reverse(),en))
   const missing=shotCues(allTags.filter(k=>!ts.includes(k)),en)
   assert.equal(missing.length+cues.length,3)
   for(const g of groups){
     assert.equal(description.includes(g[en?'en':'zh']),ts.includes(g.key))
     assert.equal(cues.includes(g.cue[lang]),ts.includes(g.key))
     assert.equal(missing.includes(g.cue[lang]),!ts.includes(g.key))
   }
 }
}
const source=await readFile('src/ActorLabs.jsx','utf8')
const recording=await readFile('src/ActorRecording.jsx','utf8')
assert(source.includes('/images/ActorStages.png')&&source.includes('ActorRecording.jsx'))
assert(recording.includes('mt-movie')&&/<(?:video|iframe)\b/.test(recording))
assert(!/mt-query|mt-proof|mt-submit|mt-grid|actor-label\.png|ActorCore-Kneel\.png/.test(source+recording))
console.log('PASS annotation, all eight tag combinations, bilingual cue order, three new poses and search recording')
