import {useEffect,useState} from 'react'
import { Check, BriefcaseBusiness, FileCheck2, Search } from 'lucide-react'
import './styles/opening9.css'

function content(en){
 const t=(a,b)=>en?b:a
 return {
  actor:{
   name:'ActorCore', title:t('AI 搜尋與 3D 素材探索體驗優化','Discovering 3D assets by description and theme'),
   meta:t('甲尚 Reallusion・商品化經理','Reallusion · Commercialization Manager'), period:'2025.02 – 2026.03',
   lead:t('ActorCore 是 3D 角色與動作素材商城。創作者即使不知道商品名稱，也能用一句話描述想拍的動作，或依主題跨系列比較素材。','ActorCore is a marketplace for 3D characters and motion clips. Creators who know the scene but not the product name can describe the motion or compare collections by theme.'),
   scope:t('參與描述式搜尋規劃，負責主題分類、篩選規則與活動頁後台規格。','I helped plan descriptive search and wrote requirements for themes, filters and the campaign editor.'),
   team:t('AI 團隊負責模型，我與設計師確認入口，前後端工程師實作篩選機制。','The AI team built the model. I worked with designers on entry points, and engineers implemented the filters.'),
   links:[['search','試用搜尋','Try search'],['theme','操作主題篩選','Explore filters'],['offer-editor','編輯活動頁','Edit an offer'],['delivery','查看排程','View schedule']],
   outcomes:[
    [null,t('同一主題，多個入口','More ways to find a theme'),t('AI 描述式搜尋、主題分類與商品標籤已上線，創作者可從不同入口找到同一主題。','Creators can now use AI search, categories and product tags to find assets by theme.')],
    [null,t('營運可獨立更新','Self-service updates'),t('營運人員能在後台調整商品所屬主題，也能直接更新 Offer 活動頁。','The operations team can assign products to themes and update the Offer page in the admin panel.')],
    [null,t('設計與前端同週動工','Parallel delivery'),t('我將分類內容分兩週交付，讓設計與前端能在同一週開始工作。','I split the handoff over two weeks so design and front-end development could start the same week.')]],
   work:[
    ['搜尋流程','Search','參與規劃如何在原搜尋欄切換搜尋模式，並與 AI 團隊核對動作標註規則及情境描述。','I helped define how creators switch search modes and checked motion annotation rules and scene descriptions with the AI team.'],
    ['分類與篩選','Themes and filters','依創作情境挑選跨系列素材，與設計確認入口，和工程釐清主題標籤、套組及單件素材的篩選規則。','I selected assets by scene, agreed on entry points with design and specified how tags filter packs and individual motions with engineering.'],
    ['營運後台','Admin tools','規劃主題標籤的維護方式，整理活動頁各區塊的圖片、文案、排序與連結需求。','I planned tag management and defined image, copy, ordering and link requirements for campaign modules.'],
    ['排程協調','Scheduling','依分類拆分設計交付批次，逐批核對內容，讓前端同步開發版型與篩選機制，並預留後端資料庫測試時間。','I split content reviews by category so the front end could work on layouts and filters while design continued. I reserved time for database tests with the back-end team.']]
  },
  store:{
   name:'Content Store', title:t('3D 商品企劃、上市營運與系列延伸','Planning, launching and expanding a line of 3D assets'),
   meta:t('甲尚 Reallusion・商品化經理','Reallusion · Commercialization Manager'),period:'2024.10 – 2026.03',
   lead:t('Content Store 是 Reallusion 的 3D 素材商城。創作者挑角色時，想看造型能怎麼變。挑動作時，則想知道幾段特技能否串成一場戲。','Reallusion’s Content Store sells 3D assets. Artists want to see how a character’s appearance can change. Animators want to see how individual stunts fit together in a scene.'),
   scope:t('規劃角色與動作商品的組合、命名、商品頁及示範內容，協調上架。','I planned pack contents, naming, product pages and demos, and coordinated launches.'),
   team:t('與營運經理分析需求，和 3D 團隊及海外創作者確認展示素材。','I assessed demand with the operations manager and reviewed demo materials with the 3D team and international creators.'),
   links:[['character','看角色展示','See characters'],['motion','比較三款特技動作','Compare stunt packs'],['packs','瀏覽 12 款商品','Browse 12 packs'],['operations','看上市後的調整','After launch']],
   result:t('交付與銷售成果','Delivery and sales'),
   outcomes:[
    ['10+',t('商品頁全部如期上架','Product pages launched on time'),t('我規劃了超過 10 個角色與動作商品頁。','I planned more than 10 character and motion product pages. All went live on schedule.')],
    ['TOP 3',t('Wire Stunts 系列銷售排名','Wire Stunts sales ranking'),t('Wire Stunts 三款商品合計曾多次進入公司內部 Motion 品類月銷售件數前三名。','The three packs combined reached the top three several times in the company’s monthly Motion ranking by units sold.')]],
   work:[
    ['需求分析','Research','和營運經理交叉查看商城銷售資料、GA 商品頁流量及 YouTube 留言，找出創作者感興趣的題材。','I reviewed sales, product page traffic and YouTube comments with the operations manager to identify scenes creators wanted.'],
    ['商品企劃','Product planning','依拍攝情境把特技動作分成格鬥、特勤與爆炸三款，確認每款收錄的動作及商品名稱。','I grouped stunts into fight, SWAT and explosion packs and defined the contents and names of each.'],
    ['角色展示','Character previews','規劃 HD Alien Mixer 商品頁與 Showcase，讓創作者看到角色原型與混合造型的差異。','I planned the HD Alien Mixer product page and showcase so artists could see how blending changes the original characters.'],
    ['創作者合作','Creator collaboration','提議邀請創作者用一場戲呈現特技動作的銜接。我負責聯繫合作方、核對素材品質，並參與拍攝規劃與成片調整。','I proposed showing the stunts in a complete scene. I coordinated with creators, reviewed assets and helped plan the shoot and refine the final cut.'],
    ['上市營運','Launch coordination','與海外創作者、3D 及內部製作團隊協調素材與上架時程。追蹤上市表現，參與 HD Alien Mixer 2 的定位討論。','I coordinated releases with international creators and production teams, tracked sales and contributed to positioning HD Alien Mixer 2.']]
  },
  xr:{
   name:t('警政 XR','Police XR'),title:t('跨裝置訓練流程與軟硬體整合','Connecting instructor controls, VR and physical equipment'),
   meta:t('全球動力科技・產品設計師','Global Power Technology · Product Designer'),period:'2023.05 – 2024.07',
   lead:t('警政 XR 訓練系統讓最多五名學員在同一個 VR 場景中，使用實體模擬警具演練臨檢盤查與武力判斷。教官能即時改變情境，訓後逐人回看演練。','Up to five officers can practice ID checks and use-of-force decisions in a shared VR scene with tracked training equipment. Instructors can change the scenario live and review each trainee’s actions afterward.'),
   scope:t('規劃 Web 教官臺、平板與 VR 的操作流程，撰寫規格並執行內部驗收。','I planned the web, tablet and VR flows, wrote specifications and ran internal acceptance checks.'),
   team:t('與軟硬體工程師核對設備反應，和 3D 團隊確認動作。專案經理統籌正式驗收。','I checked device responses with hardware and software engineers and reviewed character motions with the 3D team. The project manager led formal acceptance.'),
   links:[['ready','操作訓前準備','Set up training'],['dual-view','切換訓中情境','Control a scene'],['report','查閱訓後報告','Review reports'],['delivery','驗收與來源','Delivery and sources']],
   result:t('交付成果與團隊獲獎','Delivery and team awards'),
   outcomes:[
    [t('2 期','2 phases'),t('如期通過驗收','Accepted on schedule'),t('千萬級警政 XR 專案兩期皆如期通過驗收，系統已投入使用。','Both phases of this eight-figure (NT$) project passed acceptance. The system is in use.')],
    [t('1,000 人次','1,000'),t('整體系統累計訓練','Trainee attendances'),t('整體系統已導入 8 縣市、11 個警察機關。','System-wide total across 11 police agencies in 8 cities and counties.')],
    [t('2 項','2 awards'),t('團隊獲獎','Team recognition'),t('團隊獲 2023 年第二屆亞洲 XR 創星金點大賞「最佳 XR 模擬系統獎」及「評審團大獎」。','Our team won Best XR Simulation System and the Jury Grand Prize at the 2023 Asia XR Awards.')]],
   work:[
    ['需求與規格','Requirements','依標案撰寫 PRD 與規格書，整理硬體、軟體、美術與 UI／UX 的人力和製作需求。','I translated the tender into a PRD, technical specifications and staffing needs for hardware, software, art and UI/UX.'],
    ['跨裝置流程','Cross-device flows','規劃 Web 教官臺、平板及 VR 學員端的操作流程，涵蓋教案設定、訓中控制與訓後查閱。','I designed how lesson setup, live controls and review work across the web console, tablets and VR headsets.'],
    ['軟硬體整合','Equipment integration','與軟硬體工程師確認頭盔、定位設備及模擬警具的配對方式，以及實體動作如何同步到 VR。','I worked with hardware and software engineers on pairing headsets and trackers and translating equipment movements into VR.'],
    ['情境設計','Scenario design','提議訪談第一線員警並參與實物演練，依教案整理人物動作清單，與 3D 團隊確認情境切換及觸發條件。','I proposed interviewing officers, took part in a physical walkthrough, listed the character motions each scenario needed and reviewed the triggers with the 3D team.'],
    ['內部驗收','Internal acceptance','依標案審核規定逐項驗收跨裝置流程與警具反應，確認實體操作和 VR 畫面一致。','I checked cross-device flows and equipment responses against the contract, including whether the actions in VR matched physical movements.']]
  },
  job:{
   name:'1111 App',title:t('AI 履歷健檢與履歷更新流程優化','AI résumé reviews and update reminders'),
   meta:t('1111 人力銀行・產品經理（產品專員）','1111 Job Bank · Product Manager (Product Specialist)'),period:'2026.05 – 2026.08',
   lead:t('1111 求職 App 的 AI 履歷健檢會依目標職缺提供修改建議。原本求職者在「我的履歷」選好履歷後，進入健檢還要再選一次。','The 1111 app suggests résumé edits for a target job. Applicants who started an AI review from My Résumés had to choose the same résumé twice.'),
   scope:t('提出沿用已選履歷、從收藏挑選職缺，並規劃不中斷應徵的更新提醒。','I proposed keeping the selected résumé and letting applicants choose a saved job. I also planned reminders that let them finish applying first.'),
   team:t('設計師完成介面，App 工程師串接既有服務，QA 依規格設計並執行測試。','Designers created the screens, app engineers connected the existing service and QA wrote and ran tests against the specifications.'),
   result:t('上線功能與使用量','Release and usage'),
   links:[['interactive','試用履歷健檢','Try the AI review'],['interactive2','試用更新提醒','Try reminders'],['delivery','工程與驗收','Implementation and testing']],
   outcomes:[
    [t('逾 1 萬次','10,000+'),t('AI 履歷健檢成功啟動','Successful AI review starts'),t('全 App 各入口累計，同一人多次啟動會分別計算。','Across all app entry points, including repeat starts by the same person.')],
    [null,t('沿用已選履歷','Résumé selection retained'),t('從「我的履歷」啟動健檢，可直接沿用已選履歷，並從收藏選擇目標職缺。','Applicants can start a review from My Résumés with the selected résumé and choose a saved job.')],
    [null,t('更新提醒已上線','Update reminders shipped'),t('求職者收到履歷更新提醒後，仍可先完成應徵，再回頭更新履歷。','Applicants can finish applying first and return to update their résumé later.')]],
   work:[
    ['流程提案','Flow design','比較既有入口與原生視窗的操作差異，提出自動帶入履歷、從收藏挑選職缺兩項改動。','I compared the original flow with a native dialog and proposed preserving the résumé selection and adding saved jobs.'],
    ['規格撰寫','Specifications','獨立撰寫健檢入口規格，定義取消改選、職缺失效及送出失敗時應保留哪些資料。','I specified what to keep if a selection is cancelled, a job expires or submission fails.'],
    ['提醒機制','Reminder logic','主導履歷更新提醒規劃，定義各入口的顯示時機、頻率與取消條件。','I led planning for when, where and how often reminders appear and what clears them.'],
    ['開發與驗收','Delivery','與設計、工程及 QA 確認畫面狀態、送出資料與驗收條件，將其他健檢入口納入回歸檢查。','I aligned screen states, submitted data and acceptance criteria with design, engineering and QA, including regression checks for the other entry points.'],
    ['AI 協作','AI workflow','提議建立流程圖與互動原型兩套工具，設計生成規則，逐一核對需求文件、流程與原型的例外情境。','I proposed two AI tools, designed generation rules and cross-checked edge cases in the specification, flowchart and prototype.']]
  },
  bus:{
   name:'Bus+',title:t('讓通勤族在出門前判斷能否趕上公車','Helping commuters decide when to leave for the bus'),
   meta:t('AAPD 四人團隊・專案經理兼 UI／UX 設計師','AAPD · Project Manager and UI/UX Designer, team of four'),period:'2023.10 – 2024.03',
   lead:t('公車還有 5 分鐘到，走到站牌要 3 分鐘，現在出門來得及嗎？參加 AAPD 產品設計挑戰賽時，我們提議把這兩個時間放在公車查詢 App Bus+ 首頁的同一張卡片上。','If the bus arrives in five minutes and the walk takes three, can you make it? For the AAPD design challenge, we proposed showing both times on one card on the Bus+ home screen.'),
   scope:t('規劃收藏站牌與查詢班次的流程，設計介面並製作 Figma 互動原型。','I designed the flows for saving stops and checking arrivals, created the interface and built the interactive Figma prototype.'),
   team:t('我們與 Bus+ 確認提案範圍。夥伴整理訪談結果，四人共同評估方案與測試回饋。','We agreed on the scope with Bus+. My teammates summarized rider interviews, and all four of us weighed design options and test feedback.'),
   result:t('提案與測試成果','Proposal and user testing'),
   links:[['solution','試用通勤原型','Try the prototype'],['decision','看設計取捨','Design choices'],['revision','比較修訂前後','Compare revisions']],
   outcomes:[
    ['8 / 8',t('覺得新版公車資訊更好讀','Found bus information easier to read')],
    ['4 / 8',t('認為新版更有幫助','Found the new design more helpful')],
    ['3 / 8',t('對進站動態提出回饋','Commented on the arrival animation')]],
   outcomeNote:t('共 8 位受測者。團隊依回饋調整了未發車時的車輛圖示，修訂版尚未複測，提案未上線。','We tested with 8 participants and revised the icon for buses that had yet to depart. The revision was not retested and the proposal did not ship.'),
   work:[
    ['方案取捨','Priorities','依據夥伴整理的訪談結果，我和團隊比較四個方案的商業價值與開發難度，決定優先調整首頁資訊編排。','Using my teammates’ interview findings, I helped compare four options by business value and development effort. We prioritized reorganizing the home screen.'],
    ['操作流程','User flows','串連搜尋紀錄、加入收藏與首頁查詢，規劃常用站牌的管理及展開方式。','I connected recent searches to saved stops and designed how people organize and expand cards on the home screen.'],
    ['介面與原型','Interface and prototype','負責整體介面，用 Figma 製作動態原型，讓團隊用同一套流程測試乘客如何判讀班次狀態。','I designed the interface and built a Figma prototype so the team could use the same flow to test how riders interpreted bus status.'],
    ['團隊提案','Presentation','和團隊討論測試回饋，參與修改「未發車」的卡片，並把設計取捨、測試發現與修訂結果整理成提案簡報。','I helped revise when the bus icon appears based on test feedback. I prepared the proposal deck explaining our choices, findings and revisions.']]
  }
 }
}

function Preview({id,en}){
 const [slide,setSlide]=useState(0)
 const [motion,setMotion]=useState(false)
 const t=(zh,eng)=>en?eng:zh
 useEffect(()=>{
  const m=window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer
  const update=()=>{
   clearInterval(timer)
   setMotion(!m.matches)
   if(!m.matches&&id==='job')timer=setInterval(()=>setSlide(x=>(x+1)%3),3000)
  }
  update()
  m.addEventListener('change',update)
  return ()=>{clearInterval(timer);m.removeEventListener('change',update)}
 },[id])
 if(id==='bus')return <figure className="v9-preview bus-intro">
  <div className="v9-reel"><img src="/images/buscover.jpg" alt={t('Bus+ 原型的三個手機畫面','Three screens from the original Bus+ design')}/></div>
  <figcaption>{t('Bus+ 提案原圖・收藏與路線查詢','Original Bus+ proposal · Favorites and route information')}</figcaption>
 </figure>
 const tour={
  actor:['/media/actor-tour.mp4','/images/actor-tour.jpg',t('從商城預覽素材，再用一句話搜尋動作。','Preview a 3D asset, then describe a motion to find it.'),[
    ['/images/ac-37.jpg','0a9BmAAZUEU',32,t('描述式搜尋','Deep Search')],
    ['/images/act-70.jpg','5iwe07R3CoU',70,t('瀏覽素材套組','Browse packs')]]],
  store:['/media/store-tour.mp4','/images/store-tour.jpg',t('在 SWAT Stunts 商品頁查看套組內容與動作示範。','Explore the SWAT Stunts product page and watch the motions in context.'),[
    ['/images/cs-14.jpg','oJcy8r0yutU',14,t('商城首頁','Storefront')],
    ['/images/cs-136.jpg','oJcy8r0yutU',136,t('瀏覽商品','Product listings')]]],
  xr:['/media/xr-tour.mp4','/images/xr-tour.jpg',t('TVBS 報導節錄・對照員警的現場動作與頭盔內的畫面。','TVBS excerpt · Compare the officers’ movements with what they see in VR.'),[
    ['/images/tv-14.jpg','VFtLeFSkq-Y',5,t('實地訓練','In training')],
    ['/images/uni-2170.jpg','o4sykcmklbo',2007,t('課堂演練','Classroom')],
    ['/images/bxr-29.jpg','IelHaE-8-6Q',29,t('平板操作','Tablet view')]]]
 }[id]
 if(tour){
  const [src,poster,caption,refs]=tour
  return <figure className={'v9-preview tour10 '+id+'-intro'}>
   <div className="v9-reel">{motion?<video src={src} aria-label={caption} poster={poster} muted autoPlay playsInline loop/>:<img src={poster} alt={caption}/>}</div>
   <figcaption><span>{caption}</span>
    <span className="tour-links">{refs.map(([img,code,sec,text])=>
     <a key={img} href={'https://www.youtube.com/watch?v='+code+'&t='+sec+'s'} target="_blank" rel="noreferrer" aria-label={text+' · YouTube '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}>
      <img src={img} width="64" height="36" alt=""/><span>{text} ↗<small>YouTube · {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}</small></span>
     </a>)}</span>
   </figcaption>
  </figure>
 }
 const labels=[t('沿用已選履歷','Keep the selected résumé'),t('從收藏挑選職缺','Choose a saved job'),t('啟動履歷健檢','Start the review')]
 return <figure className="v9-preview job-intro">
  <div className="v9-reel" key={slide}>
   <div className="v9-mobile-preview"><div className="v9-device">
     <strong>1111</strong>
     <span className="v9-subhead">{t('AI 履歷健檢','AI résumé review')}</span>
     <span className="v9-selection"><FileCheck2/>{t('產品經理履歷','Product manager résumé')}<Check/></span>
     <span className={'v9-selection '+(!slide?'notyet':'')}><BriefcaseBusiness/>{!slide?t('選擇目標職缺','Select target job'):t('產品企劃專員','Product planner')}{slide>0?<Check/>:<Search/>}</span>
     <span className={'v9-bottom '+(slide<2?'waiting':'')}>{slide<2?t('開始健檢','Start review'):t('已送出健檢需求','Review requested')}</span>
   </div></div>
  </div>
  <figcaption><span><b>{'0'+(slide+1)}</b>{labels[slide]}</span><span className="v9-indicators" aria-hidden="true">{labels.map((_,i)=><i key={i} className={i===slide?'is-current':''}/>)}</span></figcaption>
 </figure>
}
function Outcomes({rows,note}){
 return <>
  <ul className="v9-points" role="list" data-count={rows.length}>
   {rows.map(([value,label,detail])=><li key={label}>
    {value&&<span className="v9-value">{value}</span>}
    <strong>{label}</strong>
    {detail&&<span>{detail}</span>}
   </li>)}
  </ul>
  {note&&<p className="v9-context">{note}</p>}
 </>
}
function Points({rows,en}){
 return <ul className="v9-points">{rows.map(([zh,eng,copy,translated])=><li key={eng}>
  <strong>{en?eng:zh}</strong>{' '}{en?translated:copy}
 </li>)}</ul>
}
export default function CaseIntro({en,id}) {
 const {name,title,lead,meta,period,scope,team,links,outcomes,outcomeNote,work,result}=content(en)[id]
 return <section id="overview" className="hero v9-hero">
  <div className="case-title">
    <div className="eyebrow"><span className="idx">01</span> Overview</div>
    <h1><em>{name}<i>.</i></em>{!en&&id==='store'?<>3D 商品企劃、<wbr/><span style={{whiteSpace:'nowrap'}}>上市營運與系列延伸</span></>:title}</h1>
  </div>
  <div className="lead">
   <p>{lead}</p>
   <ul className="v9-points v9-byline">
    <li><strong>{en?'My role':'我的角色'}</strong>{' '}{meta}</li>
    <li><strong>{id==='bus'?(en?'Proposal dates':'提案期間'):(en?'Dates':'參與期間')}</strong>{' '}<span>{period}</span></li>
    <li><strong>{en?'What I did':'負責範圍'}</strong>{' '}{scope}</li>
    <li><strong>{en?'Team':'協作團隊'}</strong>{' '}{team}</li>
   </ul>
  </div>
  <Preview id={id} en={en}/>
  <div className="jump">{links.map(([anchor,zh,eng])=><a key={anchor} href={'#'+anchor}>{en?eng:zh} ↓</a>)}</div>
  <div className="case-outcome">
   <h2>{result||(en?'Release outcomes':'上線成果')}</h2>
   <Outcomes rows={outcomes} note={outcomeNote}/>
  </div>
  <div className="case-owner">
   <h2>{en?'My responsibilities':'我的工作內容'}</h2>
   <Points rows={work} en={en}/>
  </div>
 </section>
}
