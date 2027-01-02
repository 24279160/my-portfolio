import {useState} from 'react'
import {ChevronDown, MonitorPlay, PackageCheck} from 'lucide-react'

// The examples illustrate a review process. They do not query a live search service.
function More({id, title, children}) {
  return <details className="asset-more" id={id}>
    <summary>{title}<ChevronDown size={19} aria-hidden="true" /></summary>
    <div>{children}</div>
  </details>
}

export function SearchScope({en}) {
  return <More id="search-review" title={en?'What else needs testing when the search bar changes?':'改了搜尋欄，哪些地方要一起回測？'}>
    <p>{en
      ?'I separated the interface proposal from the changes to the search service. A new switch can be tested in a prototype. To merge the results, we would also need to check what each data source returns and how the combined list is ranked.'
      :'我把提案拆成搜尋欄操作與查詢服務兩部分。切換模式的操作可以先用原型確認。要把兩種結果放進同一張清單，還得比對兩邊傳回的商品，確認重複項目與排序怎麼處理。'}</p>
    <dl className="asset-rows">
      <div><dt>{en?'Asset type':'素材類型'}</dt><dd>{en
        ?'A thumbnail can show the shape of a character or prop. For a motion, the order of events may change the meaning. I mapped the search options by asset type so the team could review which ones to offer.'
        :'角色與物件可以從縮圖看出外觀，動作卻可能因先後順序而改變意思。我在提案裡分開列出三類素材的搜尋方式，和團隊討論哪些選項適合出現在各自的頁面。'}</dd></div>
      <div><dt>{en?'Desktop and mobile':'桌機與手機'}</dt><dd>{en
        ?'Try a known title, switch to a description and open a preview. On a small screen, check that the active mode and its hint remain visible.'
        :'先查已知的商品名稱，再切換模式、輸入動作描述並開啟預覽。換到手機後，還要看畫面縮小時能否辨認目前的模式與輸入提示。'}</dd></div>
      <div><dt>{en?'Shared search service':'共用查詢服務'}</dt><dd>{en
        ?'For a proposed change to the search service, include the admin tools and every storefront entry that uses it. Look up the same asset before and after the change, then compare the results and links.'
        :'評估更換搜尋服務時，還要列出共用查詢功能的商城入口與管理後台。用同一件商品比對改動前後的查詢結果，確認找得到，也連到正確的商品。'}</dd></div>
    </dl>
    <p className="asset-note">{en
      ?'These examples illustrate the scope of the proposal and how to test it. The site shipped with a manual switch between Keyword and Deep Search.'
      :'以上為提案與回測情境。當時網站上線的版本保留 Keyword 與 Deep Search，由創作者自行切換。'}</p>
  </More>
}

export function ReleaseReview({en}) {
  return <section id="compatibility">
    <div className="eyebrow"><span className="idx">09</span> Release QA</div>
    <div>
      <h2>{en?'A compatibility check I missed before release':'一次上架疏漏，讓我補上兩道相容性檢查'}</h2>
      <p>{en
        ?'I missed a compatibility check before we released a batch of assets in a new format. The 3D previews failed on the website, and buyers had trouble opening their downloads in other software.'
        :'有一次，新格式的素材上架前，我漏了相容性檢查。上架後，網站的 3D 預覽出了問題，買家下載檔案後，也無法在第三方軟體裡正常開啟。'}</p>
      <p>{en
        ?'I tracked the affected assets while engineering worked on the previews and file conversion. Operations notified buyers. I then added two checks to our release checklist, one for what people see in the store and one for the file they actually receive.'
        :'我逐項追蹤受影響的素材，工程團隊處理預覽與轉檔，營運同事協助通知買家。後來我把相容性列入上架檢查清單，分別確認買家在網站上看到的內容，以及實際拿到的檔案。'}</p>
      <div className="asset-gates">
        <div><MonitorPlay size={24} aria-hidden="true"/><h3>{en?'After a format change':'格式變更或重新上傳後'}</h3>
          <p>{en?'Reopen the product page and play the 3D preview. Check that the current version loads, including after refreshing the cache.':'重新開啟商品頁，確認 3D 預覽能正常播放，也要排除快取影響，避免驗到上一版。'}</p></div>
        <div><PackageCheck size={24} aria-hidden="true"/><h3>{en?'Once the product goes live':'正式開賣後'}</h3>
          <p>{en?'Use the same download link as the buyer. Open the released files in the supported software and check that the asset works.':'從買家的下載入口取得正式商品包，再用支援的軟體實際開啟，確認素材能正常使用。'}</p></div>
      </div>
      <a className="asset-cross" href={en?'/en/content-store/#release':'/content-store/#release'}>{en?'Explore the six stages of a Content Store release':'從企劃到上市，查看 Content Store 的六個商品化階段'} <span aria-hidden="true">→</span></a>
    </div>
  </section>
}

const stepsZh=[
  ['商品企劃','買家要拍哪一場戲？','商品組合與動作清單','我把素材依拍攝情境分組，先和營運、3D 團隊討論同一場戲需要哪些動作。','以近身格鬥為例，清單上除了出招，還要能找到配對的受擊動作。'],
  ['製作排程','哪些素材要先交給合作方？','製作時程與審稿安排','我把動作整理、示範片製作、初稿審查與修改分開排，和合作方確認哪些片段會先用到。','先交拍攝需要的素材並核對版本，保留成片審稿與修改的時間。'],
  ['展示提案','單一預覽能說明動作怎麼銜接嗎？','商品頁規劃與示範片分鏡','我整理商品頁上需要逐項展示的動作，也和合作方討論哪些片段要剪成一場連續的戲。','買家能單獨看清踢擊或摔投，也能從示範片判斷兩個角色配合的節奏。'],
  ['品質確認','預覽、檔名和收錄清單對得起來嗎？','校對後的商品清單','我對照來源檔名、對外名稱與分類，逐項檢查預覽裡的動作，發現落差就標出需要修改的位置。','修改後重新核對同一項素材，確認名稱、分類和實際播放內容一致。'],
  ['商品上架','買家拿到的內容和商品頁一致嗎？','商品頁與正式下載包','我依上架清單檢查文字、圖片、影片連結與預覽，再從商城下載正式商品。','在支援的軟體中打開素材，核對實際收錄項目與頁面說明。'],
  ['上市追蹤','買家看完介紹，還有什麼疑問？','後續調整建議','我把商品頁流量和銷售表現放在一起看，再從創作者留言與客服問題找出值得追查的地方。','若買家看得到單一動作，仍不確定如何搭配，就回頭檢查示範片和商品頁的呈現方式。']
]
const stepsEn=[
  ['Planning','What scene does a buyer want to film?','Pack outline and motion list','I grouped clips by scene and discussed the movements needed for a shot with operations and the 3D team.','For a close fight, make sure each attack has a corresponding reaction.'],
  ['Schedule','Which clips does the partner need first?','Production and review dates','I scheduled motion prep, production, first review and revisions separately. I checked which clips the creator needed for the first shots.','Send the right versions for the shoot and leave time for review and revisions.'],
  ['Preview','Can a single preview show how two moves connect?','Page layout and storyboard','I listed the clips to show individually and worked with the creator to choose the movements to show in sequence.','Buyers can inspect a single kick or throw, then watch both characters interact in the full scene.'],
  ['QA','Do the previews match the inventory?','Reviewed product list','I checked the source filename, public name and category against each preview and flagged specific discrepancies.','After a revision, replay the same clip and match it to the name and category.'],
  ['Launch','Does the download match the listing?','Live page and download package','I checked the copy, images, video links and previews, then downloaded the released product from the store.','Open the pack in the supported software and compare the contents with the listing.'],
  ['Follow-up','What questions do buyers still have?','Proposed updates','I compared traffic and sales, then reviewed creator comments and support requests for issues worth investigating.','If buyers can inspect each clip but still wonder how to use them together, revisit the demo and the page layout.']
]

export function StoreRelease({en}) {
  const [step,setStep]=useState(0)
  const stages=en?stepsEn:stepsZh
  const [,question,deliverable,work,check]=stages[step]
  return <section id="release">
    <div className="eyebrow"><span className="idx">05</span> Production</div>
    <div>
      <h2>{en?'From a motion list to a downloadable pack':'從動作清單到買家下載，商品怎麼交付？'}</h2>
      <p>{en
        ?'A motion might appear under a filename, a product name and a shot in a trailer. I used a checklist to keep them in sync as the team revised the pack. Select a stage to explore a reconstructed example.'
        :'同一段動作，在製作清單裡是檔名，到了商品頁有對外名稱，在示範片裡又是一個鏡頭。團隊陸續修改素材時，我會依檢查清單逐項核對。下面以動作包為例重製工作流程，點選階段就能看到交付內容。'}</p>
      <div className="asset-cycle">
        <div className="asset-stages" role="group" aria-label={en?'Product release stage':'選擇商品化階段'}>
          {stages.map(([label],i)=>
            <button type="button" key={i} aria-pressed={step===i} aria-controls="release-stage" onClick={()=>setStep(i)}>
              <span aria-hidden="true">0{i+1}</span>{label}
            </button>
          )}
        </div>
        <div id="release-stage" aria-live="polite" aria-atomic="true">
          <div key={step}>
            <div className="asset-eyeline">{'0'+(step+1)+' / 06'}{' · '}{deliverable}</div>
            <h3>{question}</h3>
            <p>{work}</p>
            <div className="asset-check"><b>{en?'What to check':'確認重點'}</b><span>{check}</span></div>
            {step===1 && <a className="asset-cross" href="#capacity">{en?'Explore the team schedule and simulate a delay':'查看人力排程，試試初稿延後三天的影響'} <span aria-hidden="true">↓</span></a>}
          </div>
        </div>
      </div>
      <More id="brief-examples" title={en?'How I briefed the design team on two other products':'另外兩個商品提案，我怎麼和設計團隊討論展示方式？'}>
        <p>{en
          ?'I started each brief with a decision the buyer needed to make. That helped us agree on the assets I would prepare and the layouts or shots for the design team to explore.'
          :'我在提案時會先說明買家需要比較什麼，再和設計團隊確認要準備的素材、版面與鏡頭。以下是兩份不同商品的展示提案。'}</p>
        <dl className="asset-rows">
          <div><dt>HD Glamor Mixer</dt><dd>{en
            ?'To compare faces, buyers need consistent angles. I laid out the angles, expressions and close-ups we needed so designers could plan the side-by-side views.'
            :'買家要比較角色的五官與表情。我先整理需要的角度、表情和特寫，再和設計確認哪些圖片要並排，才能看出細節差異。'}</dd></div>
          <div><dt>Gorilla Combo</dt><dd>{en
            ?'To show the pack in use, I broke the scenario into shots. The team could then discuss which moment belonged in the hero image and which movement needed video.'
            :'買家想看整套素材可以怎麼用。我把使用情境拆成分鏡，和團隊討論哪個畫面適合做主視覺，哪些動作要放進影片才看得清楚。'}</dd></div>
        </dl>
      </More>
      <a className="asset-cross" href={en?'/en/actorcore/#compatibility':'/actorcore/#compatibility'}>{en?'How a separate ActorCore release changed my QA checklist':'另一個上架案例，查看我在 ActorCore 補上的相容性檢查'} <span aria-hidden="true">→</span></a>
    </div>
  </section>
}
