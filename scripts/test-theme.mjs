/** Exercise the local ActorCore theme browser as a React event tree.
 * No network, deployed site, browser globals or live product data are required. */
import {build} from 'vite'
import {rm} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

const outDir='.check-theme-events'
const hooks=`
  let model=[],cursor=0
  export function rewind(){cursor=0}
  export function reset(){model=[];rewind()}
  export function useState(initial){
    const i=cursor++
    if(!(i in model))model[i]=initial
    return [model[i],value=>{model[i]=typeof value==='function'?value(model[i]):value}]
  }
  export function useRef(initial){return useState({current:initial})[0]}`
const originalFrame=globalThis.requestAnimationFrame
try{
  await build({logLevel:'error',publicDir:false,plugins:[{
    name:'isolated-theme-events',enforce:'pre',
    resolveId(id){if(id==='virtual:theme-hooks')return '\0theme-hooks'},
    load(id){if(id==='\0theme-hooks')return hooks},
    transform(src,id){
      if(id===resolve('src/render.jsx'))return `
        export {default as Browser} from './ThemeDemo.jsx'
        export {rewind,reset} from 'virtual:theme-hooks'`
      if(id===resolve('src/ThemeDemo.jsx'))return src.replace("from 'react'","from 'virtual:theme-hooks'")
    }
  }],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
  const lib=await import('../'+outDir+'/handlers.mjs')
  let actions=0
  for(const en of [false,true]){
    lib.reset()
    let nodes,focusEvents=0,scrollEvents=0
    const frames=[]
    globalThis.requestAnimationFrame=fn=>frames.push(fn)
    function visit(node){
      if(Array.isArray(node)){node.forEach(visit);return}
      if(en&&typeof node==='string')assert.doesNotMatch(node,/[一-鿿]/u)
      if(!node?.props||node.type==='style')return
      const {type,props}=node
      if(typeof type==='function'){visit(type(props));return}
      if(en)assert.doesNotMatch(props['aria-label']||' ',/[一-鿿]/u)
      nodes.push({type,...props})
      visit(props.children)
    }
    function render(){
      lib.rewind(); nodes=[]
      visit(lib.Browser({en}))
      const root=nodes.find(p=>p.id==='theme-browser')
      assert(root)
      root.ref.current={
        focus(options){assert.equal(options.preventScroll,true);focusEvents++},
        getBoundingClientRect(){return {top:0}},
        scrollIntoView(options){assert.equal(options.block,'start');scrollEvents++}
      }
      frames.splice(0).forEach(fn=>fn())
    }
    const byClass=name=>nodes.filter(p=>p.className===name)
    const find=name=>{const group=byClass(name);assert.equal(group.length,1,name);return group[0]}
    const entries=()=>nodes.filter(p=>p['aria-controls']==='theme-browser')
    const filters=()=>nodes.filter(p=>p.type==='button'&&!p['aria-controls']&&typeof p['aria-pressed']==='boolean')
    const stage=expected=>assert.equal(find('th9-prompt').children[0].props.children,expected)
    const click=p=>{assert(p?.onClick&&!p.disabled);p.onClick();actions++;render()}
    const key=key=>{find('th9-store').onKeyDown({key});actions++;render()}
    const selected=(arr,i)=>assert.deepEqual(arr.map(p=>p['aria-pressed']),arr.map((_,j)=>j===i))
    const shown=()=>byClass('th9-name').map(p=>p.children)
    const details=title=>{
      stage('03')
      assert.equal(nodes.find(p=>p.type==='strong')?.children,title)
      assert.equal(shown().length,0)
      assert.equal(byClass('th9-frame').length,1)
      assert.match(find('th9-frame').style.backgroundImage,/themeresult\.jpg/)
    }
    const step=next=>click(nodes.find(p=>p['aria-label']===(en?(next?'Next preview':'Previous preview'):(next?'下一個預覽':'上一個預覽'))))
    let baseline=null
    render()
    stage('01A')
    assert.equal(entries().length,2)
    for(const i of [0,1]){
      const source=i?'01B':'01A'
      const launch=i?'th9-tag':'th9-highlight'
      click(entries()[i]);stage(source);selected(entries(),i)
      key('Escape');stage(source)
      assert.match(byClass('th9-frame')[0].style.backgroundImage,i?/themetags\.jpg/:/themehome\.jpg/)
      click(find(launch));stage('02')
      assert.equal(byClass('th9-packs').length,1)
      assert.equal(byClass('th9-items').length,1)
      assert.equal(filters().length,3)
      selected(filters(),0)
      assert.equal(shown().length,9)
      assert.equal(new Set(shown()).size,9)
      if(!baseline)baseline=shown()
      else assert.deepEqual(shown(),baseline)
      for(const filter of [1,2]){
        click(filters()[filter]);stage('02');selected(filters(),filter)
        const names=filter===1?baseline.slice(0,3):baseline.slice(3)
        assert.deepEqual(shown(),names)
        assert.equal(byClass('th9-tile').length,names.length)
        const prices=byClass('th9-price').map(p=>p.children.join(''))
        for(let k=0;k<names.length;k++){
          click(byClass('th9-tile')[k]);details(names[k])
          assert.equal(find('th9-price').children.join(''),prices[k])
          if(k===0){
            key('Tab');details(names[k])
            step(false);details(names.at(-1))
            for(let j=0;j<names.length;j++){step(true);details(names[j])}
            step(true);details(names[0])
          }
          if(k%2)key('Escape')
          else click(find('th9-back'))
          stage('02');selected(filters(),filter);assert.deepEqual(shown(),names)
        }
      }
      click(filters()[0]);assert.deepEqual(shown(),baseline)
      if(i)key('Escape')
      else click(find('th9-back'))
      stage(source);selected(entries(),i)
      click(find(launch));click(filters()[2]);click(byClass('th9-tile')[1]);stage('03')
      click(entries()[1-i]);stage(i?'01A':'01B')
      click(find(i?'th9-highlight':'th9-tag'));stage('02');selected(filters(),0)
      assert.deepEqual(shown(),baseline)
    }
    assert(focusEvents>0);assert.equal(focusEvents,scrollEvents)
  }
  console.log('PASS ActorCore themes · '+actions+' actions · zh/en, 2 sources, 3 filters, 9 previews, price retention, forward/back wrap, Back, Escape, reset and focus requests.')
}finally{
  if(originalFrame)globalThis.requestAnimationFrame=originalFrame
  else delete globalThis.requestAnimationFrame
  await rm(outDir,{recursive:true,force:true})
}
