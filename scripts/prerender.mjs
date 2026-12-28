import {build} from 'vite'
import {mkdir, readFile,writeFile, rm} from 'node:fs/promises'
import path from 'node:path'
import {pages} from '../src/pages.js'

// Render the same React components into static, individually addressable pages.
const bundle='.build-render'
await build({
  logLevel:'warn',publicDir:false,
  build:{ssr:'src/render.jsx',outDir:bundle,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'render.mjs'}}}
})
const {render}=await import('../'+bundle+'/render.mjs')
const index=await readFile('dist/index.html','utf8')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
for (const [id,{path:route,title,description}] of Object.entries(pages)){
  const directory=path.join('dist', route)
  const markup=render(id)
  if(!markup.includes('<h1')||!index.includes('<div id="root"></div>'))throw new Error('Cannot render '+route)
  const tags=[
    '<title>'+esc(title)+'</title>',
    '<meta name="description" content="'+esc(description)+'">',
    '<meta property="og:title" content="'+esc(title)+'">',
    '<meta property="og:description" content="'+esc(description)+'">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="'+(id.startsWith('en')?'en_US':'zh_TW')+'">'
  ].join('\n    ')
  const page=index.replace(/<title>.*?<\/title>/,()=>tags)
    .replace('<html lang="zh-Hant-TW">',id.startsWith('en')?'<html lang="en">':'<html lang="zh-Hant-TW">')
    .replace('<div id="root"></div>',()=>'<div id="root" data-page="'+id+'">'+markup+'</div>')
  await mkdir(directory,{recursive:true})
  await writeFile(path.join(directory,'index.html'),id.startsWith('en')?page.replace('已顯示靜態內容。使用支援 JavaScript 的瀏覽器可操作互動示範。','Static view. Enable JavaScript for interactive examples.'):page)
  console.log('Rendered',route)
}
await rm(bundle,{recursive:true,force:true})
