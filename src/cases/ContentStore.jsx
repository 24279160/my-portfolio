import Planning from '../Planning.jsx'
import {StoreRelease} from './AssetReviews.jsx'
import reviewStyles from '../styles/asset-reviews.css?inline'
import { useState } from 'react'
import storeJobStyles from '../styles/storejob8.css?inline'
import CaseIntro from '../CaseIntro.jsx'
import PackDirectory from '../PackDirectory.jsx'
import { useEnglish } from '../language.js'
import WireGallery, { CharacterDemo, AlienShowcase, ShootReels } from '../WireGallery.jsx'
import comparisonStyles from '../styles/store4.css?inline'
import { CaseNav } from '../Widgets.jsx'

function StoreSignals({en}) {
  const [active, setActive] = useState(0)
  const signals = en ? [
    ['Page traffic', 'Can buyers find the rest of a collection?',
      'I checked product page visits in Google Analytics and compared them with what customers were asking support.',
      'I discussed adding campaign tags with the operations team so buyers could open one pack and find the others in the same promotion.'],
    ['Conversion', 'What might make a buyer hesitate?',
      'I looked at conversion alongside traffic. When people visit a page but hesitate to buy, I check what the preview actually tells them.',
      'When motion sales slowed, I revised the previews and copy. A buyer needs to see which movements a pack contains and how they work together.'],
    ['Units sold', 'Is there demand for a follow-up?',
      'I tracked how many units each pack sold and brought the results back to the team when we discussed the next release.',
      'Strong sales of HD Alien Mixer led to a discussion about a sequel. I helped define its positioning. The team finished and released it after I left.'],
    ['Creator feedback', 'What do creators want to film?',
      'The operations manager and I read YouTube comments alongside store sales and traffic. Creators were looking for motions for combat scenes.',
      'I planned three packs around different shots. A close fight calls for kicks and throws, a tactical entry for rappels, and a blast for the impact and fall.'],
    ['Support requests', 'Which filters help buyers find a match?',
      'I looked at what buyers asked support and checked the results with the team to see whether the store returned what they expected.',
      'I revised the filter criteria and planned changes to product categories and the store interface for upcoming campaigns.']
  ] : [
    ['商品頁流量', '看完一款商品，買家找得到同檔活動的其他款嗎？',
      '我會看 Google Analytics 的商品頁流量，再對照客服收到的問題，了解買家怎麼找商品。',
      '我和營運討論在相關商品加上活動標籤，讓買家從任一款商品就能接著逛同檔活動的其他款。'],
    ['購買轉換率', '買家看過商品頁，還缺什麼資訊才能下決定？',
      '我會把轉換率和流量放在一起看。有人進來看卻遲遲沒買時，我會先檢查預覽能不能回答買家的疑問。',
      '動作商品銷售走弱時，我調整了商品頁的展示和介紹方式。買家既要看清楚收錄哪些動作，也想知道這些動作能怎麼接成一場戲。'],
    ['銷售件數', '第一款賣得好，值得接著做第二款嗎？',
      '我追蹤商品上架後的銷售件數，在團隊討論後續商品時，一起看前一款的表現。',
      'HD Alien Mixer 第一系列銷售表現良好，我參與續作討論與產品定位。後續製作與上市由團隊在我離職後完成。'],
    ['創作者留言', '創作者下一場戲想拍什麼？',
      '我和營運經理把 YouTube 留言、商城銷售紀錄與商品頁流量放在一起看，發現不少創作者在找戰鬥場景的動作。',
      '我依拍攝情境規劃三款動作包。近身對打要看踢擊與摔投，攻堅要看垂降，爆炸場景則要看受到衝擊後的拋飛動作。'],
    ['客服回饋', '套用篩選後，買家看得到想找的商品嗎？',
      '我從客服收到的問題了解買家想找什麼，再和團隊核對實際的搜尋結果。',
      '我依回饋調整篩選條件，也配合後續行銷活動，規劃商品分類與商城介面的調整。']
  ]
  const [label,question,observation,action] = signals[active]
  return <div className="sj-signals">
    <div className="sj-choices" role="group" aria-label={en?'Choose a source of feedback':'選擇上市後的觀察項目'}>
      {signals.map(([name],i)=><button type="button" key={i} aria-pressed={active===i} aria-controls="sj-reading" onClick={()=>setActive(i)}>
        <span aria-hidden="true">0{i+1}</span>{name}
      </button>)}
    </div>
    <div id="sj-reading" aria-live="polite" aria-atomic="true">
      <div key={active}>
        <span className="sj-index">{label} · 0{active+1} / 05</span>
        <h3>{question}</h3>
        <p>{observation}</p>
        <p>{action}</p>
      </div>
    </div>
  </div>
}

export default function ContentStore() {
  const en = useEnglish()
  const t = (zh,english) => en ? english : zh
  return (
<div id="reader" lang={en ? "en" : "zh-Hant"}>
<style>{comparisonStyles}</style>
<style>{storeJobStyles}</style>
<style>{reviewStyles}</style>
<header className="bar wrap"><b>RH</b><span>{t("鄭人豪 / Content Store", "Ren Hao Zheng / Content Store")}</span><a href={en?"/en/":"/"}>{t("回首頁 ↗", "Home ↗")}</a></header><CaseNav id="store"><a href="#overview">{t("概覽", "Overview")}</a><a href="#character">{t("角色商品", "Characters")}</a><a href="#series">{t("系列延伸", "Series")}</a><a href="#motion">{t("動作商品", "Motions")}</a><a href="#release">{t("商品化流程", "Release")}</a><a href="#capacity">{t("人力與排程", "Scheduling")}</a><a href="#operations">{t("商城營運", "Operations")}</a></CaseNav>
<main className="wrap">
<CaseIntro id="store" en={en} />

<section id="character">
<div className="eyebrow"><span className="idx">02</span> Character</div>
<div>
<h2>{t("HD Alien Mixer｜從角色素材到可混合的商品套組", "HD Alien Mixer | Turning three characters into a customizable pack")}</h2>
<p>{t("我接手時，三個角色都還沒有名字，套組內容也還沒定。我想讓創作者在商品頁上就能看出，這三個角色混在一起還能做出哪些造型。", "When I took over, the three characters had no names and the contents of the pack were still open. I wanted artists to see how many different looks they could make by blending the characters.")}</p>
<ul className="sj-list">
  <li>{t("我參與商品定位，為套組和角色命名、撰寫背景故事，再用英文和海外創作者確認設定。", "I helped position the pack, named it and its characters, wrote their backstories and reviewed the concepts in English with the overseas creator.")}</li>
  <li>{t("我規劃角色原型與混合造型的展示內容，讓買家看出調整身形和五官時，原有的鱗片與皮膚紋理如何保留。", "I planned previews of the source models and their blends so buyers could see how scales and skin textures carried over as facial features and body shapes changed.")}</li>
</ul>
<CharacterDemo />
<h3 className="store-subhead">{t("商品頁與創作者展示", "Product page and creator showcase")}</h3>
<p>{t("我也參與 Showcase 的內容規劃。商品頁呈現造型能怎麼變，創作者影片則接著示範如何把角色帶進雕塑、動畫與渲染流程。", "I also helped plan the showcase. The product page shows what an artist can change. The creator videos follow the characters into sculpting, animation and rendering workflows.")}</p>
<AlienShowcase /></div></section>

<section id="series">
<div className="eyebrow"><span className="idx">03</span> Series</div>
<div>
<h2>{t("依第一系列的銷售表現，討論續作定位", "How sales of the first pack informed a sequel")}</h2>
<p>{t("第一系列上市後銷售表現良好，團隊開始討論是否推出續作。我參與了這次討論，也和團隊一起規劃 HD Alien Mixer 2 的產品定位。", "Strong sales led the team to consider a follow-up. I joined that discussion and helped define the positioning of HD Alien Mixer 2.")}</p>
<div className="series">
<div><b>HD Alien Mixer</b>
<p>{t("我負責套組規劃、角色命名、故事包裝與商品頁展示。", "I planned the bundle, named the characters, developed their backstories and planned the product page.")}</p><a target="_blank" rel="noopener noreferrer" href="https://www.reallusion.com/ContentStore/Character-Creator/3d-character/hd-alien-mixer/default.html">{t("查看第一系列商品頁 ↗", "View the first pack ↗")}</a></div>
<div><b>HD Alien Mixer 2</b>
<p>{t("團隊在我離開後完成第二系列的製作與上市。", "The team completed and released the second pack after I left.")}</p><a target="_blank" rel="noopener noreferrer" href="https://www.reallusion.com/contentstore/character-creator/3d-character/hd-alien-mixer-2/default.html">{t("查看第二系列商品頁 ↗", "View the second pack ↗")}</a></div></div></div></section>

<section id="motion">
<div className="eyebrow"><span className="idx">04</span> Motion</div>
<div>
<h2>{t("Wire Stunts｜同一批特技動作，依場景分成三款商品", "Wire Stunts | Three motion packs for three kinds of scenes")}</h2>
<p>{t("我和營運經理先從商城銷售紀錄看哪些動作有人買，再用 Google Analytics 查看商品頁流量。這兩項資料能看出買家對哪些商品有興趣，但要知道他們想拍什麼，我們還一起讀了 YouTube 留言。", "The operations manager and I checked store sales to see which motions people bought and product page traffic in Google Analytics to see which ones drew attention. We read YouTube comments to understand what creators wanted to film.")}</p>
<p>{t("我們看到了戰鬥場景的需求。拍近身對打需要踢擊和摔投，拍攻堅要看翻牆和垂降，拍爆炸則要選人物受衝擊後拋飛的方向。團隊決定依場景拆成三款，我負責挑選收錄動作、命名與規劃展示。", "We saw demand for combat scenes. A close fight needs kicks and throws, a tactical entry needs climbs and rappels, and a blast needs a body thrown in the right direction. The team grouped the footage by scene. I selected the motions for each pack, named it and planned the previews.")}</p>
<WireGallery />
<div className="shooting">
  <div>
    <h3 className="store-subhead">{t("從單一動作到完整的格鬥場景", "From individual moves to a fight scene")}</h3>
    <p><span className="story-caption">{t("01　動作素材", "01　MOTION CAPTURE")}</span>{t("在 Fight Stunts 商品頁，我依踢擊、摔投等類別列出動作和數量，方便買家逐項預覽。要看出一場打鬥的節奏，還得看到兩個角色的動作如何銜接。", "On the Fight Stunts page, I grouped the moves into categories such as kicks and throws and listed the count for each. Previews show individual moves. To judge the rhythm of a fight, buyers also need to see how the performers respond to each other.")}</p>
    <p><span className="story-caption">{t("02　創作者合作", "02　CREATOR COLLABORATION")}</span>{t("我提議邀請創作者拍攝示範片，把單一動作串成一場戲。我負責聯繫合作方、確認素材品質，參與拍攝規劃和成片調整，並和 3D、設計、工程及行銷團隊協調製作時程。", "I proposed inviting a creator to build a scene from the individual motions. I contacted the partner, checked asset quality, helped plan the shoot and refine the edit, and coordinated the schedule across 3D, design, engineering and marketing.")}</p>
  </div>
  <ShootReels />
</div>


<div className="cta"><a target="_blank" rel="noopener noreferrer" href="https://magazine.reallusion.com/2025/05/09/digitized-wire-stunts-reallusion-turns-daredevil-acts-into-visceral-3d-motions/">{t("查看 Wire Stunts 系列與製作介紹 ↗", "Explore the series and its production ↗")}</a></div></div></section>

<StoreRelease en={en} />
<Planning embedded/>

<section id="operations">
<div className="eyebrow"><span className="idx">07</span> Operations</div>
<div>
<h2>{t("上市後的商品追蹤與商城調整", "How I tracked releases and refined the store")}</h2>
<p>{t("動作商品銷售走弱時，我和營運、行銷團隊一起檢查買家怎麼找到商品，以及看完頁面後還有哪些疑問。點選下方五個項目，可以看我怎麼從數字和回饋判斷該調整什麼。", "When motion sales slowed, I worked with operations and marketing to examine how buyers found products and what questions the pages left unanswered. Choose a source below to see how I used sales data and feedback across the store.")}</p>
<StoreSignals en={en} />
<div className="proof">{t("我負責商品組合與展示規劃，並參與商城篩選與活動方案的討論。商品定價、折扣及促銷檔期由營運經理負責。", "I planned pack contents and previews, and worked with the team on store filters and campaigns. The operations manager set prices, discounts and promotion dates.")}</div>
<PackDirectory />
<a className="proof-source" href="https://www.reallusion.com/contentstore/" target="_blank" rel="noopener noreferrer">{en?"Visit the Content Store ↗":"前往 Content Store 官網 ↗"}</a>
<a className="notes-cross" href={en?'/en/notes/wire-stunts/':'/notes/wire-stunts/'}><small>{t('延伸閱讀　／　產品策略','More on product strategy')}</small><strong>{t('從一大包到三款商品，我如何規劃 Wire Stunts 的商品組合','How I turned one Wire Stunts bundle into three products')} <span aria-hidden="true">↗</span></strong></a>
<a className="notes-cross" href={en?'/en/notes/campaign/':'/notes/campaign/'}><small>{t('延伸閱讀　／　工作筆記','More from my work notes')}</small><strong>{t('甲尚商城兩週內的臨時曝光需求','A two-week campaign for the Reallusion store')} <span aria-hidden="true">↗</span></strong></a>
</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-store":"/#card-store"}>{t("← 精選作品", "← Selected work")}</a><a href={en?"/en/#projects":"/#projects"}>{t("文件範例", "Work samples")}</a><a href={en?"/en/xr/":"/xr/"}>{t("下一篇 警政 XR →", "Up next · Police XR →")}</a></footer></div>
  )
}
