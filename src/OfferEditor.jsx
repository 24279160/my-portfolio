import {useRef, useState} from 'react'
import {ArrowDown, ArrowUp, ArrowUpRight, Backpack, BriefcaseBusiness, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, CornerDownRight, Coffee, Eye, Headphones, ImageIcon, Laptop, LayoutGrid, MousePointerClick, Pencil, RotateCcw, ShoppingCart, Tags, TicketPercent, Type, Umbrella, Upload, Watch, X} from 'lucide-react'
import sheet from './styles/offer9.css?inline'

// This is a local reconstruction. The catalogue, prices and ranking order are examples.
const store='https://actorcore.reallusion.com'
const offer=store+'/monthly-special'
const catalogue=[store+'/3d-actor',store+'/3d-motion',store+'/3d-prop']
const categories=['Actor','Motion','Prop']
const lines=['New Release','Best Seller']
const images=[
  ['Holiday','/images/offerwinter.jpg'],['Bundle','/images/offerthree.png'],
  ['Gift','/images/offergift.jpg'],['Rewards','/images/offerreward.jpg'],
  ['License','/images/offerlicense.jpg'],['Fight','/images/wirefight.jpg'],
  ['SWAT','/images/wireswat.jpg'],['Alien','/images/pkalien.jpg'],
]
const glyphs={cart:ShoppingCart,coupon:TicketPercent,discount:Tags,Camera,Backpack,Laptop,Umbrella,Watch,Headphones,Coffee,Briefcase:BriefcaseBusiness}
const people=['Casual-F-0073','Service-M-0005','Service-F-0003','Casual-F-0070','Service-F-0008','Service-M-0022',
  'Casual-F-0202','Sport-F-0008','Casual-M-0024','Business-F-0011','Toon Heroine','Business-M-0005']
const motions=[
  ['Fight Stunts','/images/wirefight.jpg','film-wirework-series-fight-stunts'],
  ['SWAT Stunts','/images/wireswat.jpg','film-wirework-series-swat-stunts'],
  ['Explosion Stunts','/images/wireexplosion.jpg','film-wirework-series-explosion-stunts'],
  ['BMX','/images/pkbmx.jpg','bmx'],['Gorilla','/images/pkgorilla.jpg','gorilla-combo'],
  ['Laser Sword','/images/pklaser.jpg','legendary-hero-series-laser-sword'],
  ['Avenging Warriors','/images/pkavenging.jpg','legendary-hero-series-avenging-warriors'],
  ['Aquatic Legends','/images/pkaquatic.jpg','legendary-hero-series-aquatic-legends']
]
const props=['Camera','Backpack','Laptop','Umbrella','Watch','Headphones','Coffee','Briefcase']
// These storefront samples never enter the campaign draft or its slot picker.
const shelves=lines.map((title,row)=>({
  title,
  tabs:categories.map((category,cat)=>({
    category, href:catalogue[cat],
    products:Array.from({length:8},(_,i)=>{
      const k=(i+row*6)%people.length, m=(i+row*3)%motions.length
      const [name,art,href]=cat===0?[people[k],k,catalogue[0]]:cat===1?
        [motions[m][0],motions[m][1],'https://www.reallusion.com/contentstore/iclone/3d-animation/'+motions[m][2]+'/default.html']:
        [props[m],props[m],catalogue[2]]
      return {name,art,href,price:'$30.00',badge:row?'HOT':'NEW'}
    })
  }))
}))
const cta=(copy,href=offer)=>({copy,href})
function defaults(){
  const items={},groups={}
  function add(id,name,title,art,copy,link=offer,actions=[],group=''){
    items[id]={id,name,title,art,copy,link,actions,group}
    if(group)(groups[group]??=[]).push(id)
  }
  add('hero','Banner','Occupation Madness | 30% Off','banner','Get 30% off Occupation Packs',offer,[cta('SHOP NOW',catalogue[0]),cta('LEARN MORE')])
  add('pack','Pack of the Month','Pack of the Month','/images/offerthree.png','This month’s picks',catalogue[1],[cta('LEARN MORE',catalogue[1])],'features')
  add('gift','Monthly Freebie','Monthly Freebie','/images/offergift.jpg','Download a free asset',offer,[cta('DOWNLOAD')],'features')
  add('volume','Volume Discount','Volume Discount')
  add('quantity','Volume Discount · 1','Buy More, Save More!','cart','6 for 20% OFF, 3 for 15% OFF',offer,[],'discounts')
  add('auto','Volume Discount · 2','Auto-applied','coupon','On eligible purchases',offer,[],'discounts')
  add('combine','Volume Discount · 3','Combine offers','discount','Use with other discounts',offer,[],'discounts')
  add('deals','Deals & Rewards','Deals & Rewards')
  add('register','Registration Reward','Registration Reward','/images/offerregister.jpg','Get 3 Actors & 32 Motions',offer,[cta('FREE GIFTS')],'rewards')
  add('reward','Reward Program','Reward Program','/images/offerreward.jpg','Cashback Rewards',offer,[cta('LEARN MORE')],'rewards')
  add('points','DA Point','DA Point','coins','Instant purchasing',offer,[cta('LEARN MORE')],'rewards')
  add('member','Prime Membership','Prime Membership','/images/offerpoint.jpg','Annual plan',offer,[cta('JOIN')],'rewards')
  add('license','Enterprise License','Enterprise License','/images/offerlicense.jpg','For machine learning, simulation and application integration.',offer,[cta('LEARN MORE')])
  return {items,groups}
}
const original=defaults()
function destination(raw){
  try{
    if(!/^https?:\/\/[^\s]+$/i.test(raw.trim()))return null
    const url=new URL(raw)
    return !url.username&&!url.password&&/^https?:$/.test(url.protocol)?url.href:null
  }catch{return null}
}
function firstInvalid(item){
  if(!item.title.trim())return 'title'
  if(item.art!==undefined&&!destination(item.link))return 'link'
  for(const [i,action] of item.actions.entries()){
    if(!action.copy.trim())return 'cta-'+i
    if(!destination(action.href))return 'url-'+i
  }
  return ''
}
function invalid(item){return Boolean(firstInvalid(item))}
function panelFor(key){
  if(key==='title'||key==='copy')return 'text'
  if(key==='link')return 'art'
  return key?'buttons':'slot'
}
// Use the original visual assets in their native proportions, including the actor thumbnails.
function Art({value}){
  if(typeof value==='number' || value==='banner' || value==='coins'){
    const frame=value==='banner'?'114 61 473 128':value==='coins'?'520 360 56 61':
      [157+Math.round((value%6)*93.6),value<6?596:825,84,84].join(' ')
    return <svg className="oe-art" viewBox={frame} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <image href="/images/offerpage.jpg" width="864" height="1212"/>
    </svg>
  }
  const Icon=glyphs[value]
  if(Icon)return <Icon className="oe-art oe-icon" aria-hidden="true" strokeWidth={1.4}/>
  return <img className="oe-art" loading="lazy" src={value} alt=""/>
}
function Block({item,mode,kind='',selected,activate}){
  const {en,preview}=mode
  const label=preview?(en?'Inspect image link for ':'查看圖片連結 '):(en?'Edit ':'編輯 ')
  return <div data-o9={item.id} className={'oe-tile '+kind} data-active={!preview&&item.id===selected}>
    <button type="button" className="oe-hit" onClick={()=>activate(item)}
      aria-label={label+item.title} title={label+item.title}>
      <Art value={item.art}/>
    </button>
    <div className="oe-content">
      <strong>{item.title}</strong>
      {item.copy&&<span>{item.copy}</span>}
      {item.actions.length>0&&<div className="oe-ctas">{item.actions.map((a,i)=>
        <button key={i} type="button" aria-label={(preview?'':label)+item.title+' · '+a.copy} onClick={()=>activate(item,i)}>{a.copy}</button>)}</div>}
    </div>
  </div>
}
function ProductRow({shelf,en,index,onTab,inspect}){
  const current=shelf.tabs[index]
  const track=useRef(null)
  function slide(by){
    const el=track.current
    const end=el.scrollWidth-el.clientWidth
    const next=el.scrollLeft+by*el.clientWidth*.78
    const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
    el.scrollTo({left:by>0&&el.scrollLeft>=end-1?0:by<0&&el.scrollLeft<1?end:next,behavior})
  }
  return <div className="oe-products" role="group" aria-label={shelf.title}>
    <div className="oe-prodbar">
      <strong className="oe-head">{shelf.title}</strong>
      <div className="oe-tabs" role="group" aria-label={en?'Category':'分類'}>
        {shelf.tabs.map(({category},cat)=><button key={category} type="button"
          onClick={()=>onTab(cat)} aria-pressed={cat===index}>{category}</button>)}
      </div>
    </div>
    <div className="oe-slider">
      <button type="button" aria-label={en?'Previous items':'上一批商品'} onClick={()=>slide(-1)}><ChevronLeft size={16}/></button>
      <div className="oe-shelf" key={current.category} ref={track}>
        {current.products.map(({name,art,href,price,badge})=>
          <button type="button" className={'oe-product oe-c'+index} key={name}
            aria-label={(en?'View ':'查看商品 ')+name}
            onClick={()=>inspect({title:name,href,art,category:href===current.href?current.category:null})}>
            <span className="oe-hit"><Art value={art}/></span>
            <span className="oe-badge">{badge}</span>
            <span className="oe-content"><strong>{name}</strong><span>{price}</span></span>
          </button>)}
      </div>
      <button type="button" aria-label={en?'Next items':'下一批商品'} onClick={()=>slide(1)}><ChevronRight size={16}/></button>
    </div>
    <button type="button" className="oe-all" onClick={()=>inspect({title:shelf.title,category:current.category,href:current.href})}>See More</button>
  </div>
}

export default function OfferEditor({en}){
  const t=(zh,english)=>en?english:zh
  const [draft,setDraft]=useState(original)
  const [saved,setSaved]=useState(original)
  const [selected,setSelected]=useState('hero')
  const [tabs,setTabs]=useState([0,0])
  const [preview,setPreview]=useState(false)
  const [check,setCheck]=useState(null)
  const [notice,setNotice]=useState('')
  const [loading,setLoading]=useState(false)
  const [stage,setStage]=useState(0)
  const [panels,setPanels]=useState(['slot','art'])
  const viewport=useRef(null),form=useRef(null),top=useRef(null),uploadToken=useRef(0)
  const {items,groups}=draft
  const field=items[selected], order=groups[field.group], rank=order?.indexOf(selected)
  const dirty=draft!==saved
  const mode={en,preview}
  const message={
    file:t('請選擇 5 MB 以內的 JPG、PNG 或 WebP 圖片。','Use a JPEG, PNG or WebP image up to 5 MB.'),
    bad:t('請補齊標題、按鈕文字與有效的 http 或 https 網址。','Add a title, button labels and valid HTTP or HTTPS links.'),
    loading:t('正在讀取圖片…','Reading image…'),
    restored:t('已還原全部範例。','All sample data restored.'),
    reverted:t('已取消未儲存的變更。','Unsaved edits discarded.')
  }
  function patch(changes,id=selected){
    setCheck(null)
    setNotice('')
    setStage(1)
    setDraft(prev=>({...prev,items:{...prev.items,[id]:{...prev.items[id],...changes}}}))
  }
  function move(delta){
    setStage(1)
    setCheck(null)
    const list=order.slice()
    list.splice(rank+delta,0,...list.splice(rank,1))
    setDraft({...draft,groups:{...groups,[field.group]:list}})
    setNotice('')
    reveal(selected)
  }
  function reveal(id){
    requestAnimationFrame(()=>{
      const area=viewport.current
      const target=area?.querySelector('[data-o9="'+id+'"]')
      if(!target)return
      const y=target.getBoundingClientRect().top-area.getBoundingClientRect().top
      area.scrollTop+=y-(area.clientHeight-target.offsetHeight)/2
    })
  }
  function focusField(input){
    requestAnimationFrame(()=>{
      const area=form.current
      if(!area)return
      area.scrollTop=0
      if(!input)return
      const control=area.querySelector(input==='slot'?'#oe-select':'[name="'+input+'"]')
      if(control){
        control.focus({preventScroll:true})
        const section=area.querySelector('#oe-group-'+(input==='slot'?'slot':panelFor(input)))
        const y=section?.offsetTop??0
        area.scrollTop=Math.max(y,control.getBoundingClientRect().bottom-area.getBoundingClientRect().bottom+34)
        const rect=control.getBoundingClientRect()
        if(rect.top<86||rect.bottom>window.innerHeight-16)control.scrollIntoView({block:'center'})
      }
    })
  }
  function choose(id,scroll=false,input=''){
    setCheck(null)
    setSelected(id)
    setNotice('')
    setStage(1)
    setPanels(input?[panelFor(input)]:['slot',items[id].art===undefined?'text':'art'])
    if(scroll)reveal(id)
    focusField(input)
  }
  function togglePanel(key){
    const open=!panels.includes(key)
    setCheck(null)
    setStage(key==='slot'?0:1)
    setPanels(prev=>open?[...prev,key]:prev.filter(k=>k!==key))
    if(open)requestAnimationFrame(()=>{
      const el=form.current
      const head=el?.querySelector('#oe-group-'+key)
      const body=el?.querySelector('#oe-panel-'+key)
      if(!head||!body)return
      const overflow=body.getBoundingClientRect().bottom-el.getBoundingClientRect().bottom
      if(overflow>0)el.scrollTop=Math.min(head.offsetTop,el.scrollTop+overflow+8)
    })
  }
  function group(key,Icon,label,note,children){
    const open=panels.includes(key)
    return <div className="oe-group" key={key}>
      <button type="button" id={'oe-group-'+key} className="oe-toggle"
        aria-expanded={open} aria-controls={'oe-panel-'+key} onClick={()=>togglePanel(key)}>
        <Icon className="oe-index" aria-hidden="true" size={15}/><strong>{label}</strong>
        <span className="oe-summary">{note}</span><ChevronDown aria-hidden="true" size={16}/>
      </button>
      <div className="oe-panel" id={'oe-panel-'+key} hidden={!open}>{children}</div>
    </div>
  }
  function inspect({title,label,href,art,category}){
    setCheck({title,label,url:destination(href),art,category})
    if(top.current.getBoundingClientRect().top<68)top.current.scrollIntoView({block:'start'})
  }
  function activate(item,action){
    if(!preview){ choose(item.id,false,action===undefined?'':'cta-'+action);return }
    const c=item.actions[action]
    inspect({title:item.title,label:c?.copy,href:c?.href??item.link})
  }
  function onTab(row,cat){
    setTabs(prev=>prev.map((v,i)=>i===row?cat:v))
    setCheck(null)
  }
  function heading(item){
    return preview?<strong className="oe-head">{item.title}</strong>:
      <button type="button" data-o9={item.id} data-active={selected===item.id} className="oe-head" onClick={()=>choose(item.id)}>{item.title}</button>
  }
  function block(id,kind=''){
    return <Block key={id} item={items[id]} {...{mode,selected,activate,kind}}/>
  }
  function cancelRead(){uploadToken.current++;setLoading(false)}
  function upload(event){
    setCheck(null)
    setStage(1)
    const file=event.target.files?.[0]
    event.target.value=''
    if(!file)return
    const token=++uploadToken.current
    const failed=()=>{if(uploadToken.current===token){setLoading(false);setNotice('file')}}
    if(file.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){failed();return}
    setLoading(true);setNotice('')
    const read=new FileReader()
    read.onerror=failed
    read.onload=()=>{
      const img=new Image()
      img.onerror=failed
      img.onload=()=>{
        if(token!==uploadToken.current)return
        if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>36000000){failed();return}
        setLoading(false)
        patch({art:read.result},field.id)
      }
      img.src=read.result
    }
    read.readAsDataURL(file)
  }
  function save(){
    const bad=Object.values(items).find(invalid)
    if(loading)return
    if(bad){choose(bad.id,true,firstInvalid(bad));setNotice('bad');return}
    setStage(2)
    setSaved(draft);setPreview(true);setCheck(null);setNotice('')
    reveal(selected)
    top.current.scrollIntoView({block:'start'})
  }
  function guide(index){
    if(index===2){
      if(!preview){save();return}
      setCheck(null)
      reveal(selected)
      return
    }
    setCheck(null)
    setNotice('')
    setPreview(false)
    setStage(index)
    setPanels(index===0?['slot',field.art===undefined?'text':'art']:['text'])
    reveal(selected)
    focusField(index===0?'slot':'title')
  }
  function restore(){
    setStage(0);setPanels(['slot','art'])
    cancelRead()
    setSaved(original);setDraft(original);setCheck(null);setPreview(false);setTabs([0,0]);setSelected('hero')
    setNotice('restored')
    viewport.current.scrollTop=0
    for(const s of viewport.current.querySelectorAll('.oe-shelf'))s.scrollLeft=0
    if(form.current)form.current.scrollTop=0
  }
  function control(label,key,value,update,isURL=false,limit=72){
    const error=isURL?!destination(value):key!=='copy'&&!value.trim()
    return <label className="oe-field">{label}
      <input type={isURL?'url':'text'} name={key} spellCheck={!isURL} value={value}
        maxLength={isURL?2048:limit} aria-invalid={error} onChange={e=>update(e.target.value)}/>
      {error&&<span>{isURL?t('請輸入完整網址，例如 https://example.com','Enter a full URL such as https://example.com'):t('此欄位必填','Required field')}</span>}
    </label>
  }
  const checkLabel=check?.category?check.category+t(' 分類',' catalogue'):
    check?.art!==undefined?t('商品頁','Product page'):check?.label??t('圖片連結','Artwork')
  const availableArt=[original.items[selected].art,...images.map(a=>a[1])].filter((entry,i,list)=>list.indexOf(entry)===i)
  const stages=[t('選擇版位','Choose slot'),t('編輯內容','Edit content'),t('儲存預覽','Save & preview')]
  const hints=[
    t('點選商城內的活動圖片，或用版位選單切換要編輯的區塊。','Choose a campaign image in the store or use the slot menu.'),
    field.art===undefined
      ?t('編輯這個區塊的標題，確認畫面後按「儲存並預覽」。','Edit the section title, check the change and save to preview.')
      :t('展開圖片或文字設定，修改內容後按「儲存並預覽」。','Expand Artwork or Copy, change the content and save to preview.')
  ]
  return <div id="offer-editor">
    <style>{sheet}</style>
    <h3>{t('試著更新活動頁的主視覺與文案','Edit a storefront campaign')}</h3>
    <div className="oe-help">{t('主打活動、優惠和會員回饋由營運編輯。新品與暢銷商品由商城帶入，只能瀏覽。','Operations sets campaign banners, discounts and member rewards. The store supplies the New Release and Best Seller rows.')}</div>
    <div className="oe-box" ref={top} data-stage={stage}>
      <div className="oe-toolbar">
        <strong>{preview?<Eye size={17}/>:<Pencil size={16}/>}{preview?t('前台預覽','Store preview'):t('活動頁後台','Offer editor')}</strong>
        <span data-dirty={dirty}>{preview?t('已儲存','Saved'):dirty?t('尚未儲存','Unsaved'):t('即時預覽','Live preview')}</span>
        <button type="button" id="oe-reset" onClick={restore}><RotateCcw size={14}/>{t('全部還原','Reset all')}</button>
        {preview&&<button type="button" id="oe-back" className="oe-primary" onClick={()=>guide(1)}>{t('返回編輯','Edit again')}</button>}
      </div>
      <div className="oe-guide" role="group" aria-label={t('活動編輯步驟','Campaign editor steps')}>
        {stages.map((name,i)=><button type="button" key={i} aria-pressed={stage===i} disabled={i===2&&loading}
          id={'oe-step-'+i} onClick={()=>guide(i)}><span>0{i+1}</span>{name}</button>)}
      </div>
      {!preview&&!check&&<div className="oe-hint" aria-live="polite">
        <CornerDownRight key={stage} size={16} aria-hidden="true"/>{hints[stage]}
      </div>}
      {(preview||check)&&<div className="oe-review" role="status">{check?
        <>{check.art!==undefined&&<span className="oe-sample"><Art value={check.art}/></span>}
          <div><strong>{check.title} · {checkLabel}</strong>
          <a target="_blank" rel="noopener noreferrer" href={check.url}>{check.url}<ArrowUpRight size={16}/></a></div>
          <button type="button" aria-label={t('關閉連結說明','Dismiss link')} onClick={()=>setCheck(null)}><X size={16}/></button></>:
        <><CornerDownRight size={16} aria-hidden="true"/>{t('點選圖片或按鈕核對連結，再點網址可另開分頁。','Select an image or button to check its destination. Follow its link to open a new tab.')}</>}</div>}
      <div className={'oe-panels'+(preview?' oe-wide':'')}>
        <div className="oe-window" role="region" aria-label={t('可捲動的活動頁','Scrollable storefront')} tabIndex={0} ref={viewport}>
          <div className="oe-screen" lang="en">
            <div className="oe-nav"><b>◈ actorcore</b><span>ACTOR&emsp; MOTION&emsp; PROP&emsp; <b>OFFER</b></span></div>
            <div className="oe-store">
              <div className="oe-banner">{block('hero','oe-hero')}{groups.features.map(id=>block(id,'oe-feature'))}</div>
              <div className="oe-volume">{heading(items.volume)}{groups.discounts.map(id=>block(id,'oe-discount'))}</div>
              <div className="oe-deals">{heading(items.deals)}</div>
              <div className="oe-rewards">{groups.rewards.map(id=>block(id,'oe-reward'))}</div>
              {block('license','oe-license')}
            </div>
            {!preview&&<div className="oe-feed-note" lang={en?'en':'zh-Hant'}>{t('系統帶入 · 可切換分類、瀏覽商品，無法在活動後台編輯。','Store catalogue · Browse categories and products here. Campaign edits do not affect these rows.')}</div>}
            {shelves.map((shelf,row)=><ProductRow key={shelf.title} shelf={shelf} en={en} index={tabs[row]}
              onTab={cat=>onTab(row,cat)} inspect={inspect}/>)}
            <div className="oe-footer"><strong>REALLUSION</strong> <span>Products&emsp; Purchase&emsp; Support</span></div>
          </div>
        </div>
        {!preview&&<div className="oe-inspector">
          <div className="oe-fields" ref={form}>
            {group('slot',LayoutGrid,t('版位設定','Slot'),field.name,<>
              <div className="oe-picker">
                <select id="oe-select" aria-label={t('編輯版位','Edit slot')} value={selected} onChange={e=>choose(e.target.value,true)}>
                  {Object.values(items).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true"/>
              </div>
            {order&&<div className="oe-rank">
              <span>{t('顯示順序','Position')}&emsp;{rank+1} / {order.length}</span>
              <button type="button" disabled={!rank} aria-label={t('往前移','Move earlier')} onClick={()=>move(-1)}><ArrowUp size={15}/></button>
              <button type="button" disabled={rank===order.length-1} aria-label={t('往後移','Move later')} onClick={()=>move(1)}><ArrowDown size={15}/></button>
            </div>}
            </>)}
            {field.art!==undefined&&group('art',ImageIcon,t('圖片設定','Artwork'),t('圖片與連結','Image & link'),<>
              <div className="oe-tools">
                <b>{t('版位圖片','Artwork')}</b>
                <label><Upload size={14}/>{t('上傳圖片','Upload')}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} disabled={loading}/>
                </label>
              </div>
              <div className="oe-media">
                {availableArt.map((src,i)=><button type="button" key={src}
                  aria-label={i===0?t('原始圖片','Original artwork'):images.find(a=>a[1]===src)[0]}
                  aria-pressed={src===field.art} onClick={()=>{cancelRead();patch({art:src})}}><Art value={src}/>{src===field.art&&<Check className="oe-tick" size={15} aria-hidden="true"/>}</button>)}
                {typeof field.art==='string'&&field.art.startsWith('data:')&&<span><Art value={field.art}/><Check className="oe-tick" size={15} aria-hidden="true"/></span>}
              </div>
              {control(t('圖片連結','Image URL destination'),'link',field.link,link=>patch({link}),true)}
            </>)}
            {group('text',Type,t('文字設定','Copy'),field.title,<>
            {control(t('標題','Title'),'title',field.title,title=>patch({title}),false,58)}
            {field.copy!==undefined&&control(t('說明文字','Description'),'copy',field.copy,copy=>patch({copy}),false,116)}
            </>)}
            {field.actions.length>0&&group('buttons',MousePointerClick,t('按鈕設定','Buttons'),field.actions.map(a=>a.copy).join(' / '),field.actions.map((a,i)=>{
              const update=changes=>patch({actions:field.actions.map((v,j)=>j===i?{...v,...changes}:v)})
              return <div key={i} className="oe-link">
                {control(t('按鈕 '+(i+1)+' 文字','Button '+(i+1)+' label'),'cta-'+i,a.copy,copy=>update({copy}),false,32)}
                {control(t('按鈕 '+(i+1)+' 連結','Button '+(i+1)+' destination'),'url-'+i,a.href,href=>update({href}),true)}
              </div>
            }))}
          </div>
          <div className="oe-save">
            {(loading||notice)&&<span role="status">{message[loading?'loading':notice]}</span>}
            <button type="button" disabled={!dirty&&!loading} onClick={()=>{cancelRead();setCheck(null);setDraft(saved);setNotice('reverted');reveal(selected)}}>{t('取消變更','Discard')}</button>
            <button type="button" id="oe-save" className="oe-primary" onClick={save} disabled={loading}><Check size={16}/>{t('儲存並預覽','Save & preview')}</button>
          </div>
        </div>}
      </div>
    </div>
    <div className="oe-help">{t('此原型使用範例商品、價格、排序與連結。上傳圖片與編輯內容只保留在本頁，重新整理後還原，不會更新商城。','Reconstructed prototype. Products, prices, rankings and links are examples. Uploaded images stay on this page. Reload to start over. No changes reach the store.')}</div>
  </div>
}
