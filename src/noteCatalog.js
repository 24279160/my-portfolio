// Publication date, then a stable editorial order for entries sharing a day.
// Topic labels and the archive filters are derived from the same records.
const topics={
 strategy:['產品策略','Product strategy'],
 planning:['產品規劃','Product planning'],
 project:['專案管理','Project management'],
 ai:['AI 協作','AI workflow']
}
const covers={summer:'/images/notes-summer.webp',campaign:'/images/notes-campaign.webp',workflow:'/images/notes-ai.webp',wire:'/images/notes-wire.webp',prd:'/images/notes-prd.webp'}
const records=[
 {
  id:'summer',date:'2026-12-30',order:2,topic:'strategy',duration:3,
  company:['1111 人力銀行','1111 Job Bank'],role:['求職 App 產品規劃','Job search app planning'],
  title:['從數據到產品決策，我規劃產品策略的過程','How I used job search data to set summer product priorities'],
  blurb:['七月和八月都在放暑假，求職行為卻有差異。我把瀏覽、投遞和職缺供給放在一起看，決定哪些功能優先做、哪些先等一等。','July and August were both summer break. Browsing, applications and job supply pointed to different priorities for each month.'],
  keywords:'暑期 打工 立即上工 優先順序 需求排序 數據分析 投遞率 roadmap prioritization',
  toc:[['signals','數據比較','Comparing data'],['priorities','供需判斷','Supply and demand'],['decision','開發順序','Priorities']],
  related:['/1111/','1111 求職 App 的履歷健檢與更新提醒','1111 résumé reviews and reminders']
 },
 {
  id:'campaign',date:'2026-12-30',order:1,topic:'project',duration:2,
  company:['甲尚 Reallusion','Reallusion'],role:['3D 數位商品企劃','3D product planning'],
  title:['面對跨部門的臨時需求，我會先確認真正要解決的問題','How I handled a last-minute request across teams'],
  blurb:['營運希望兩週內新增活動頁，工程已有其他優先任務。我提議改用現有版型，讓商品如期曝光，原專案也沒有延誤。','Operations needed a campaign in two weeks. I worked with the team to find a way to deliver it without delaying engineering’s other commitments.'],
  keywords:'商城 專案排程 溝通 協調 插單 時程 資源 交期 deadline scope campaign content store',
  toc:[['brief','釐清需求','The brief'],['scope','方案比較','Comparing options'],['lesson','協作心得','Lessons']],
  related:['/content-store/','Content Store 商品企劃與上市','Content Store product launches']
 },
 {
  id:'workflow',date:'2026-12-29',order:1,topic:'ai',path:'/workflow/',
  company:['1111 人力銀行','1111 Job Bank'],
  title:['從三天到一天，我如何將 AI 融入產品規劃流程','From three days to one with AI-assisted product planning'],
  blurb:['這是我完成一份中型工單的個人估時，包含人工檢查。從流程圖到互動原型，我會逐步核對 AI 初稿裡容易出錯的地方。','My estimate for a medium-sized ticket includes manual review. See how I check the specification, flow and prototype for conflicting behavior.'],
  keywords:'人工智慧 協作 工單 AI 工具 工作流程 ChatGPT workflow iteration prototype revisions'
 },
 {
  id:'wire',date:'2026-12-31',order:1,topic:'strategy',duration:3,path:'/notes/wire-stunts/',
  company:['甲尚 Reallusion','Reallusion'],role:['3D 數位商品企劃','3D product planning'],
  title:['從一大包到三款商品，我如何規劃 Wire Stunts 的商品組合','How I turned one Wire Stunts bundle into three products'],
  blurb:['這批特技動作原本打算合成一個大套組。和營運確認銷售狀況後，我們從創作者要拍的鏡頭出發，決定哪些動作值得一起買。','We initially considered one large pack of stunts. Sales patterns made us take a closer look at the shots animators needed and which motions belonged together.'],
  keywords:'商品定位 產品定位 市場需求 動作包 集合 格鬥 特勤 爆炸 角色 商城 商品組合 Content Store HD Alien Mixer Motion merchandising',
  toc:[['bundle','套組取捨','Bundle size'],['scenes','三款情境','Three scenes'],['characters','角色組合','Character blends'],['sales','上市觀察','Sales results']],
  related:['/content-store/#motion','Wire Stunts 的商品頁與動作示範','Wire Stunts product pages and demos']
 },
 {
  id:'prd',date:'2026-12-31',order:2,topic:'planning',duration:4,
  company:['警政 XR、1111、ActorCore','Police XR, 1111 and ActorCore'],role:['需求分析與規格撰寫','Requirements and specifications'],
  title:['從需求到驗收，我如何撰寫一份讓團隊理解的 PRD','How I write a PRD that the whole team can use'],
  blurb:['求職者改選職缺又按返回，健檢時該用哪一筆？從警政 XR、1111 到 ActorCore，我用三個案例說明怎麼把需求寫成可驗收的規格。','Which job should a résumé review use if you go back before confirming a change? Three examples from police XR, 1111 and ActorCore show how I write testable requirements.'],
  keywords:'產品需求文件 產品規格 文件範例 AI 履歷健檢 功能規則 改選 例外 返回 訪談 需求拆解 工程協作 QA 驗收條件 工單 User Story AC Given When Then 活動通行碼 requirements testing',
  toc:[['scope','釐清需求','Scope'],['acceptance','驗收條件','Acceptance criteria'],['handoff','工程協作','Engineering'],['review','交付檢查','Final checks']],
  related:['/#projects','活動通行碼的文件範例與原型','Event pass documents and prototype']
 }
].sort((a,b)=>b.date.localeCompare(a.date)||b.order-a.order)
export const noteTopics=Object.keys(topics).filter(k=>records.some(r=>r.topic===k))
export const topicLabel=(id,en)=>topics[id][en?1:0]
const simplify=value=>value.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'')
export function matchNote(note,q){
 return q.trim().split(/\s+/).every(word=>note.index.includes(simplify(word)||word))
}
export function notes(en){
 const lang=en?1:0,root=en?'/en':''
 return records.map(r=>({
  ...r,path:root+(r.path||'/notes/'+r.id+'/'),art:covers[r.id],
  title:r.title[lang],blurb:r.blurb[lang],company:r.company[lang],role:r.role?.[lang],
  category:topicLabel(r.topic,en),toc:r.toc?.map(s=>[s[0],s[lang+1]]),
  related:r.related&&[root+r.related[0],r.related[lang+1]],
  index:[...r.title,...r.blurb,...topics[r.topic],...r.company,r.keywords].map(simplify).join('|')
 }))
}
