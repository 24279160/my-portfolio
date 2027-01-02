const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const raw=fs.readFileSync(process.argv[2]==='-'?0:(process.argv[2]||__dirname+'/../review.html'),'utf8')
assert.equal(raw.split('</script>').length,2)
const code=raw.split('<script>')[1].split('</script>')[0]
const header=raw.split('<script>')[0]
const source=fs.readFileSync(process.argv[3]||__dirname+'/../preview.html','utf8')
const unpack=text=>JSON.parse(text.split('const data=')[1].split('\nconst one=q')[0])
const origin=unpack(source)
const bundle=unpack(raw)
assert.equal(Object.keys(origin.pages).length,30)
assert.deepEqual(Object.keys(origin.pages).sort(),Object.keys(bundle.pages).sort())
for(const [path,body] of Object.entries(origin.pages))assert(body===bundle.pages[path],path+' changed during packaging')
assert.deepEqual(Object.keys(origin.videos).sort(),Object.keys(bundle.videos).sort())
assert(Object.keys(origin.videos).length>=4)
for(const [path,body] of Object.entries(origin.videos)){
 assert(body===bundle.videos[path],path+' changed during packaging')
 assert.equal(Buffer.from(body,'base64').subarray(4,8).toString(),'ftyp',path)
}
assert(origin.js===bundle.js,'Browser JavaScript changed during packaging')
assert.deepEqual(Object.keys(bundle.images).sort(),Object.keys(origin.images).sort())
assert(header.includes('完整作品集 V36'))
assert(header.includes('<header hidden>'))
for(const id of ['shortcuts','changes','back','go-projects','go-workflow','go-notes','gohome','openbar','closebar']){
 assert(header.includes('id="'+id+'"'),'Missing preview control '+id)
}
for(const [path,page] of Object.entries(origin.pages)){
 if(path.startsWith('/en/'))continue
 const id=page.match(/data-page="([^"]+)"/)[1]
 assert(header.includes('<article id="read-'+id+'"'),path+' missing from fallback reader')
}
const assets={}
for (const m of header.matchAll(/<img [^>]*>/g)){
 const id=m[0].match(/\bid="(asset-\d+)"/)?.[1]
 const src=m[0].match(/\bsrc="([^"]+)"/)[1]
 assert(src.startsWith('data:image/'))
 if(id)assets['#'+id]=src
}
for (const [path,id] of Object.entries(bundle.images)){
  const data=assets['#'+id]
  assert(data&&data.split(',')[1]===origin.images[path],path)
  if(path.endsWith('.gif'))assert(data.startsWith('data:image/gif;base64,')&&Buffer.from(origin.images[path],'base64').subarray(0,3).toString()==='GIF',path)
  if(path.endsWith('.png'))assert(data.startsWith('data:image/png;base64,'),path)
}
const phone=origin.pages['/'].match(/href="(tel:[^"]+)"/)[1]
let current,listener,focus,languageListener,filterListener
assert(!header.includes('id="menu"'))
const options=[...header.matchAll(/<option value="([^"]*)"[^>]*data-en="([^"]+)"[^>]*>([^<]+)<\/option>/g)]
 .map(([,value,en,textContent])=>({value,textContent,dataset:{en}}))
const state={nav:{setAttribute(){}},'#changes':{options,setAttribute(name,value){this[name]=value}}}
const sizes=['100%','768px','390px','320px'].map(width=>({dataset:{width},setAttribute(){}}))
const fake={
 documentElement:{},
 querySelector(q){
  if(assets[q])return {getAttribute:name=>{assert.equal(name,'src');return assets[q]}}
  return state[q]??={replaceChildren(target){current=target;target.onload()},focus(){},setAttribute(name,value){this[name]=value}}
 },
 querySelectorAll(){return sizes},
 createElement(){
  return {dataset:{},style:{},clientWidth:980,contentWindow:{scrollY:120,scrollTo(x,y){this.scrollY=y}},contentDocument:{
    addEventListener(t,f){
      if(t==='click')listener=f
      if(t==='portfolio-language')languageListener=f
      if(t==='portfolio-filter')filterListener=f
    },
    getElementById(id){
      if(!id)return null
      if(id==='root')return {dataset:{noteHash:''}}
      assert(current.srcdoc.includes('id="'+id+'"'),id)
      return {scrollIntoView(){},hasAttribute(){return true},focus(){focus=id}}
    }
  }}
 }
}
const context=vm.createContext({URL,atob,Blob,Uint8Array,document:fake,window:{addEventListener(){}},requestAnimationFrame:f=>f()})
vm.runInContext(code,context)
const blobs=vm.runInContext('urls',context)
for(const path of [...Object.keys(origin.images),...Object.keys(origin.videos)]){
 assert(blobs[path]?.startsWith('blob:'),'Missing object URL '+path)
}
const markup=()=>current.srcdoc.split('<script type="module">')[0]
const go=link=>{
 let intercepted=false
 listener({defaultPrevented:false,target:{closest:()=>({classList:{contains:()=>false},getAttribute:()=>link})},preventDefault(){intercepted=true}})
 assert.equal(intercepted,/^[#/]/.test(link),link)
}
const checkPage=page=>{
 const html=current.srcdoc
 const body=markup()
 assert(body.includes('data-page="'+page+'"'),page)
 assert(!/\/(images|media)\/[a-zA-Z0-9.-]+\.(jpe?g|png|webp|gif|mp4|svg)/.test(html),page+' unresolved asset reference')
 assert(!/\bhover\s+me\b/i.test(body),page+' hover prompt')
 assert(html.includes('<script type="module">'))
 assert(!html.includes('src="/assets/'))
 assert(!html.includes('href="/assets/'))
 if(page==='workflow'||page==='en-workflow')assert(body.includes('id="review"')&&body.includes('class="lab-box"'))
 else if(page==='store'||page==='en-store')assert(body.includes('id="capacity"')&&body.includes('id="ownership"'))
 else if(page==='job'||page==='en-job')assert(body.includes('id="lead-bg"') && body.includes('id="checkB"'))
 else assert(body.includes('src="blob:'),page+' missing inline image')
 const js=html.split('<script type="module">')[1].split('</script>')[0]
 new vm.Script(js)
 if(page==='home'||page==='en'){
  assert(body.includes('href="'+phone+'"'),page+' phone link')
  assert(body.includes('id="card-bus"'),page+' Bus+ cover')
  go(phone)
 }
 if(page==='job'||page==='en-job'){
  assert(body.includes(blobs['/images/JobAudience.png']))
  for(let i=0;i<4;i++)assert(body.includes('id="job-person-'+i+'-bubble"'))
  assert(body.includes('<table class="jp-needs" aria-labelledby="job-features"'))
 }
 if(page==='store'||page==='en-store'){
  for(const path of Object.keys(origin.videos))assert(js.includes(blobs[path]),path+' missing video mapping')
  for(const name of ['fight','swat','explosion'])assert(body.includes(blobs['/images/wire'+name+'.jpg']),name)
 }
 if(page==='actor'||page==='en-actor'){
  for(const url of ['/media/actor-guide.mp4','/images/actor-guide-cover.jpg','/images/ActorStages.png','/images/actor-search-cover.jpg','/media/actor-search.mp4'])assert(body.includes(blobs[url]),url)
  for(const id of ['at-video','at-route-0','at-step-2','oe-group-slot','oe-step-2','mt-movie','mt-scrub','mt-jump-0','mt-jump-1','mt-jump-2'])assert(body.includes('id="'+id+'"'))
  for(const type of [0,1])assert(body.includes('searchType='+type))
  for(const id of ['ac-hint-0','ac-hint-1','ac-hint-2','ac-pointer','mt-a','mt-b'])assert(body.includes('id="'+id+'"'))
 }
 if(page==='bus'||page==='en-bus'){
  for(const name of ['bushomeold.png','bushomenew.png'])assert(body.includes(blobs['/images/'+name]),name)
  for(const stage of ['interview','test']){
   for(let i=0;i<3;i++)assert(body.includes('id="'+stage+'-rider-'+i+'-bubble"'))
  }
  for(let i=1;i<=6;i++)assert(body.includes(blobs['/images/BusPlus-0'+i+'.png']))
  assert(body.includes(blobs['/images/busbefore.jpg']))
  assert(js.includes(blobs['/images/busafter.jpg']))
  assert.equal((body.match(/<section /g)||[]).length,(origin.pages['/bus-plus/'].match(/<section /g)||[]).length)
 }
}
checkPage('home')
assert.equal(current.contentWindow.scrollY,0)
assert.equal(state['#shortcuts'].hidden,false)
assert.equal(state['#gohome']['aria-current'],'page')
assert.equal(state['#back'].disabled,true)
go('/')
checkPage('home')
assert.equal(current.contentWindow.scrollY,0)
assert.equal(state['#gohome']['aria-current'],'page')
for(const [hash,route] of [['','/'],['planning','/content-store/#capacity'],['projects','/#projects'],['workflow','/workflow/'],['01','/notes/prd/'],['02','/notes/wire-stunts/'],['03','/notes/summer/'],['04','/notes/campaign/'],['05','/notes/ai/'],['07','/notes/interviews/'],['08','/notes/schedule/'],['notes','/notes/'],['methods','/#methods'],['/','/'],['/en/notes/schedule/','/en/notes/schedule/'],['/xr/#scenario','/xr/#scenario'],['/bad/','/']]){
 assert.equal(vm.runInContext('initialRoute('+JSON.stringify(hash)+')',context),route)
}
const reviewLinks=['/actorcore/#context', '/actorcore/#annotation', '/actorcore/#offer-editor', '/actorcore/#search', '/1111/#job-features', '/1111/#job-priorities', '/bus-plus/#research', '/bus-plus/#revision']
const previousLinks=['/#projects','/#selected','/content-store/#release','/content-store/#capacity','/content-store/#pl-tab-1','/content-store/#pl-tab-2','/content-store/#pl-tab-3','/content-store/#pl-tab-4','/content-store/#ownership','/actorcore/#compatibility','/notes/campaign/#try-rush','/notes/schedule/#try-planning','/1111/#entry','/notes/summer/#signals']
for(const route of previousLinks){
 const hash=route.split('#')[1]
 assert.equal(vm.runInContext('initialRoute('+JSON.stringify(hash)+')',context),route)
 assert(header.includes('id="'+hash+'"'),'Missing older reader anchor '+hash)
}
assert.deepEqual(options.map(o=>o.value),['',...reviewLinks])
assert(header.includes('<article id="read-home"')&&header.indexOf('<article id="read-home"')===header.indexOf('<article id="read-'))
for(const route of reviewLinks){
 const id=route.split('#')[1]
 assert.equal(vm.runInContext('initialRoute('+JSON.stringify(id)+')',context),route)
 assert(header.includes('href="#'+id+'"')&&header.includes('id="'+id+'"'),'Missing reader jump '+id)
}
for(const locale of ['','/en']){
 go(locale+'/')
 assert.equal(options[0].textContent,locale?'Changes':'本次修改')
 for(const route of reviewLinks){
  current.contentWindow.scrollY=920
  const [path,id]=route.split('#')
  const select=state['#changes']
  select.value=route
  select.onchange()
  assert.equal(select.value,'')
  assert.equal(focus,id)
  assert.equal(vm.runInContext('activePath',context),locale+route)
  checkPage(origin.pages[locale+path].match(/data-page="([^"]+)"/)[1])
  state['#back'].onclick()
  assert.equal(current.contentWindow.scrollY,920)
  checkPage(locale?'en':'home')
 }
}
go('/')
for(const [key,id] of [['#go-workflow','workflow'],['#go-notes','notes'],['#go-projects','home'],['#gohome','home']]){
 state[key].onclick();checkPage(id)
 assert.equal(state[key]['aria-current'],'page')
}
go('/1111/');checkPage('job')
state['#gohome'].onclick()
checkPage('home')
assert.equal(state.header.hidden,true);assert.equal(state['#openbar'].hidden,false)
go('/bus-plus/')
assert.equal(current.dataset.renTo,undefined)
checkPage('bus')
state['#gohome'].onclick()
checkPage('home')
for(const locale of ['', '/en']){
 go(locale+'/#methods');assert.equal(focus,'methods')
 for(const action of ['sample-doc-0','sample-doc-1','pass-demo','pass-short','pass-invite']){
  assert.equal(vm.runInContext('initialRoute('+JSON.stringify(action)+')',context),'/#'+action)
  if(!origin.pages[locale+'/'].includes('id="'+action+'"'))continue
  go(locale+'/#'+action)
  assert.equal(focus,['pass-invite','pass-short'].includes(action)?'pass-demo':action)
  assert(markup().includes('data-sample-hash="#'+action+'"'),'Missing sample action '+action)
 }
 const notes=locale+'/notes/'
 const notesId=locale?'en-notes':'notes'
 assert(markup().includes('href="'+notes+'"'),'Missing archive on '+locale)
 go(notes)
 checkPage(notesId)
 assert.equal(typeof filterListener,'function')
 for(const slug of ['interviews','schedule','summer','campaign','wire-stunts','prd','ai']){
  const href=notes+slug+'/'
  assert(markup().includes('href="'+href+'"'),'Missing note '+href)
  go(href)
  checkPage(origin.pages[href].match(/data-page="([^"]+)"/)[1])
  go(notes);checkPage(notesId)
 }
 go(locale+'/workflow/#revisions')
 assert.equal(focus,'revisions')
 checkPage(locale?'en-workflow':'workflow')
 go(notes)
 const hash='#topic=planning&q=PRD+%E5%B1%A5%E6%AD%B7'
 filterListener({detail:{hash}})
 assert.equal(vm.runInContext('activePath',context),notes+hash)
 go(notes+'prd/')
 state['#back'].onclick()
 checkPage(notesId)
 assert(markup().includes('data-note-hash="'+hash.replace('&','&amp;')+'"'),'Missing filter on preview back')
 go(notes+'prd/')
 go(notes)
 assert(markup().includes('data-note-hash="'+hash.replace('&','&amp;')+'"'),'Missing filter on archive return')
 filterListener({detail:{hash:''}})
 assert.equal(vm.runInContext('activePath',context),notes)
}
go('/#selected');assert.equal(focus,'selected')
current.contentWindow.scrollY=1500
go('/1111/');checkPage('job')
go('#interactive');assert.equal(focus,'interactive')
go('#interactive2');assert.equal(focus,'interactive2')
state['#back'].onclick();state['#back'].onclick();state['#back'].onclick()
checkPage('home');assert.equal(current.contentWindow.scrollY,1500)
go('/#projects')
go('/actorcore/?from=delivery#delivery')
assert.equal(focus,'delivery');assert(markup().includes('data-from="delivery"'));checkPage('actor')
go('/#projects');assert.equal(focus,'projects')
go('/actorcore/#offer');checkPage('actor');assert.equal(focus,'offer')
assert(markup().includes(blobs['/images/offerpage.jpg']))
go('/actorcore/#theme');checkPage('actor');assert.equal(focus,'theme')
for(const name of ['home','tags','result'])assert(markup().includes(blobs['/images/theme'+name+'.jpg']))
go('/content-store/#motion');checkPage('store');assert.equal(focus,'motion')
go('/xr/#report');checkPage('xr');assert.equal(focus,'report')
go('#scenario');assert.equal(focus,'scenario')
go('/bus-plus/#solution');checkPage('bus');assert.equal(focus,'solution')
assert(markup().includes('id="bp-search"'))
go('/bus-plus/#revision');checkPage('bus');assert.equal(focus,'revision')
go('/#card-bus');checkPage('home');assert.equal(focus,'card-bus')
go('/en/');checkPage('en')
state['#gohome'].onclick();checkPage('en')
for(const route of ['/actorcore/','/content-store/','/xr/','/1111/','/bus-plus/']){
 const english='/en'+route
 const id=origin.pages[english].match(/data-page="([^"]+)"/)[1]
 go(english);checkPage(id)
 assert(markup().includes('lang="en"'),english)
}
assert.equal(typeof languageListener,'function','Language event registration')
languageListener({detail:{route:'/bus-plus/#solution',en:false}})
assert.equal(vm.runInContext('activePath',context),'/bus-plus/#solution')
languageListener({detail:{route:'/en/bus-plus/#solution',en:true}})
assert.equal(vm.runInContext('activePath',context),'/en/bus-plus/#solution')
assert.equal(state['#go-workflow'].textContent,'AI workflow')
assert.equal(state['#go-notes'].textContent,'All notes')
for(const [key,id] of [['#go-projects','en'],['#go-workflow','en-workflow'],['#go-notes','en-notes'],['#gohome','en']]){
 state[key].onclick();checkPage(id)
 assert.equal(state[key]['aria-current'],'page')
}
go('/en/#card-bus');checkPage('en');assert.equal(focus,'card-bus')
go('/bus-plus/');checkPage('bus')
for(const b of sizes){b.onclick();assert.equal(current.style.width,b.dataset.width)}
for (const [path,page] of Object.entries(origin.pages)){
 const id=page.match(/data-page="([^"]+)"/)[1]
 go(path);checkPage(id)
 for(const [,fragment] of page.matchAll(/<section [^>]*id="([^"]+)"/g)){
    go('#'+fragment);assert.equal(focus,fragment)
 }
}
state['#closebar'].onclick()
assert.equal(state.header.hidden,true)
assert.equal(state['#openbar'].hidden,false)
state['#openbar'].onclick()
assert.equal(state.header.hidden,false)
assert.equal(state['#openbar'].hidden,true)
console.log('PASS V36, 8 review links and earlier bookmarks, 6 Bus+ excerpts, ActorCore recording and real query links, four 1111 portraits, 30 bilingual pages, document and AI workflow shortcuts, numbered articles, sample actions, language events, videos, JS and images, review jumps, toolbar, offline navigation, contact links, image mapping, scroll restoration, viewport selector and case anchors.')
