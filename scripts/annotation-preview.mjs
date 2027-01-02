// Local edition of three ActorCore sections, built straight from the bilingual site components.
import {build} from 'vite'
import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'

const file=process.argv[2]||'V36_互動修改導覽.html'
// ActorTour, ActorRecording and OfferEditor supply their own inline styles.
const css=await readFile('src/styles/annotation.css','utf8')
const entry=[
 "import {createRoot} from 'react-dom/client'",
 "import {createElement as h} from 'react'",
 "import ActorTour from './ActorTour.jsx'",
 "import {ActorAnnotation} from './ActorLabs.jsx'",
 "import OfferEditor from './OfferEditor.jsx'",
 "const mount=(id,component,props={})=>createRoot(document.getElementById(id)).render(h(component,{en:false,...props}))",
 "mount('tour',ActorTour,{guide:true})",
 "mount('walkthrough',ActorAnnotation,{initialStep:2})",
 "mount('editor',OfferEditor)"
].join('\n')
const built=await build({
 logLevel:'error',publicDir:false,
 plugins:[{name:'v36-guide',enforce:'pre',transform(source,id){if(id===resolve('src/render.jsx'))return entry}}],
 define:{'process.env.NODE_ENV':'"production"'},
 build:{write:false,lib:{entry:'src/render.jsx',name:'PortfolioGuide',formats:['iife']}}
})
const {output}=Array.isArray(built)?built[0]:built
const code=output.find(x=>x.type==='chunk').code
for(const token of ['at-guide','at-video','mt-scrub','mt-tag-','mt-step-','ActorStages.png','mt-movie','offer-editor','offerpage.jpg'])assert(code.includes(token),token)

// Include only the assets used by these components. A shared table covers alternate states,
// the nested SVG image used for products, and the editor's full library of replacement art.
const media=/["'\x60](\/(?:images|media)\/[\w.-]+\.(?:png|jpg|jpeg|webp|svg|mp4|vtt))["'\x60]/g
const paths=[...new Set([...code.matchAll(media)].map(m=>m[1]))]
const types={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',webp:'image/webp',mp4:'video/mp4',vtt:'text/vtt'}
const data=[]
for(const path of paths){
 const bytes=await readFile('public'+path)
 assert(bytes.length>0,path)
 if(path.endsWith('.mp4'))assert(bytes.subarray(4,8).toString()==='ftyp',path)
 data.push('data:'+types[path.split('.').at(-1)]+';base64,'+bytes.toString('base64'))
}
const editor=await readFile('src/OfferEditor.jsx','utf8')
for(const m of editor.matchAll(media))assert(paths.includes(m[1]),'Missing editor asset '+m[1])
assert(paths.includes('/media/actor-search.mp4')&&paths.includes('/media/actor-guide.mp4'),'Missing search or tour footage')
const bundle=code.replace(media,(_,path)=>'(__v36media['+paths.indexOf(path)+'])')
assert(!/\/(?:images|media)\/[\w.-]+\.(?:png|jpg|jpeg|webp|svg|mp4|vtt)/.test(bundle+css),'Unresolved media reference')
const js='const __v36media='+JSON.stringify(data)+';\n'+bundle.replaceAll('</script','<\\/script')
new Script(js)
const html=[
 '<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>ActorCore 商城、動作搜尋與活動頁後台｜鄭人豪作品集 · V36</title><style>',
 '*{box-sizing:border-box}[hidden]{display:none!important}:root{--eng:Arial,sans-serif;--en:Arial,sans-serif;--dull:#526075;--line:#d8e3e5;--ink:#141e2d;--copper:#9a480f;--green:#106457;--accent:#e38740;--fog:#eff3f7;--sand:#fff1df;scroll-padding-top:64px;color:var(--ink);font:17px/1.75 "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif}',
 'body,h1,h2,h3,h4,p,figure{margin:0}body{background:white}button,input,select,textarea{font:inherit}button{cursor:pointer;padding:0;border:0}img,video{max-width:100%}a{color:inherit;text-underline-offset:4px}button:focus-visible,a:focus-visible{outline:3px solid #dc7326;outline-offset:3px}',
 '#reader{width:min(948px,92%);margin-inline:auto}#mast{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:18px 0 2px;font-size:14px}#mast span{color:var(--dull)}',
 '#links{display:flex;position:sticky;top:0;z-index:30;gap:clamp(12px,3.2vw,30px);padding:10px 0;background:#fff;border-bottom:1px solid var(--line);font-size:15px;white-space:nowrap;overflow-x:auto}#links a{font-weight:650;color:#07594e;text-decoration:none;padding:4px}#links a:hover{text-decoration:underline}#links a:focus-visible{outline-offset:-2px}',
 '.part{padding:30px 0 22px;border-bottom:1px solid var(--line)}.part>h2,.part>h1{font-size:clamp(23px,3.5vw,31px);line-height:1.42;letter-spacing:-.02em;margin:5px 0 12px}.part>p{color:#35485d;margin-bottom:18px}.tag{color:var(--copper);font:700 13px/1.4 var(--en);letter-spacing:.09em}.tag:before{content:"";width:26px;height:2px;display:inline-block;vertical-align:middle;margin-right:10px;background:#e38740}',
 'footer{display:flex;justify-content:space-between;gap:14px;font-size:14px;padding:18px 0 36px;color:var(--dull)}footer a{white-space:nowrap}',
 '@media(max-width:600px){:root{font-size:16px}#mast{font-size:12px}.part{padding:22px 0 16px}#links{font-size:14px;gap:6px;justify-content:space-between}footer{flex-wrap:wrap}}@media print{#links,footer{display:none}}',css,
 '</style></head><body><div id="reader"><header id="mast"><b>鄭人豪　／　ActorCore</b><span>V36　互動導覽</span></header>',
 '<nav id="links" aria-label="案例導覽"><a href="#context">商城導覽</a><a href="#annotation">動作搜尋</a><a href="#offer">活動頁後台</a></nav>',
 '<main><section class="part" id="context"><span class="tag">02　／　商城導覽</span><h1>創作者如何在 ActorCore 找到適合的 3D 素材？</h1>',
 '<div id="tour"><p>創作者先挑選符合場景的角色，再預覽套組和動作，確認能否接上分鏡。請用瀏覽器開啟這份檔案，觀看三段操作示範。</p></div></section>',
 '<section class="part" id="annotation"><span class="tag">04　／　動作搜尋</span><h2>多描述一點情境，搜尋結果有什麼不同？</h2>',
 '<div id="walkthrough"><p>在跑步動作中加入角色和受驚逃跑的情境，搜尋結果會出現躲藏、逃離等相關動作。請用瀏覽器開啟這份檔案，觀看實際搜尋過程。</p></div></section>',
 '<section class="part" id="offer"><span class="tag">06　／　活動頁後台</span><h2>營運人員如何更新商城的活動版位？</h2>',
 '<div id="editor"><p>營運人員可以選取版位，更換圖片、文字和連結，再預覽商城的顯示效果。請用瀏覽器開啟這份檔案，操作後台原型。</p></div></section></main>',
 '<footer><span>鄭人豪　／　ActorCore 專案節選</span><a href="#mast">回頁首 ↑</a></footer></div><script>',js,'</script></body></html>'
].join('\n')
assert(!html.includes('undefined</')&&html.split('</script>').length===2)
assert.equal((html.match(/data:video\/mp4;base64,/g)||[]).length,paths.filter(p=>p.endsWith('.mp4')).length)
assert(!/<(?:link|script|video|img)[^>]* (?:href|src)="\//.test(html))
for(const hash of ['context','annotation','offer'])assert(html.includes('href="#'+hash+'"')&&html.includes('id="'+hash+'"'))
await writeFile(file,html)
console.log('PASS standalone guide',file,paths)
