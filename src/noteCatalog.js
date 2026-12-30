import {articles} from './articles.js'
// Publication date, then a stable editorial order for entries sharing a day.
// Topic labels and the archive filters are derived from the same records.
const topics={
 strategy:['產品策略','Product strategy'],
 planning:['產品規劃','Product planning'],
 project:['專案管理','Project management'],
 ai:['AI 協作','AI workflow']
}
const covers={summer:'/images/notes-summer.webp',campaign:'/images/notes-campaign.webp',ai:'/images/notes-ai.webp',wire:'/images/notes-wire.webp',prd:'/images/notes-prd.webp'}
const demo={
  id:'workflow',date:'2026-12-29',order:1,topic:'ai',path:'/workflow/',
  company:['1111 人力銀行','1111 Job Bank'],
  title:["一份中型工單，我如何用 AI 把準備時間從約三天縮到一天","How I used AI to prepare a medium-sized ticket in about one day instead of three"],
  blurb:["我把需求整理成工單，再用 AI 畫流程圖、做互動原型。這裡可以看我把哪些工作交給 AI，以及我怎麼檢查初稿裡的五種問題。","Once I’ve written the requirements, I use AI to draft flows and prototypes. Explore eight tasks and five errors I check for before handing the work over."],
  summary:["AI 可能把同一個錯誤寫進規格、流程圖和原型。我會核對會議決議，再照著規格操作一次原型。","AI can carry the same mistake from a spec into a flowchart and a prototype. I check what we agreed on, then follow the spec in the prototype."],
}
export function workflowInfo(en){
 const i=Number(en)
 return {...demo,title:demo.title[i],summary:demo.summary[i],blurb:demo.blurb[i],path:(en?'/en':'')+demo.path}
}
const records=[
 {
  id:'prd',date:'2026-12-31',order:2,topic:'planning',
  company:['1111 人力銀行','1111 Job Bank'],
  related:['/#projects','活動通行碼的文件範例與原型','Event pass documents and prototype']
 },
 {
  id:'wire',date:'2026-12-31',order:1,topic:'strategy',path:'/notes/wire-stunts/',
  company:['甲尚 Reallusion','Reallusion'],
  related:['/content-store/#motion','Wire Stunts 的商品頁與動作示範','Wire Stunts product pages and demos']
 },
 {
  id:'summer',date:'2026-12-30',order:2,topic:'strategy',
  company:['1111 人力銀行','1111 Job Bank'],
  related:['/1111/','1111 求職 App 的履歷健檢與更新提醒','1111 résumé reviews and reminders']
 },
 {
  id:'campaign',date:'2026-12-30',order:1,topic:'project',
  company:['甲尚 Reallusion','Reallusion'],
  related:['/content-store/','Content Store 商品企劃與上市','Content Store product launches']
 },
 {
  id:'ai',date:'2026-12-29',order:1,topic:'ai',
  company:['1111 人力銀行','1111 Job Bank'],
  related:['/workflow/','AI 協作示範與五種修正經驗','Explore my AI workflow and five revisions']
 }
].sort((a,b)=>b.date.localeCompare(a.date)||b.order-a.order)

const keywords={
  "prd": "產品需求文件 規格撰寫 需求訪談 工單 流程圖 原型 驗收條件 驗收標準 風險 功能規則 1111 AI 履歷健檢 職缺 改選 活動通行碼 QA AC requirements product specification risks handoff",
  "wire": "Wire Stunts 商品定位 商品企劃 商品組合 產品定位 拆包 動作包 場景 特勤 甲尚 電鑽 電池 麥克風 DJI 3D 行銷 展示 定價 bundles kits pricing merchandise",
  "summer": "暑期策略 數據分析 需求排序 優先順序 暑假 兼差 立即上工 打工 轉換率 投遞 應徵 漏斗 供給 1111 購物車 電商 結帳 運費 假設 roadmap prioritization summer",
  "campaign": "跨部門 臨時需求 急件 時程 排程 管理 資源 插單 協調 交期 成本 活動頁 商城 營運 兩週 甲尚 展覽 樣品 分批交付 deadline scope campaign content store",
  "ai": "人工智慧 AI 工具 協作 工單 會議紀錄 出貨 交期 訪談 原型 流程圖 AI 初稿 人工檢查 1111 查證 效率 workflow testing prototype fact check meeting notes"
}
export const noteTopics=Object.keys(topics).filter(k=>records.some(r=>r.topic===k))
export const topicLabel=(id,en)=>topics[id][en?1:0]
const simplify=value=>value.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'')
export function matchNote(note,q){
 return q.trim().split(/\s+/).every(word=>note.index.includes(simplify(word)||word))
}
export function notes(en){
 const lang=en?1:0,root=en?'/en':''
 return records.map(r=>{
  const {title,summary,toc,reading,content}=articles[r.id]
  return {
   ...r,path:root+(r.path||'/notes/'+r.id+'/'),art:covers[r.id],
   title:title[lang],blurb:summary[lang],summary:summary[lang],company:r.company[lang],
   category:topicLabel(r.topic,en),toc:toc.map(s=>[s[0],s[lang+1]]),
   related:[root+r.related[0],r.related[lang+1]],
   content:content[lang], reading:reading.map(link=>[link[0],link[lang+1]]),
   index:[...title,...summary,...topics[r.topic],...r.company,keywords[r.id]].map(simplify).join('|')
  }
 })
}
