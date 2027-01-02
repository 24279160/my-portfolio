import {InterviewPanel,RiderVoices} from '../BusVoices.jsx'
import voicesStyle from '../styles/voices.css?inline'
import CaseIntro from '../CaseIntro.jsx'
import {useState} from 'react'
import {CaseNav,ZoomImage} from '../Widgets.jsx'
import {useEnglish} from '../language.js'
import BusDemo,{CardStudy} from '../BusDemo.jsx'

import xrBusStyles from '../styles/xrbus8.css?inline'
import busStyles from '../styles/bus9.css?inline'

function BusComparison(){
 const en=useEnglish(),l=(zh,us)=>en?us:zh
 const [selected,setSelected]=useState(0)
 const [rider,setRider]=useState(0)
 function hear(i){setRider(i);setSelected(0)}
 const notes=[
   l('標示「未發車」，但東湖國小左側已有公車圖示。','The label says “Not departed”, but a bus appears to the left of Donghu Elementary.'),
   l('保留「未發車」和站名，等公車發車後再標示位置。','The stop names and “Not departed” status stay visible. The bus icon appears only after departure.')
 ]
 const context=[
  notes[0],
  l('圖示出現在站名前，乘客看不出車還停在前一站，或已經開往下一站。','The icon in front of the stop made it hard to tell whether the bus was stationary or already moving.'),
  l('這位受測者肯定班次卡的易讀性，沒有提到未發車圖示。','This participant found the card easier to read and made no comment about the departure icon.')
 ]
 return <div className="bv-study bv-testing">
   <RiderVoices en={en} testing onRead={hear}/>
   <figure>
     <div className="xb8-switch" role="group" aria-label={l('比較兩版 903 班次卡片','Compare versions of the 903 card')}>
       {[l('測試版','Tested'),l('修訂版','Revised')].map((label,i)=>
         <button key={i} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}>{label}</button>
       )}
     </div>
     <div className="gallery bv-location" id="bus-location" data-highlight={selected?'revised':rider===2?'none':rider===1?'position':'both'}>
       <ZoomImage src={selected?'/images/busafter.jpg':'/images/busbefore.jpg'} alt={notes[selected]} width={485} height={290}/>
       <i aria-hidden="true" className="bv-status"/><i aria-hidden="true" className="bv-icon"/>
     </div>
     <figcaption id="bus-observation" aria-live="polite" aria-atomic="true">{selected?notes[1]:context[rider]} <span>{l('點圖放大','Enlarge')}</span></figcaption>
   </figure>
 </div>
}

export default function BusPlus(){
 const en=useEnglish(),l=(zh,us)=>en?us:zh
 const sections=[['overview','概覽','Overview'],['research','訪談','Interviews'],['decision','方案取捨','Priorities'],['design','動態卡片','Arrival cards'],['favorites','收藏流程','Favorites'],['solution','操作原型','Prototype'],['revision','測試與修訂','Testing'],['states','班次狀態','States']]
 const eyebrow=i=><div className="eyebrow"><span className="idx">0{i+1}</span>{sections[i][2]}</div>
 return <div id="reader" className="buspage" lang={en?'en':'zh-Hant-TW'}>
  <style>{xrBusStyles}</style>
  <style>{busStyles}</style>
  <style>{voicesStyle}</style>
  <header className="bar wrap"><b>RH</b><span>{l('鄭人豪','Ren Hao Zheng')} / Bus+</span><a href={en?'/en/':'/'}>{l('回首頁','Home')} ↗</a></header>
  <CaseNav id="bus">{sections.map(([key,zh,us])=><a key={key} href={'#'+key}>{l(zh,us)}</a>)}</CaseNav>
  <main className="wrap">
   <CaseIntro id="bus" en={en} />
   <section id="research">{eyebrow(1)}<div>
    <h2>{l('10 位受訪者中，5 位擔心錯過班次','Five of ten interviewees worried about missing their bus')}</h2>
    <p>{l('夥伴訪談了 10 位搭公車通勤的乘客。有些人到了站牌，還會再查一次最快到站的班次。我和團隊整理回饋時，發現光知道車還有幾分鐘到，乘客仍要自己估算走到站牌要多久。','My teammates interviewed ten bus commuters. Some checked the next bus again as soon as they reached the stop. As we reviewed the interviews, we saw that an arrival estimate alone still left riders to work out how long it would take to walk there.')}</p>
    <InterviewPanel en={en}/>
    <details className="bv-more"><summary>{l('還有哪些資訊影響乘客的判斷？','What else shaped riders’ decisions?')}</summary>
     <p>{l('10 位受訪者中，有 5 位覺得畫面太雜。有人只想知道常搭的公車還有多久到，也有人覺得台鐵時刻表很方便。我們優先調整站牌與常用路線的位置，把其他交通工具的資訊往下移。','Five of the ten found the layout cluttered. Some just wanted to see when their usual bus would arrive, while others valued the train timetable. We moved stops and frequent routes higher and placed other transport options further down.')}</p>
     <p>{l('整理訪談時，我們把通勤途中要做的決定分成三個時刻。','We grouped the decisions commuters made into three moments.')}</p>
    <div className="lanes">{[[l('出門前','Before leaving'),l('常搭的車還有多久到？','When will my usual bus arrive?')],[l('趕往站牌','On the way'),l('公車和我，誰會先到？','Will I get there before the bus?')],[l('下班候車','At rush hour'),l('要現在上車，還是等比較空的下一班？','Should I wait for a quieter bus?')]].map(([title,desc],i)=><div key={i}><small>0{i+1}</small><b>{title}</b><span>{desc}</span></div>)}</div>
    </details>
   </div></section>
   <section id="decision">{eyebrow(2)}<div>
    <h2>{l('先調整首頁，讓既有的收藏功能更容易被找到','Make existing favorites easier to find')}</h2>
    <p>{l('有些乘客每天重新搜尋路線，因為沒發現可以收藏站牌。會員分版得維護兩套介面，動態島又只適用部分裝置。我們決定沿用既有架構，讓首頁優先顯示已收藏的站牌。我把這個方案做成原型，讓團隊可以從搜尋紀錄收藏站牌，再回到首頁查下一班車。','Some commuters repeated searches because they couldn’t find their favorites. Membership tiers would require two interfaces, and Dynamic Island would reach only some devices. We chose to keep the underlying structure and put favorites front and center. In the prototype I built, the team could save a stop from search history and then find its next bus on the home screen.')}</p>
    <div className="bp-priority">
     {[[l('基礎版與會員版','Membership tiers'),l('預期價值高，開發較難','Higher value, more work')],[l('調整資訊編排','Reorganize information'),l('預期價值高，開發較容易','Higher value, less work')],[l('擴充群組功能','Expand groups'),l('開發較難，效益待驗證','More work, uncertain benefit')],[l('串接動態島','Dynamic Island'),l('開發較容易，適用範圍有限','Less work, limited reach')]].map(([item,note],i)=><div key={i}>{i===1&&<small>{l('團隊優先採用','Team priority')}</small>}<strong>{item}</strong><span>{note}</span></div>)}
    </div>
    <p className="credit">{l('以上是提案階段的相對評估，團隊尚未實測開發成本或留存變化。','These were planning estimates. The team did not measure engineering cost or retention changes.')}</p>
   </div></section>
   <section id="design">{eyebrow(3)}<div>
    <h2>{l('只顯示本站與前兩站，讓步行和等車時間能直接比較','From six stop names to three stops and a walking time')}</h2>
    <p>{l('第一版展開後會列出六站，乘客需要逐站閱讀。我改用公車圖示標示車輛位置，保留本站及前兩站。步行時間也從距離換算成分鐘，讓乘客可以和預估到站時間直接比較。','The early card listed six stops. I used a moving bus icon and kept the rider’s stop and the two just before it. Showing the walk in minutes made it comparable to the arrival estimate.')}</p>
    <CardStudy/>
    <p className="credit">{l('切換兩個設計方案，比較展開後的資訊量。卡片依原稿重製，站名與時間為示意。','Switch layouts to compare how much information each card shows. These examples use illustrative stops and times.')}</p>
   </div></section>
   <section id="favorites">{eyebrow(4)}<div>
    <h2>{l('把常用站牌放回首頁，讓收藏有兩個入口','Two ways to save a stop for the next commute')}</h2>
    <p>{l('原版要先搜尋路線、點站牌，再從功能選單找到「收藏站牌」。我在首頁沒有收藏時加入「新增公車」，也在搜尋紀錄旁加入收藏按鈕。乘客仍要選擇站牌與群組，才不會把同一路線的不同方向混在一起。','Riders used to search for a route, pick a stop, then look through a menu for the save action. I added an Add bus button to empty groups and a Save shortcut to recent searches. Riders still choose a stop and a group so the direction stays clear.')}</p>
    <dl className="results">
     <div><dt>{l('原版六步','Original flow')}</dt><dd>{l('開啟搜尋 → 查路線 → 選站牌 → 找到收藏選項 → 選群組並確認 → 查看成功提示','Open search → find route → pick stop → find save action → confirm group → see confirmation')}</dd></div>
     <div><dt>{l('新版入口','New entries')}</dt><dd>{l('從空白群組新增公車，或從搜尋紀錄直接進入收藏流程。下次開啟首頁即可查看常用站牌。','Start in an empty group or select Save in recent searches. The stop appears on the home screen for later trips.')}</dd></div>
    </dl>
    <figure className="photoarea bp-home-compare">
     <div className="gallery">
      <ZoomImage src="/images/bushomeold.png" alt={l('原版首頁與收藏頁。收藏功能放在上方分頁中。','Original home screen with favorites inside a separate tab.')} width={510} height={608}/>
      <ZoomImage src="/images/bushomenew.png" alt={l('新版首頁。回家群組直接列出常搭班次，工作群組提供新增公車入口。','Proposed home screen with saved cards and an Add bus button in an empty group.')} width={510} height={608}/>
     </div>
     <figcaption>{l('原版將收藏放在分頁裡。新版直接在首頁顯示常搭班次，空白群組也有清楚的新增入口。','Original and proposed home screens. The proposal puts favorite stops on the home screen and gives empty groups a clear way to add a bus.')} <span>{l('點圖放大','Enlarge')}</span></figcaption>
    </figure>
   </div></section>
   <section id="solution">{eyebrow(5)}<div>
    <h2>{l('從收藏站牌到選擇班次，試走三個通勤情境','Try three moments in a commute')}</h2>
    <ul className="xb8-list">
     <li><strong>{l('存站牌','Save a stop')}</strong>{l('把 508 的「泰山分駐所」加入工作群組。','Save Taishan Police Station on route 508 to Work.')}</li>
     <li><strong>{l('看位置','Locate a bus')}</strong>{l('展開 903 的卡片，比較公車位置和步行時間。','Expand the 903 card to check its location and your walking time.')}</li>
     <li><strong>{l('選班次','Pick a bus')}</strong>{l('比較車牌旁的擁擠程度，決定是否等下一班。','Compare crowding beside each vehicle plate to decide whether to wait.')}</li>
    </ul>
    <BusDemo/>
    <p className="credit"><a href="https://www.figma.com/proto/Zqj906uj1rMQpcvOwg24LE/BUS--UI?node-id=710-73139&amp;viewport=-7095%2C1439%2C0.27&amp;t=5moGYy3YTwDanl3R-1&amp;scaling=min-zoom&amp;content-scaling=fixed&amp;starting-point-node-id=710%3A73139&amp;show-proto-sidebar=1&amp;page-id=138%3A1498" target="_blank" rel="noopener noreferrer">{l('開啟原始 Figma 原型','Open the original Figma prototype')} ↗</a></p>
   </div></section>
   <section id="revision">{eyebrow(6)}<div>
    <h2>{l('明明寫著「未發車」，為什麼路線上已經有車？','Why show a bus on the route before it has left?')}</h2>
    <p>{l('8 位受測者都覺得新版公車資訊更好讀，但有 3 位針對進站動態提出回饋。當中有兩則意見讓我們注意到，卡片明明寫著「未發車」，圖示卻讓人以為公車已經在路上了。','All eight participants found the redesigned bus information easier to read. Three commented on the arrival display. Two of those comments drew our attention to a conflict between the label and a bus icon that made the bus appear to be on its way.')}</p>
    <BusComparison/>
    <p className="bv-takeaway">{l('我和團隊保留原本的班次卡、站名和「未發車」文字。等到車輛出發，才在路線上標示它的位置。','My team and I kept the card, stop names and departure status. We changed the prototype to show the bus location only after departure.')}</p>
    <p className="credit">{l('頭像呈現兩則圖示疑問與一則整體操作回饋。結果來自修訂前的測試，修訂版尚未複測，提案未上線。','The portraits illustrate two comments on the icon and one on the overall experience. All comments refer to the tested prototype. The revision was not retested or released.')}</p>
   </div></section>
   <section id="states">{eyebrow(7)}<div>
    <h2>{l('未發車、行駛、進站與多車同行','How the card changes as buses approach')}</h2>
    <p>{l('我整理了班次狀態和長站名的呈現方式。比較過同時顯示所有車輛和只顯示最近一輛的版本後，最終規格保留多車提示。需要比較不同班次時，乘客可以再打開路線詳情。','I documented service states and long stop names. After comparing all vehicles with just the nearest bus, the final specification kept a cue for multiple buses. The route view gives riders the detail needed to compare them.')}</p>
    <CardStudy states/>
    <figure className="photoarea"><div className="gallery"><ZoomImage src="/images/buscards.jpg" alt={l('原始班次卡片規格含未發車、行駛、進站、多車及長站名','The original card specifications cover departures, approach, arrivals, multiple buses and long names')} width={1730} height={889}/></div>
     <figcaption>{l('原始卡片規格。最右欄示範長站名在收合和展開時的差異。','Original design specifications. The right column compares collapsed and expanded long stop names.')} <span>{l('點圖放大','Enlarge')}</span></figcaption>
    </figure>
   </div></section>
  </main>
  <footer className="wrap subnav"><a href={en?'/en/#card-bus':'/#card-bus'}>← {l('返回作品','Back to work')}</a><a href={en?'/en/#projects':'/#projects'}>{l('文件範例','Work samples')}</a><a href={en?'/en/#about':'/#about'}>{l('工作經歷','Experience')} →</a></footer>
 </div>
}
