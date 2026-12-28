/** Exercise the search component's state transitions without browser dependencies. */
import {build} from 'vite'
import {rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const outDir='.search-test'
const hooks=`
 let state=[],cursor=0,english=false
 export function reset(){state=[]}
 export function ready(en){cursor=0;english=en}
 export function useEnglish(){return english}
 export function useEffect(){}
 export function useRef(current){return useState({current})[0]}
 export function useState(initial){
  const key=cursor++
  if(!(key in state))state[key]=initial
  return [state[key],v=>{state[key]=typeof v==='function'?v(state[key]):v}]
 }
`
await build({logLevel:'error',publicDir:false,plugins:[{
  name:'test-search',enforce:'pre',
  resolveId(id){if(id==='virtual:search')return '\0search'},
  load(id){if(id==='\0search')return hooks},
  transform(source,id){
    if(id===resolve('src/render.jsx'))return "export {default as Demo} from './ActorSearch.jsx'; export {reset,ready} from 'virtual:search'"
    if(id===resolve('src/ActorSearch.jsx'))return source.replace(/from '(?:react|\.\/language\.js)'/g,"from 'virtual:search'")
  }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'events.mjs'}}}})
const originalSetTimeout=globalThis.setTimeout
const originalClearTimeout=globalThis.clearTimeout
try{
  const {ready,reset,Demo}=await import('../'+outDir+'/events.mjs')
  let active,flat=[],en
  globalThis.setTimeout=fn=>active=fn
  globalThis.clearTimeout=id=>{if(id===active)active=null}
  function visit(node){
    if(Array.isArray(node))return node.forEach(visit)
    if(!node?.props)return
    const {props,type}=node
    flat.push({type,...props})
    visit(props.children)
  }
  function render(){flat=[];ready(en);visit(Demo())}
  const all=cls=>flat.filter(el=>el.className===cls)
  const one=cls=>{const el=all(cls)[0];assert(el,cls);return el}
  function click(cls,i=0){
    const el=all(cls)[i]
    assert(el?.onClick,cls)
    el.onClick({});render()
  }
  function change(value){one('ac-input').onChange({target:{value}});render()}
  function start(){
    one('ac-head').onSubmit({preventDefault(){}});render()
    assert(one('ac-results')['aria-busy']);assert(active)
  }
  function submit(){start();active();render();assert(!one('ac-results')['aria-busy'])}
  for(en of [true,false]){
    reset();render()
    assert.equal(all('ac-result').length,8)
    click('ac-tips');one('ac-tip-content')
    click('ac-example')
    assert.equal(one('ac-input').value,'A scared child turns around and runs away')
    start();click('ac-erase');assert(!active)
    change('小孩害怕地轉身跑開');submit();one('ac-token')
    assert.equal(one('ac-title').children,'Fearful Turn & Run A…')
    click('ac-result');one('ac-detail');click('ac-next');click('ac-previous');click('ac-close')
    flat.find(el=>el.type==='select').onChange({target:{value:'high'}});render()
    assert.equal(one('ac-price').children[1],'4.50')
    click('ac-mode')
    const sel=flat.filter(el=>'aria-pressed' in el)
    assert.equal(sel.length,2)
    sel[1].onClick();render()
    assert.equal(one('ac-input')['aria-label'],'Keyword Search')
    submit();one('ac-blank')
    click('ac-example');submit()
    assert.equal(all('ac-result').length,1)
    assert.equal(one('ac-title').children,'Run Escape')
    click('ac-token')
    assert.equal(one('ac-input').value,'')
  }
  console.log('ActorCore demo passed in both languages: switch, sample, cancel, Chinese query, sort, still preview, empty results, keyword and clear.')
}finally{
  globalThis.setTimeout=originalSetTimeout;globalThis.clearTimeout=originalClearTimeout
  await rm(outDir,{recursive:true,force:true})
}
