import {notes,workflowInfo} from './noteCatalog.js'
export const pages={
 notes:{path:'/notes/',title:'工作筆記｜鄭人豪',description:'瀏覽與搜尋鄭人豪的工作筆記。從使用者研究、產品策略、需求規劃、專案管理到 AI 協作，記下每個決定背後的考量。'},
 home:{path:'/',title:'鄭人豪 Ren Hao Zheng｜產品規劃與專案管理',description:'鄭人豪的產品規劃與專案管理作品集。收錄 ActorCore、Content Store、警政 XR、1111 求職 App 與 Bus+ 五個案例。'},
 actor:{path:'/actorcore/',title:'ActorCore｜AI 搜尋與 3D 素材探索體驗優化 · 鄭人豪',description:'依創作情境規劃主題分類、篩選與後台設定。從 AI 描述式搜尋到跨系列選材，示範工程與設計如何分批交付。'},
 store:{path:'/content-store/',title:'Content Store｜3D 商品企劃、上市營運與系列延伸 · 鄭人豪',description:'從 HD Alien Mixer 角色套組到 Wire Stunts 三款動作商品，看商品企劃、跨案人力排程與上市後的營運調整。'},
 xr:{path:'/xr/',title:'警政 XR｜跨裝置訓練流程與軟硬體整合 · 鄭人豪',description:'規劃教官臺、平板與 VR 的跨裝置操作，與軟硬體工程師確認模擬警具的追蹤與互動，依標案規格執行內部驗收。'},
 job:{path:'/1111/',title:'1111 求職 App｜AI 履歷健檢與履歷更新流程優化 · 鄭人豪',description:'從暑期需求排序到改版驗收，試用 AI 履歷健檢和履歷更新提醒，了解求職者與企業端的需求。'},
 bus:{path:'/bus-plus/',title:'Bus+｜讓通勤族在出門前判斷能否趕上公車 · 鄭人豪',description:'從通勤訪談、資訊編排到可用性測試，對照兩版原型，了解團隊如何釐清未發車的班次狀態。'},
 en:{path:'/en/',title:'Ren Hao Zheng | Product Planning & Project Management',description:'Selected work in 3D content marketplaces, XR training and job-search software. Full case studies in English and Traditional Chinese.'}
}
for(const en of [false,true]){
 for(const note of [...notes(en),workflowInfo(en)]){
  const id=(en?'en-':'')+note.id
  pages[id]={path:note.path,title:note.title+(en?' · Ren Hao Zheng':'｜鄭人豪'),description:note.blurb}
 }
}
export function identify(path) {
 const normalized = path.replace(/index\.html$/,'').replace(/\/?$/,'/')
 return Object.keys(pages).find(key=>pages[key].path===normalized)||'home'
}
pages.en.description='A bilingual portfolio of five projects in product planning and project management, with interactive prototypes and delivery examples.'
const englishCases={
 notes:['Work notes','Browse and search notes on user research, product strategy, requirements, project management and working with AI.'],
 actor:['ActorCore | AI search and 3D asset discovery','Explore the search modes, theme filters, campaign editor and delivery plan for a 3D marketplace.'],
 store:['Content Store | Planning and launching 3D products','Compare three stunt packs, coordinate studio schedules and explore the release checks.'],
 xr:['Police XR | Cross-device training','Explore a fictional training exercise from instructor and trainee perspectives, then review an individual event.'],
 job:['1111 Job App | Résumé reviews and updates','Explore summer priorities at 1111, change the job in an AI résumé review and try reminders across three screens.'],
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
