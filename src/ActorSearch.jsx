import {useEffect, useRef, useState} from 'react'
import {ArrowLeft,ArrowRight,ChevronDown,Lightbulb,Search,X} from 'lucide-react'
import {useEnglish} from './language.js'
import styles from './styles/actor-search.css?inline'

// The coordinates and sample labels are from the 1321 × 729 store screenshot.
// Filter the small sample locally. No user queries are sent to the live store.
const samples = [
  ['Kid Scared Flee to Hide',0,0,'3.00','child fear escape'],
  ['Fearful Turn & Run A…',1,0,'1.50','turn run fear escape'],
  ['Run Escape',3,0,'2.25','run escape'],
  ['Run Afraid',4,0,'2.25','run fear'],
  ['Panic Stumble Run M…',5,0,'4.50','run fear stumble'],
  ['Kid Run Wobble',7,0,'3.00','run stumble child'],
  ['Kid Run Bouncing',2,1,'3.00','run jump child'],
  ['Kid Run Skipping',5,1,'3.00','run jump child'],
  ['Panic Run Right M03',1,1,'2.25','run fear right'],
  ['Fearful Fall Down C2',0,1,'2.25','fear fall'],
  ['Fearful Hug C2',2,2,'2.25','fear hug'],
  ['Kid Phobia',5,2,'3.00','fear child'],
]
const themes = {
  child:/kid|child|toddler|boy|girl|小孩|小朋|孩子|兒童|男童|女童/i,
  fear:/fear|afraid|fright|scar|panic|phobia|驚|恐|害怕|慌|嚇/i,
  escape:/escap|flee|hid|run(s|ning)? away|run(s|ning)? from|逃|躲/i,
  run:/run|sprint|jog|奔|跑|衝/i,
  turn:/turn|轉身|回頭/i,stumble:/stumble|wobbl|踉蹌|搖晃/i,
  jump:/bounc|skip|jump|跳/i,fall:/fall|跌|摔/i,hug:/hug|embrace|抱/i,right:/right|右/i
}
function filterMotions(query,deep) {
  if (!query) return samples.slice(0,8)
  const tags=Object.keys(themes).filter(k=>themes[k].test(query))
  function score([name,,,,itemTags]) {
    if (name.toLowerCase().includes(query.toLowerCase())) return 20
    return deep ? tags.reduce((n,k)=>n+(itemTags.split(' ').includes(k)?k==='run'?1:2:0),0) : 0
  }
  return samples.filter(score).sort((a,b)=>score(b)-score(a))
}
function ModeIcon({deep}){
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    {deep?<><path fill="#759626" d="M3 8v8q0 7 9 6l3-1q-8-1-7-10Z"/><path fill="#98bf25" d="M4 2Q26 8 15 21q2-9-13-14ZM20 0l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/></>:<><path fill="#729421" d="M3 1l6 4v17H3zm6 12 5-2 9 11h-6Z"/><path fill="#9fc427" d="M3 17Q4 1 22 5q-9 1-19 12Z"/></>}
  </svg>
}
function Pose({motion}){
  const [,col,row]=motion
  const style={
    backgroundImage:'url("/images/motionresults.jpg")',
    backgroundSize:(1321/130*100)+'% auto',
    backgroundPosition:((206+col*140.75)/(1321-130)*100)+'% '+((122+row*177.3)/(729-121)*100)+'%'
  }
  return <span aria-hidden="true" className="ac-pose" style={style}/>
}
export default function ActorSearch(){
  const en=useEnglish()
  const t=(zh,english)=>en?english:zh
  const [deep,setDeep]=useState(true)
  const [draft,setDraft]=useState('')
  const [query,setQuery]=useState('')
  const [panel,setPanel]=useState('')
  const [guide,point]=useState(0)
  const [busy,setBusy]=useState(false)
  const [sort,setSort]=useState('match')
  const [preview,setPreview]=useState(null)
  const shell=useRef(null)
  const clock=useRef(null)
  const input=useRef(null)
  const picker=useRef(null)
  const previewButton=useRef(null)
  const tips=useRef(null)
  const mode=deep?'Deep Search':'Keyword Search'
  const example=deep?'A scared child turns around and runs away':'Run Escape'
  const targets=[t('切換模式','Mode'),t('輸入提示','Input'),t('搜尋教學','Tips')]
  const instructions=[
    t('點這裡切換模式','Switch search mode'),
    deep?t('輸入動作或情境','Describe a motion'):t('輸入素材名稱','Enter a motion name'),
    t('在這裡看範例','View examples here')
  ]
  function pointer(index){
    if(index!==guide)return null
    return <span id="ac-pointer" data-at={index} aria-hidden="true"><span id="ac-hint-note">{instructions[index]}</span></span>
  }
  function guideTo(index){
    setPanel('')
    point(index)
  }
  const motions=filterMotions(query,deep)
  if (sort!=='match')motions.sort((a,b)=>(a[3]-b[3])*(sort==='low'?1:-1))
  useEffect(()=>()=>clearTimeout(clock.current),[])
  useEffect(()=>{
    if (!panel) return
    function closeOutside(event) {
      if (!shell.current?.contains(event.target)) setPanel('')
    }
    document.addEventListener('pointerdown',closeOutside)
    return ()=>document.removeEventListener('pointerdown',closeOutside)
  },[panel])
  function edit(value){
    clearTimeout(clock.current)
    setQuery('')
    setBusy(false)
    setPreview(null)
    setDraft(value)
    setPanel('')
  }
  function search(event){
    event.preventDefault()
    const value=(draft||query).trim()
    if(!value||busy){input.current?.focus();return}
    setPanel('')
    setPreview(null)
    setBusy(true)
    point(null)
    clock.current=setTimeout(()=>{
      setQuery(value);setBusy(false);setDraft('');setSort('match')
    },420)
  }
  function closePreview(){
    setPreview(null)
    const opener=previewButton.current
    if(opener) requestAnimationFrame(()=>opener.focus())
  }
  function key(event){
    if(event.key!=='Escape')return
    if(preview!==null){closePreview();return}
    if(panel){(panel==='modes'?picker:tips).current?.focus();setPanel('');return}
    if(busy)edit(draft)
    point(null)
  }
  return <>
    <style>{styles}</style>
    <div className="ac-demo" ref={shell} onKeyDown={key} onBlur={event=>{if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))setPanel('')}}>
      <div className="ac-targets" role="group" aria-label={t('搜尋欄操作提示','Search bar walkthrough')}>
        {targets.map((name,i)=><button type="button" id={'ac-hint-'+i} key={i} className="ac-hint" aria-pressed={guide===i}
          onClick={()=>guideTo(i)}><span aria-hidden="true">0{i+1}</span>{name}</button>)}
      </div>
      <form className="ac-head" onSubmit={search} role="search" aria-label={t('ActorCore 搜尋示範','ActorCore search demo')}>
        <span className="ac-brand"><span>actorcore</span><b>MOTION</b></span>
        <div className="ac-searchbox">
          <button type="button" className="ac-mode" ref={picker} aria-label={t('切換搜尋模式，目前為 ','Change search mode, currently ')+mode} aria-expanded={panel==='modes'} onClick={()=>{point(0);setPanel(panel==='modes'?'':'modes')}}>
            {pointer(0)}<ModeIcon deep={deep}/><ChevronDown size={15}/>
          </button>
          {panel==='modes'&&<div className="ac-options">
            {[true,false].map(v=><button type="button" key={String(v)} aria-pressed={deep===v} onClick={()=>{setDeep(v);edit(query||draft);point(1);input.current?.focus()}}>
              <ModeIcon deep={v}/>{v?'Deep Search':'Keyword Search'}
            </button>)}
          </div>}
          {query&&<button type="button" className="ac-token" title={query} aria-label={t('清除查詢 ','Clear search ')+query} onClick={()=>{edit('');input.current?.focus()}}><span>{query}</span><X size={14}/></button>}
          {pointer(1)}
          <input ref={input} className="ac-input" type="text" aria-label={mode} placeholder={deep?'Search for motions':'Search by keyword'} autoComplete="off" maxLength="128"
            value={draft} onFocus={()=>guideTo(1)} onChange={event=>{edit(event.target.value);point(event.target.value?null:1)}} enterKeyHint="search"/>
          {draft&&<button className="ac-erase" type="button" aria-label={busy?t('取消搜尋','Cancel search'):t('清除輸入','Clear text')} onClick={()=>{edit('');input.current?.focus()}}><X size={16}/></button>}
          <button type="submit" className="ac-submit" aria-label={t('送出搜尋','Search')} disabled={busy}><Search size={20}/></button>
        </div>
        <button type="button" ref={tips} className="ac-tips" aria-label="Search Tips" aria-expanded={panel==='tips'} onClick={()=>{point(2);setPanel(panel==='tips'?'':'tips')}}>{pointer(2)}<Lightbulb size={16}/><span>SEARCH<br/>TIPS</span></button>
      </form>
      <div className="ac-guide">
        <span className="ac-guide-label">{mode}</span>
        <button className="ac-example" type="button" onClick={()=>{edit(example);input.current?.focus();point(1)}}>{t('試填','Try')} “{example}”</button>
      </div>
      {panel==='tips'&&<div className="ac-tip-content">{deep?
        t('試著描述誰在做什麼，加上情緒或方向，例如「小孩害怕地轉身跑開」。','Describe the person and action, then add a feeling or direction. Try “a child running away in fear”.'):
        t('請輸入動作名稱的全部或部分文字，例如 Run 或 Hug。','Enter a motion name or part of it, such as Run or Hug.')}
        <a href="#tutorial" onClick={()=>setPanel('')}>{t('看搜尋教學','Search walkthrough')} ↓</a>
      </div>}
      <div className="ac-results" aria-busy={busy}>
        <div className="ac-list-bar">
          <span role="status">{busy?t('搜尋中…','Searching…'):query?t('搜尋結果','Results')+' ('+motions.length+')':t('範例動作','Sample motions')}</span>
          <select aria-label={t('動作排序','Sort motions')} disabled={busy||!motions.length} value={sort} onChange={event=>{setSort(event.target.value);setPreview(null);setPanel('')}}>
            <option value="match">{t('相關性','Relevance')}</option>
            <option value="low">{t('價格由低到高','Price, low to high')}</option>
            <option value="high">{t('價格由高到低','Price, high to low')}</option>
          </select>
        </div>
        {busy?<div className="ac-blank"><span className="ac-loading"/>{t('正在比對範例動作…','Matching sample motions…')}</div>:
          !motions.length?<div className="ac-blank"><b>{t('查無符合的範例動作','No matching sample motions')}</b>
            <span>{t('試著切換左側的搜尋模式，或換個說法。','Try a different phrase or switch search modes on the left.')}</span>
            <button type="button" onClick={()=>{edit(query);input.current?.focus()}}>{t('修改查詢','Edit search')}</button></div>:
          <div className="ac-grid">
            {motions.map(motion=><button type="button" key={motion[0]} className="ac-result" tabIndex={preview===null?0:-1} aria-label={t('預覽 ','Preview ')+motion[0]} onClick={event=>{previewButton.current=event.currentTarget;point(null);setPanel('');setPreview(motions.indexOf(motion))}}>
              <span className="ac-title">{motion[0]}</span><Pose motion={motion}/><span className="ac-price">${motion[3]}</span>
            </button>)}
            {preview!==null&&<div className="ac-detail" role="group" aria-label={t('動作定格預覽','Motion still')}>
              <button type="button" className="ac-close" aria-label={t('關閉預覽','Close preview')} onClick={closePreview} autoFocus><X size={20}/></button>
              <div className="ac-view" aria-live="polite">
                <span>{t('動作定格','Motion still')} {preview+1} / {motions.length}</span>
                <Pose motion={motions[preview]}/><b>{motions[preview][0]}</b>
              </div>
              {motions.length>1&&<>
                <button type="button" className="ac-previous" aria-label={t('上一個動作','Previous motion')} onClick={()=>setPreview((preview+motions.length-1)%motions.length)}><ArrowLeft size={20}/></button>
                <button type="button" className="ac-next" aria-label={t('下一個動作','Next motion')} onClick={()=>setPreview((preview+1)%motions.length)}><ArrowRight size={20}/></button>
              </>}
            </div>}
          </div>}
      </div>
    </div>
  </>
}
