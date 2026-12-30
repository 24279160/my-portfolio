// Exercise a built site on localhost and optionally its single-file counterpart.
// Requires Playwright and Chrome (or set BROWSER_CHANNEL=chromium).
// node scripts/test-notes.cjs http://127.0.0.1:4173 ../Ren-V24.html
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const [origin, singleFile] = process.argv.slice(2)
if (!origin && !singleFile) throw Error('Supply a local URL or use - followed by an offline file')
const errors = []

async function run(browser, base, offline) {
 const tab=await browser.newPage({viewport:{width:1440,height:940},reducedMotion:'reduce'})
 tab.setDefaultTimeout(8000)
 tab.on('pageerror',e=>errors.push(e.message.slice(0,240)))
 tab.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,240))})
 const target=offline?tab.frameLocator('main>iframe'):tab
 const find=q=>target.locator(q)
 const waitFor=async q=>find(q).first().waitFor({state:'attached'})
 const visible=async q=>find(q).first().waitFor({state:'visible'})
 const goto=async route=>{
   const url=offline?base+'#'+route:new URL(route,base).href
   if(offline&&tab.url()!=='about:blank')await tab.goto('about:blank')
   await tab.goto(url,{waitUntil:'load'})
   await waitFor('#root[data-page]')
 }
 const cards=()=>find('main a.wn-card').evaluateAll(list=>list.map(a=>a.getAttribute('href')))
 async function layout(label){
   const report=await find('body').evaluate(async body=>{
    const doc=body.ownerDocument
    await doc.fonts.ready
    const imgs=[...doc.querySelectorAll('main img')]
    const broken=[]
    await Promise.all(imgs.map(async img=>{
      img.loading='eager'
      try{await img.decode()}catch{broken.push(img.alt||img.src.slice(0,50))}
    }))
    return {broken,overflow:Math.max(0,body.scrollWidth-doc.documentElement.clientWidth-1)}
   })
   assert.deepEqual(report,{broken:[],overflow:0},label+' '+JSON.stringify(report))
 }
 const resize=async width=>tab.setViewportSize({width,height:width>700?960:810})
 const widths=offline?[1440,320]:[1440,768,390,320]
 for(const locale of ['','/en']){
   await resize(1440)
   const archive=locale+'/notes/',prd=archive+'prd/',wire=archive+'wire-stunts/',ai=archive+'ai/',flow=locale+'/workflow/'
   await goto(locale+'/#methods')
   await visible('#methods a.wn-card')
   const recent=await cards()
   assert.equal(recent.length,3)
   await waitFor('main .choices a[href="'+flow+'"]')
   await find('#methods a[href="'+archive+'"]').first().click()
   await visible('#notes-search')
   const all=await cards()
   assert.equal(all.length,5)
   assert.deepEqual(recent,all.slice(0,3))
   assert(all.includes(wire)&&all.includes(prd)&&all.includes(ai))
   for(const w of widths){
     await resize(w)
     await layout(archive+' '+w)
   }
   await resize(390)
   const search=find('#notes-search')
   const card=route=>'a.wn-card[href="'+route+'"]'
   await search.fill('wIre stunts')
   await find(card(ai)).waitFor({state:'detached'})
   await visible(card(wire))
   assert(!(await cards()).includes(ai))
   await search.fill('')
   await visible(card(ai))
   // Search using a short fragment of the actual card summary.
   const text=await find(card(wire)+' p').first().textContent()
   const summary=text.trim().slice(0,10)
   assert(summary)
   await search.fill(summary)
   await find(card(ai)).waitFor({state:'detached'})
   await visible(card(wire))
   assert((await cards()).length<5)
   await search.fill('')
   if(!locale){
    await search.fill('履歷')
    await visible(card(prd))
    await search.fill('')
   }
   await waitFor(card(ai))
   await find('button[data-topic="planning"]').click()
   await find(card(wire)).waitFor({state:'detached'})
   await visible(card(prd))
   assert(!(await cards()).includes(wire))
   await search.fill('Wire Stunts')
   await visible('.wn-empty')
   assert.equal((await cards()).length,0)
   await find('.wn-empty .wn-reset,button.wn-reset').last().click()
   await visible(card(wire))
   assert.deepEqual(await cards(),all)
   assert.equal(await search.inputValue(),'')
   await find('button[data-topic="planning"]').click()
   await search.fill('PRD')
   await visible(card(prd))
   assert.deepEqual(await cards(),[prd])
   await find(card(prd)).click()
   await visible('.wn-body')
   for(const w of widths){await resize(w);await layout(prd+' '+w)}
   await resize(390)
   const actions=find('.wn-accept .wn-actions button')
   for(const [button,name] of [[actions.last(),locale?'Project Manager':'專案經理'],[actions.first(),locale?'Product Manager':'產品經理']]){
     await button.click()
     assert.deepEqual(await find('.wn-result dd').allTextContents(),[name,name])
   }
   if(offline){
    await tab.locator('#openbar').click()
    await tab.locator('#back').click()
    await tab.locator('#closebar').click()
   }else await tab.goBack()
   await visible('#notes-search')
   await find(card(wire)).waitFor({state:'detached'})
   assert.equal(await search.inputValue(),'PRD')
   assert.deepEqual(await cards(),[prd])
   await goto(wire)
   await visible('.wn-body')
   for(const w of widths){await resize(w);await layout(wire+' '+w)}
   await find('.wn-body a[href="'+locale+'/content-store/#motion"]').first().click()
   await waitFor('#motion')
   await goto(ai)
   await visible('.wn-body')
   await find('.wn-foot a[href="'+flow+'"]').click()
   await visible('#review')
   await goto(flow+'#revisions')
   for(const selector of ['#ai-task-pick-7','#ai-issue-pick-4']){
     await find(selector).click()
     await waitFor(selector+'[aria-pressed="true"]')
   }
   console.log('PASS',offline?'offline':'web',locale||'/zh','filters, title + summary search, empty state, reset, back, images, mobile layout, case link, AI tasks')
 }
 await tab.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--disable-background-networking','--disable-extensions']})
 try{
   if(origin&&origin!=='-')await run(browser,origin,false)
   if(singleFile)await run(browser,pathToFileURL(singleFile).href,true)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1})
