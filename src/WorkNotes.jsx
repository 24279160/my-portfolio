import {useEffect,useState,useRef} from 'react'
import {useEnglish} from './language.js'
import {Header,Footer} from './SiteFrame.jsx'
import {ArrowUpRight, ArrowLeft, ArrowRight, Check, Search, X} from 'lucide-react'
import {notes,noteTopics,topicLabel,matchNote} from './noteCatalog.js'
import {WireBody,PrdBody} from './NewNotes.jsx'
import {NoteFigure} from './NoteFigure.jsx'

function Headline({title}){
 const split=title.indexOf('，')+1
 return split?<>{title.slice(0,split)}<span>{title.slice(split)}</span></>:title
}
function Meta({note,en}) {
 return <span className="wn-meta"><strong>{note.category}</strong><i aria-hidden="true"/>{note.duration?(en?note.duration+' min read':'約 '+note.duration+' 分鐘'):(en?'Interactive demo':'互動示範')}</span>
}
function Cards({items,en,archive=false}){
 const Heading=archive?'h2':'h3'
 return <div className="wn-grid">{items.map((note,i)=><a href={note.path} key={note.id} className="wn-card">
   <img loading={archive&&i<3?'eager':'lazy'} src={note.art} width="1086" height="478" alt=""/>
   <Meta note={note} en={en}/><Heading><Headline title={note.title}/></Heading><p>{note.blurb}</p>
   <span className="wn-jump">{note.id==='workflow'?(en?'Explore the workflow':'看 AI 協作示範'):(en?'Read the note':'閱讀筆記')}<ArrowUpRight size={18} aria-hidden="true"/></span>
  </a>)}</div>
}
export function WorkNotes(){
 const en=useEnglish(), root=en?'/en':''
 return <section className="frame method-block wn-feed" id="methods" tabIndex="-1">
  <div className="heading"><div className="over">{en?'In practice':'Work notes'}</div>
   <h2>{en?'Work notes':'工作筆記'}<span>.</span></h2>
   <p>{en?'How I make product decisions, write specifications and work with teams.':'從產品取捨到交付驗收，記下我在工作中做決定的過程。'}</p>
  </div>
  <Cards en={en} items={notes(en).slice(0,3)}/>
  <div className="wn-supplement">
   <a href={root+'/workflow/#revisions'}>{en?'AI review · Five mistakes I found and how I fixed them':'AI 協作延伸閱讀　／　我怎麼找出 AI 初稿裡的五種問題'} <ArrowRight size={17} aria-hidden="true"/></a>
   <a className="wn-all" href={root+'/notes/'}>{en?'View all articles':'查看更多文章'} <ArrowRight size={19} aria-hidden="true"/></a>
  </div>
 </section>
}

function readFilters(){
 const raw=document.getElementById('root').dataset.noteHash??location.hash
 const params=new URLSearchParams(raw.replace(/^#/,''))
 const topic=params.get('topic')
 return {topic:noteTopics.includes(topic)?topic:'',q:params.get('q')||''}
}
function updateFragment({topic,q}){
 const params=new URLSearchParams()
 if(topic)params.set('topic',topic)
 if(q)params.set('q',q)
 const hash=params.size?'#'+params:''
 const root=document.getElementById('root')
 if(root.dataset.noteHash!==undefined||location.protocol==='about:'){
  root.dataset.noteHash=hash
  document.dispatchEvent(new CustomEvent('portfolio-filter',{detail:{hash}}))
 }else if(location.hash!==hash){
  history.replaceState(history.state,'',location.pathname+location.search+hash)
 }
}
export function NoteArchive(){
 const en=useEnglish(),root=en?'/en/':'/',search=useRef(null)
 const t=(zh,eng)=>en?eng:zh
 const [filters,setFilters]=useState({topic:'',q:''})
 const {topic,q}=filters
 useEffect(()=>{
  const sync=()=>setFilters(readFilters())
  sync()
  window.addEventListener('hashchange',sync)
  window.addEventListener('pageshow',sync)
  return ()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('pageshow',sync)}
 },[])
 const change=patch=>{
  const next={...filters,...patch}
  setFilters(next)
  updateFragment(next)
 }
 const entries=notes(en).filter(item=>(!topic||item.topic===topic)&&matchNote(item,q))
 const reset=()=>{change({topic:'',q:''});search.current.focus()}
 const showReset=topic||q
 return <div id="landing" className="wn-archive" lang={en?'en':'zh-Hant'}>
  <Header page="notes"/>
  <main id="intro" className="frame">
   <a className="wn-back" href={root+'#methods'}><ArrowLeft size={17} aria-hidden="true"/>{t('回首頁','Back home')}</a>
   <div className="wn-archive-head">
    <div><div className="over">{t('Work notes','In practice')}</div>
     <h1>{t('工作筆記','Work notes')}<span>.</span></h1></div>
    <div className="wn-search" role="search">
     <Search size={21} aria-hidden="true"/>
     <input ref={search} id="notes-search" type="search" value={q} autoComplete="off" aria-label={t('搜尋文章標題、簡介或關鍵字','Search titles, summaries or keywords')} placeholder={t('搜尋標題、簡介或關鍵字','Search titles, summaries or keywords')} onChange={e=>change({q:e.target.value})}/>
     {q&&<button type="button" onClick={()=>{change({q:''});search.current.focus()}} aria-label={t('清除搜尋','Clear search')}><X size={19} aria-hidden="true"/></button>}
    </div>
   </div>
   <div className="wn-tools">
    <div className="wn-filters" role="group" aria-label={t('文章分類','Topics')}>
     {['',...noteTopics].map(k=><button className="wn-filter" type="button" key={k} data-topic={k} aria-pressed={k===topic} onClick={()=>change({topic:k})}>{k?topicLabel(k,en):t('全部','All')}</button>)}
    </div>
    <span className="wn-count" role="status" aria-atomic="true">{t('共 '+entries.length+' 篇',entries.length+(entries.length===1?' article':' articles'))}{entries.length>1&&<span>{t('最新優先','Newest first')}</span>}</span>
   </div>
   {entries.length?<Cards en={en} items={entries} archive/>:<div className="wn-empty">
    <Search aria-hidden="true" size={28}/><h2>{t('沒有符合的文章','No matching articles')}</h2>
    <p>{t('試試其他關鍵字，或切換到全部分類。','Try different keywords or search all topics.')}</p>
   </div>}
   {showReset&&<button className="wn-reset" type="button" onClick={reset}>{t('清除搜尋與篩選','Reset search and filters')}</button>}
  </main>
  <Footer/>
 </div>
}

function Story({id,children}){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 const all=notes(en), i=all.findIndex(note=>note.id===id), note=all[i],next=all[(i+1)%all.length]
 const feed=(en?'/en':'')+'/notes/'
 return <div id="landing" className="wn-reading" lang={en?'en':'zh-Hant'}>
  <Header page="notes"/>
  <main id="intro">
   <article>
    <div className="wn-top">
     <a className="wn-back" href={feed}><ArrowLeft size={16} aria-hidden="true"/>{t('全部工作筆記','All work notes')}</a>
     <div className="wn-info"><Meta en={en} note={note}/><span>{note.company}</span></div>
     <h1><Headline title={note.title}/></h1>
     <p className="wn-byline">{t('鄭人豪','Ren Hao Zheng')} <span>／</span> {note.role}</p>
    </div>
    <img className="wn-banner" src={note.art} width="1086" height="478" alt="" fetchPriority="high"/>
    <div className="wn-body">
      <div className="wn-toc" role="navigation" aria-label={t('文章目錄','In this article')}>
       {note.toc.map(([anchor,name],n)=><a key={anchor} href={'#'+anchor}><small>0{n+1}</small>{name}</a>)}
      </div>
      {children}
      <div className="wn-foot">
       <a href={note.related[0]}><small>{t('相關作品','Related work')}</small>
        <strong>{note.related[1]} <ArrowUpRight size={20} aria-hidden="true"/></strong></a>
       <a href={next.path}><small>{t('下一篇筆記','Next note')}</small><strong>{next.title} <ArrowRight size={20} aria-hidden="true"/></strong></a>
      </div>
      <a href={feed} className="wn-back"><ArrowLeft size={16} aria-hidden="true"/>{t('回到全部工作筆記','All work notes')}</a>
    </div>
   </article>
  </main><Footer/>
 </div>
}
export function WireNote(){return <Story id="wire"><WireBody/></Story>}
export function PrdNote(){return <Story id="prd"><PrdBody/></Story>}

function Trend({en}){
 const t=(zh,eng)=>en?eng:zh
 const months=en?['May–Jun','Jul','Aug','Sep']:['5–6 月','7 月','8 月','9 月']
 const data=[
  [t('日均瀏覽與點擊','Daily views & clicks'),t('基準','Baseline'),t('上升','Up'),t('回落','Down'),null],
  [t('成功投遞次數','Applications sent'),null,t('基準','Baseline'),t('降幅較大','Larger drop'),null],
  [t('兼差打工職缺數','Part-time listings'),null,null,t('基準','Baseline'),t('大致持平','Steady')]
 ]
 return <NoteFigure className="wn-figure wn-trend">
  <figcaption><small>01</small>{t('各項資料能比較的月份不同','What each data source can tell us')}</figcaption>
  <table><thead><tr><th scope="col">2025</th>{months.map(m=><th scope="col" key={m}>{m}</th>)}</tr></thead>
   <tbody>{data.map(([label,...cells],i)=><tr key={i}><th scope="row">{label}</th>{cells.map((val,j)=><td key={j} className={!val?'na':j===i?'base':j===2?'down':'keep'}>{val||'—'}</td>)}</tr>)}</tbody>
  </table>
  <dl className="wn-compact">
   <div><dt>{t('日均瀏覽與點擊','Daily views and clicks')}</dt><dd>{t('5–6 月為基準，7 月上升，8 月回落。','Up in July from May–June, then down in August.')}</dd></div>
   <div><dt>{t('成功投遞次數','Completed applications')}</dt><dd>{t('8 月比 7 月少，降幅大於瀏覽與點擊。','Down from July to August, more sharply than views and clicks.')}</dd></div>
   <div><dt>{t('兼差打工職缺數','Part-time listings')}</dt><dd>{t('8 月和 9 月的職缺量大致持平。','Little change between August and September.')}</dd></div>
  </dl>
  <p className="wn-mobile-caption">{t('依 2025 年資料整理，僅呈現變化方向。','Trends from 2025. Internal figures are omitted.')}</p>
  <p className="wn-table-caption">{t('各列從「基準」開始，依序與前一段期間比較。「—」表示未納入比較。表中呈現變化方向，沒有列出內部數值。','Each row starts at its own baseline. Later cells compare with the previous period. A dash means no comparison. Internal figures are omitted.')}</p>
 </NoteFigure>
}
function MonthPlan({en}){
 const plan=en?[
  ['July','Finding summer jobs','Highlight short-term and restaurant jobs. Show shift times in the listing.'],
  ['Early August','Finishing applications','Make it easier to apply again or send several applications together.'],
  ['Late August to September','Working around classes','Highlight part-time shifts after class, in the evenings and on weekends.']
 ]:[
  ['7 月','先讓人找到合適的打工','優先呈現短期、餐飲職缺，讓求職者看得到班別和工作時段。'],
  ['8 月上旬','協助求職者完成投遞','檢查送出應徵的流程，讓求職者更容易再次投遞，或一次投遞多筆職缺。'],
  ['8 月下旬至 9 月','配合開學後的時間找工作','把推薦重點轉向課後、晚班及假日兼職。']
 ]
 return <NoteFigure className="wn-figure wn-plan">
   <figcaption><small>02</small>{en?'The summer priorities I proposed':'我提出的暑期產品規劃'}</figcaption>
   <ol>{plan.map(([month,goal,plan])=><li key={month}><strong>{month}</strong><div><b>{goal}</b><p>{plan}</p></div></li>)}</ol>
 </NoteFigure>
}

export function SummerNote(){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 return <Story id="summer">
  <p className="wn-lead">{t('「立即上工」聽起來很適合急著找暑期打工的學生。但在排 1111 求職 App 的暑期開發順序時，我先把它留在待確認清單裡。','“Start immediately” sounds ideal for a student who needs a summer job right away. When I planned summer priorities for the 1111 Job App, I put that idea on hold.')}</p>
  <p>{t('當時，我負責就七、八月的求職需求，提出功能開發順序的建議。我回頭看了前一年的資料，想知道求職者在暑假前後怎麼找工作，也想確認平台上有多少合適的職缺可以推薦。','I needed to decide which search and application features should come first in July and August. I looked back at the previous summer to understand how people looked for work and whether we had enough relevant openings to recommend.')}</p>
  <section id="signals"><h2>{t('把七月和八月分開看','July and August told different stories')}</h2>
   <p>{t('暑假前的資料涵蓋兩個月，直接加總會讓比較失準。我先把畫面瀏覽和點擊換算成日均次數。七月兩者都上升，八月都回落。投遞資料只有七、八月可比。這兩個月之間，成功送出應徵的次數降得更明顯。','The pre-summer data covered two months. To compare it with July and August, I converted views and clicks to daily averages. Both rose in July and fell in August. Completed applications, available only for July and August, fell more sharply.')}</p>
   <Trend en={en}/>
   <p>{t('如果八月只增加打工入口，就算有更多人看到職缺，我還是說不出他們能不能順利投遞。這些數字也看不出求職者在哪一步離開。於是我建議把檢查應徵流程排進八月的工作。','Another shortcut might bring more people to listings, but it would tell me little about whether they could finish applying. The totals could not tell me where people dropped out either. I recommended reviewing the application process in August.')}</p>
  </section>
  <section id="priorities"><h2>{t('先看需求，再確認有哪些工作可推薦','Checking the supply of suitable jobs')}</h2>
   <p>{t('前一年八、九月的兼差打工職缺數大致穩定。考慮到學生開學後能排班的時間會改變，我建議把暑假後半段的推薦重點，慢慢轉向能配合課表的工作。','Part-time listings held fairly steady from August to September. As students headed back to class, their availability would change. I suggested shifting recommendations toward jobs that could fit around a class schedule.')}</p>
   <MonthPlan en={en}/>
   <p>{t('「立即上工」的情況比較難判斷。當時還無法確認報表有沒有收齊這類職缺。我擔心一旦把入口放到醒目位置，求職者點進去卻沒幾個選擇。所以我建議先核對資料來源和可投遞的職缺，再決定要不要主推。','The immediate-start figures raised a different question. I could not tell whether our report covered all eligible jobs. A prominent shortcut could lead people to a nearly empty list. I recommended checking the data source and the openings people could actually apply for before giving it priority.')}</p>
  </section>
  <section id="decision"><h2>{t('這份分析改變了開發順序','What changed in the development plan')}</h2>
   <p>{t('主管採用了這份分析，作為暑期產品方向的規劃依據，也據此調整了後續功能開發的優先順序。','My manager used this analysis to set our summer product direction and adjust development priorities.')}</p>
   <p>{t('這次經驗讓我在排列需求時，多問自己一句話。','Since then, I’ve added one question to my planning routine.')}</p>
   <blockquote>{t('還缺哪一項資訊，會讓我改變現在的排序？','What missing information would change the order of this list?')}</blockquote>
   <p>{t('對「立即上工」來說，關鍵是求職者點進去後有多少合適的選擇。把這個條件寫清楚，團隊就知道下次討論前該先查什麼。','For immediate-start jobs, the deciding factor was how many suitable choices a job seeker would find after tapping. Naming that condition gave the team a specific question to investigate before revisiting the idea.')}</p>
  </section>
 </Story>
}

function Choices({en}){
 const rows=en?[
  ['Work involved','Build a new layout and functionality.','Update products, copy and visuals.'],
  ['Design flexibility','A custom presentation.','Stay within the current layout.'],
  ['Effect on existing work','Could push back the other project.','Keep the current schedule.']
 ]:[
  ['執行方式','重新規劃版面，安排工程開發。','調整商品、文案與展示內容。'],
  ['展示彈性','可依活動需求設計。','受既有版型和欄位限制。'],
  ['時程影響','工程需挪出時間，原專案可能延後。','可維持原有開發排程。']
 ]
 return <NoteFigure className="wn-figure wn-comparison">
  <figcaption><small>01</small>{en?'Two ways to feature the same products':'同一個曝光目標，兩種資源安排'}</figcaption>
  <table>
   <thead><tr><th scope="col">{en?'Trade-off':'評估項目'}</th><th scope="col">{en?'New page':'另建新頁'}</th><th scope="col"><Check size={17} strokeWidth={3} aria-hidden="true"/>{en?'Reuse a page':'沿用原頁面'}</th></tr></thead>
   <tbody>{rows.map(([label,custom,reuse])=><tr key={label}><th scope="row">{label}</th><td>{custom}</td><td>{reuse}</td></tr>)}</tbody>
  </table>
 </NoteFigure>
}
function Scope({en}){
 const steps=en?[
   ['Keep the deadline','Products need visibility within two weeks.'],
   ['Check the constraint','New development would displace planned work.'],
   ['Change the delivery method','Use an existing layout and replace the content.']
  ]:[
   ['先確認期限','商品要在兩週內曝光。'],
   ['再找出限制','另建新頁會排擠原定工作。'],
   ['調整執行方式','保留版型，換上本次商品和文案。']
  ]
 return <NoteFigure className="wn-figure wn-steps">
  <figcaption><small>02</small>{en?'How I narrowed the scope':'我和兩個部門確認需求的順序'}</figcaption>
  <ol>{steps.map(([title,detail],i)=><li key={title}><div><b>{title}</b><p>{detail}</p></div>{i!==2&&<ArrowRight size={21} aria-hidden="true"/>}</li>)}</ol>
 </NoteFigure>
}
export function CampaignNote(){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 return <Story id="campaign">
  <p className="wn-lead">{t('兩週內，商品得出現在商城裡更容易被看見的位置。營運同事提出的做法，是加開一個活動頁。','We had two weeks to give a group of products more visibility in the store. The operations team suggested building a new campaign page.')}</p>
  <p>{t('當時我在甲尚負責 3D 數位商品的企劃與上市。工程團隊手上還有優先度更高的專案。如果要趕在兩週內做出新頁面，原先排好的工作就可能延後。','At Reallusion, I planned and launched 3D digital products. Engineering was already working on a higher-priority project. Fitting a new page into those two weeks could cause that project to slip.')}</p>
  <section id="brief"><h2>{t('把「兩週內」和「做新頁面」分開談','Separating the deadline from the proposed solution')}</h2>
   <p>{t('我先和營運確認，這次希望買家在什麼時間看到哪些商品，以及展示方式還能不能調整。談過之後，我們確認兩週內讓商品曝光最重要，頁面怎麼做還有討論空間。','I asked operations which products shoppers needed to see, by when, and how flexible the presentation could be. The two-week window mattered most. We had room to change the format.')}</p>
   <p>{t('接著我找工程同事核對，如果要從頭開發，會占用哪些人力、影響原本哪一段工作。確認影響後，我把商城現有的活動頁也列入考量。','I checked with engineering to understand whose time a custom build would need and which work would be displaced. That led me to consider a campaign page the store already had.')}</p>
   <Choices en={en}/>
  </section>
  <section id="scope"><h2>{t('兩種做法各有代價','Making the trade-off clear')}</h2>
   <p>{t('沿用原來的活動頁，營運必須接受既有的版面和欄位。它的好處是，我們只要調整商品、文案和展示內容，就能趕上這次的曝光時機。','Reusing the page meant operations would have to work with its existing layout and fields. The upside was that we could feature the products on time by changing the selection, copy and visuals.')}</p>
   <p>{t('我把這個方案和對原專案的影響一起帶給相關主管討論。營運接受提議後，團隊在兩週內讓活動上線，原定專案也沒有延誤。','I took the alternative and its scheduling implications to the managers involved. Operations agreed. The campaign went live within two weeks, and the original project stayed on schedule.')}</p>
   <Scope en={en}/>
  </section>
  <section id="lesson"><h2>{t('下次遇到臨時需求，我會先問這一句','The question I take into the next request')}</h2>
   <blockquote>{t('到了那一天，使用者一定要能做什麼？','What must a customer be able to do by that date?')}</blockquote>
   <p>{t('這次，買家只要能在活動期間看見這批商品，舊版型就夠用。假如下一次要讓買家自己組合商品，而原頁面做不到，我會重新找工程評估，拆出期限內必須交付的功能，再討論哪些工作需要改期。','This time, shoppers needed to see the featured products, and the existing layout could do that. If a future campaign required buyers to build their own bundles and the page could not support it, I’d ask engineering to scope the smallest useful version and discuss which commitments would have to move.')}</p>
   <p>{t('把那個期限一定要做到的事講清楚，營運和工程才有共同的依據，決定哪些地方能讓、哪些地方值得多花時間。','Once the team agrees on what customers need by that date, operations and engineering can decide together where to compromise and where to invest more time.')}</p>
  </section>
 </Story>
}
