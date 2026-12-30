import {readFile,writeFile,readdir} from 'node:fs/promises'
import {pages} from '../src/pages.js'
const read=async name=>readFile(name,'utf8')
const data={pages:{},images:{}}
const assets=await readdir('dist/assets')
const js=assets.filter(name=>name.endsWith('.js'))
if(js.length!==1)throw Error('Expected a single browser bundle')
data.js=await read('dist/assets/'+js[0])
const css=await read('dist/assets/'+assets.find(n=>n.endsWith('.css')))
for(const image of await readdir('dist/images')){
  if(/\.(webp|jpe?g|png|gif|svg)$/.test(image))data.images['/images/'+image]=(await readFile('dist/images/'+image)).toString('base64')
}
for(const {path} of Object.values(pages)){
 const page=await read('dist'+path+'index.html')
 data.pages[path]=page.replace(/<script type="module"[^>]+><\/script>/,'').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>').replace(/<link rel="icon"[^>]*>/,'')
}
data.videos={}
for (const f of await readdir('dist/media')) {
 if (f.endsWith('.mp4')) data.videos['/media/'+f]=(await readFile('dist/media/'+f)).toString('base64')
}
const wrapper=await read('scripts/preview.html')
const pack=JSON.stringify(data).replace(/</g,'\\u003c')
const out=wrapper.replace('__PACKAGE__',()=>pack)
await writeFile(process.argv[2]||'preview.html',out)
console.log('Created offline preview',Object.keys(data.pages).length,'pages',Object.keys(data.images).length,'images')
