import {useRef, useState} from 'react'
import {ImageDialog} from './Widgets.jsx'
import {ZoomIn} from 'lucide-react'

import {useEnglish} from './language.js'

const original = [
  {
    name:'導覽入口', title:'從商城進入 Offer', zone:'offer-entry',
    action:'點選上方的 Offer，集中查看進行中的活動和可用方案。',
    reason:'創作者在找角色或動作時，也可能想先看有哪些優惠。保留固定的導覽入口，讓人從不同商品頁都能找到活動。',
    check:'檔期更換時保留同一個入口，確認導向的是最新活動頁。'
  },
  {
    name:'當期主打', title:'先看活動，再決定要去哪裡', zone:'offer-main',
    action:'左側主視覺提供購買與活動說明按鈕，右側可以進入當月推薦商品，或下載免費素材。',
    reason:'準備購買的人可以直接前往商品頁。還在比較的人可以先看活動條件。我把經常替換的主視覺、推薦商品和免費素材分成固定區塊。',
    check:'營運可以更換圖文和目標連結。我會分別檢查購買、活動說明和下載按鈕的目的地。'
  },
  {
    name:'優惠與授權', title:'長期方案保留獨立入口', zone:'offer-deals',
    action:'在 Deals & Rewards 查看會員回饋與點數，或從 Enterprise License 查看企業授權。',
    reason:'每月主打會換，會員權益和授權資訊仍要能找到。我把這些方案和短期促銷分開，營運更新檔期時可以保留長期入口。',
    check:'我核對各方案的圖文、顯示順序與連結，避免活動切換後連到其他方案。'
  },
  {
    name:'新品與暢銷', title:'看完活動，接著挑選素材', zone:'offer-new',
    action:'在 New Release 或 Best Seller 切換角色、動作或道具，左右瀏覽商品，或點 See More 查看該分類。',
    reason:'創作者看完優惠，可以接著找剛上架或熱賣的素材。這兩列由商城系統帶入，營運換檔時不必逐一維護商品卡。',
    check:'切換其中一列的分類，確認另一列維持原本的選擇，再核對商品圖、名稱與 See More 的連結。'
  }
]

const specifications = [
 ['Navigation','An entry point across the store','Open Offer in the top menu to see current promotions and ongoing programs.','Artists may want to check prices while browsing actors or motions. Keeping Offer in the navigation gives them the same path from every product.','I check the entry after each campaign change to make sure it opens the current offer.'],
 ['Campaign','Choose a next step','Open a product or read the campaign terms on the left. Explore featured items and free downloads on the right.','A buyer ready to order can go straight to the product. Someone still comparing needs the terms first. I gave each frequently updated item a fixed place.','Operations can replace the artwork, text and links. I check the purchase, terms and download destinations separately.'],
 ['Rewards','Keep ongoing programs easy to find','Check member benefits and points under Deals & Rewards, or review the Enterprise License.','Campaigns change monthly. Rewards and licensing stay relevant between promotions, so I kept these sections independent.','I compare the labels, artwork, order and links against the list of programs after each change.'],
 ['Store listings','Continue browsing after the offer','Choose Actor, Motion or Prop under New Release or Best Seller. Browse the cards or select See More to open that category.','Creators can explore new and popular assets after reviewing a promotion. The store supplies both rows, so operations can change the campaign without maintaining individual product cards.','Check that changing one row leaves the other intact. Verify product images, names and the See More destination.']
].map(([name,title,action,reason,check],i)=>({name,title,action,reason,check,zone:original[i].zone}))

function CurrentOffer({en,current}){
 return <div className="offer-now" hidden={!current}>
  <div className="oc-preview" role="img" aria-label={en?'Reconstruction of the December campaign with a main promotion, daily gifts, a bundle, rewards and licensing.':'十二月官網區塊重排，左側主活動，右側每日贈品和組合優惠，下方是會員回饋與企業授權。'}>
   <div className="oc-top"><strong>ActorCore</strong><span>ACTOR&emsp; MOTION&emsp; PROP&emsp; <b>OFFER</b>&emsp; Enterprise&emsp; AccuRIG</span></div>
   <div className="oc-line">Access 5,000+ Motions&emsp; |&emsp; $29/mo + $29 Reward</div>
   <div className="oc-grid">
    <div><img loading="lazy" src="/images/offerwinter.jpg" alt=""/><span>Buy 2, Get 3 FREE<br/>+ EXTRA 40% OFF!</span></div>
    <div><img loading="lazy" src="/images/offergift.jpg" alt=""/><span>Free Gift<br/>Everyday</span></div>
    <div><img loading="lazy" src="/images/offerthree.png" alt=""/><span>3 for $50</span></div>
   </div>
   <div className="oc-volume">Volume Discount</div>
   <strong>Deals &amp; Rewards</strong>
   <div className="oc-rewards">
    <div><img loading="lazy" src="/images/offerregister.jpg" alt=""/><span>Registration Reward</span></div>
    <div><img loading="lazy" src="/images/offerreward.jpg" alt=""/><span>Reward Program</span></div>
    <div><img loading="lazy" src="/images/offerpoint.jpg" alt=""/><span>DA Point</span></div>
   </div>
   <div className="oc-license"><img loading="lazy" src="/images/offerlicense.jpg" alt=""/><span>Enterprise License</span></div>
  </div>
  <div className="oc-notes"><strong>{en?'26 Dec 2026 · Layout reconstructed from public assets':'2026.12.26　官網素材重排'}</strong>
   <p>{en?'The main banner promotes a seasonal offer. Two smaller slots highlight a daily gift and a bundle, while member rewards and licensing remain below.':'主視覺換成節慶促銷，右側兩格分別放每日贈品與組合優惠。下方仍保留會員回饋與企業授權，方便讀者對照哪些內容隨檔期更換。'}</p>
   <small>{en?'Reassembled from public site assets. This campaign ran after I left Reallusion.':'此圖依官網公開素材重排，展示離任後的檔期，僅供版位對照。'}</small>
   <a href="https://actorcore.reallusion.com/monthly-special" target="_blank" rel="noopener noreferrer">{en?'Visit the live Offer page':'查看即時 Offer 活動頁'} ↗</a>
  </div>
 </div>
}

export default function OfferMap(){
  const en=useEnglish()
  const sections=en?specifications:original
  const [current,setCurrent]=useState(false)
  const [selected,setSelected]=useState(1)
  const scrollArea=useRef(null)
  const [showFull,setShowFull]=useState(false)
  const fullLabel=en?'Original Offer page, including the campaign, deals, new releases and best sellers':'任內 Offer 活動頁全圖，包含當期主打、優惠與授權、新品及暢銷商品'
  function selectRegion(i){
    setSelected(i)
    const area=scrollArea.current
    const box=area?.querySelectorAll('.offer-spot')[i]
    if(!box)return
    const top=Math.max(0,box.offsetTop-(area.clientHeight-box.offsetHeight)/2)
    area.scrollTo({top,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  return <figure className="offer-figure">
    <div className="offer-views" role="group" aria-label={en?'Page comparison':'活動頁對照'}>
      <button type="button" aria-pressed={!current} onClick={()=>setCurrent(false)}>{en?'Design walkthrough':'任內規劃圖解'}</button>
      <button type="button" aria-pressed={current} onClick={()=>setCurrent(true)}>{en?'Site in Dec 2026':'官網檔期對照'}</button>
    </div>
    <CurrentOffer en={en} current={current} />
    <div hidden={current}>
    <div className="offer-steps" role="group" aria-label={en?'Explore four regions of the Offer page':'查看 Offer 活動頁的四個區域'}>
      {sections.map((item,i)=><button key={item.zone} type="button" aria-pressed={selected===i} onClick={()=>selectRegion(i)} aria-controls="offer-explain">
        <span>0{i+1}</span>{item.name}
      </button>)}
    </div>
    <div className="offer-columns">
      <div ref={scrollArea} className="offer-window" tabIndex={0} role="region" aria-label={en?'Scrollable Offer page':'上下捲動查看完整 Offer 活動頁'}>
      <div className="offer-canvas">
        <img src="/images/offerpage.jpg" width="864" height="1212" loading="lazy" alt={en?'Original Offer page showing the campaign, rewards, enterprise licensing, new releases and best sellers':'ActorCore Offer 頁，頂端為導覽與主活動，中段為回饋與企業授權，下方是新品與暢銷商品列表'} />
        {sections.map((item,i)=><button type="button" key={item.zone} className={'offer-spot '+item.zone} aria-label={en?'Explore '+item.name:'查看'+item.name+'的設計說明'} aria-pressed={selected===i} aria-controls="offer-explain" onClick={()=>selectRegion(i)}>
          <span aria-hidden="true">{i+1}</span>
        </button>)}
      </div>
      </div>
      <div className="offer-tools">
        <span>{en?'Scroll through the page or choose a numbered area.':'上下捲動瀏覽整頁，點選編號查看規劃說明。'}</span>
        <button type="button" aria-haspopup="dialog" onClick={()=>setShowFull(true)}><ZoomIn size={17} aria-hidden="true"/>{en?'Enlarge page':'放大整頁'}</button>
      </div>
      {showFull && <ImageDialog src="/images/offerpage.jpg" alt={fullLabel} onDismiss={()=>setShowFull(false)}/>}
      <div className="offer-copy" id="offer-explain" aria-live="polite" aria-atomic="true">
        {sections.map((item,i)=><div key={item.zone} className="offer-part" hidden={selected!==i}>
          <h3><small>0{i+1}</small>{item.title}</h3>
          <dl>
            <div><dt>{en?'What the visitor does':'使用者操作'}</dt><dd>{item.action}</dd></div>
            <div><dt>{en?'Design decision':'規劃考量'}</dt><dd>{item.reason}</dd></div>
            <div><dt>{en?'What I checked':'營運與驗收'}</dt><dd>{item.check}</dd></div>
          </dl>
        </div>)}
      </div>
    </div>
    </div>
    <figcaption><b>{en?'Fig. 03':'圖 03'}</b>{current?(en?'The live page may change with each campaign.':'官網內容會隨檔期更換。'):(en?'The original layout separates campaign slots from the two store listings.':'任內活動頁的四個區域。營運可更新活動版位，新品與暢銷商品由商城系統帶入。')}</figcaption>
  </figure>
}
