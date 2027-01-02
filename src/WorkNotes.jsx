import {useEffect,useState,useRef} from 'react'
import {useEnglish} from './language.js'
import {Header,Footer} from './SiteFrame.jsx'
import {ArrowUpRight, ArrowLeft, ArrowRight, Search, X} from 'lucide-react'
import {notes,noteTopics,topicLabel,matchNote} from './noteCatalog.js'
import {FieldFigure} from './FieldFigure.jsx'
import {ArticleFigure} from './NewNotes.jsx'

function Headline({title}){
 const split=title.indexOf('，')+1
 if(!split)return title
 return <><span className="wn-prefix">{title.slice(0,split)}</span><span>{title.slice(split)}</span></>
}
function Meta({note,en}) {
 const [year,month,day]=note.date.split('-').map(Number)
 const stamp=en?new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(Date.UTC(year,month-1,day)):year+' 年 '+month+' 月 '+day+' 日'
 return <span className="wn-meta"><strong>{note.category}</strong><i aria-hidden="true"/><time dateTime={note.date}>{stamp}</time></span>
}
function Cards({items,en,archive=false}){
 const Heading=archive?'h2':'h3'
 return <div className="wn-grid">{items.map((note,i)=><a href={note.path} key={note.id} className="wn-card">
   <img loading={archive&&i<3?'eager':'lazy'} src={note.art} width="1086" height="478" alt=""/>
   <Meta note={note} en={en}/><Heading><Headline title={note.title}/></Heading><p>{note.blurb}</p>
   <span className="wn-jump">{(en?'Read the note':'閱讀筆記')}<ArrowUpRight size={18} aria-hidden="true"/></span>
  </a>)}</div>
}
export function WorkNotes(){
 const en=useEnglish(), root=en?'/en':''
 return <section className="frame method-block wn-feed" id="methods" tabIndex="-1">
  <div className="heading"><div className="over">{en?'In practice':'Work notes'}</div>
   <h2>{en?'Work notes':'工作筆記'}<span>.</span></h2>
   <p>{en?'How I make a call with incomplete information, and what I would ask the next time around.':'工作裡總有些事，得在還沒弄清楚全貌之前就做決定。這裡記下我當時怎麼想，還有下次會多問的那一句。'}</p>
  </div>
  <Cards en={en} items={notes(en).slice(0,3)}/>
  <div className="wn-supplement">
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

function Story({id}){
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
     <div className="wn-info"><Meta en={en} note={note}/></div>
     <h1><Headline title={note.title}/></h1>
     <p className="wn-summary">{note.summary}</p>
     <p className="wn-byline">{t('鄭人豪','Ren Hao Zheng')}</p>
    </div>
    <img className="wn-banner" src={note.art} width="1086" height="478" alt="" fetchPriority="high"/>
    <div className="wn-body">
      <div className="wn-toc" role="navigation" aria-label={t('文章目錄','In this article')}>
       {note.toc.map(([anchor,name],n)=><a key={anchor} href={'#'+anchor}><small>0{n+1}</small>{name}</a>)}
      </div>
      <ArticleText note={note} en={en}/>
      {(id==='schedule'||id==='campaign')&&<a className="schedule-try" id={id==='campaign'?'try-rush':'try-planning'} href={(en?'/en':'')+'/content-store/#capacity'}>
       <span><small>{t('甲尚 Content Store　／　多專案管理與資源協調','Content Store · Managing team capacity')}</small>
       <strong>{id==='schedule'?t('幾個專案排在同一週，人力夠用嗎？','Can the same team cover several projects in a week?'):t('在原排程加一件急件，哪些交期會受影響？','Add a rush request. Which deadlines are at risk?')}</strong>
       <span>{t('查看月度人力圖表，試排一項臨時需求','Open the monthly chart and try a rush request')}</span></span><ArrowUpRight size={27} aria-hidden="true"/>
      </a>}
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

function Paragraph({text,id}){
 return <p className="wn-paragraph" id={id}>{text.split('**').map((part,i)=>
  i%2?<strong key={i}>{part}</strong>:part
 )}</p>
}

function ArticleText({note,en}){
 const [opening,...sections]=note.content
 return <>
  {opening.map((p,i)=><Paragraph key={i} text={p}/>)}
  {sections.map(([heading,...paragraphs],i)=>{
   const anchor=note.toc[i][0]
   const last=paragraphs.length-1
   return <section key={anchor} id={anchor}>
    <h2>{heading}</h2>
    {paragraphs.map((p,n)=>p.startsWith('@')?
     <FieldFigure key={p} id={p.slice(1)} en={en}/>:<Paragraph key={n} text={p}
     id={note.id==='prd'&&anchor==='acceptance'&&n===last?'review':undefined}/>)}
    <ArticleFigure article={note.id} anchor={anchor}/>
   </section>
  })}
  <aside className="wn-bibliography">
    <h2>{en?'Further reading':'延伸閱讀'}</h2>
    {note.reading.map(([href,name])=><a key={href} href={href} target="_blank" rel="noopener noreferrer">
     {name}<ArrowUpRight size={17} aria-hidden="true"/>
    </a>)}
  </aside>
 </>
}
export function InterviewNote(){return <Story id="interviews"/>}
export function ScheduleNote(){return <Story id="schedule"/>}
export function WireNote(){return <Story id="wire"/>}
export function PrdNote(){return <Story id="prd"/>}
export function SummerNote(){return <Story id="summer"/>}
export function CampaignNote(){return <Story id="campaign"/>}
export function AiNote(){return <Story id="ai"/>}
