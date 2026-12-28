import Portrait from './Portrait.jsx'
import { useEnglish } from './language.js'
import WorkSample from './WorkSample.jsx'
import {useRef} from 'react'
import SelectedWork from './SelectedWork.jsx'
import { Greeting } from './Widgets.jsx'
import { Header, Footer } from './SiteFrame.jsx'

export default function Home(){
 const en=useEnglish()
 const sample=useRef(null)
 function tryPass(e){
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)sample.current?.()
 }
 const t=(zh,english)=>en?english:zh
 const workflow=en?'/en/workflow/':'/workflow/'
 const jobs=[
  ['2026.05 – 2026.08',t('1111 人力銀行','1111 Job Bank'),t('產品經理（產品專員）','Product Manager (Product Specialist)'),
   t('規劃 AI 履歷健檢入口改版、履歷更新提醒與兼職搜尋。我和設計、前後端工程及 QA 確認開發範圍與交付時程，並追蹤需求變更與驗收結果。','I planned the AI résumé review entry, update reminders and part-time search. I worked with design, front-end and back-end engineers and QA to define scope, agree on a release schedule and track changes through testing.'),
   [t('「我的履歷」健檢入口如期上線。改版後，健檢各入口合計成功啟動逾 1 萬次，含重複啟動。','The My Résumés update shipped on time. After release, all entry points together recorded over 10,000 successful review starts, including repeats.'),
    t('規劃首頁、履歷列表及應徵流程的更新提醒。求職者可先應徵，更新一份履歷後，三處提醒同步解除。','I defined reminders on the home screen, résumé list and application form. Applicants can apply first. Updating one résumé clears all three reminders.'),
    t('依我的估算，導入 AI 輔助後，一份中型工單連同人工檢查從約 3 天縮短至約 1 天。','I estimate a medium-sized ticket took me about a day with AI, down from three days, including manual checks.')],
   [[en?'/en/1111/':'/1111/',t('履歷健檢','Résumé reviews')],[workflow+'#review',t('看 AI 協作與驗證','See how I use and check AI')]]],
  ['2024.10 – 2026.03',t('甲尚 Reallusion','Reallusion'),t('商品化經理','Commercialization Manager'),
   t('參與 ActorCore 的 AI 描述式搜尋規劃，協調主題分類與篩選機制改版，並負責 Content Store 商品企劃與上市。','I helped plan search by description, coordinated new themes and filters on ActorCore and planned product launches for the Content Store.'),
   [t('將各分類的設計內容分兩週交付，讓設計與前端同週動工。','Two weeks of phased handoffs let design and front-end work start in the same week.'),
    t('超過 10 個商品頁全數如期上架。Wire Stunts 系列合計曾多次進入公司內部 Motion 品類月銷售件數前三名。','All 10+ product pages launched on schedule. The Wire Stunts series ranked in the company’s top three for monthly Motion unit sales on several occasions.')],
   [[en?'/en/actorcore/':'/actorcore/','ActorCore'],[en?'/en/content-store/':'/content-store/','Content Store']]],
  ['2023.05 – 2024.07',t('全球動力科技','Global Power Technology'),t('產品設計師','Product Designer'),
   t('依標案撰寫需求與規格書，和軟硬體工程師確認教官臺、平板、VR 頭盔與模擬警具之間的操作流程。','I wrote requirements against the contract and worked with hardware and software engineers on the instructor console, tablets, VR headsets and tracked equipment.'),
   [t('兩期專案如期通過驗收，系統已投入訓練。','Both phases passed acceptance on schedule. The system is in use for training.'),
    t('團隊獲 2023 第二屆亞洲 XR 創星金點大賞「最佳 XR 模擬系統獎」與「評審團大獎」。','Our team received the Best XR Simulation System and Jury Grand Prize at the 2023 Asia XR Awards.')],
   [[en?'/en/xr/':'/xr/',t('警政 XR','Police XR')]]]
 ]
 return <div id="landing" lang={en?'en':'zh-Hant'}>
 <Header/>
 <main id="intro">
 <div className="welcome">
 <section className="frame intro" aria-label={t('自我介紹','Introduction')}>
 <div className="text">
 <div className="over positioning">{t('產品規劃與專案管理作品集','Product & Project Management Portfolio')}</div>
 <div className="hello"><Greeting /></div>
 <p className="intro-summary">{en?<>I’m Ren Hao Zheng. I have about three years of experience in product planning and project management and a background in <strong>UI/UX design</strong>. I bring requirements together, coordinate across teams and plan project schedules. At Reallusion, I managed <strong>3 to 5 projects</strong> at a time. Each cost over <strong>NT$1 million</strong> to develop and produce.</>:<>我是鄭人豪，具備約 3 年產品規劃與專案管理經驗，擁有 <strong>UI／UX 設計背景</strong>，擅長需求整合、跨部門協調與時程安排。在甲尚，我曾同時管理 <strong>3 至 5 個專案</strong>，每案開發及製作成本均逾<strong>新台幣 100 萬元</strong>。</>}</p>
 <ul className="intro-projects" aria-label={t('代表專案','Project highlights')}>
  <li>
   <strong><a href={en?'/en/xr/':'/xr/'}>{t('XR 警政訓練系統','Police XR')}</a></strong>
   <span>{t('規劃教官臺、平板與 VR 頭盔之間的操作流程，協調軟硬體整合。兩期專案皆如期通過驗收。','I coordinated hardware and software integration across the instructor console, tablets and VR headsets. Both phases passed acceptance on schedule.')}</span>
  </li>
  <li>
   <strong><a href={en?'/en/1111/':'/1111/'}>{t('1111 求職 App','1111 Job App')}</a></strong>
   <span>{en?<>I redesigned the AI review entry so applicants can reuse their selected résumé and pick a saved job. After release, all entry points recorded over <b>10,000</b> successful starts combined.</>:<>規劃 AI 履歷健檢入口改版，讓求職者沿用已選履歷，並直接從收藏選取目標職缺。改版上線後，健檢各入口累計成功啟動逾 <b>1 萬次</b>。</>}</span>
  </li>
  <li>
   <strong>{t('電商平台','E-commerce')}</strong>
   <span>{t('參與規劃 ','I helped plan the AI search flow for ')}<a href="https://actorcore.reallusion.com/3d-motion" target="_blank" rel="noopener noreferrer" aria-label={t('ActorCore 官網，另開分頁','ActorCore website, opens in a new tab')}>ActorCore</a>{t(' 的 AI 搜尋流程，並負責 ', ' and planned product pages for the ')}<a href="https://www.reallusion.com/contentstore/" target="_blank" rel="noopener noreferrer" aria-label={t('Content Store 官網，另開分頁','Content Store website, opens in a new tab')}>Content Store</a>{en?<>. All <b>10+</b> products launched on schedule.</>:<> 的商品頁規劃，超過 <b>10 項商品</b>皆如期上架。</>}</span>
  </li>
 </ul>
 <div className="choices"><a className="primary" href="#selected">{t('看精選作品','View work')} <span>↓</span></a><a href="#methods">{t('看 AI 協作','AI workflow')} <span>↓</span></a></div>
 </div>
 <Portrait/>
 </section></div>
 <section className="frame career" id="about" tabIndex="-1">
 <div className="heading"><div className="over">{en?'Career':'Experience'}</div>
 <h2>{t('工作經歷','Experience')}<span>.</span></h2></div>
 <div className="career-list">
 {jobs.map(([period,company,role,summary,wins,links])=><div className="career-row" key={period}>
 <div className="career-meta"><h3>{company}</h3><b>{role}</b><span>{period}</span></div>
 <div className="career-copy"><p>{summary}</p>
 <ul>{wins.map((x,i)=><li key={i}>{x.split(/(10,000|1 萬次|\b10\b)/).map((part,n)=>n%2?<b className="win-number" key={n}>{part}</b>:part)}</li>)}</ul>
 <div className="career-links">{links.map(([url,label],i)=><a key={i} href={url}>{label} <span aria-hidden="true">↗</span></a>)}</div></div></div>)}
 </div></section>
<section className="frame feature" id="selected" tabIndex="-1">

<div className="heading">
<div className="over">{en ? "Case studies" : "Selected Work"}</div>
<h2>{t("精選作品", "Work")}<span>.</span></h2></div>


<SelectedWork en={en}/>
</section>

 <WorkSample demo={sample} onDemo={tryPass}/>
 <section className="frame method-block" id="methods" tabIndex="-1">
 <div className="heading"><div className="over">{en?'Behind the work':'Methods'}</div>
 <h2>{t('AI 協作與工作流程','Working with AI')}<span>.</span></h2></div>
 <div className="method-links">
 <a href={workflow}>
 <small>01 / AI WORKFLOW</small>
 <h3>{t('我怎麼用 AI 做產品規劃','How I use AI in product planning')}</h3>
 <p>{t('從數據整理、需求排序到撰寫規格，我會先決定哪些工作能交給 AI。遇到反覆出現的錯誤，我把修正方式寫成規則，再用測試範例驗證。','I decide where AI can help with analysis, prioritization and specifications. When an error recurs, I turn the correction into a rule and test it against examples.')}</p>
 <b>{t('看我怎麼分工、修正和驗證','See how I revise and verify AI drafts')} →</b></a>
 <a href={workflow+'#revisions'}><small>02 / REVIEW</small>
 <h3>{t('我怎麼找出 AI 初稿裡的問題','How I check an AI draft')}</h3>
 <p>{t('如果工單寫的是「保留原本選擇」，原型卻把欄位清空，交給工程的版本就有歧義。我會對照決議、規格與實際操作，再把這類錯誤加入下次的檢查。','A ticket might say “keep the selection” while the prototype clears the field. I compare the decision with the spec and the working flow, then add that case to my next review.')}</p>
 <b>{t('看五種常見問題與修正方式','See five issues and how I fixed them')} →</b></a></div>
 </section>
 </main><Footer/></div>
}
