import {strict as assert} from 'node:assert'
import {choices,participants} from '../src/xr-stages.js'
import {readFile,readdir,stat} from 'node:fs/promises'
import {notes,noteTopics,matchNote,topicLabel} from '../src/noteCatalog.js'
import {pages,identify,basePage,localeKey} from '../src/pages.js'

const documents=new Map(), images=new Set()
const count={actor:9,store:7,xr:6,job:7,bus:8}
const phone='tel:+886903832322'
let links=0
assert.equal(pages.bus?.path,'/bus-plus/')
for(const [id,{path,title}] of Object.entries(pages)){
 const raw=await readFile('dist'+path+'index.html','utf8')
 assert.equal(identify(path),id)
 assert(raw.includes('data-page="'+id+'"'))
 assert(raw.includes('<title>'+title.replaceAll('&','&amp;')+'</title>'),id)
 assert(!/googleusercontent|file:\/\/|\/Users\/|\/tmp\/|編輯備註|選材備註|\.xlsx|當前版本|未審稿|V20\.11|搜尋成功率顯著提升|下載CV|內部檢查/.test(raw),id)
 if(basePage(id)!=='prd')assert(!raw.includes('草稿'),id+' contains draft text')
 assert(!/私人編輯稿|後續選題庫|僅保留私人題目|工作反思素材|首批五篇|公開意願尚未確認/.test(raw),id+' contains private planning notes')
 assert(!/工作文件/.test(raw),id+' shows a retired label')
 assert(!/\bhover\s+me\b/i.test(raw),id+' shows a hover prompt')
 const ids=[...raw.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,id+' duplicate IDs')
 assert.equal(raw.match(/<h1[ >]/g)?.length,1,id+' heading')
 const base=basePage(id),english=id.startsWith('en')
 if(count[base])assert.equal(raw.match(/<section\b/g)?.length,count[base],id+' sections')
 const alt=pages[localeKey(id,!english)].path
 assert(raw.includes('href="'+alt+'"'),id+' language switch to '+alt)
 assert(raw.includes('<html lang="'+(english?'en':'zh-Hant-TW')+'"'),id+' html language')
 const article=raw.match(/<main[\s\S]*?<\/main>/)?.[0]
 assert(article,id+' main')
 if(english){
  const nonEnglish=article.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'').match(/[一-鿿]+/g)
  assert(!nonEnglish,id+' untranslated content '+nonEnglish?.slice(0,8))
 }
 const pageImages=new Set()
 for(const [tag] of raw.matchAll(/<img [^>]*>/g)){
  const file=tag.match(/\ssrc="([^"]+)"/)?.[1]
  assert(file?.startsWith('/images/')&&tag.includes('alt="'),id+' invalid image '+tag)
  pageImages.add(file)
  images.add(file)
 }
 documents.set(path,{raw,ids,pageImages})
}
for(const [path,{raw}] of documents){
 for(const m of raw.matchAll(/<a [^>]*href="([^"]+)"/g)){
  const url=new URL(m[1],'https://preview.invalid'+path)
  if(url.hostname!=='preview.invalid'){
   assert(['https:','mailto:'].includes(url.protocol)||m[1]===phone,'Unexpected link '+m[1])
   continue
  }
  const target=documents.get(url.pathname)
  assert(target,'Missing page '+m[1])
  if(url.hash)assert(target.ids.includes(url.hash.slice(1)),'Missing anchor '+m[1])
  links++
 }
}
const page=id=>documents.get(pages[id].path)
const get=id=>page(id).raw
const expectImages=(id,names)=>{
 for(const name of names)assert(page(id).pageImages.has('/images/'+name),id+' missing image '+name)
}
for(const id of ['home','en']){
 assert(get(id).includes('href="'+phone+'"'),id+' phone link')
 assert(page(id).ids.includes('card-bus'),id+' Bus+ cover')
 assert(/<h1[^>]*>\s*<button[^>]*class="greeting"[^>]*>[\s\S]*?HI, I AM[\s\S]*?REN\.<\/em>/.test(get(id)),id+' greeting button')
 expectImages(id,['bus-home.webp','bus-phones.webp','xr-first-person.webp'])
 const hero=get(id).split('class="intro-summary"')[1].split('class="choices"')[0]
 const copy=hero.replace(/<[^>]+>/g,'').replace(/\s+/g,' ')
 assert(copy.includes(id==='en'?'At Reallusion, I managed 3 to 5 projects':'在甲尚，我曾同時管理 3 至 5 個專案'))
 assert(copy.includes(id==='en'?'Both phases passed acceptance on schedule':'兩期專案皆如期通過驗收'))
 assert(copy.includes(id==='en'?'10,000':'各入口累計成功啟動逾 1 萬次'))
 assert.equal((hero.match(/<li>/g)||[]).length,3)
 assert.deepEqual([...hero.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),[
  id==='en'?'/en/xr/':'/xr/',id==='en'?'/en/1111/':'/1111/',
  id==='en'?'/en/actorcore/':'/actorcore/',id==='en'?'/en/content-store/':'/content-store/'
 ])
 assert(!hero.includes('target="_blank"'),id+' intro links stay in the portfolio')
 const selected=get(id).split('id="selected"')[1].split('</section>')[0]
 const cards=Array.from(selected.matchAll(/<article id="card-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g))
 assert.deepEqual(cards.map(m=>m[1]),['actor','store','xr','job','bus'])
 assert(!/card-pass|活動通行碼|DEMO-OPEN|buscards.jpg|xrchange.jpg/.test(selected))
 for(const [,name,card] of cards){
  assert.equal((card.match(/<a /g)||[]).length,1,name+' whole card link')
  const link=card.split('</a>')[0]
  assert((name==='job'?link.includes('id="cover-bg"')&&link.includes('id="cover-preview-bg"'):link.includes('<img '))&&link.includes('<h3 ')&&link.includes('work-meta')&&link.includes('<ul>')&&link.includes('action-arrow')&&!link.includes('read-specific'))
 }
 assert(page(id).ids.includes('pass-demo'))
 assert(!get(id).includes('href="#pass-demo"'))
 assert(!/試用活動通行碼|查看全部文件|Try an event code|All files in Chinese/.test(get(id)))
 const samples = get(id).split('id="product-sample"')[1].split('id="pass-demo"')[0]
 assert.equal((samples.match(/<a /g)||[]).length,1)
 assert(samples.includes('class="sample-ai"'))
 assert(get(id).indexOf('class="sample-folder"')>get(id).indexOf('id="work-example"'))
 assert(get(id).includes(id==='en'?'Product &amp; Project Management Portfolio':'產品規劃與專案管理作品集'))
 const nav=get(id).split('</nav>')[0]
 assert(nav.includes('class="contact"')&&nav.indexOf('class="language"')>nav.indexOf('class="contact"'))
 assert(!/查看專案|View project|看分類與篩選機制/i.test(selected))
 for(let i=0;i<6;i++)assert(page(id).ids.includes('sample-doc-'+i))
 assert(get(id).includes('href="'+(id==='en'?'/en':'')+'/bus-plus/'),id+' Bus+ link')
 const labels=get(id).match(/<div class="portrait-labels">([\s\S]+?)<\/div>/)?.[1]
 assert.equal(labels?.match(/<span[ >]/g)?.length,6,id+' six portrait labels')
 for(const kind of Object.keys(count)){
  assert(get(id).includes('href="'+pages[localeKey(kind,id==='en')].path),id+' link to '+kind)
 }
}
for(const text of ['2026.05 – 2026.08','2024.10 – 2026.03','2023.05 – 2024.07','多案管理','排程協調','版本交付', '工作經歷','新台幣 100 萬元','文件範例','QA 驗收','活動通行碼'])assert(get('home').includes(text),text)
for(const id of ['home','en']){
 const order=['intro','about','selected','projects','methods','contact'].map(k=>page(id).ids.indexOf(k))
 assert(order.every((n,i)=>n>=0&&(i===0||n>order[i-1])))
 assert(!get(id).includes('from=delivery#'))
 assert.equal((get(id).match(/class="career-row"/g)||[]).length,3)
 expectImages(id,['xrfield.webp','pass-prd.jpg'])
}
assert(!get('home').includes('AI 情境示意')&&!get('home').includes('專案交付'))
assert(!get('home').includes('其他作品'))

for(const text of ['回歸檢查','從收藏選擇目標職缺','暫選 B 後取消','保留已選履歷與職缺','365 天','選擇職缺','2026.05 – 2026.08'])assert(get('job').includes(text),text)
for(const id of ['interactive','interactive2','checkA','checkB','change','again2','retry','page-home','page-resume','page-apply','later','fromApply'])assert(page('job').ids.includes(id),'Missing 1111 control '+id)
assert.equal(get('job').match(/重設情境/g)?.length,2)
assert(get('xr').includes('AI 情境示意'))
const controls={
 xr:['xr-play-use-0','xr-play-impact-0','xr-preview','xr-start','xr-next','xr-load-1','xr-edit','xr-prepare-reset','xr-download','xr-report-reset','xr-student-0','xr-student-1','xr-student-2','xr-tool-0','xr-tool-1','xr-tool-2','xr-tool-3','xr-use-0','xr-use-1','xr-impact-0','xr-range-0','xr-range-1','xr-zoom-0','xr-zoom-1'],
 bus:['bp-tour','bp-reset','bp-scene0','bp-scene1','bp-scene2','bp-search','bp-edit','bp-g0','bp-g1','bp-g2'],
 actor:['offer-explain','offer-editor','theme-browser'],
 job:['interactive','interactive2','checkA','checkB','change','again2','retry','page-home','page-resume','page-apply','later']
}
for(const [key,list] of Object.entries(controls))for(const lang of [false,true]){
 const id=localeKey(key,lang)
 for(const field of list)assert(page(id).ids.includes(field),id+' missing '+field)
}
for(const id of ['actor','en-actor']){
 assert(!get(id).includes('class="query-preview"')&&!get(id).includes('第三個入口是搜尋欄'),'legacy Hand Combat search field')
 assert.equal(get(id).match(/class="offer-spot /g)?.length,4,id+' interactive Offer map')
}
for(const id of ['store','en-store']){
 assert.equal(get(id).match(/class="pack-open"/g)?.length,3,id+' three products')
 assert.equal(get(id).match(/class="pack-thumb"/g)?.length,3,id+' clickable thumbnails')
}
for(const id of ['xr','en-xr']){
 const ids=page(id).ids
 const controls=['dual-view','scene-end','scene-reset','xc-instructor','xc-trainee',
  'xc-camera','xc-display','xc-aids','xc-target','xc-time','xc-weather','xc-expand',
  ...participants.map(label=>'xc-student-'+label),...Array.from({length:8},(_,i)=>'xc-option-'+i)]
 for(const row of [0,1]){
  controls.push('xc-row-'+row,'xc-freeze-'+row)
  for(const [stage,pair] of choices.entries()){
   if(row===0)controls.push('xc-stage-'+stage)
   for(const action of pair)controls.push(['xc-act',row,stage,action].join('-'))
  }
 }
 for(const name of controls)assert(ids.includes(name),id+' missing '+name)
 for(const name of ['xc-lamps','xc-door','xc-detail'])assert(!ids.includes(name),name+' retired')
}
for (const id of ['home','en']) assert(!/href="(?:\/en)?\/about\/|\/xr\/#report|關於我/.test(get(id)))
for (const {raw} of documents.values()) assert(!/專案反思|下一步想驗證|交付與反思|查看定格|並排對照|你的第一個判斷|class="reflection"/.test(raw))
assert(get('actor').includes('2025.02 – 2026.03'))
for(const term of ['後端資料庫測試','主題分類與篩選機制分批交付','工程團隊依規則實作篩選機制','Hand Combat','分兩週交付'])assert(get('actor').includes(term),term)
for(const term of ['駕車逃逸','內部驗收','標案'])assert(get('xr').includes(term),term)
for(const {raw} of documents.values())assert(!/App 宣傳圖|Web 歷史回放 · AI|class="credit-tag"|臨檢盤查教官臺|xr-prepare-source|xr-report-source/.test(raw))
for (const key of Object.keys(count)) for (const id of [key,'en-'+key]) {
 const intro = get(id).split('<section id="overview"')[1].split('</section>')[0]
 assert(intro.includes('class="case-outcome"') && intro.indexOf('case-outcome') > intro.indexOf('class="lead"') && intro.split('class="v9-points"').length===3 && intro.includes('v9-preview') && intro.includes('case-owner'))
 assert(!intro.includes('sample role'))
}
assert(!get('home').includes('頭盔連上系統時') && get('home').includes('軟硬體工程師'))
assert(get('xr').includes('police-report.png')&&!get('xr').includes('digi.nstc.gov.tw/File/'))
assert(get('xr').includes('www.npa.gov.tw')&&get('xr').includes('1,000'))
assert.equal((get('store').match(/class="pk-tile"/g)||[]).length,12)
for(const term of ['超過 10 個','全部如期上架','pack-controls'])assert(get('store').replace(/<\/?(?:strong|b)>/g,'').includes(term),term)
assert(get('en').includes('NT$1 million'));assert(get('en-actor').includes('back-end team'))
for(const id of ['actor','store','xr','job','bus'])assert(get(id).includes('class="case-outcome"'),id)
// The planning exercise and scheduling article share the same handoff example.
for(const [route,{raw}] of documents){
 assert(!/角色圖|動作圖|製圖工時|14\s*項/.test(raw),route+' remove obsolete copy')
 if(!['/notes/schedule/','/content-store/'].includes(route))assert(!raw.includes('主題圖'),route+' remove obsolete copy')
}
for(const id of ['store','en-store','actor','en-actor'])assert(!/Reusing an existing campaign page|沿用既有活動頁/.test(get(id)),'Keep the campaign story in the work note')

assert(get('store').includes('營運經理負責'))
for(const text of ['測試版','修訂版','尚未複測','未上線','href="/#card-bus"'])assert(get('bus').includes(text),'Bus+ missing '+text)
expectImages('store',['wirefight.jpg','wireswat.jpg','wireexplosion.jpg'])
expectImages('xr',['xrsetup.jpg','xrgroup.jpg','xrreport.jpg','xrcheck.jpg','xrchange.jpg'])
expectImages('bus',['bushomeold.png','bushomenew.png','busbefore.jpg','buscards.jpg'])
assert(page('job').ids.includes('lead-bg') && page('home').ids.includes('cover-bg'))
expectImages('actor',['offerwinter.jpg','offergift.jpg','offerthree.png','offerlicense.jpg','offerpage.jpg','search.jpg','motionresults.jpg','themehome.jpg','themetags.jpg','themeresult.jpg'])

// Alternate states, such as the revised Bus+ card, appear only after a click.
const scripts=(await readdir('dist/assets')).filter(file=>file.endsWith('.js'))
const bundle=(await Promise.all(scripts.map(file=>readFile('dist/assets/'+file,'utf8')))).join('\n')
for(const clip of ['fight','swat','explosion','bts','alien-turntable','alien-mixer','actor-tour','actor-guide','actor-search','store-tour','xr-tour']){
 const name='/media/'+clip+'.mp4'
 assert(bundle.includes(name),'Missing media reference '+name)
 const original=await readFile('public'+name)
 assert(original.length>1024&&original.includes(Buffer.from('ftyp')),'Invalid MP4 '+name)
 assert(original.equals(await readFile('dist'+name)),'Video differs from source '+name)
}
assert(bundle.includes('/images/busafter.jpg'),'Missing Bus+ revised state')
const used=new Set([...images,...(bundle.match(/\/images\/[\w.-]+\.(?:jpg|webp|png|gif)/g)||[])])
const inventory=async dir=>new Set((await readdir(dir)).filter(file=>!file.startsWith('.')).map(file=>'/images/'+file))
const originals=await inventory('public/images')
assert.deepEqual(await inventory('dist/images'),originals,'Published assets differ from public/images')
for(const file of used){
 assert(originals.has(file),'Referenced image is missing '+file)
 assert((await stat('dist'+file)).size>1000,'Empty image '+file)
}
for(const file of originals)assert(used.has(file),'Unused public image '+file)
for(const [route,{raw}] of documents){
 for(const part of ['read-progress','nav-trace'])assert.equal(raw.split('class="'+part+'"').length,2,route+' single shared '+part)
}
for(const id of ['en','home']){
 assert(get(id).includes('class="portrait-plane"')&&get(id).includes('class="portrait-sketch"'))
 assert(get(id).includes('class="win-number"'))
}
assert.equal(documents.size,30,'Two languages × fifteen pages')
const articleOrder=['interviews','schedule','prd','wire','summer','campaign','ai']
assert.deepEqual([...noteTopics].sort(),['ai','planning','project','research','strategy'])
for(const en of [false,true]){
 const home=localeKey('home',en)
 const planner=localeKey('store',en)
 const capacity=pages[planner].path
 assert(!get(home).includes('sample-pair"')&&!get(home).includes('class="sample-choice'))
 assert(!Object.values(pages).some(p=>p.path.endsWith('/planning/')))
 assert(get(home).includes('class="sample-personal"'))
 assert(get(planner).includes('href="#capacity"'))
 assert(get(planner).includes('id="release"') && get(planner).indexOf('id="release"')<get(planner).indexOf('id="capacity"'))
 assert.equal((get(home).match(/class="case-strengths"/g)||[]).length,5)
 assert(get(home).includes('href="'+capacity+'"'))
 for (const n of ['campaign','schedule'])assert(get(localeKey(n,en)).includes('href="'+capacity+'#capacity"'))
 for (const anchor of ['capacity','ownership','pl-tab-0','pl-tab-1','pl-tab-2','pl-tab-3','pl-tab-4'])assert(page(planner).ids.includes(anchor),planner+' needs '+anchor)
 for (const [n,ids] of Object.entries({actor:['search-review','label-review','compatibility'],store:['release'],job:['job-trends'],xr:['ready-checks']})){
   for(const anchor of ids)assert(page(localeKey(n,en)).ids.includes(anchor),n+' needs '+anchor)
 }
 const flow=localeKey('workflow',en)
 // Pin important destinations to the link context. A valid but wrong anchor can pass an HTTP check.
 const local=name=>get(localeKey(name,en))
 const chapter=(name,key)=>local(name).split('id="'+key+'"')[1].split('</section>')[0]
 const j=local('job'),summer=local('summer')
 assert(chapter('job','job-priorities').includes('href="'+pages[localeKey('summer',en)].path+'"'))
 assert(summer.includes('href="'+pages[localeKey('job',en)].path+'#entry"'))
 for(const doc of [j,summer])assert.doesNotMatch(doc.replace(/<style[^>]*>[\s\S]*?<\/style>/g,'').replace(/<[^>]*>/g,''),/最高優先級|highest priority|\bP[01]\b|畢業專題|技術長|CTO/)
 assert(j.includes('class="jp-needs"')&&j.includes('id="job-features"'))
 assert(j.includes(en?'My manager and I':'我和主管'))
 for(const group of ['interview','test'])for(let i=0;i<3;i++){
   const id=group+'-rider-'+i
   assert(local('bus').includes('aria-controls="'+id+'-bubble"'))
   assert(local('bus').includes('id="'+id+'-bubble"'))
   assert(local('bus').includes('BusPlus-0'+(i+(group==='test'?4:1))+'.png'))
 }
 for(const word of (en?['survey feedback','graduate school','changed jobs']:['問卷回饋','研究所','準備轉職']))assert(chapter('job','reminder').includes(word))
 assert(chapter('job','reminder').includes(en?'Long-term business hypothesis':'長期商業假設'))
 assert(chapter('job','evaluation').includes(en?'Updates after a reminder':'提醒後履歷更新率'))
 assert(chapter('job','evaluation').includes(en?'Application completion':'應徵完成率'))
 for(const id of ['overview','job-priorities','entry','target','reminder','delivery','evaluation'])assert(j.includes('href="#'+id+'"'))
 const foot=local('actor').split('<footer class="wrap subnav">')[1].split('</footer>')[0]
 assert(foot.includes('href="'+pages[flow].path+'">'+(en?'AI collaboration':'AI 協作')+'</a>'))
 for(const [source,part,dest,fragment] of [
   ['xr','scenario','interviews','neutral'],['actor','delivery','schedule','plan'],
   ['job','delivery','prd','acceptance']
 ]){
   const href=pages[localeKey(dest,en)].path+'#'+fragment
   assert(chapter(source,part).includes('class="notes-cross" href="'+href+'"'),source+' expected '+href)
 }
 for(const [key,part,last,url] of [
   ['actor','search','outcome','https://actorcore.reallusion.com/3d-motion'],
   ['job','entry','evaluation','']
 ]){
   const compare=chapter(key,part)
   const plan=chapter(key,last)
   assert(compare.includes('id="'+key+'-tradeoff"')&&compare.includes('href="#'+key+'-measure"'))
   assert(compare.includes(en?'In retrospect':'回顧時的構想')&&compare.includes('class="is-adopted"'))
   assert(plan.includes('id="'+key+'-measure"')&&plan.includes(en?'Proposed evaluation':'後續驗證規劃'))
   const metrics=plan.split('id="'+key+'-measure"')[1].split('class="plan-action"')[0]
   assert.equal((metrics.match(/<dt>/g)||[]).length,key==='job'?5:3)
   if(url)assert(compare.includes('href="'+url+'" target="_blank" rel="noopener noreferrer"'))
 }
 assert(chapter('store','operations').includes('href="https://www.reallusion.com/contentstore/" target="_blank" rel="noopener noreferrer"'))
 const feed=get(home).split('id="methods"')[1].split('</section>')[0]
 const archive=localeKey('notes',en)
 const paths=html=>[...html.matchAll(/<a\s[^>]*>/g)].map(v=>v[0])
   .filter(tag=>/class="[^"]*\bwn-card\b[^"]*"/.test(tag))
   .map(tag=>tag.match(/href="([^"]+)"/)?.[1])
 const recent=paths(feed)
 const all=paths(get(archive))
 assert.equal(recent.length,3,home+' previews exactly three notes')
 assert.equal(all.length,7,archive+' lists all seven notes')
 assert.deepEqual(recent,all.slice(0,3),home+' previews are the three newest')
 assert(feed.includes('href="'+pages[archive].path+'"'),home+' link to all notes')
 assert(/<input [^>]*type="search"/.test(get(archive))&&page(archive).ids.includes('notes-search'),archive+' search')
 const catalog=notes(en)
 assert.deepEqual(all,articleOrder.map(name=>pages[localeKey(name,en)].path),archive+' publication order')
 assert.deepEqual(catalog.map(note=>note.id),articleOrder)
 assert.equal(topicLabel('research',en),en?'User research':'使用者研究')
 const topicButtons=[...get(archive).matchAll(/<button [^>]*data-topic="([^"]*)"/g)].map(m=>m[1])
 assert.deepEqual(topicButtons,['',...noteTopics],archive+' All plus five topics')
 for(const [name,topic,keyword,next,related] of [
   ['interviews','research','誘導性','schedule','/xr/#scenario'],
   ['schedule','project','PMP','prd','/actorcore/#delivery']
 ]){
   const note=catalog.find(n=>n.id===name)
   assert.equal(note.path,(en?'/en':'')+'/notes/'+name+'/')
   assert.equal(note.topic,topic)
   assert.equal(note.art,'/images/notes-'+name+'.webp')
   assert.equal(note.related[0],(en?'/en':'')+related)
   assert.deepEqual(catalog.filter(n=>matchNote(n,keyword)).map(n=>n.id),[name])
   const article=get(localeKey(name,en))
   assert(article.includes('href="'+note.related[0]+'"'),name+' related case')
   assert(article.includes('href="'+pages[localeKey(next,en)].path+'"'),name+' next note')
 }
 for(const name of articleOrder) {
    const id=localeKey(name,en)
    assert(get(id).includes('href="'+pages[home].path+'#methods"')||get(id).includes('href="'+pages[archive].path+'"'),id+' notes return link')
 }
 const covers=articleOrder.map(name=>'notes-'+name+'.webp')
 expectImages(archive,covers)
 expectImages(home,covers.slice(0,3))
 assert(page(flow).ids.includes('revisions'),flow+' AI corrections anchor')
 assert(get(localeKey('wire',en)).includes('Wire Stunts'))
 const prdHTML=get(localeKey('prd',en)).split('<article')[1].split('</article>')[0]
 assert(prdHTML.includes('1111') && prdHTML.includes('wn-accept') && prdHTML.includes('wn-actions'))
 assert(!/再回到那一腳|買過第二包|兩場不同的戲/.test(get(localeKey('wire',en))))
 const ai=get(localeKey('ai',en))
 assert(ai.includes('href="'+pages[flow].path+'"')&&ai.includes('Nielsen Norman Group'))
 assert(!all.includes(pages[flow].path),'Keep the demo distinct from the AI article')
 for(const note of notes(en)){
    const id=localeKey(note.id,en), doc=get(id)
    const summary=note.summary.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
    const start=doc.indexOf('<p class="wn-summary">'+summary+'</p>')
    assert(start>doc.indexOf('</h1>')&&start!==-1,id+' summary below heading')
    assert(start<doc.indexOf('class="wn-banner"'),id+' summary before cover')
    assert.equal(doc.match(/<p class="wn-summary">/g)?.length,1)
    if(!en)assert(note.summary.length>=30 && note.summary.length<=50,id+' summary length')
    assert(doc.includes('dateTime="'+note.date+'"') || doc.includes('datetime="'+note.date+'"'))
    assert.equal(pages[id].description,note.blurb)
    assert.deepEqual(note.toc.length,note.content.length-1)
    for(const [slug] of note.toc)assert(page(id).ids.includes(slug))
    assert.equal(note.reading.length,2)
    for(const [url] of note.reading)assert(doc.includes('href="'+url.replaceAll('&','&amp;')+'"'))
    assert(!/app\.notion\.com|私人參考|libfile_/.test(doc))
    const plain=doc.split('<article>')[1].split('</article>')[0].replace(/<[^>]*>/g,'').replaceAll('&#x27;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&')
    let offset=0
    for(const paragraph of note.content.flat()){
     const text=paragraph.replaceAll('**','')
     if(text.startsWith('@')){
       assert(doc.includes('data-figure="'+text.slice(1)+'"'),id+' missing figure '+text)
       continue
     }
     const pos=plain.indexOf(text,offset)
     assert(pos>=offset,id+' missing paragraph '+text.slice(0,30))
     offset=pos+text.length
    }
    assert(pages[id].title.startsWith(note.title))
 }
 assert(!/一次投遞多筆職缺|讓求職者回來完成投遞|第三順位|apply again or send several/.test(get(localeKey('summer',en))))
 for(const anchor of ['scope','handoff','acceptance','review']) assert(page(localeKey('prd',en)).ids.includes(anchor))
 assert(prdHTML.includes('href="'+pages[localeKey('job',en)].path+'#target"'))
 assert(prdHTML.includes('href="'+pages[home].path+'#projects"'))
 assert(get(home).split('class="choices"')[1].split('</div>')[0].includes('href="'+pages[flow].path+'"'))
 assert(get(localeKey('summer',en)).includes(en?'Start right away':'立即上工'))
 assert(get(localeKey('campaign',en)).includes(en?'two weeks':'兩週'))

 assert(get(home).includes('id="cover-preview-display"'))
 assert(page(flow).ids.includes('review'))
 assert(get(home).includes('class="sample-ai" href="'+pages[flow].path+'"'))
 assert(get(home).includes(en?'How I use AI for PRDs and prototypes':'看我如何用 AI 寫 PRD、做原型'))
 assert(get(flow).includes(en?'How I work with AI, from PRD to prototype':'從 PRD 到互動原型，'))
 for(const item of ['ticket-skill','work-library']){
  const tag=get(flow).match(new RegExp('<details[^>]+id="'+item+'"[^>]*>'))?.[0]
  assert(tag&&!tag.includes('open'),item+' should start collapsed')
 }
 assert.equal((get(flow).split('id="ticket-skill"')[1].split('</details>')[0].match(/<li>/g)||[]).length,4)
 for(const target of ['sample-doc-0','sample-doc-1','pass-invite','pass-short'])assert(get(flow).includes('href="'+pages[home].path+'#'+target+'"'))
 for(const n of [0,1,2]){
  assert(page(flow).ids.includes('stage-'+n))
  assert(page(flow).ids.includes('stage-content-'+n))
 }
 assert(!pages[localeKey('about',en)])
 assert(get(home).includes(en?'10,000':'1 萬次'))
 assert(get(localeKey('job',en)).includes(pages[flow].path+'#review'))
 const tour=get(localeKey('actor',en)).split('id="context"')[1].split('</section>')[0]
 assert(tour.includes('poster="/images/actor-guide-cover.jpg"')&&tour.includes('src="/media/actor-guide.mp4"'))
 for(const [n,key] of ['search','annotation','theme'].entries()){
  assert(tour.includes('id="at-step-'+n+'"')&&tour.includes('id="at-route-'+n+'"')&&tour.includes('href="#'+key+'"'))
 }
 for(const id of ['oe-step-0','oe-step-1','oe-step-2','oe-group-slot','oe-group-art','oe-group-text','oe-group-buttons'])assert(get(localeKey('actor',en)).includes('id="'+id+'"'))
 assert(get(localeKey('actor',en)).includes('id="offer-editor"'))
 assert(get(localeKey('actor',en)).includes('id="actor-annotation"'))
 const annotated=get(localeKey('actor',en)).split('id="annotation"')[1].split('</section>')[0]
 assert(annotated.includes('actor-search.mp4')&&annotated.includes('id="mt-movie"')&&annotated.includes('id="mt-compare"')&&!annotated.includes('id="mt-query"'))
 assert(annotated.includes('ActorStages.png')&&annotated.includes('actor-search-cover.jpg')&&annotated.includes('id="mt-step-2"')&&annotated.includes('id="mt-frame-2"')&&!annotated.includes('<canvas'))
 assert(!get(flow).includes('改一份履歷'))
 for(const stamp of ['05.28','06.02','06.11','07.21']) assert(!get(flow).includes(stamp))
 for(const [part,n] of Object.entries({task:8,issue:5}))for(let i=0;i<n;i++)assert(page(flow).ids.includes('ai-'+part+'-pick-'+i))
 assert.equal((get(flow).match(/<button[^>]* aria-pressed/g)||[]).length,13)
 assert(!/ai10-(audit|flow)|ai-(sample|audit)-pick-|流程圖調整前後|我怎麼建立和驗證一套 Skill/.test(get(flow)))
 assert.equal((get(home).match(/class="story"/g)||[]).length,5)
 for(const name of ['actor','store','xr','job','bus'])assert(page(home).ids.includes('card-'+name))
 for(const name of ['home','actor','store','xr','job','bus','workflow','notes',...articleOrder]){
  const raw=get(localeKey(name,en))
  assert.equal(raw.split('id="contact"').length,2)
  assert(raw.includes('mailto:a199b5c20@gmail.com')&&raw.includes('tel:+886903832322'))
 }
}
console.log('Checked',documents.size,'pages,',links,'internal links,',used.size,'images and',2*Object.values(count).reduce((a,b)=>a+b,0),'localized case sections and eleven videos.')

for(const en of [true,false]){
 const xr=get(localeKey('xr',en))
 const prep=xr.split('id="ready"')[1].split('id="scenario"')[0]
 const report=xr.split('id="report"')[1].split('id="delivery"')[0]
 for(const area of [prep,report]){
  assert(area.includes('xr-preparation.png')&& !area.includes('xrchange.jpg'))
 }
 for(const id of ['lesson-check','lesson-traffic','mode-manual','mode-script'])assert(prep.includes('id="xr-'+id+'"'))
 for(const [name,n] of Object.entries({actor:0,store:2,xr:3,job:1,bus:3})){
   assert.equal((get(localeKey(name,en)).match(/class="v9-value"/g)||[]).length,n)
 }
}
