export const pages={
 notes:{path:'/notes/',title:'工作筆記｜鄭人豪',description:'瀏覽與搜尋鄭人豪的工作筆記。從產品策略、需求規劃、專案管理到 AI 協作，記錄專案中的實際取捨。'},
 wire:{path:'/notes/wire-stunts/',title:'從一大包到三款商品，我如何規劃 Wire Stunts 的商品組合｜鄭人豪',description:'從商城銷售狀況和動畫創作者要拍的鏡頭，整理我在甲尚規劃 Wire Stunts 三款動作商品的過程。'},
 prd:{path:'/notes/prd/',title:'從需求到驗收，我如何撰寫一份讓團隊理解的 PRD｜鄭人豪',description:'我如何從警政 XR 的訪談、1111 AI 履歷健檢的操作與 ActorCore 的篩選規則，寫出設計、工程和 QA 共同核對的驗收條件。'},
 summer:{path:'/notes/summer/',title:'從數據到產品決策，我規劃產品策略的過程｜鄭人豪',description:'在 1111 人力銀行，我如何從求職行為與職缺供給規劃暑期策略，並提出先做與暫緩的建議。'},
 campaign:{path:'/notes/campaign/',title:'面對跨部門的臨時需求，我會先確認真正要解決的問題｜鄭人豪',description:'甲尚商城需要在兩週內增加商品曝光。我與工程、營運確認需求和時程，讓活動如期上線，也保留原定開發進度。'},
 home:{path:'/',title:'鄭人豪 Ren Hao Zheng｜產品規劃與專案管理',description:'鄭人豪的產品規劃與專案管理作品集。收錄 ActorCore、Content Store、警政 XR、1111 求職 App 與 Bus+ 五個案例。'},
 actor:{path:'/actorcore/',title:'ActorCore｜AI 搜尋與 3D 素材探索體驗優化 · 鄭人豪',description:'依創作情境規劃主題分類、篩選與後台設定。從 AI 描述式搜尋到跨系列選材，示範工程與設計如何分批交付。'},
 store:{path:'/content-store/',title:'Content Store｜3D 商品企劃、上市營運與系列延伸 · 鄭人豪',description:'從 HD Alien Mixer 角色套組到 Wire Stunts 三款動作商品，整理商品規劃、創作者協作及上市後的營運調整。'},
 xr:{path:'/xr/',title:'警政 XR｜跨裝置訓練流程與軟硬體整合 · 鄭人豪',description:'規劃教官臺、平板與 VR 的跨裝置操作，與軟硬體工程師確認模擬警具的追蹤與互動，依標案規格執行內部驗收。'},
 job:{path:'/1111/',title:'1111 求職 App｜AI 履歷健檢與履歷更新流程優化 · 鄭人豪',description:'試用履歷健檢與更新提醒，檢查畫面、送出資料及跨頁提醒是否一致。'},
 bus:{path:'/bus-plus/',title:'Bus+｜讓通勤族在出門前判斷能否趕上公車 · 鄭人豪',description:'從通勤訪談、資訊編排到可用性測試，對照兩版原型，了解團隊如何釐清未發車的班次狀態。'},
 workflow:{path:'/workflow/',title:'我怎麼用 AI 做產品規劃｜鄭人豪',description:'從規格、原型到營運報表，說明我怎麼分工、修正 AI 初稿，再用範例檢查新規則。'},
 en:{path:'/en/',title:'Ren Hao Zheng | Product Planning & Project Management',description:'Selected work in 3D content marketplaces, XR training and job-search software. Full case studies in English and Traditional Chinese.'}
}
export function identify(path) {
 const normalized = path.replace(/index\.html$/,'').replace(/\/?$/,'/')
 return Object.keys(pages).find(key=>pages[key].path===normalized)||'home'
}
pages.en.description='A bilingual portfolio of five projects in product planning and project management, with interactive prototypes and delivery examples.'
const englishCases={
 notes:['Work notes','Browse and search notes on product strategy, requirements, project management and working with AI.'],
 wire:['How I turned one Wire Stunts bundle into three products','How sales patterns and the shots animators needed shaped three motion packs at Reallusion.'],
 prd:['How I write a PRD that the whole team can use','From field interviews to acceptance criteria, with examples from police XR, 1111 Job Bank and ActorCore.'],
 summer:['How I used job search data to set summer product priorities','How a comparison of job searches, applications and listings shaped the summer plan at 1111 Job Bank.'],
 campaign:['How I handled a last-minute request across teams','How we gave a Reallusion campaign a two-week turnaround while keeping another project on track.'],
 workflow:['How I use AI in product planning','From research and prioritization to specs, flows, prototypes and release notes. How I verify work and refine reusable instructions.'],
 actor:['ActorCore | AI search and 3D asset discovery','Explore the search modes, theme filters, campaign editor and delivery plan for a 3D marketplace.'],
 store:['Content Store | Planning and launching 3D products','Compare three stunt motion packs, their product pages, demos and production footage.'],
 xr:['Police XR | Cross-device training','Explore a fictional training exercise from instructor and trainee perspectives, then review an individual event.'],
 job:['1111 Job App | Résumé reviews and updates','Try changing the target job for a résumé review and see how update reminders respond across screens.'],
 bus:['Bus+ | Commuter tools','Explore saved stops, live bus positions and crowding in a team design proposal tested with eight people.']
}
for(const [key,[title,description]] of Object.entries(englishCases)){
 pages['en-'+key]={path:'/en'+pages[key].path,title:title+' · Ren Hao Zheng',description}
}
export function basePage(id){return id==='en'?'home':id.replace(/^en-/,'')}
export function localeKey(id,en){
 const base=basePage(id)
 return en?(base==='home'?'en':'en-'+base):base
}
