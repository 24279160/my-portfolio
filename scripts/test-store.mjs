// Isolated component events and label checks. Does not mock a browser's native modal or media player.
import {build} from 'vite'
import {rm,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const outDir='.check-store'
const exportsSource=`
 export {default as Store} from './cases/ContentStore.jsx'
 export {default as Gallery} from './WireGallery.jsx'
 export {effects,reset,rewind,setLanguage,instance} from 'virtual:store-hooks'`
const hooks=`
 const states=new Map()
 let current=null,cursor=0,en=false
 export function instance(type){current=type;cursor=0}
 export const effects=[]
 export function rewind(){effects.length=0;instance(null)}
 export function reset(){states.clear();rewind()}
 export function useEffect(fn){effects.push(fn)}
 export function useRef(current){return {current}}
 export function setLanguage(next){en=next}
 export function useEnglish(){return en}
 export function ZoomImage(props){return {type:'img',props}}
 export function CaseNav(props){return {type:'nav',props}}
 export function useState(initial){
   if(!states.has(current))states.set(current,[])
   const state=states.get(current)
   const k=cursor++
   if(!(k in state))state[k]=initial
   return [state[k],value=>{state[k]=typeof value==='function'?value(state[k]):value}]
 }`
await build({logLevel:'error',publicDir:false,plugins:[{
 name:'store-event-tests',enforce:'pre',
 resolveId(id){if(id==='virtual:store-hooks')return '\0store-hooks'},
 load(id){if(id==='\0store-hooks')return hooks},
 transform(src,id){
  if(id===resolve('src/render.jsx'))return exportsSource
  // This isolated test exercises the gallery and catalog, not the shared case header.
  if(id===resolve('src/CaseIntro.jsx'))return 'export default function CaseIntro(){return null}'
  // Exercise the embedded schedule in verify-actions separately.
  if(id===resolve('src/Planning.jsx'))return 'export default function Planning(){return null}'
  if(!id.endsWith('ContentStore.jsx')&&!id.endsWith('WireGallery.jsx')&&!id.endsWith('AssetReviews.jsx')&&!id.endsWith('PackDirectory.jsx'))return
  return src.replace(/from '(?:react|\.\.?\/(?:language.js|Widgets.jsx))'/g,"from 'virtual:store-hooks'")
 }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
try{
 const lib=await import('../'+outDir+'/handlers.mjs')
 let all,lang,steps=0
 function visit(node,scope='plain'){
  if(Array.isArray(node)){node.forEach(n=>visit(n,scope));return}
  if(typeof node==='string' && lang) assert.doesNotMatch(node,/[一-鿿]/)
  if(!node?.props)return
  const {type,props}=node
  if(typeof type==='function'){lib.instance(type);visit(type(props),scope);return}
  if(type==='style')return
  if(type==='dialog')scope=props.className==='store-dialog'?'dialog':'pack-preview'
  if(props.className==='wire-docs')scope='docs'
  if(props.className==='wire')scope='wire'
  if(props.className==='photoarea store-aliens')scope='alien'
  if(lang)for(const a of ['alt','aria-label','title'])assert.doesNotMatch(props[a]||' ',/[一-鿿]/)
  all.push({type,scope,...props})
  visit(props.children,scope)
 }
 function render(en=lang){lib.setLanguage(lang=en);lib.rewind();all=[];visit(lib.Store({}));steps++}
 function els(scope,type){return all.filter(n=>n.scope===scope && n.type===type)}
 const click=button=>{assert(button?.onClick);button.onClick({detail:0});render()}
 const tab=(scope,index)=>click(els(scope,'button').filter(n=>typeof n['aria-pressed']==='boolean')[index])
 const dlg=()=>els('dialog','dialog')[0]
 const pack=()=>els('dialog','h3')[0].children
 const supplied={
   'BMX':'pack-bmx.webp',
   'HD Urban Kings':'pack-hd-urban-kings.webp',
   'HD Alien Mixer':'pack-hd-alien-mixer.webp',
   'Avenging Warriors':'pack-avenging-warriors.jpg',
   'Gorilla Combo':'pack-gorilla-combo.webp',
 }
 for(const name of Object.values(supplied)){
   const bytes=await readFile('public/images/'+name)
   if(name.endsWith('.webp'))assert.equal(bytes.toString('ascii',8,12),'WEBP')
   else assert.equal(bytes.readUInt16BE(0),0xffd8)
 }
 const titles=['Fight Stunts','SWAT Stunts','Explosion Stunts']
 for(const en of [false,true]){
  lib.reset();render(en)
  const sources=()=>all.filter(n=>n['aria-controls']==='sj-reading')
  assert.equal(sources().length,5)
  const questions=new Set()
  for(const i of [1,2,3,4,0]){
    click(sources()[i])
    assert.deepEqual(sources().map(n=>n['aria-pressed']),[0,1,2,3,4].map(k=>i===k))
    const reading=all.find(n=>n.id==='sj-reading')
    questions.add(reading.children.props.children[1].props.children)
  }
  assert.equal(questions.size,5)
  assert.equal(els('docs','img').length,13)
  assert.equal(els('docs','a').length,7)
  const tiles=()=>all.filter(n=>n.className==='pk-tile')
  const pop=()=>els('pack-preview','dialog')[0]
  assert.equal(tiles().length,12)
  assert.equal(els('pack-preview','a').length,43)
  const covers=new Set()
  for(let n=0;n<12;n++){
    let opened=false
    pop().ref.current={showModal(){opened=true}}
    click(tiles()[n]);assert(opened)
    const img=els('pack-preview','img')[0]
    covers.add(img.src)
    const thumb=tiles()[n].children[0].props.children.props
    const title=all.find(n=>n.id==='pk-name').children
    assert.equal(thumb.src,img.src)
    assert.equal(thumb['data-letterboxed'],img['data-letterboxed'])
    assert.equal(!!img['data-letterboxed'],title==='HD Urban Kings')
    if(supplied[title])assert.equal(img.src,'/images/'+supplied[title])
    assert.equal(els('pack-preview','div').filter(t=>t.className==='pk-links'&&!t.hidden).length,1)
    assert(!els('pack-preview','div').filter(t=>t.className==='pk-links')[n].hidden)
    const arrow=key=>{pop().onKeyDown({key,target:{closest(){return null}},preventDefault(){}});render()}
    arrow('ArrowRight');assert.notEqual(img.src,els('pack-preview','img')[0].src)
    arrow('ArrowLeft');assert.equal(img.src,els('pack-preview','img')[0].src)
  }
  assert.equal(covers.size,12)
  for(const name of Object.values(supplied))assert(covers.has('/images/'+name))
  assert.deepEqual(els('alien','button').map(b=>b.children),en?['Originals','Blends']:['角色原型','混合造型'])
  for(const i of [0,1,0]){
    tab('alien',i)
    if(i===1){
      for(const j of [0,1]){
        tab('alien',2+j)
        const vid=els('alien','video')[0]
        assert(vid.controls && vid.muted && vid.playsInline && vid.loop)
        assert.equal(vid.src,j?'/media/alien-turntable.mp4':'/media/alien-mixer.mp4')
        assert.equal(vid.poster,j?'/images/alien-color.jpg':'/images/alien-slim.jpg')
      }
    }else{
      assert.deepEqual(els('alien','img').map(n=>n.src),['horn','lizard','toad'].map(name=>'/images/alien-'+name+'.jpg'))
    }
  }
  const launchers=()=>els('plain','button').filter(n=>n['aria-haspopup']==='dialog'&&n.children[0]?.type==='img')
  const tabs=()=>els('dialog','button').filter(n=>n['aria-pressed']===true||n['aria-pressed']===false).filter(n=>!n.className)
  assert.equal(launchers().length,5)
  const sequence=en?['Page','Demo','Creators','Article','Cover']:['商品頁','功能示範','創作者作品','專文','封面']
  for (let i=0;i<5;i++) {
    click(launchers()[i]);assert.equal(pack(),'HD Alien Mixer')
    assert.deepEqual(tabs().slice(0,5).map(t=>t.children),sequence)
    assert(tabs()[i]['aria-pressed'])
    switch(i){
      case 0:
        assert.equal(els('dialog','img').length,7)
        assert.equal(els('dialog','button').find(n=>n.className==='store-page')['aria-pressed'],false)
        break
      case 1:
        for (const j of [0,1]){
          tab('dialog',5+j)
          const clip=els('dialog','video')[0]
          assert(clip.muted&&clip.loop&&clip.controls&&clip.playsInline)
          assert.equal(clip.src,j?'/media/alien-turntable.mp4':'/media/alien-mixer.mp4')
        }
        break
      case 2:
        assert.equal(new Set(els('dialog','img').map(el=>el.src)).size,4)
        assert.equal(new Set(els('dialog','a').slice(0,4).map(el=>el.href)).size,4)
        assert(els('dialog','a').slice(0,4).every(el=>el.href.includes('youtube.com')))
        break
      case 3:
        assert.match(els('dialog','a')[0].href,/magazine.reallusion.com/)
        break
      case 4:
        click(els('dialog','button').find(p=>p.className==='store-cover'))
        assert(els('dialog','button').find(p=>p.className==='store-cover')['aria-pressed'])
        break
    }
    render(!en);assert(tabs()[i]['aria-pressed']);render(en)
    dlg().onKeyDown({target:{tagName:'BUTTON'},key:'ArrowLeft',preventDefault(){}});render()
    assert(tabs()[(i+4)%5]['aria-pressed'])
    dlg().onCancel({preventDefault(){}});render();assert(!dlg())
  }
  assert.deepEqual(els('plain','video').map(e=>e.src),['/media/bts.mp4','/media/fight.mp4'])
  assert(els('plain','video').every(el=>el.muted && el.loop && el.controls && el.playsInline))
  assert.equal(els('wire','button').length,11)
  const swipe=all.find(n=>n.className==='wire-images')
  swipe.onTouchStart({touches:[{clientX:255,clientY:125}]})
  swipe.onTouchEnd({changedTouches:[{clientX:90,clientY:125}]})
  let stopped=false
  swipe.onClickCapture({detail:1,nativeEvent:{pointerType:'touch'},stopPropagation(){stopped=true}})
  assert(stopped)
  render()
  assert.equal(all.find(p=>p['data-pack-frame']&&!p.hidden)['data-pack-frame'],titles[1])
  for(const i of [2,1,0]){
    tab('wire',i)
    assert.equal(all.find(p=>p['data-pack-frame']&&!p.hidden)['data-pack-frame'],titles[i])
    const launch=els('wire','button').filter(p=>p.className==='pack-thumb')[i]
    assert.equal(launch.children[0].type,'img')
    assert.equal(launch.children[1].props.children[1].props.children,titles[i])
    click(launch)
    assert.equal(pack(),titles[i])
    assert.equal(els('dialog','img').length,i===2?7:1)
    if(i===2){
      assert.match(els('dialog','small').at(-1).children,/依官網內容重排|Adapted from the official page/)
      assert.deepEqual(els('dialog','img').map(n=>n.src).slice(1,4),['/images/blast0.png','/images/blast1.png','/images/blast2.png'])
    }
    {
      const before=globalThis.requestAnimationFrame
      const box={scrollTop:150,scrollLeft:0,getBoundingClientRect:()=>({width:320,height:500,left:0,top:0})}
      const b={parentElement:box,offsetWidth:320,offsetHeight:1000}
      try{
        globalThis.requestAnimationFrame=fn=>{b.offsetWidth*=2;b.offsetHeight*=2;fn()}
        els('dialog','button').find(p=>p.className==='store-page').onClick({detail:0,currentTarget:b})
        render()
        assert(els('dialog','button').find(p=>p.className==='store-page')['aria-pressed'])
        assert.equal(box.scrollTop,550)
        assert.equal(box.scrollLeft,160)
        globalThis.requestAnimationFrame=fn=>{b.offsetWidth/=2;b.offsetHeight/=2;fn()}
        els('dialog','button').find(p=>p.className==='store-page').onClick({detail:0,currentTarget:b})
        render()
        assert(!els('dialog','button').find(p=>p.className==='store-page')['aria-pressed'])
        assert.equal(box.scrollTop,150)
        assert.equal(box.scrollLeft,0)
      }finally{
        if(before)globalThis.requestAnimationFrame=before
        else delete globalThis.requestAnimationFrame
      }
    }
    assert.match(els('dialog','a')[0].href,/reallusion.com/)
    assert.match(els('dialog','a')[1].href,/youtube.com/)
    for(const movie of [1,2]){
      tab('dialog',movie)
      const vid=els('dialog','video')[0]
      assert(vid.controls && vid.muted && vid.playsInline && !vid.autoPlay)
      const name=movie===2?'bts':['fight','swat','explosion'][i]
      assert.equal(vid.src,'/media/'+name+'.mp4')
      assert.equal(vid.poster,'/images/film'+name+'.jpg')
      render(!en);assert.equal(els('dialog','video')[0].src,vid.src);render(en)
    }
    assert.deepEqual(tabs().map(t=>t.children),en?['Page','Video','Making of','Cover']:['商品頁','示範片','幕後','封面'])
    tab('dialog',3)
    assert.equal(els('dialog','h3').length,1)
    assert.equal(els('dialog','img')[0].src,els('wire','button').filter(p=>p.className==='pack-thumb')[i].children[0].props.src)
    click(els('dialog','button').find(p=>p.className==='store-cover'))
    assert(els('dialog','button').find(p=>p.className==='store-cover')['aria-pressed'])
    click(els('dialog','button')[1])
    assert.equal(pack(),titles[(i+1)%3])
    dlg().onKeyDown({target:{tagName:'BUTTON'},key:'ArrowLeft',preventDefault(){}});render()
    assert.equal(pack(),titles[i])
    dlg().onCancel({preventDefault(){}});render();assert(!dlg())
    click(els('wire','button').filter(n=>n.className==='pack-open')[i])
    assert.equal(pack(),titles[i])
    click(els('dialog','button')[2]);assert(!dlg())
  }
 }
 // Exercise the actual interval callback without sleeping or relying on a browser clock.
 const {window:oldWindow,document:oldDocument,setInterval:oldInterval,clearInterval:oldClear}=globalThis
 let active, motion, visibility
 const preference={matches:false,addEventListener(k,fn){motion=fn},removeEventListener(){}}
 try{
   globalThis.window={matchMedia:()=>preference}
   globalThis.document={hidden:false,addEventListener(k,fn){visibility=fn},removeEventListener(){}}
   globalThis.setInterval=(tick,ms)=>{assert.equal(ms,3000);active=tick;return tick}
   globalThis.clearInterval=timer=>{assert.equal(active,timer);active=null}
   lib.reset()
   function rerender(){
     lib.rewind();all=[];visit(lib.Gallery({}))
     return els('wire','figure')[0]
   }
   rerender()
   const cleanup=lib.effects[0]()
   rerender()
   const stop=lib.effects[1]()
   for(const name of [titles[1],titles[2],titles[0]]){
     active();rerender()
     assert.equal(all.find(n=>n['data-pack-frame']&&!n.hidden)['data-pack-frame'],name)
   }
   stop()
   const blocked=()=>{rerender();lib.effects[1]();assert(!active)}
   rerender().onPointerEnter({pointerType:'mouse'});blocked()
   rerender().onPointerLeave()
   rerender();lib.effects[1]()()
   document.hidden=true;visibility();blocked()
   document.hidden=false;visibility()
   preference.matches=true;motion();blocked()
   preference.matches=false;motion()
   rerender().onFocus();blocked()
   cleanup()
 }finally{
   if(oldWindow)globalThis.window=oldWindow
   else delete globalThis.window
   if(oldDocument)globalThis.document=oldDocument
   else delete globalThis.document
   globalThis.setInterval=oldInterval
   globalThis.clearInterval=oldClear
 }
 console.log('PASS Content Store · '+steps+' component states · zh/en, 5 post-launch decisions, 12 thumbnails and previews, 5 supplied covers, 43 related links, 2 character modes, 5 HD Alien showcase tabs, 4 creator videos, two silent loops, 3 packs × 4 tabs, product pages, 6 video sources, 3s interval, swipe, page + cover zoom, wrap, close, cancel.')
}finally{await rm(outDir,{recursive:true,force:true})}
