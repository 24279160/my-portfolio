import {useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Tag} from 'lucide-react'
import styles from './styles/theme9.css?inline'

// Keep the store's original thumbnails and pose stills by positioning the
// supplied screenshots within responsive windows. No remote catalog calls.
const home = ['/images/themehome.jpg',768,381]
const tags = ['/images/themetags.jpg',947,476]
const results = ['/images/themeresult.jpg',1152,1274]

function Frame({sheet=results, rect}) {
  const [file,w,h] = sheet
  const [x,y,width,height] = rect
  return <span className="th9-frame" aria-hidden="true" style={{
    aspectRatio:width+' / '+height,
    backgroundImage:'url("'+file+'")',
    backgroundSize:(100*w/width)+'% '+(100*h/height)+'%',
    backgroundPosition:(100*x/(w-width))+'% '+(100*y/(h-height))+'%'
  }}/>
}

const packs = [
  {title:'Free Fight', rect:[435,138,238,134], price:'99.00', copy:['徒手搏鬥與近身對打。','Close-range, barehanded combat.']},
  {title:'Hand-to-Hand Combat', rect:[686,138,238,134], price:'149.00', copy:['適合遊戲與影視的自由格鬥動作。','Freestyle fighting for games and films.']},
  {title:'Martial Arts – Tai Chi', rect:[936,138,213,134], price:'65.00', copy:['以太極拳為主的武術動作。','A collection of tai chi movements.']}
].map(item=>({...item,pack:true}))
const items = [
  ['TCC · Attack Back',0,0,4,'反擊','Counterattack'],
  ['TCC · Defense',2,0,3,'防禦','Defense'],
  ['TCC · Heavy Attack 1',4,0,4,'重擊','Heavy strike'],
  ['TCC · Hit Down',6,0,3,'受擊倒地','Knockdown'],
  ['TKD · Heavy Attack 1',6,2,4.5,'踢擊','Kick'],
  ['TKD · Skill',0,4,4.5,'側踢','Side kick']
].map(([title,col,row,price,zh,en])=>({
  title, rect:[183+121.2*col,359+151.8*row,116,101], price:price.toFixed(2), copy:[zh,en]
}))

function Entry({en,fromTags,open}){
  if(fromTags) return <div className="th9-product">
    <div className="th9-pose"><Frame sheet={tags} rect={[65,73,185,163]}/></div>
    <div>
      <div className="th9-section">D2-Attack-Punch</div>
      <div className="th9-label">THEME TAGS</div>
      <div className="th9-chipset">
        <span>ACTION MOVIES</span><span>GROUP INTERACTIONS</span>
        <button className="th9-tag" type="button" onClick={open}>Hand Combat <ArrowRight size={15}/></button>
        <span>HOLLYWOOD STUNTS</span><span>MARTIAL ARTS</span>
      </div>
      <div className="th9-label">TAGS</div>
      <div className="th9-chipset"><span>Realistic</span><span>Combat</span><span>Attack</span><span>Fight</span><span>Punch</span></div>
    </div>
  </div>
  return <div className="th9-home">
    <div className="th9-section">Theme Special</div>
    <div className="th9-row">
      <div className="th9-neighbor"><Frame sheet={home} rect={[8,199,247,92]}/></div>
      <button type="button" className="th9-highlight" aria-label={en?'Hand Combat – open this theme':'Hand Combat 開啟主題'} onClick={open}>
        <Frame sheet={home} rect={[268,199,247,92]}/>
        <span className="th9-open"><ArrowRight size={18}/></span>
      </button>
      <div className="th9-neighbor"><Frame sheet={home} rect={[529,199,239,92]}/></div>
    </div>
  </div>
}

function Listing({en,rows,onChoose}){
  const pack=rows[0].pack
  return <div className="th9-list">
    <div className="th9-label">{pack?(en?'Packs':'商品套組'):(en?'Individual motions':'單件動作')} ({rows.length})</div>
    <div className={pack?'th9-packs':'th9-items'}>
      {rows.map(item=><button key={item.title} className="th9-tile" type="button" onClick={()=>onChoose(item)} aria-label={(en?'Preview ':'預覽 ')+item.title}>
        <Frame rect={item.rect}/>
        <span className="th9-name">{item.title}</span><span className="th9-price">${item.price}</span>
      </button>)}
    </div>
  </div>
}

function Detail({en,selected,onChoose}){
  const rows=selected.pack?packs:items
  const index=rows.indexOf(selected)
  const label=selected.pack?(en?'Pack preview':'套組預覽'):(en?'Motion still':'動作定格')
  return <div className="th9-detail">
    <div className={'th9-art '+(selected.pack?'':'th9-still')}><Frame rect={selected.rect}/></div>
    <div className="th9-info">
      <div className="th9-label">{label}</div>
      <strong>{selected.title}</strong>
      <span>{selected.copy[en?1:0]}</span>
      <span className="th9-price">${selected.price}</span>
      <div className="th9-stepper">
        <button type="button" aria-label={en?'Previous preview':'上一個預覽'} onClick={()=>onChoose(rows[(index-1+rows.length)%rows.length])}><ChevronLeft size={18}/></button>
        <span>{index+1} / {rows.length}</span>
        <button type="button" aria-label={en?'Next preview':'下一個預覽'} onClick={()=>onChoose(rows[(index+1)%rows.length])}><ChevronRight size={18}/></button>
      </div>
    </div>
  </div>
}

export default function ThemeDemo({en}){
  const [fromTags,setFromTags]=useState(false)
  const [inTheme,setInTheme]=useState(false)
  const [type,setType]=useState(0)
  const [selected,setSelected]=useState(null)
  const store=useRef(null)
  const t=(zh,eng)=>en?eng:zh
  const stage=selected?'03':inTheme?'02':fromTags?'01B':'01A'
  const sources=[t('首頁分類','Homepage'),t('商品詳情頁','Product page')]
  const explanation=selected
    ?t('切換同類素材預覽，或回到結果比較其他套組和單件動作。','Step through previews of the same type, or go back to compare the two groups.')
    :inTheme
      ?t('已套用 Hand Combat。上方是套組，下方是單件動作。選一張商品卡查看詳情。','Hand Combat is active. Pick a pack above or an individual motion below to preview it.')
      :fromTags?t('點選商品詳情頁的 Hand Combat 主題標籤，接著查看其他格鬥素材。','Select the Hand Combat tag on this product to explore other combat motions.')
      :t('點選首頁 Theme Special 裡的 Hand Combat 分類，查看徒手格鬥動作。','Choose Hand Combat in Theme Special to find unarmed combat motions.')
  function focusStore(){
    requestAnimationFrame(()=>{
      const view=store.current
      if(!view)return
      view.focus({preventScroll:true})
      if(view.getBoundingClientRect().top<68)view.scrollIntoView({block:'start'})
    })
  }
  function changeSource(value){
    setFromTags(value)
    setInTheme(false)
    setSelected(null)
    setType(0)
  }
  function back(){
    if(selected)setSelected(null)
    else changeSource(fromTags)
    focusStore()
  }
  return <figure className="th9">
    <style>{styles}</style>
    <div className="th9-tabs" role="group" aria-label={t('選擇主題入口','Choose an entry point')}>
      {sources.map((label,i)=><button key={i} type="button" aria-pressed={Number(fromTags)===i} aria-controls="theme-browser" onClick={()=>changeSource(i===1)}>
        <span>{i?'01B':'01A'}</span>{label}
      </button>)}
    </div>
    <div className="th9-prompt" role="status"><b>{stage}</b><span>{explanation}</span></div>
    <div className="th9-store" ref={store} id="theme-browser" tabIndex={-1} role="group" aria-label={t('ActorCore 主題瀏覽原型','ActorCore theme prototype')} onKeyDown={e=>{if(e.key==='Escape'&&inTheme)back()}}>
      <div className="th9-head">
        <span className="th9-brand">actorcore</span><span className="th9-motion">MOTION</span>
        {!inTheme?<span className="th9-source">{fromTags?'Theme Tags':'Theme Special'}</span>:
          <button type="button" className="th9-back" onClick={back}><ArrowLeft size={16}/>{selected?t('篩選結果','Results'):sources[Number(fromTags)]}</button>}
      </div>
      <div className="th9-content" key={stage}>
        {inTheme?<><div className="th9-filter">
          <span><Tag size={13}/>Hand Combat</span>
          {selected?<span className="th9-label" aria-live="polite">{selected.title}</span>:
            <div role="group" aria-label={t('依商品類型篩選','Filter by product type')}>
              {[t('全部','All'),t('套組','Packs'),t('單件','Items')].map((label,index)=><button key={label} type="button" onClick={()=>setType(index)} aria-pressed={type===index}>{label}</button>)}
            </div>}
        </div>
        {selected?<Detail en={en} selected={selected} onChoose={setSelected}/>:
          <div className="th9-listings">
            {type!==2&&<Listing en={en} rows={packs} onChoose={item=>{setSelected(item);focusStore()}}/>}
            {type!==1&&<Listing en={en} rows={items} onChoose={item=>{setSelected(item);focusStore()}}/>}
          </div>}
        </>:<Entry en={en} fromTags={fromTags} open={()=>{setInTheme(true);focusStore()}}/>}
      </div>
    </div>
    <figcaption><b>{t('圖 02','Fig. 02')}</b>{t('兩個入口共用同一組篩選結果。原型擷取商城部分商品與當時價格，動作用定格畫面示意。','Both entry points use the same filter. This prototype shows a sample of the original listings and prices, with stills for motions.')}</figcaption>
  </figure>
}
