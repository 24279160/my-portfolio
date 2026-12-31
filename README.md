# 鄭人豪 · 產品規劃與專案管理作品集 V29

[中文版](https://ren-hao-portfolio.vercel.app/) · [English](https://ren-hao-portfolio.vercel.app/en/)

首頁、五篇專案、筆記總覽、七篇筆記和 AI 協作各有中英文版，共 30 頁。原始截圖與外部資料保留來源語言。

## V29 警政 XR 教官臺與角色重製

V27 是正式站，V29 從 V28 離線預覽延續製作，未發布。開啟 Ren-V29.html 會進入 /xr/#dual-view。完整內容保留中英文 30 頁。沒有新增分析追蹤或連線要求。

- 學員列整合目標員警、頭盔電量與四種模擬警具。低於 15% 提醒，展示設定為學員 D 剩餘 12%。關閉裝備狀態會隱藏設備列內的數值和通知，仍能切換目標。
- 承接訓前的臨檢盤查與交通攔查設定，可選 1 至 3 名角色。教官觀察角度與目標員警各自選取。學員視角在查驗時靠近證件，手動縮放留在自由視角。車燈隨黃昏、夜晚或雨天開啟，沒有個別車燈和車門操作。
- 點選欄首，所有未靜止角色同時執行各自在該階段的動作。直接點某一格的動作，只改變這名角色，並記住該階段選擇，主流程維持原階段。勾選靜止後，角色維持姿態。解除靜止後依最後整組指令繼續。直接指定新動作也可解除靜止。
- 主流程共有初始接觸、情境一至五、狀況解除。切成腳本會從初始接觸播放，保留已選行為。中途可暫停、前往下一階段或切回手動接管。人物血量為展示值 70，未建立傷害規則。輔助圖層、角色設定、硬體連線和數值都為模擬，無真實設備輸入。
- 頭部採四組原創 glTF 幾何，沿關節旋轉，附下顎、眨眼與眉部變形。四張虛構成年男子的 AI 合成材質收在 public/images/xr-skin.png。手部、服裝和身體採自製的關節骨架與幾何，未使用 ActorCore 人物檔或 Unity 執行環境。可用 node scripts/sculpt-heads.mjs 重建 src/xr-heads.gltf.js。訓中即時繪圖需要 WebGL 及 JavaScript。無法啟用時提供兩張靜態示意，由相同模型與光影程式另行繪製，略去部分招牌細字。
- 互動測試涵蓋中英文元件、狀態、圖層、幾何和離線導覽。原生繪圖檢查與瀏覽器實際呈現會有差異，尚未實測真機載入、顯示與幀率。

## V27 審閱版

本版沿用 V26 的首頁自介、案例順序與版面。首頁的 ActorCore、Content Store 改為站內案例，各官網移至對應專案。ActorCore 頁尾的 AI 協作直達 /workflow/。警政 XR 訓中演練連到 07 的中性提問，ActorCore 分批交付連到 08 的排程範例。保留 01、02 的雙語摘要，更新 03–05、07、08。

src/DecisionReview.jsx 與 src/styles/decisions.css 說明 1111 和 ActorCore 的決策與驗證方式。已採用方案、事後構想、未量測的指標分開標示。未加入事件追蹤。npm run verify 檢查中英文按鈕實際對應的頁面與段落。此預覽與正式站的版本分開管理。

## V26 文件範例與 AI 協作

「看我如何用 AI 寫 PRD、做原型」連往 /workflow/。可用方向鍵或直接點選規格、流程與互動原型。工單 Skill 預設收合，展開可試 A-9。邀請場次測試碼 DEMO-INVITE 會出現未受邀提示，關閉後可選 DEMO-OPEN 再次送出。這些行為使用本機測試資料。頁面保留五個錯誤修正案例及八種工作分工。
首頁支援 #sample-doc-0、#sample-doc-1、#pass-invite、#pass-short。src/PassStudy.jsx 控制案例和工單步驟，src/WorkSample.jsx 處理對應分頁與帶入的通行碼。工作筆記 01 至 05 已同步修訂中英文，07 與 08 沿用 V25 內文及互動。

## 工作筆記
首頁 `#methods` 按發表日期列出最新三篇，「查看更多文章」連至 [/notes/](https://ren-hao-portfolio.vercel.app/notes/)。可以同時使用分類、標題、簡介、文章摘要和關鍵字篩選。回到列表會保留篩選條件。英文版路徑加上 `/en` 前綴。

- /notes/interviews/　從員警訪談、避免誘導的問法到 XR 教案規劃。示範問題不作為實際受訪者引言。
- /notes/schedule/　以 ActorCore 分批交付說明工作拆解、相依、PMP、甘特圖及審稿，可切換第二批延後的模擬狀況與匯出 CSV。圖示依經驗重繪，兩週僅指圖片製作。
- /notes/prd/　規劃需求、決定規格的深度與驗收，保留 1111 返回與改選示範。
- /notes/wire-stunts/　評估套組與單品、商品用途和選購條件。
- /notes/summer/　以數據驗證假設、比較時機和開發優先順序。
- /notes/campaign/　說明怎麼確認交期、分階段交付、協調原排程。
- /notes/ai/　用 AI 整理資料時的查證方法、訪談和人工檢查。
- /workflow/　獨立保留 AI 協作互動頁、首頁捷徑及 #review 和 #revisions。

更新文章時，在 src/noteCatalog.js 設定日期、同日順序、分類、搜尋關鍵字和相關作品。src/articles.js 收錄雙語標題、摘要、章節和參考連結。摘要同時用於首頁、列表和分享預覽。新增文章須同步更新路由、靜態輸出及離線版。

## 本機預覽

執行 `npm ci` 和 `npm run dev`。互動展示使用範例資料，重新整理後會重置。

## 導覽與展示

- 首頁依序為自我介紹、工作經歷、精選作品、文件範例、工作筆記和聯絡方式。自介併回首頁，保留人像旁的六個標籤。五篇專案先介紹產品、對象與情境，再以條列說明成果和工作內容。
- ActorCore 的描述式搜尋以 12 筆範例在本機比對。分別從首頁分類及商品標籤進入 Hand Combat，觀察兩條路徑如何共用篩選和預覽。套組和單件使用範例價格，預覽以定格呈現。
- Offer 圖解可捲動及放大。換檔原型含 13 個編輯位置（11 個圖文版位及 2 個區塊標題），可選素材或上傳圖片、更改文案、圖片和各按鈕的連結、調整排序。儲存後可在前台核對目的地。New Release 和 Best Seller 由系統帶入，兩列可切換分類、翻頁與查看連結。價格與商品資料為示意，展示的官網檔期為離任後的公開素材。
- Content Store 收錄 3 款角色與 9 款動作商品。HD Alien Mixer 可看角色原型、混合造型及 Showcase。Wire Stunts 可切換商品頁、示範片、幕後與封面。Explosion Stunts 長頁以官方內容與影片截圖重排。
- 警政 XR 使用為作品集重新設計的操作介面和示意資料。訓前檢查設備，訓中切換角色反應、不同觀察視角及環境，訓後從學員紀錄查看示意片段。建議使用支援 WebGL 的瀏覽器。
- ActorCore、Content Store、警政 XR 的導讀使用三段無聲影片，來自個人保存的商城介紹影片、SWAT Stunts 商品頁操作錄影和 TVBS 報導。下方縮圖連向六部 YouTube 影片的相關時間點，需連網觀看。減少動態偏好啟用時，顯示影片封面。
- 1111 可從兩份履歷挑選健檢目標，透過關鍵字、職類或收藏確認一筆職缺，也能試用應徵、更新提醒與失敗重試。兩個練習分別使用獨立的虛構資料。健檢累計啟動次數涵蓋所有入口，同一人可多次啟動。
- Bus+ 開場使用原作品集的三支手機圖片，只提供已製作的公車流程。可將 508 泰山分駐所加入收藏，展開 903 查看車況，或直接切換測試版與修訂版。提案未上線，修訂版尚未複測。
- AI 協作涵蓋八項工作、五種修正經驗、如何驗證與責任界線。工時為個人估計。沒有附上原工單或公司內部資料。

## V26 互動與素材

- 1111 案例已同步三版履歷的事實與統計範圍。從「我的履歷」進入可沿用履歷，仍須選一筆職缺。啟動成功後更新畫面上的剩餘次數，失敗保留原選擇，重設可復原。
- 提醒原型把略過本次、儲存失敗及已解除分開呈現。履歷卡、編輯器及應徵預覽使用同一份資料，只有編輯中的預覽會顯示未儲存草稿。

- 首頁照片有三層視差，滑入才出現介面草圖和判斷流程。六個技能標籤各自浮動，滑鼠離開後回位。觸控裝置可直接閱讀所有內容。
- 共用導覽與閱讀效果涵蓋首頁、五個專案、筆記總覽、七篇筆記與 AI 協作的中英文版。首頁五張作品卡在桌機、平板和手機各為三、二、一欄。語言切換在最右側，精選作品每張卡片共用一個連結，滑入或鍵盤聚焦時換圖，專案導讀在原位淡入。頁尾名片可跟著游標傾斜，紙飛機從標題飛到信箱。頁尾提供寄信、電話、複製信箱及 vCard 下載。關閉動畫仍可操作。內頁在小螢幕可橫向捲動目錄。
- XR 的三階段總覽和訓中情境各有三組圖文，往下捲動時依序顯示，回捲時保留已讀內容。使用鍵盤可直接聚焦，偏好減少動態時完整顯示。
- 訓中示意的角色與員警共用動作時間，待機更新上限 18 fps，動作上限 36 fps。視窗隱藏或畫面離開可視區時停止更新。實際流暢度取決於裝置。訓前可分別選擇教案（臨檢盤查或交通攔查）與控制方式（手動或腳本）。交通攔查至少需要一輛車。變更後按「套用」，模擬全員就緒、啟動訓練，再進入教官臺。腳本會在展示區可見時推進，可暫停、逐步播放或手動接管。訓後報告沿用教案、場景與起始模式，事件與曲線取自獨立示例。可從時間跳到 5 秒歷史回放。
- 商品一覽統一以 16:9 顯示，五張新封面沿用提供的原始檔，HD Urban Kings 僅在顯示時隱藏上下黑邊。Avenging Warriors 的來源為 299 × 168，放大後清晰度有限。
- 首頁以活動通行碼示範規格、流程、原型、專案管理、API 與 QA。模擬甘特圖的六個項目可切換檢視。驗收示範可先提交 DEMO-INVITE，關閉未受邀提示後，改填 DEMO-OPEN 加入場次。

## 開發與驗證

建議使用 Node.js 22.12 以上的 LTS 版本與 npm。單檔閱讀備援及分頁包需要 Python 3 和 lxml。

```sh
npm ci
npm run dev
```

另開終端機，在專案根目錄執行以下指令。

```sh
npm run lint
npm run build
npm run verify
node scripts/verify-actions.mjs
node scripts/test-work-sample.mjs
node scripts/test-xr.mjs
node scripts/test-scenario.mjs
node scripts/test-engine.mjs
node scripts/test-xr-stages.mjs
node scripts/test-heads.mjs
node scripts/test-xr-visuals.mjs
node scripts/test-bus.mjs
node scripts/test-store.mjs
node scripts/test-search.mjs
node scripts/test-filter.mjs
node scripts/test-field.mjs
node scripts/test-theme.mjs
node scripts/test-offer.mjs
npm run offline
node scripts/job-preview.mjs
python3 scripts/build-review.py
node scripts/verify-review.cjs
python3 scripts/portable.py Ren-V29.zip
```

靜態網站在 dist，含中文及英文各十五條路徑。將 review.html 更名為 Ren-V29.html 即為完整離線版。預設開啟 XR 訓中雙視角，點底部「首頁」可回到完整作品集。「本次修改」可跳往 XR 案例各階段、兩案的取捨與驗證規劃、07 的訪談問法及 08 的排程示範。「返回」回到先前瀏覽位置。也可用 #job-tradeoff、#job-measure、#actor-tradeoff、#actor-measure、#neutral、#plan、#01 至 #05、#07、#08 等捷徑。Ren-V27-1111.html 可單獨閱讀求職 App 專案，其他專案連往現有正式網站。離線版測試未涵蓋真機觸控及外部連結的即時可用性。

## 部署

Vercel 使用 Node.js 24、`npm run build` 和輸出目錄 `dist`。正式站從 `main` 分支部署。
