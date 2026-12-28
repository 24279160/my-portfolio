/** Exercise OfferEditor in memory. Tests the UI state and event handlers, not browser layout or live links. */
import {transformWithOxc} from 'vite'
import {readFileSync} from 'node:fs'
import React from 'react'
import {strict as assert} from 'node:assert'
import * as icons from 'lucide-react'
const {code}=await transformWithOxc(readFileSync("src/OfferEditor.jsx",'utf8'),'src/OfferEditor.jsx',{jsx:{runtime:'classic'}})
let cursor=0,state=[]
function mockState(init){
 const key=cursor++
 if(!(key in state))state[key]=init
 return [state[key],v=>{state[key]=typeof v==='function'?v(state[key]):v}]
}
const slides=[]
let reduced=false
const browser={matchMedia:()=>({matches:reduced})}
const mockRef=init=>({current:init??{scrollWidth:800,clientWidth:400,scrollLeft:0,scrollTo:v=>slides.push(v),querySelector:()=>null,querySelectorAll:()=>[],scrollIntoView(){},getBoundingClientRect:()=>({top:210})}})
const source=code.replace(/import .*?from "react";/,'').replace(/import (.*?) from "lucide-react";/,'const $1=icons;').replace(/import sheet.*?;/,"const sheet=''").replace("export default function OfferEditor","function OfferEditor")
const {OfferEditor,original,invalid,destination}=new Function('React','icons','useRef','useState','requestAnimationFrame','window',source+'\n return {OfferEditor,original,invalid,destination}')(React,icons,mockRef,mockState,f=>f(),browser)
let all=[],rows=[],locale=false
const visit=(el,row)=>{
 if(Array.isArray(el))return el.forEach(child=>visit(child,row))
 if(!el?.props)return
 if(typeof el.type==='function')return visit(el.type(el.props),row)
 if(el.props.className==='oe-products'){row=[];rows.push(row)}
 row?.push(el)
 all.push(el)
 visit(el.props.children,row)
}
function render(en=locale){locale=en;cursor=0;all=[];rows=[];visit(OfferEditor({en}))}
function text(node){if(typeof node==='string')return node;if(Array.isArray(node))return node.map(text).join('');return node?.props?.children?text(node.props.children):''}
function get(test){const o=all.find(test);if(!o)throw Error(test.toString());return o.props}
const byName=name=>get(x=>x.props.name===name)
function click(label){get(x=>x.type==='button'&&(x.props['aria-label']===label||text(x)===label)).onClick();render()}
function change(key,value){byName(key).onChange({target:{value}});render()}
function choose(value){get(x=>x.type==='select').onChange({target:{value}});render()}
function link(){return get(x=>x.type==='a').href}
const campaignIds=['hero','pack','gift','volume','quantity','auto','combine','deals','register','reward','points','member','license']
assert.deepEqual(Object.keys(original.items),campaignIds)
assert.equal(Object.values(original.items).filter(item=>item.art!==undefined).length,11)
assert.deepEqual(Object.keys(original.groups),['features','discounts','rewards'])
const tabs=i=>rows[i].filter(x=>x.props['aria-pressed']!==undefined)
const cards=i=>rows[i].filter(x=>x.props.className?.startsWith('oe-product '))
const active=i=>tabs(i).findIndex(x=>x.props['aria-pressed'])
function press(button){button.props.onClick();render()}
function checkRows(preview){
 const draft=state[0], selected=state[2], snapshot=JSON.stringify(draft)
 assert.equal(rows.length,2)
 assert.deepEqual(rows.map(row=>row[0].props['aria-label']),['New Release','Best Seller'])
 assert.deepEqual(all.filter(x=>x.type==='option').map(x=>x.props.value),preview?[]:campaignIds)
 assert.equal(rows.flat().filter(x=>'data-active' in x.props||'data-o9' in x.props||x.type==='input').length,0)
 for(let i=0;i<2;i++){
   assert.deepEqual(tabs(i).map(text),['Actor','Motion','Prop'])
   const other=active(1-i)
   for(let cat=0;cat<3;cat++){
     press(tabs(i)[cat])
     assert.equal(active(i),cat)
     assert.equal(active(1-i),other)
     assert.equal(cards(i).length,8)
     assert.equal(new Set(cards(i).map(text)).size,8)
     for(const arrow of ['上一批商品','下一批商品']){
       reduced=arrow==='上一批商品'
       press(rows[i].find(x=>x.props['aria-label']===arrow))
       assert.deepEqual(slides.at(-1),reduced?{left:400,behavior:'instant'}:{left:312,behavior:'smooth'})
     }
     const catalogue='https://actorcore.reallusion.com/3d-'+['actor','motion','prop'][cat]
     for(let k=0;k<8;k++){
       const card=cards(i)[k]
       const name=card.props['aria-label'].replace('查看商品 ','')
       assert.equal(text(card),(i?'HOT':'NEW')+name+'$30.00')
       press(card)
       assert(text(get(x=>x.props.className==='oe-review').children).includes(name))
       if(cat===1)assert(link().startsWith('https://www.reallusion.com/contentstore/iclone/3d-animation/'))
       else assert.equal(link(),catalogue)
       if(!i&&!cat&&k===2){
         assert.equal(name,'Service-F-0003')
         assert.equal(get(x=>x.type==='svg'&&x.props.className==='oe-art').viewBox,'344 596 84 84')
         render(true)
         assert(text(get(x=>x.props.className==='oe-review').children).includes('Actor catalogue'))
         render(false)
       }
       if(i===0&&cat===1&&k===2)assert(link().includes('explosion-stunts'))
     }
     press(rows[i].find(x=>x.type==='button'&&text(x)==='See More'))
     assert.equal(link(),catalogue)
     assert.equal(state[2],selected)
     assert.equal(state[0],draft)
     assert.equal(JSON.stringify(draft),snapshot)
   }
   press(tabs(i)[0])
 }
}
for(const item of Object.values(original.items))assert(!invalid(item),item.id)
for(const bad of ['javascript:alert(0)','http://abc@evil.com','ftp://example.com','data:text/plain,abc','//fake.abc'])assert(!destination(bad))
render()
checkRows(false)
for(const item of Object.values(original.items)){
 choose(item.id)
 assert.equal(item.title,byName('title').value)
 assert(all.some(x=>x.props['data-o9']===item.id))
 if(item.art!==undefined)assert.equal(item.link,byName('link').value)
 item.actions.forEach((a,i)=>assert.equal(a.href,byName('url-'+i).value))
}
choose('hero')
const upload = get(x=>x.props?.type==='file')
for(const file of [{type:'text/plain',size:1},{type:'image/jpeg',size:6*1024*1024}]) {
 upload.onChange({target:{files:[file]}})
 render()
 assert.match(get(x=>x.props?.role==='status').children,/5 MB/)
}
click('Holiday')
assert.equal(state[0].items.hero.art,'/images/offerwinter.jpg')
assert.equal(state[0].items.gift.art,original.items.gift.art)
change('title','Banner Test')
change('link','https://example.com/banner')
change('url-0','https://example.com/buy')
change('url-1','javascript:alert(0)')
choose('gift')
click('儲存並預覽')
assert.equal(get(x=>x.type==='select').value,'hero')
change('url-1','https://example.com/terms')
choose('gift')
click('往前移')
assert.deepEqual(state[0].groups.features,['gift','pack'])
change('title','Monthly gift')
checkRows(false)
click('儲存並預覽')
click('查看圖片連結 Banner Test');assert.equal(link(),'https://example.com/banner')
click('Banner Test · SHOP NOW');assert.equal(link(),'https://example.com/buy')
click('Banner Test · LEARN MORE');assert.equal(link(),'https://example.com/terms')
click('查看圖片連結 Monthly gift');assert.equal(link(),original.items.gift.link)
checkRows(true)
click('返回編輯')
assert.equal(byName('title').value,'Monthly gift')
change('title','More')
click('取消變更');assert.equal(byName('title').value,'Monthly gift')
render(true);assert.equal(byName('title').value,'Monthly gift')
click('Reset all');assert.equal(byName('title').value,original.items.hero.title)
console.log('PASS Offer editor · 13 campaign slots · 2 read-only rows, 6 tabs, 48 cards, arrows and See More in edit and preview · independent artwork, upload guards, validation, list order, CTA and image destinations, language switch, discard and restore.')
