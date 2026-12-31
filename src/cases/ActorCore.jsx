import { Tradeoffs, Evaluation } from '../DecisionReview.jsx'
import CaseIntro from '../CaseIntro.jsx'
import {useEnglish} from '../language.js'
import {ActorAnnotation} from '../ActorLabs.jsx'
import styles from '../styles/actor8.css?inline'
import ThemeDemo from '../ThemeDemo.jsx'
import OfferEditor from '../OfferEditor.jsx'
import OfferMap from '../OfferMap.jsx'
import ActorSearch from '../ActorSearch.jsx'
import { CaseNav, ZoomImage } from '../Widgets.jsx'

export default function ActorCore() {
  const en=useEnglish()
  return (
<div id="reader">
<style>{styles}</style>
<header className="bar wrap"><b>RH</b><span>{en?"Ren Hao Zheng / ActorCore":"鄭人豪 / ActorCore"}</span><a href={en?"/en/":"/"}>{en?"Home ↗":"回首頁 ↗"}</a></header><CaseNav id="actor"><a href="#overview">{en?"Overview":"概覽"}</a><a href="#context">{en?"Context":"背景"}</a><a href="#search">{en?"Search":"搜尋"}</a><a href="#annotation">{en?"Annotation":"標註"}</a><a href="#theme">{en?"Themes":"主題"}</a><a href="#offer">{en?"Offer page":"Offer 活動頁"}</a><a href="#delivery">{en?"Delivery":"交付"}</a><a href="#outcome">{en?"Outcomes":"成果"}</a></CaseNav>
<main className="wrap">
<CaseIntro id="actor" en={en} />

<section id="context">
<div className="eyebrow"><span className="idx">02</span> Context</div>
<div>
<h2>{en?"How creators find and preview 3D assets":"創作者搜尋與預覽 3D 素材的方式"}</h2>
<p>{en?"An animator may know the shot they want, like a frightened child turning to run, without knowing what the motion is called. Here are three ways to start looking for an asset.":"動畫師想拍「小孩受驚後轉身逃跑」的鏡頭，卻不一定知道動作名稱。我把常見的選材情境分成三種，分別對應到商城的搜尋和瀏覽入口。"}</p>
<figure className="photoarea">
<div className="gallery"><ZoomImage src="/images/actorcore.jpg" alt={en?"ActorCore character list with a pack preview on the right":"ActorCore 的角色列表與右側套組預覽"} width={1911} height={959}/></div>
<figcaption>{en?"After applying filters, creators can preview the characters in a pack on the right.":"篩選角色後，可在右側預覽套組收錄的人物。"} <span>{en?"Enlarge image":"點圖放大"}</span></figcaption></figure>
<div className="lanes">
<div><small>01 SEARCH</small><b>{en?"Know the product name":"知道商品名稱"}</b><span>{en?"Search by keyword.":"用關鍵字找特定商品"}</span></div>
<div><small>02 SEARCH</small><b>{en?"Have a scene or action in mind":"已有動作或情境構想"}</b><span>{en?"Switch to Deep Search and describe it.":"切換到 Deep Search 輸入描述"}</span></div>
<div><small>03 BROWSE</small><b>{en?"Want to compare collections":"想比較不同系列"}</b><span>{en?"Browse related products by theme.":"從主題頁瀏覽相關商品"}</span></div></div>
<p>{en?"Search helps creators find a specific asset. A theme page lets them compare packs from different collections for the same scene.":"搜尋功能適合用來找特定素材。若要為同一個場景挑選多套動作，創作者也可以從主題頁瀏覽不同系列。"}</p></div></section>

<section id="search">
<div className="eyebrow"><span className="idx">03</span> Deep Search</div>
<div>
<h2>{en?"Adding descriptive search to the existing search bar":"在原搜尋欄加入描述式搜尋"}</h2>
<p>{en?"During my competitive review, I proposed letting creators enter a title or a scene without choosing a mode first. Engineering and I compared merging the results with keeping the two modes separate.":"做競品分析時，我提議讓創作者直接輸入商品名稱或一段情境，省去選模式的步驟。和工程師討論後，我們把這個提案和保留模式切換的做法放在一起比較。"}</p>
<Tradeoffs project="actor" />
<p>{en?"To make that choice clearer, I agreed on the mode names, input hints and tutorial link with the designer, then documented how the bar changes when someone switches modes.":"為了讓創作者知道何時要切換，我和設計確認模式名稱、輸入提示與教學入口，並把切換前後的畫面寫進規格。"}</p>
<figure className="ac-interactive">
<ActorSearch />
<figcaption><b>{en?"Fig. 01":"圖 01"}</b> {en?"Use the green icon to switch modes. Try a sample, press Enter and select a result to preview a still. This prototype uses a small local dataset, independent of the live ActorCore search service.":"點搜尋欄左側的綠色圖示切換模式。試填範例後按 Enter，再點選搜尋結果預覽動作定格。這個原型以本機範例模擬搜尋，未連接 ActorCore 的 AI 服務。"}</figcaption>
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
<a className="video" id="tutorial" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=AM50tAZAT8s"><span><b>{en?"Watch the ActorCore search walkthrough":"看 ActorCore 網站搜尋示範"}</b><small>{en?"Quick Tips · 43 seconds · Open on YouTube":"Quick Tips · 43 秒 · 在 YouTube 開啟"}</small></span></a>
<p className="credit">{en?"I wrote the script and storyboard, coordinated production responsibilities and reviewed the tutorial. It shows creators how to refine a motion description during a search.":"我負責教學影片的腳本、分鏡、製作分工與審稿。影片以實際搜尋過程示範如何補充動作描述。"}</p></div></section>

<section id="annotation">
<div className="eyebrow"><span className="idx">04</span> Annotation</div>
<div>
<h2>{en?"How much detail belongs in a motion label?":"同樣是跪下，哪些細節值得標註？"}</h2>
<p>{en?"I reviewed each motion and asked which details would change an animator’s choice. I turned those decisions into a shared tagging procedure, annotated motions and had a senior colleague review them. The technical team built the search model and software.":"整理動作素材時，我會先想，哪個細節會讓動畫師改選另一段動作？我把判斷原則整理成團隊共用的標註 SOP，實際標註後交由資深同事複核。搜尋模型與程式由技術團隊負責。"}</p>
<ActorAnnotation en={en}/>
<ul className="ac8-list">
  <li><b>{en?"Keep distinguishing features":"保留能區分素材的特徵"}</b>{en?"I described the action and the posture that sets it apart, leaving out incidental details.":"先記下主要動作，再補上影響選材的姿態，省略無助於辨認的細節。"}</li>
  <li><b>{en?"Add relevant context":"補充使用情境"}</b>{en?"When relevant, I added product names or campaign keywords alongside the description of what actually happens.":"依營運需求補上相關商品名稱或活動關鍵字，同時保留畫面中實際發生的動作。"}</li>
</ul>
</div></section>

<section id="theme">
<div className="eyebrow"><span className="idx">05</span> Theme</div>
<div>
<h2>{en?"One theme, two ways in":"從首頁分類或商品標籤，找到同一組素材"}</h2>
<p>{en?"For a hand-to-hand fight scene, an animator could start from a theme on the homepage or follow a tag on a motion they already like. Both paths lead to Hand Combat, where they can compare full packs and individual moves.":"要替一場徒手格鬥戲找動作，創作者可以從首頁選擇主題，也可以從喜歡的動作繼續找同類素材。這兩個入口都會開啟 Hand Combat 主題頁，讓創作者一次比較不同系列的套組和單件動作。"}</p>
<ThemeDemo en={en}/>
<ul className="ac8-list">
  <li><b>{en?"Entry points":"入口規劃"}</b>{en?"I worked with design to place themes on the homepage and on product pages, so someone already previewing a motion can explore related options without starting over.":"我和設計確認首頁主題分類及商品詳情頁的標籤位置，讓正在預覽動作的創作者可以直接找同類素材，省去回首頁重找的步驟。"}</li>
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
</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-actor":"/#card-actor"}>{en?"← Selected work":"← 精選作品"}</a><a href={en?"/en/workflow/":"/workflow/"}>{en?"AI collaboration":"AI 協作"}</a><a href={en?"/en/content-store/":"/content-store/"}>{en?"Next · Content Store →":"下一篇 Content Store →"}</a></footer></div>
  )
}
