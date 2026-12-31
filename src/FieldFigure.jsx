import {createElement,useState} from 'react'
import {ArrowDown,ArrowRight,ClipboardCheck,PanelsTopLeft,Images,Code2,ScanEye,Layers3,FileCheck2,CornerDownRight,MessageCircleQuestion,Download} from 'lucide-react'
import {NoteFigure} from './NoteFigure.jsx'

function Figure({n,title,children,note}){
 return <NoteFigure className="wn-figure fn-art">
  <figcaption><small>0{n}</small>{title}</figcaption>
  {children}
  {note&&<div className="fn-foot">{note}</div>}
 </NoteFigure>
}

function Facts({rows,numbered=false}){
 return numbered?<ol className="fn-list">{rows.map((s,i)=><li key={i}>{s}</li>)}</ol>:
 <dl className="fn-facts">{rows.map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
}
function Questions({t}){
 return <Figure n="1" title={t('從一次實際經驗，問到當時的判斷','From one recent task to the decisions behind it')}>
  <Facts rows={[
   [t('實際操作流程','Sequence'),t('最近一次執行這項任務時，經歷了哪些步驟？','What steps did you take the last time you did this?')],
   [t('特殊情境','Exceptions'),t('過程中有沒有遇到臨時狀況？當時發生了什麼事？','Did anything unexpected happen? What was it?')],
   [t('判斷依據','Decisions'),t('當時你是怎麼決定下一步要做什麼的？','How did you decide what to do next?')],
   [t('現有做法的限制','Other tools'),t('哪些事情目前還需要透過其他方式完成？','Which parts do you still do another way?')],
   [t('操作中斷','Interruptions'),t('上一次流程沒辦法繼續時，後來怎麼處理？','What did you do the last time you couldn’t continue?')]
  ]}/>
 </Figure>
}
function Neutral({t}){
 const rows=[
  [t('帶入預設情境','Leading question'),t('查驗證件時，對方是不是很容易趁機開車離開？','Isn’t it easy for the driver to take off while you check the ID?'),t('先說出了「開車離開」，也暗示這件事很容易發生。','This supplies an outcome and suggests that it happens easily.')],
  [t('改用中性問法','Open question'),t('回想最近一次盤查，從您拿到證件開始，接下來發生了什麼事？','Think back to your last roadside check. What happened after you took the ID?'),t('只給一個回想的起點，讓員警自己說明接下來的經過。','Give the officer a starting point and leave the rest of the story open.')],
  [t('沿著回答追問','Follow-up'),t('您剛才提到查驗到一半停了下來。當時您注意到什麼？接著做了什麼？','You mentioned pausing midway through the check. What did you notice? What did you do next?'),t('等對方主動提到中斷，再追問當時的判斷和動作。','Only ask this if the officer has already mentioned pausing.')]
 ]
 return <Figure n="2" title={t('同一段證件查驗，怎麼問？','Asking about the same ID check')} note={t('以上為訪談問法示範，並非當時的訪談逐字稿。','Illustrative questions, not a transcript of the interview.')}>
  <div className="fn-qa">{rows.map(([label,question,why],i)=><div key={label}>
   <b>{i===2?<CornerDownRight size={17} aria-hidden="true"/>:<MessageCircleQuestion size={18} aria-hidden="true"/>}{label}</b>
   <div><div className="fn-quote">{question}</div><div className="fn-why">{why}</div></div>
  </div>)}</div>
 </Figure>
}
function Changes({t}){
 return <Figure n="3" title={t('查驗中斷後，教案要能處理什麼？','What the exercise needs to handle')}>
  <div className="fn-path">
   <span>{t('接取證件','Take ID')}</span><ArrowRight aria-hidden="true"/><b>{t('查驗中','Check ID')}</b><ArrowRight aria-hidden="true"/><span>{t('歸還證件','Return ID')}</span>
   <div><ArrowDown size={19} aria-hidden="true"/><em>{t('查驗中斷，受盤查者駕車逃逸','Check interrupted · Driver flees by car')}</em></div>
  </div>
  <Facts rows={[
   [t('教案編輯器','Scenario editor'),t('增加車輛相關設定，讓教官能指定駕駛的虛擬人物。','Add vehicle settings so instructors can assign a virtual driver.')],
   [t('訓練操作流程','Exercise flow'),t('重新確認原有盤查流程與駕車逃逸情境之間的銜接方式。','Identify where the exercise can branch from the check into the new scenario.')],
   [t('3D 美術製作','3D assets'),t('整理新增情境所需的車輛模型、人物動作及相關素材。','List the vehicle models, character motions and other assets the scenario requires.')],
   [t('工程開發','Engineering'),t('確認相關互動機制與技術可行性，安排必要的測試。','Check interaction logic and technical feasibility, then plan tests.')]
  ]}/>
 </Figure>
}

function Breakdown({t}){
 return <Figure n="1" title={t('把「主題頁設計」拆成兩項交付成果','Two deliverables behind a single design task')}>
  <div className="fn-root"><Layers3 size={19} aria-hidden="true"/> {t('主題頁設計','Theme page design')}</div>
  <div className="fn-branches">{[
   [PanelsTopLeft,t('共用版型','Shared layout'),t('頁面架構、內容位置、圖片比例','Structure, content placement and image ratio'),t('前端可以開始建置頁面','Front end can build the page')],
   [Images,t('各分類主題圖','Theme images'),t('角色與動作主題的圖片、名稱','Artwork and names for character and motion themes'),t('審稿後分批交給前端','Send approved batches to the front end')]
  ].map(([Icon,name,inputs,result])=><div key={name}>
   {createElement(Icon,{size:28,strokeWidth:1.7,'aria-hidden':true})}<b>{name}</b><span>{inputs}</span>
   <strong>{result}</strong>
  </div>)}</div>
 </Figure>
}
function Handoff({t}){
 return <Figure n="2" title={t('前端在等什麼？','What is the front end waiting for?')} note={t('兩邊都確認後，才能比對後台分類與前台實際顯示的商品。','Once both are ready, check the visible products against the catalog settings.')}>
  <div className="fn-lanes">
   {[
    [Code2,t('可以先做','Can start'),t('頁面結構、篩選規則已確認','Page structure and filter rules agreed'),t('開發共用版型與篩選功能','Build layout and filters')],
    [ScanEye,t('逐批確認','Per batch'),t('主題名稱與圖片已審核','Theme names and artwork approved'),t('套入該批圖片，核對內容','Insert and check each batch')]
   ].map(([Icon,label,a,b])=><div key={label}><strong>{createElement(Icon,{size:21,'aria-hidden':true})}{label}</strong><span>{a}</span><ArrowRight aria-hidden="true" size={20}/><b>{b}</b></div>)}
  </div>
  <div className="fn-merge"><FileCheck2 size={20} aria-hidden="true"/>{t('整合完成後，驗收各主題入口與商品清單','After integration, test theme links and product lists')}</div>
 </Figure>
}
function Row({t}){
 const fields=[
  [t('工作項目','Task'),t('第一批主題圖','First image batch')],
  [t('製作與確認','Owners'),t('設計師出圖，企劃核對','Design creates, product reviews')],
  [t('開始條件','Needs'),t('主題清單、圖片規格','Theme list and image specs')],
  [t('預計製作','Production'),t('第 1 週','Week 1')],
  [t('完成條件','Ready when'),t('套版後圖文相符，修改已確認','Layout and copy checked, revisions approved')],
  [t('交付對象','Handoff'),t('前端取得定稿與對應名稱','Front end receives files and names')]
 ]
 return <Figure n="3" title={t('PMP 排程範例｜先填好一項工作','Project plan · Fill out one task')} note={t('工時由負責人估算，再依可投入的時間排定日期。這裡用週次示意，省略個人工時。','Owners estimate effort. Available capacity determines dates. Weeks are illustrative and individual hours are omitted.')}>
  <div className="fn-sheet">{fields.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
  <div className="fn-track">{[t('交初稿','Draft'),t('套版審稿','Review in layout'),t('修改確認','Approve edits'),t('交前端','Handoff')].map((s,i)=><div key={s}><i>{i+1}</i>{s}</div>)}</div>
 </Figure>
}

function planRows(t,late){
 const a=t('第 1 週','Week 1'),b=t('第 2 週','Week 2'),after=t('後續整合','Integration'),test=t('驗收','QA')
 return {
  periods:[a,b,after,test],
  rows:[
   [t('版型規劃','Page layout'),t('設計','Design'),t('頁面架構','Page structure'),t('確認版型','Layout approved'),1,1,'design'],
   [t('首批主題圖','First batch'),t('設計','Design'),t('圖片規格與清單','Image specs and theme list'),t('交初稿','Drafts ready'),1,1,'design'],
   [t('審稿與修改','First review'),t('企劃、設計','Product, design'),t('初稿與主題名稱','Drafts and names'),t('首批交付','Batch one approved'),1,1,'review'],
   [t('第二批圖片','Second batch'),t('設計','Design'),t('首批審稿意見','First review feedback'),t('交第二批初稿','Second drafts ready'),2,late?3:2,late?'delay':'design'],
   [t('複審與交接','Final review'),t('企劃、設計','Product, design'),t('第二批初稿','Second drafts'),t('確認全數定稿','All images approved'),late?3:2,late?3:2,late?'delay':'review'],
   [t('版型與篩選','Layout and filters'),t('前端','Front end'),t('共用結構與規則','Shared structure and rules'),t('可套入圖片','Ready for images'),1,2,'build'],
   [t('分批套圖','Integrate batches'),t('前端','Front end'),t('各批定稿','Approved batch'),t('核對所有圖文','All artwork checked'),2,3,late?'partial':'build'],
   [t('前後台驗收','Verify catalog'),t('企劃、工程','Product, engineering'),t('前端整合與後台設定完成','Integration and catalog ready'),t('入口、商品相符','Links and products match'),4,4,late?'pending':'review']
  ]
 }
}

function Gantt({t}){
 const [late,setLate]=useState(false)
 const {periods,rows}=planRows(t,late)
 const labels={design:t('設計','Design'),review:t('審核／驗收','Review / QA'),build:t('前端','Front end'),delay:t('調整','Rescheduled'),partial:t('先套首批','First batch only'),pending:t('待確認','TBC')}
 function exportPlan(){
  const header=[t('工作項目','Task'),t('負責角色','Owner'),t('開始條件','Dependency'),t('完成條件','Definition of done'),t('開始階段','Start'),t('結束階段','End'),t('備註','Notes'),t('預估工時（待填）','Estimated hours'),t('實際交付日（待填）','Delivery date')]
  const csv=[header,...rows.map(([task,owner,gate,result,start,end,state])=>[task,owner,gate,result,periods[start-1],periods[end-1],state==='partial'?t('先交首批，第二批待排','First batch only, second to be scheduled'):labels[state],'',''])]
   .map(row=>row.map(cell=>'"'+cell.replaceAll('"','""')+'"').join(',')).join('\r\n')
  const href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=href
  // Some embedded readers open CSV files instead of handling downloads.
  // Keep the current plan in place in those readers.
  link.target='_blank'
  link.rel='noopener noreferrer'
  link.download=late?'PMP-adjusted-example.csv':'PMP-example.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(href),1500)
 }
 return <Figure n="4" title={t('甘特圖｜從分批製作到整合驗收','Gantt chart · From design to final checks')} note={t('依工作經驗重繪，兩週指主題圖分批製作的時間。後兩欄依交接順序排列，欄寬不代表實際工期。','Reconstructed example. The two weeks cover artwork production. The last two columns indicate sequence only, not duration.')}>
  <div className="fn-switch" role="group" aria-label={t('切換排程情境','Schedule scenario')}>
   {[t('分批交付','Planned batches'),t('模擬第二批延後','Simulate a delay')].map((label,i)=>
    <button key={label} type="button" aria-pressed={late===!!i} onClick={()=>setLate(!!i)}>{label}</button>)}
  </div>
  <div className="fn-key">{['design','review','build',...(late?['delay']:[])].map(key=><span key={key}><i className={'fn-'+key}/>{labels[key]}</span>)}</div>
  <div role="table" className="fn-gantt" aria-label={t('主題頁排程示意','Theme page schedule')}>
   <div role="row" className="fn-head"><span role="columnheader">{t('工作項目','Task')}</span>
    {periods.map(p=><span role="columnheader" key={p}>{p}</span>)}
   </div>
   {rows.map(([name,,,,start,end,kind])=><div className="fn-task" role="row" key={name}>
    <span role="rowheader">{name}</span>
    {periods.map((p,j)=>j+1===start?
     <div key={p} role="cell" aria-colspan={end-start+1} className={'fn-bar fn-'+kind} style={{gridColumn:start+1+' / '+(end+2)}}>
      <span className="fn-assist">{periods[start-1]}{start!==end?' – '+periods[end-1]:''} · {labels[kind]}</span>
      {kind==='pending'||kind==='partial'?<span aria-hidden="true">{labels[kind]}</span>:null}
     </div>:j+1<start||j+1>end?<i key={p} role="cell"/>:null)}
   </div>)}
  </div>
  <div role="status" className={'fn-insight'+(late?' is-late':'')}>
   <ClipboardCheck size={21} aria-hidden="true"/>
   {late?t('第二批還沒定稿，前端可以先把第一批套進版型。重新確認剩餘圖片的交期和整合工時後，再和團隊約定驗收日。','The front end can place the first batch. Confirm the remaining delivery date and integration effort before agreeing on a new QA date.'):
   t('從第 1 週往下看，版型、首批主題圖和前端開發同時開始。第 2 週就能用第一批定稿試排，檢查圖文搭配。','Read down week 1. Layout, artwork and front-end work start together. In week 2 the team can check the first approved batch in context.')}
  </div>
  <button type="button" className="fn-export" onClick={exportPlan}><Download size={16} aria-hidden="true"/>{t('下載這份排程範例（CSV）','Download this schedule (CSV)')}</button>
 </Figure>
}
function Review({t}){
 return <Figure n="5" title={t('主題圖放進版型後，還要看哪些細節？','Checking the artwork in context')}>
  <img className="fn-screen" loading="lazy" width="768" height="381" src="/images/themehome.jpg" alt={t('ActorCore 主題瀏覽入口，兩排共六張主題圖，下緣疊有英文主題名稱。','Six ActorCore theme tiles in two rows with English labels over the lower edge.')}/>
  <div className="fn-checks">{[
   [t('名稱長度','Label length'),t('用較長的 Cartoon Animation 檢查小尺寸下的斷行。','Check wrapping with a long title like Cartoon Animation.')],
   [t('圖片裁切','Crop'),t('看 Hand Combat 的人物動作有沒有被文字或邊界遮住。','Check that the Hand Combat poses clear the text and edges.')],
   [t('分類辨識','Meaning'),t('比對兩種格鬥主題，能否看出徒手和使用武器的差別？','Can a reader tell armed and unarmed combat apart?')]
  ].map(([a,b])=><div key={a}><b>{a}</b>{b}</div>)}</div>
  <div className="fn-foot">{t('以作品集中的 ActorCore 頁面示範審稿方式。','Review example using the ActorCore page from this portfolio.')}</div>
 </Figure>
}

function Graphic({id,t}){
 switch(id){
  case 'prepare':return <Facts rows={[
   [t('使用者的工作環境','Working conditions'),t('了解使用者在什麼情況下操作產品，過程中有哪些設備、環境或時間上的限制。','Where do people use the product? What equipment, surroundings or time limits shape their work?')],
   [t('現有的工作流程','Current workflow'),t('整理使用者目前如何完成任務、需要哪些人員參與，以及各個階段如何銜接。','How do they finish a task, who else is involved and how does the work change hands?')],
   [t('既有的解決方式','Existing solutions'),t('透過相關文件、操作影片、同類產品及實際案例，了解目前有哪些可行的做法。','Review documents, demonstrations, comparable products and real cases to see what already works.')]
  ]}/>
  case 'questions':return <Questions t={t}/>
  case 'neutral':return <Neutral t={t}/>
  case 'changes':return <Changes t={t}/>
  case 'reflection':return <Facts numbered rows={[
   t('這次訪談讓我了解了哪些原本不知道的事情？','What did I learn that I didn’t know before?'),
   t('哪些資訊改變了我們原先對產品的判斷？','Which findings changed our thinking about the product?'),
   t('這些發現，最後具體影響了哪些設計與開發決策？','Which design and engineering decisions changed as a result?')
  ]}/>
  case 'checklist':return <Facts numbered rows={[
   t('這項工作最後需要交付什麼成果？','What exactly will be delivered?'),
   t('需要哪些人員參與製作及確認？','Who will make it, and who will approve it?'),
   t('開始之前，必須先取得哪些資訊或素材？','What information or assets are needed to start?'),
   t('完成之後，會交給哪一個團隊繼續處理？','Which team needs it next?'),
   t('過程中是否需要安排審稿、修改或測試？','Do we need time for review, revisions or testing?')
  ]}/>
  case 'breakdown':return <Breakdown t={t}/>
  case 'handoff':return <Handoff t={t}/>
  case 'worklist':return <Facts rows={[
   [t('頁面版型','Layout'),t('優先確認頁面架構、內容配置及呈現方式。','Agree on structure, content placement and presentation first.')],
   [t('主題圖片','Theme images'),t('將角色與動作主題圖分成兩週製作。','Divide character and motion artwork into batches over two weeks.')],
   [t('前端開發','Front end'),t('依據已確認的頁面架構，與設計在同一週展開工作。','Use the agreed structure to start in the same week as design.')],
   [t('設計審稿','Review'),t('分階段確認版型、主題名稱及圖片的呈現效果。','Check the layout, names and artwork in stages.')],
   [t('修改與交接','Revisions'),t('預留修改時間，將確認完成的素材交付前端整合。','Allow time for changes before handing over approved files.')],
   [t('上線前驗收','Pre-release QA'),t('比對後台設定與前台顯示，確認各入口與商品內容是否一致。','Check that the visible links and products match the catalog settings.')]
  ]}/>
  case 'row':return <Row t={t}/>
  case 'gantt':return <Gantt t={t}/>
  case 'review':return <Review t={t}/>
  case 'resources':return <Facts rows={[
   [t('交付期限','Deadlines'),t('是否已有對外承諾的日期或固定的行銷檔期？','Is there a public commitment or fixed campaign date?')],
   [t('影響範圍','Impact'),t('這項工作延後，會讓哪些人員無法繼續執行？','Whose work would stop if this task slipped?')],
   [t('調整空間','Flexibility'),t('是否有其他已確認的工作可以提前進行？','Which confirmed tasks could move forward?')],
   [t('替代方案','Options'),t('能否沿用既有素材、分批交付或調整製作範圍？','Could we reuse assets, split deliveries or change the scope?')],
   [t('修改成本','Rework'),t('調整後是否會增加其他團隊的工作量？','Would a change add work for another team?')]
  ]}/>
  default:throw Error('Unknown field figure '+id)
 }
}
export function FieldFigure({id,en}){
 return <div data-figure={id}><Graphic id={id} t={(zh,eng)=>en?eng:zh}/></div>
}
