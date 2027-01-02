import {SearchScope, ReleaseReview} from './AssetReviews.jsx'
import reviewStyles from '../styles/asset-reviews.css?inline'
import { Tradeoffs, Evaluation } from '../DecisionReview.jsx'
import CaseIntro from '../CaseIntro.jsx'
import {useEnglish} from '../language.js'
import {ActorAnnotation, AnnotationReview} from '../ActorLabs.jsx'
import styles from '../styles/actor8.css?inline'
import ThemeDemo from '../ThemeDemo.jsx'
import OfferEditor from '../OfferEditor.jsx'
import OfferMap from '../OfferMap.jsx'
import ActorTour from '../ActorTour.jsx'
import ActorSearch from '../ActorSearch.jsx'
import { CaseNav, ZoomImage } from '../Widgets.jsx'

export default function ActorCore() {
  const en=useEnglish()
  return (
<div id="reader">
<style>{styles}</style>
<style>{reviewStyles}</style>
<header className="bar wrap"><b>RH</b><span>{en?"Ren Hao Zheng / ActorCore":"鄭人豪 / ActorCore"}</span><a href={en?"/en/":"/"}>{en?"Home ↗":"回首頁 ↗"}</a></header><CaseNav id="actor"><a href="#overview">{en?"Overview":"概覽"}</a><a href="#context">{en?"Store tour":"商城導覽"}</a><a href="#search">{en?"Search":"搜尋"}</a><a href="#annotation">{en?"Annotation":"標註"}</a><a href="#theme">{en?"Themes":"主題"}</a><a href="#offer">{en?"Offer page":"Offer 活動頁"}</a><a href="#delivery">{en?"Delivery":"交付"}</a><a href="#outcome">{en?"Outcomes":"成果"}</a><a href="#compatibility">{en?"Release QA":"相容性"}</a></CaseNav>
<main className="wrap">
<CaseIntro id="actor" en={en} />

<section id="context">
<div className="eyebrow"><span className="idx">02</span> Store tour</div>
<div>
<h2>{en?'How do creators find the right 3D assets in ActorCore?':'創作者如何在 ActorCore 找到適合的 3D 素材？'}</h2>
<ActorTour en={en}/>
<p>{en?'I used three starting points to plan the store’s navigation. A known title calls for a keyword search. An action in a storyboard calls for a description. A scene that needs a whole set of motions benefits from browsing packs by theme.':'規劃商城入口時，我先看創作者手上有什麼線索。知道商品名稱的人可以直接搜尋，有分鏡的人可以描述動作。要為整場戲挑選多段動作時，從主題頁比較不同系列會更方便。'}</p>
</div></section>

<section id="search">
<div className="eyebrow"><span className="idx">03</span> Deep Search</div>
<div>
<h2>{en?"Adding descriptive search to the existing search bar":"在原搜尋欄加入描述式搜尋"}</h2>
<p>{en?"During my competitive review, I proposed letting creators enter a title or a scene without choosing a mode first. Engineering and I compared merging the results with keeping the two modes separate.":"做競品分析時，我提議讓創作者直接輸入商品名稱或一段情境，省去選模式的步驟。和工程師討論後，我們把這個提案和保留模式切換的做法放在一起比較。"}</p>
<Tradeoffs project="actor" />
<p>{en?"Keyword Search works for a known name. Deep Search lets creators describe a shot. I agreed on mode names, input hints and tutorial access with the designer, then documented how the bar changes between modes.":"知道素材名稱時，可以用關鍵字搜尋。只記得鏡頭裡的動作時，則可以用描述式搜尋。我和設計師確認模式名稱、輸入提示和教學入口，再把切換前後的畫面寫進規格。"}</p>
<figure className="ac-interactive">
<ActorSearch />
<figcaption><b>{en?"Fig. 01":"圖 01"}</b> {en?"Follow the arrow to switch modes. Try a sample, press Enter and select a result to preview a still. This prototype uses a small local dataset, independent of the live ActorCore search service.":"跟著箭頭切換搜尋模式，試填範例後按 Enter，再點選結果預覽動作定格。這個原型使用本機範例，未連接 ActorCore 的 AI 服務。"}</figcaption>
</figure>
<details className="ac-reference"><summary>{en?"Compare with the original ActorCore screens":"對照 ActorCore 搜尋選單與結果原圖"}</summary>
<div className="search-shots">
<figure className="photoarea">
<div className="gallery"><ZoomImage src="/images/search.jpg" alt={en?"The Deep Search and Keyword options in ActorCore":"ActorCore 搜尋列中的 Deep Search 與 Keyword 選單"} width={1330} height={761} /></div><figcaption>{en?"Switch between Keyword and Deep Search on the left of the search bar.":"在搜尋欄左側切換 Keyword 和 Deep Search。"} <span>{en?"Enlarge image":"點圖放大"}</span></figcaption></figure>
<figure className="photoarea"><div className="gallery"><ZoomImage src="/images/motionresults.jpg" alt={en?"Deep Search returns several motions to preview from a description.":"Deep Search 依動作描述列出多款可供預覽的動作"} width={1321} height={729} /></div><figcaption>{en?"Creators can preview each running motion that matches their description.":"輸入描述後，可逐一預覽符合情境的跑步動作。"} <span>{en?"Enlarge image":"點圖放大"}</span></figcaption></figure>
</div>
</details>
<a className="proof-source" href="https://actorcore.reallusion.com/3d-motion" target="_blank" rel="noopener noreferrer">{en?"Try search on ActorCore ↗":"在 ActorCore 官網試用搜尋 ↗"}</a>
<p>{en?"Alongside standard results, I specified three more states for design, engineering and QA to review.":"除了正常顯示搜尋結果，我也在規格中列出以下三種情況，供設計、工程和 QA 核對。"}</p>
<div className="three states">
<div><b>{en?"Loading":"等待中"}</b><span>{en?"Show that the search is still running.":"讓創作者知道搜尋仍在進行。"}</span></div>
<div><b>{en?"No results":"查無結果"}</b><span>{en?"Suggest checking the mode or rephrasing the search.":"檢查搜尋模式或換個說法再找。"}</span></div>
<div><b>{en?"Service error":"系統異常"}</b><span>{en?"Explain that the search did not complete and offer a retry.":"說明搜尋未完成，可稍後重試。"}</span></div></div>
<SearchScope en={en} />
<a className="video" id="tutorial" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=AM50tAZAT8s"><span><b>{en?"Watch the ActorCore search walkthrough":"看 ActorCore 網站搜尋示範"}</b><small>{en?"Quick Tips · 43 seconds · Open on YouTube":"Quick Tips · 43 秒 · 在 YouTube 開啟"}</small></span></a>
<p className="credit">{en?"I wrote the script and storyboard, coordinated production responsibilities and reviewed the tutorial. It shows creators how to refine a motion description during a search.":"我負責教學影片的腳本、分鏡、製作分工與審稿。影片以實際搜尋過程示範如何補充動作描述。"}</p></div></section>

<section id="annotation">
<div className="eyebrow"><span className="idx">04</span> Annotation</div>
<div>
<h2>{en?'How does an animator find a motion without knowing its name?':'不知道素材名稱，怎麼在 ActorCore 找到這段動作？'}</h2>
<p>{en?'An animator needs a soldier to turn, walk a few steps, then stop and drop to one knee. The clip is called SWAT Motion-Kneel. The title tells you how it ends, but does the character walk into position or kneel on the spot?':'動畫師要找一段「士兵轉身走了幾步，停下來單膝跪地」的動作。這段素材叫 SWAT Motion-Kneel。光看名稱，知道角色會跪下，卻看不出他是原地跪下，還是先往前走。這個差別會決定動作能不能接上前一個鏡頭。'}</p>
<ActorAnnotation en={en}/>
<p>{en?'I documented observable character details, action order, pose and context. A creator may remember a frightened child running for cover, so I checked how well the words matched what the clip showed. A senior colleague reviewed my work. The technical team built the model and the search software.':'我把畫面中能確認的角色特徵、動作順序、姿勢和情境整理成標註規範。創作者可能只記得「小孩嚇得跑去躲起來」，所以我也會核對這些描述能不能對應畫面。我完成標註後，由資深同事複核。搜尋模型和程式由技術團隊負責。'}</p>
<AnnotationReview en={en}/>
</div></section>

<section id="theme">
<div className="eyebrow"><span className="idx">05</span> Theme</div>
<div>
<h2>{en?"One theme, two ways in":"從首頁分類或商品標籤，找到同一組素材"}</h2>
<p>{en?"For a hand-to-hand fight scene, an animator could start from a theme on the homepage or follow a tag on a motion they already like. Both paths lead to Hand Combat, where they can compare full packs and individual moves.":"要替一場徒手格鬥戲找動作，創作者可以從首頁選擇主題，也可以從喜歡的動作繼續找同類素材。這兩個入口都會開啟 Hand Combat 主題頁，讓創作者一次比較不同系列的套組和單件動作。"}</p>
<ThemeDemo en={en}/>
<ul className="ac8-list">
  <li><b>{en?"Entry points":"入口規劃"}</b>{en?"I brought the home and product page layouts to design review so we could place the two entry points. Creators previewing a motion can now follow its theme without starting over.":"我在提案裡列出首頁分類和商品詳情頁的入口，再和設計確認標籤位置。創作者預覽動作時，可以直接從商品頁繼續找同類素材。"}</li>
  <li><b>{en?"Filter rules":"篩選規則"}</b>{en?"I selected motions from multiple collections and agreed with engineering on which packs and individual items should appear for each theme. Both entry points use the same rules.":"我從不同系列挑選符合主題的動作，和工程確認套組與單件素材的收錄條件。兩個入口共用同一套篩選規則，確保結果一致。"}</li>
  <li><b>{en?"Managing tags":"後台管理"}</b>{en?"A colleague and I wrote the engineering ticket for managing theme tags. Operations can update which themes each product belongs to.":"我和同事把主題標籤的後台設定寫成工單，讓工程團隊實作。商品上架後，營運人員可以自行維護商品所屬的主題。"}</li>
</ul>
<details className="ac-reference">
<summary>{en?"View the original storefront screens":"查看商城兩個入口與篩選結果的原始畫面"}</summary>
<div className="theme-grid">
<figure className="photoarea">
<div className="gallery"><ZoomImage src="/images/themehome.jpg" alt={en?"Hand Combat at the center of the lower row on the homepage":"首頁下排中央的 Hand Combat 分類"} width={768} height={381}/></div>
<figcaption><strong>{en?"01A · Homepage":"01A 首頁分類"}</strong>{en?"Choose Hand Combat in the lower row to browse unarmed combat motions.":"從下排中央選取 Hand Combat，直接找徒手格鬥素材。"}</figcaption>
</figure>
<figure className="photoarea">
<div className="gallery"><ZoomImage src="/images/themetags.jpg" alt={en?"A product’s Theme Tags include Hand Combat and other themes":"商品的 Theme Tags 列出 Hand Combat 和其他主題"} width={947} height={476}/></div>
<figcaption><strong>{en?"01B · Product details":"01B 商品詳情頁"}</strong>{en?"A motion can belong to several themes. Select Hand Combat under Theme Tags to explore similar motions.":"同一件素材可以有多個主題。點選 Theme Tags 裡的 Hand Combat，繼續找同類動作。"}</figcaption>
</figure>
<figure className="photoarea theme-result">
<div className="gallery"><ZoomImage src="/images/themeresult.jpg" alt={en?"Hand Combat results with packs above individual motions":"Hand Combat 已套用，套組列於上方，單一動作列於下方"} width={1152} height={1274}/></div>
<figcaption><strong>{en?"Fig. 02　Filtered results":"圖 02 套用分類後的結果"}</strong>{en?"The green indicator shows the selected theme. Creators can compare packs above and preview individual motions below.":"綠色標記顯示已選的主題。上方可以比較整套商品，下方可逐一預覽動作。"}</figcaption>
</figure>
</div>
</details>
<p className="credit"><a href={en?"/en/content-store/#motion":"/content-store/#motion"}>{en?"See how I grouped the Wire Stunts motions into three packs →":"看我如何將 Wire Stunts 依拍攝情境分成三款商品 →"}</a></p>
</div></section>

<section id="offer">
<div className="eyebrow"><span className="idx">06</span> Offer</div>
<div>
<h2>{en?"Offer page · Updating a campaign without changing the catalogue":"Offer 活動頁｜讓營運能單獨更新活動版位"}</h2>
<p>{en?"Campaign banners and discounts change more often than member rewards and enterprise licensing. I worked with operations to define which images, copy, links and display positions they could update. The store supplies the New Release and Best Seller rows separately.":"主打活動和優惠經常更換，會員回饋與企業授權卻可能維持好幾個月。我和營運逐一確認哪些版位要開放換圖、改文案、改連結或調整順序，再把這些需求寫進後台規格。頁面下方的新品與暢銷商品則由商城系統帶入。"}</p>
<OfferMap />
<OfferEditor en={en}/>

</div></section>

<section id="delivery">
<div className="eyebrow"><span className="idx">07</span> Project delivery</div>
<div>
<h2>{en?"Delivering theme categories and filters in batches":"主題分類與篩選機制分批交付"}</h2>
<p>{en?"The product selection varied by theme, but the page layout and filter rules were shared. I separated the work that engineering could start immediately from the content that needed approval one category at a time.":"每個主題要收錄的商品不同，版型和篩選規則卻可以共用。我先和設計、工程確認哪些工作可以同步開始，哪些內容要等各分類審核完才能整合。"}</p>
<p>{en?"I estimated the design time, included reviews and revisions, and agreed on dates with marketing, design and front-end engineers. We scheduled category content in batches over two weeks.":"我估算設計工時，把審稿與修改時間算進去，再和行銷、設計及前端確認交期，將各分類的內容分兩週交付。"}</p>
<figure className="handoff">
<div className="sequence">
<div className="phase"><span>01</span><div><b>{en?"Agree on shared rules":"確認共同規則"}</b><span>{en?"I reviewed the inclusion criteria, entry points and filter rules with designers and engineers.":"我和設計、工程核對主題收錄範圍、入口與篩選條件。"}</span></div></div>
<div className="parallel">
<div><small>{en?"Design and content":"設計與內容"}</small><b>{en?"Deliver categories in batches":"按分類分批交付"}</b><span>{en?"I reviewed each batch and its revisions before handing it to front-end engineers.":"我逐批確認內容與修改結果，設計完成一批就交給前端。"}</span></div>
<div><small>{en?"Engineering":"工程開發"}</small><b>{en?"Build the layout and filters":"開發版型與篩選機制"}</b><span>{en?"The front-end team built a shared layout. Engineering implemented the filters, with time set aside for back-end database testing.":"前端先建置共用版型，工程團隊依規則實作篩選機制，並預留後端資料庫測試時間。"}</span></div>
</div>
<div className="phase"><span>02</span><div><b>{en?"Integrate and verify":"前端整合與上線檢查"}</b><span>{en?"I compared the live categories with the admin configuration, checking destinations, product visibility and order.":"我比對後台設定與前台分類，確認入口導向、商品顯示和排序。"}</span></div></div>
</div>
<figcaption><b>{en?"Fig. 04":"圖 04"}</b> {en?"Design and front-end work ran in parallel, and engineers integrated each category as it was ready.":"主題改版的協作方式。設計與前端可並行，完成的分類逐批整合。"}</figcaption>
</figure>
<a className="notes-cross" href={en?'/en/notes/schedule/#plan':'/notes/schedule/#plan'}><small>{en?"Work notes · Scheduling":"延伸閱讀　／　專案排程"}</small><strong>{en?"Try the Gantt chart. What can the front-end team do if the second batch is late?":"第二批圖片延後，前端可以先做什麼？用甘特圖試排看看"} <span aria-hidden="true">↗</span></strong></a>

</div></section>

<section id="outcome">
<div className="eyebrow"><span className="idx">08</span> Outcome</div>
<div>
<h2>{en?"What shipped in each part of the store":"搜尋與主題瀏覽分階段上線"}</h2>
<ul className="ac8-list">
  <li><b>{en?"Search":"搜尋"}</b>{en?"Deep Search went live alongside Keyword. Creators can describe motions in a sentence or search by product name.":"Deep Search 與原有的 Keyword 並存。創作者可以用一句話描述動作，也可以直接查商品名稱。"}</li>
  <li><b>{en?"Themes":"主題瀏覽"}</b>{en?"The homepage categories and product tags now lead to the same filtered results, with packs and individual motions shown separately.":"首頁主題分類與商品詳情頁的標籤都能進入同一個主題頁，分別比較套組和單件動作。"}</li>
  <li><b>{en?"Admin tools":"營運後台"}</b>{en?"Operations can maintain theme tags and update campaign artwork, copy and links on the Offer page.":"營運人員能維護主題標籤，也能更新 Offer 活動頁的圖文與連結。"}</li>
</ul>
<Evaluation project="actor" />
</div></section>
<ReleaseReview en={en} />
</main>
<footer className="wrap subnav"><a href={en?"/en/#card-actor":"/#card-actor"}>{en?"← Selected work":"← 精選作品"}</a><a href={en?"/en/workflow/":"/workflow/"}>{en?"AI collaboration":"AI 協作"}</a><a href={en?"/en/content-store/":"/content-store/"}>{en?"Next · Content Store →":"下一篇 Content Store →"}</a></footer></div>
  )
}
