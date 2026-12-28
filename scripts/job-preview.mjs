// Small standalone case preview. Only other case links point to the live portfolio.
import {readFile,writeFile} from 'node:fs/promises'
const read=name=>readFile('dist'+name,'utf8')
const html=await read('/1111/index.html')
const js=await read(html.match(/<script type="module"[^>]*src="([^"]+)"/)[1])
const css=await read(html.match(/<link rel="stylesheet"[^>]*href="([^"]+)"/)[1])
const out=html.replace(/<link rel="icon"[^>]*>/,'').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
.replace(/<script type="module"[^>]*><\/script>/,'')
.replace('</body>',()=>`<script type="module">
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="/"]')
 if(!a||e.defaultPrevented)return
 e.preventDefault()
 window.location.assign(new URL(a.getAttribute('href'),'https://ren-hao-portfolio.vercel.app/'))
})
${js.replace(/<\/script/ig,'<\\/script')}
</script></body>`)
if(out.includes('src="/assets/')||out.includes('href="/assets/'))throw Error('Missing assets')
await writeFile('Ren-V18-1111.html',out)
