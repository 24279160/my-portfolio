import { CheckCircle2 } from 'lucide-react'

export default function SelectedWork({en}){
 const t=(zh,eng)=>en?eng:zh
 const manager=t('甲尚 · 商品化經理','Reallusion · Commercialization Manager')
 const cards=[
  {id:'actor',name:'ActorCore',period:'2025.02 – 2026.03',role:manager,
   title:t('AI 搜尋與 3D 素材探索','Finding 3D assets by scene'),
   context:t('創作者知道要拍哪場戲，即使不知道商品名稱，也能描述動作或依主題找素材。','Creators can describe an action or browse by theme without knowing a product name.'),
   facts:[t('參與描述式搜尋規劃，定義主題分類、篩選規則與後台設定。','Helped plan descriptive search and defined themes, filters and editor rules.'),
    t('AI、設計、前端與後端工程師。','AI, design, front-end and back-end teams.'),
    t('分兩週交付，設計與前端同週開工。','Phased handoffs let design and front-end work start in the same week.')],
   cover:'/images/actorcore.jpg',preview:'/images/themeresult.jpg',
   alt:t('ActorCore 角色列表與商品預覽','ActorCore character catalog and product preview'),
   link:en?'/en/actorcore/':'/actorcore/'},
  {id:'store',name:'Content Store',period:'2024.10 – 2026.03',role:manager,
   title:t('3D 商品企劃與系列上市','Launching 3D asset packs'),
   context:t('同一批特技動作，依格鬥、特勤和爆炸場景分成三款商品，方便創作者按鏡頭選材。','We grouped one stunt collection into three packs for fights, tactical scenes and explosions.'),
   facts:[t('規劃收錄內容、命名、商品頁及示範片。','Defined pack contents, naming, product pages and demo concepts.'),
    t('營運、3D 團隊與海外創作者。','Operations, 3D artists and overseas creators.'),
    t('負責的 10 多個商品頁全數如期上架。','All 10+ pages I planned launched on schedule.')],
   cover:'/images/alien.jpg',preview:'/images/stunts.webp',alt:t('HD Alien Mixer 角色展示','HD Alien Mixer character lineup'),
   link:en?'/en/content-store/':'/content-store/'},
  {id:'xr',name:t('警政 XR','Police XR'),period:'2023.05 – 2024.07',role:t('全球動力科技 · 產品設計師','Global Power Technology · Product Designer'),
   title:t('跨裝置訓練與軟硬體整合','Connecting XR training devices'),
   context:t('教官從平板或教官臺切換情境，學員在 VR 中回應。演練結束後，教官能逐人回看事件。','Instructors change a scenario on a tablet or console, watch trainees respond in VR and review each session.'),
   facts:[t('撰寫規格、設計跨裝置流程及內部驗收。','Wrote requirements, designed cross-device flows and helped test the system.'),
    t('軟硬體工程師、3D 美術與教官。','Hardware and software engineers, 3D artists and instructors.'),
    t('兩期皆如期通過驗收，系統已投入訓練。','Both phases passed acceptance on time. The system is in use.')],
   cover:'/images/xrfield.webp',preview:'/images/xr-first-person.webp',alt:t('學員配戴 VR 頭盔進行演練','Trainees wearing VR headsets'),
   link:en?'/en/xr/':'/xr/'},
  {id:'job',name:t('1111 求職 App','1111 Job App'),period:'2026.05 – 2026.08',role:t('1111 人力銀行 · 產品經理（產品專員）','1111 Job Bank · Product Manager (Product Specialist)'),
   title:t('AI 履歷健檢與更新提醒','AI résumé reviews and reminders'),
   context:t('求職者能沿用已選履歷，再從收藏挑選目標職缺，同一份履歷也能對照不同工作。','Applicants keep the selected résumé and choose a saved job to review it against.'),
   facts:[t('規劃履歷帶入、提醒時機與取消條件。','Proposed carrying over the résumé and defined when reminders start and stop.'),
    t('設計、工程與測試團隊。','Design, engineering and QA.'),
    t('功能已上線。健檢各入口合計成功啟動逾 1 萬次，含重複啟動。','The feature shipped. All review entry points together recorded over 10,000 starts, including repeats.')],
   cover:<div className="phone-pair"><img alt={t('履歷健檢入口','Résumé review entry')} loading="lazy" src="/images/resume.webp"/><img alt={t('依職缺提供履歷建議','Job-specific suggestions')} loading="lazy" src="/images/advice.webp"/></div>,
   preview:<div className="preview-slip"><b>{t('AI 履歷健檢','AI résumé review')}</b><span><CheckCircle2/>{t('已帶入我的履歷','Résumé selected')}</span><span><CheckCircle2/>{t('從收藏選擇職缺','Choose a saved job')}</span></div>,
   link:en?'/en/1111/':'/1111/'},
  {id:'bus',name:t('Bus+ · 設計提案','Bus+ · Design proposal'),period:'2023.10 – 2024.03',role:t('AAPD · 專案經理兼 UI／UX 設計師','AAPD · Project Manager & UI/UX Designer'),
   title:t('讓通勤族判斷能否趕上公車','Deciding when to leave'),
   context:t('把走到站牌的時間和公車到站時間放在同一張收藏卡片，出門前就能比較。','A saved stop shows walking time next to the bus arrival estimate so commuters can decide when to leave.'),
   facts:[t('規劃首頁收藏、站牌管理與公車動態原型。','Planned saved stops and built a prototype showing bus positions.'),
    t('與另外三位組員討論需求及測試回饋。','Reviewed needs and test findings with three teammates.'),
    t('8 人皆認為新版較好讀。提案未上線。','All eight participants found the information easier to read. The proposal did not ship.')],
   cover:'/images/bus-home.webp',preview:'/images/bus-phones.webp',alt:t('通勤者用手機查詢公車動態','Commuter looking up the bus on a phone'),
   link:en?'/en/bus-plus/':'/bus-plus/'}
 ]
 const keys=en?['Role','Team','Result']:['負責','協作','成果']
 return <div className="showcase">{cards.map((card,i)=>
  <article id={'card-'+card.id} className="story" tabIndex="-1" key={card.id}>
   <a className="cover-link" href={card.link} aria-labelledby={'case-label-'+card.id+' case-title-'+card.id}>
    <div className={'art '+card.id}>
     {typeof card.cover==='string'?<img src={card.cover} loading="lazy" decoding="async" alt={card.alt}/>:card.cover}
     <div className="preview-layer" aria-hidden="true">{typeof card.preview==='string'?<img src={card.preview} loading="lazy" decoding="async" alt=""/>:card.preview}</div>
    </div>
    <div className="number" id={'case-label-'+card.id}><em aria-hidden="true">0{i+1}</em>{card.name}</div>
    <h3 id={'case-title-'+card.id}>{card.title}<span className="action-arrow" aria-hidden="true">↗</span></h3>
   <div className="work-meta"><span>{card.period}</span>{card.role}</div>
   <p>{card.context}</p>
   <ul>{card.facts.map((fact,j)=><li key={j}><strong>{keys[j]}</strong>{fact}</li>)}</ul>
   </a>
  </article>)}</div>
}
