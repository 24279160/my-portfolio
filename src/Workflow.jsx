import {useState} from 'react'
import {ArrowLeft,ChevronDown} from 'lucide-react'
import PassStudy from './PassStudy.jsx'
import {workflowInfo} from './noteCatalog.js'
import {useEnglish} from './language.js'
import {Header, Footer} from './SiteFrame.jsx'
import './styles/ai10.css'

function Review(){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 const [task,choose]=useState(3)

 const topics=[
  [t('需求規格 PRD','PRD'),
   t('這一版做到哪裡，工程和測試才有共同依據？','What exactly should engineering and QA deliver in this release?'),
   t('我先用初稿確認改動範圍，再判斷哪些需求能獨立交付、需要分開寫成工單。','I start with a draft to confirm scope and decide which changes can ship independently and need separate tickets.'),
   t('依共用架構整理 PRD 初稿，把需求拆成使用者情境、開發範圍與可驗收的結果，另外列出待確認事項。','AI structures a PRD draft around user needs, scope and testable outcomes, and lists open questions separately.'),
   t('我逐條對照最新決議。若初稿多了沒討論過的限制，我先拿掉，再請相關同事確認，避免把假設交給工程實作。','I trace each condition back to the latest decision. I remove unsupported restrictions and check with the team before handing them to engineering.')],
  [t('流程圖','User flow'),
   t('同一個操作，從不同入口進來會回到哪裡？','Where does each entry point take the user after an action?'),
   t('我列出入口、前置條件和預期去向。只要牽涉多個入口或例外處理，我就會補一張 User Flow。','I list entry points, prerequisites and destinations. When paths diverge or exceptions matter, I add a user flow.'),
   t('把確認過的規格畫成流程，分開標示成功、取消和失敗，讓每條路徑都能追到下一個畫面。','AI turns the approved decisions into a flow, showing the next screen after success, cancellation or failure.'),
   t('我從每個入口走一次，檢查取消後回到哪裡、失敗能否重試。圖上多出來的分支要回頭找規格依據。','I walk each path, check the return screen and retry behavior, and trace any unexpected branch back to the spec.')],
  [t('互動原型','Prototype'),
   t('光看流程圖，能判斷返回時還保留哪些資料嗎？','What will users see when they go back?'),
   t('遇到跨頁帶入、按鈕啟用時機或資料保留的問題，我會先寫下每一步預期看到的畫面。','For data that travels across screens, button states and retained input, I write down what I expect at each step.'),
   t('用同一份 PRD 和模擬資料做出可點擊的 HTML 原型，讓團隊能試不同操作順序。','I ask AI to build a clickable HTML prototype with the same PRD and sample data so the team can try different action sequences.'),
   t('我實際操作返回、取消和重試，把畫面逐一對回流程圖及驗收條件。遇到落差，先判斷是規格沒寫清楚，還是原型做錯了。','I try back, cancel and retry, then compare each screen with the flow and acceptance criteria. I check whether a mismatch comes from a gap in the spec or an incorrect prototype.')],
  [t('功能排序','Priorities'),
   t('有限的開發時間，先改善哪一步？','Which part of the journey deserves the next development slot?'),
   t('我把「讓人找到合適職缺」和「讓人完成應徵」分開看，各自列出可追蹤的行為。','I treat finding a relevant vacancy and completing an application as separate goals, each with its own observable behavior.'),
   t('把候選功能依影響範圍、時效、開發成本及證據整理成表，標出還缺哪些資料。','I use AI to compare reach, urgency, effort and available evidence, and flag missing data for each option.'),
   t('我和主管一起回顧前一年的 App 使用紀錄後，決定分階段規劃暑期版本。我建議七月優先呈現短期打工，八月上旬協助畢業生修改履歷、再次投遞。至於應徵表單，得先查清楚使用者在哪一步遇到困難。「立即上工」等可應徵的職缺數核實後再評估。','My manager and I reviewed the previous year’s app usage and agreed to plan the summer in phases. I proposed highlighting short-term jobs in July. In early August, I proposed helping graduates revise their résumés and apply again. Changes to the form depended on where people were getting stuck. I held off on promoting jobs with immediate starts until we could verify how many were available.')],
  [t('營運分析','Data analysis'),
   t('暑期的求職流量和應徵量，變化一致嗎？','Do summer visits and applications move together?'),
   t('我先看 Firebase 匯出報表，確認曝光、點擊和成功應徵各自記的是事件次數還是人數。','I check the Firebase exports for views, clicks and successful applications to see which columns count people and which count events.'),
   t('把長短不同的觀察期間換算成日均值，並排比較暑期前、七月和八月的變化。','I ask AI to calculate daily averages for periods of different lengths and compare the pre-summer baseline with July and August.'),
   t('我回查原始欄位。點擊次數不能直接當點擊率，成功應徵的資料只涵蓋七、八月，我就只比較這兩個月。','I check the source columns. A click count alone gives me no click-through rate. Where application data covers only July and August, I compare just those two months.')],
  [t('自動化日報','Daily reports'),
   t('今天的資料能直接放進報表嗎？','Are these figures ready for today’s report?'),
   t('我先確認報表日期、每個欄位的定義，以及哪些數字加起來應該等於總計。','I identify the report date, define each column and specify which subtotals should add up to the total.'),
   t('讀取截圖中的數字，比對日期和加總。遇到差異先列出有問題的欄位，通過檢查後才整理成試算表和分享圖。','AI extracts figures from screenshots. The workflow checks dates and sums, flags discrepancies and produces a spreadsheet and a shareable image only when the checks pass.'),
   t('碰到數字對不起來，我會回查原始截圖。辨識有誤就更正後重跑，資料本身有疑問就先向提供者確認。','I compare mismatches with the original screenshots. I correct transcription errors and rerun the checks, or ask the source owner to clarify questionable figures.')],
  [t('使用者回饋','User feedback'),
   t('使用者想要的功能，解決的是哪個問題？','What problem is behind a feature request?'),
   t('我先讀問卷原文，分清楚使用者遇到的困難，以及他提出的解法。','I read the original survey responses to separate the difficulty someone experienced from the solution they proposed.'),
   t('保留問卷原文，將回饋分成「必要改善」和「產品建議」，分別整理成可持續追蹤的清單。','AI preserves the wording of each response and separates essential fixes from product suggestions in two lists I can track over time.'),
   t('我會回到原文，確認問題是不是讓人無法完成操作，再決定是否需要優先改善。更新清單時也要核對先前的處理進度。','I reread the comments to see whether an issue blocks a task before prioritizing a fix. I also check that earlier follow-up decisions survive each update.')],
  [t('改版公告','Release notes'),
   t('客服怎麼向求職者說明這次改版？','How can support explain the update to job seekers?'),
   t('我先核對這版實際交付的功能，確認哪些改動會影響使用者操作。','I check which features made the release and which changes people will notice.'),
   t('先依功能分組，每項用一句話摘要。確認後再展開操作路徑、改動和注意事項，換成客服能直接使用的說法。','AI groups changes into one-line summaries. After review, it expands each into plain-language instructions and caveats for support.'),
   t('我逐項核對版號、功能名稱、入口與發布狀態。工單沒提到的步驟先查證，也不把預期效益寫成已發生的成果。','I verify versions, feature names, entry points and release status. I check missing steps at the source and distinguish expected benefits from observed outcomes.')]
 ]
 const groups=[
  [t('產品規劃','Product planning'),[0,1,2,3]],
  [t('數據與回饋','Data and feedback'),[4,5,6]],
  [t('團隊溝通','Team communication'),[7]]
 ]
 const current=topics[task]
 const labels=[t('我先確認','My starting point'),t('交給 AI','AI’s part'),t('我的判斷','My decision')]
 return <>
  <div id="review" tabIndex="-1"><PassStudy/></div>
  <Revisions t={t}/>
  <section className="frame lab8 ai10-work" id="task-catalog" tabIndex="-1">
   <div className="over">04 / More applications</div>
   <h2>{t('從產品規劃到改版公告，我還在哪些工作用 AI？','Where else do I use AI?')}</h2>
   <p>{t('要排開發順序，我先看哪些資料能支持這項決定。要寫改版公告，我先查這一版實際交付了什麼。交給 AI 整理的內容不同，最後核對的依據也跟著變。','For prioritization, I start with evidence for each proposal. For release notes, I check what actually shipped. Each task needs a different source of truth.')}</p>
   <details className="ai-fold" id="work-library">
    <summary><span>{t('八項工作，我怎麼和 AI 分工','How I divide eight tasks with AI')}<small>{t('產品規劃、數據分析、使用者回饋與團隊溝通','Planning, data analysis, user feedback and team communication')}</small></span><ChevronDown size={22} aria-hidden="true"/></summary>
   <div className="lab-box">
    <div className="ai10-nav">
     {groups.map(([label,ids])=><div key={ids[0]} role="group" aria-label={label}>
      <strong>{label}</strong>
      <div>{ids.map(i=><button id={'ai-task-pick-'+i} aria-pressed={task===i} type="button" key={i} aria-controls="ai-task" onClick={()=>choose(i)}>{topics[i][0]}</button>)}</div>
     </div>)}
    </div>
    <div id="ai-task" aria-live="polite" aria-atomic="true" className="ai10-task">
     <h3 id="ai-question">{current[1]}</h3>
     <dl>{labels.map((label,i)=><div key={i}><dt>{label}</dt><dd id={'ai-step-'+i}>{current[i+2]}</dd></div>)}</dl>
    </div>
   </div>
   </details>
  </section>
  <section id="boundaries" className="frame lab8 ai10-work">
   <div className="over">05 / Responsibility</div>
   <h2>{t('留給我和團隊的三個決定','Three decisions my team and I own')}</h2>
   <ul className="ai10-list">
    <li><b>{t('先做什麼','Priorities')}</b>{t('AI 可以列出選項。我會說明影響誰、為什麼現在要做，再和團隊依證據、成本及可用人力決定順序。','AI can lay out options. I explain who is affected and why timing matters. The team and I weigh evidence, cost and capacity before deciding what to do first.')}</li>
    <li><b>{t('做到哪裡','Scope')}</b>{t('我和設計、工程確認這一版的範圍與驗收標準。交付後有變更，我保留原文，補上改動原因和受影響的條件，再核對大家手上的版本。','I agree on scope and acceptance criteria with design and engineering. After handoff, I preserve the original, record why a change was made and which criteria it affects, then reconcile our copies.')}</li>
    <li><b>{t('上線後看什麼','Measurement')}</b>{t('我定義指標、觀察期間，並在上線後分析結果。工程負責確認事件有正確記錄和傳送。AI 協助整理資料，數字能支持哪些結論由我判斷。','I define metrics and the observation window, then analyze the release. Engineering verifies event logging and delivery. AI helps organize the data. I decide which conclusions the evidence supports.')}</li>
   </ul>
    <aside className="time-estimate"><b>{t('約 3 天 → 約 1 天','~3 days → ~1 day')}</b><p>{t('這是我製作一份中型工單的個人估時。前後都包含需求分析、撰寫與人工檢查，導入後還會附上流程圖和互動原型。','My estimate for preparing a medium-sized ticket. Both times include analysis, writing and manual review. The later version also includes a flow and prototype.')}</p></aside>
   <a className="read-specific" href={en?'/en/#projects':'/#projects'}>{t('對照活動通行碼的規格、流程圖與原型','Compare the event pass spec, flow and prototype')} ↗</a>
  </section>
 </>
}

function Revisions({t}){
 const [issue,select]=useState(0)
 const problems=[
  [t('需求範圍','Scope'),
   t('初稿把沒討論過的功能也寫進去了','The draft added features we never agreed on'),
   t('我只說要改善一段流程，初稿卻補上新的限制，讀起來像團隊已經決定。','I described a change to a flow. The draft added restrictions and presented them as settled decisions.'),
   t('我把產出拆成兩步。先列出這版要做、不做和待確認的項目，確認範圍後才寫詳細規格。','I split drafting into two steps. I first list what is in scope, out of scope and undecided. I confirm that list before asking for a detailed spec.'),
   t('我逐條比對原始需求與最新決議。找不到依據的條件就退回待確認，工程還沒確認的 API 也一樣。','I check each condition against the request and latest decisions. Unsupported conditions and unconfirmed APIs go back on the open list.')],
  [t('操作流程','User flow'),
   t('文件寫得完整，使用者還是可能走不下去','A detailed flow can leave people stuck'),
   t('圖上列了驗收編號和成功結果，卻看不出使用者儲存失敗後能做什麼。','The diagram showed acceptance IDs and a successful outcome, but gave no way forward after a failed save.'),
   t('我把編號留在規格書。流程圖改用畫面上看得到的動作和結果，補上取消、失敗和重試的去向。','I keep IDs in the spec. The flow now shows actions and visible results, including where cancel, failure and retry lead.'),
   t('我從每個入口走一次，檢查返回會到哪一頁、選擇是否保留，以及重試後能不能完成操作。','I try every entry point and check the return screen, retained choices and whether a retry completes the task.')],
  [t('文件一致性','Consistency'),
   t('同一個按鈕，三份交付物寫出不同結果','One button produced different outcomes across deliverables'),
   t('PRD 寫了要保留輸入，流程圖可能沒畫出來，原型按返回又把資料清空。','A PRD might require keeping input while the diagram omits it and the prototype clears it on Back.'),
   t('我先確認每個操作的預期結果，再用同一版 PRD 產出流程圖和原型。需求改動時，一起列出受影響的路徑和畫面。','I write down expected outcomes and use the same PRD version for the diagram and prototype. For each change I list affected paths and screens.'),
   t('我對著流程圖點原型，逐步對照驗收條件。三份都一致時，還要回查原始決議，避免一起沿用錯誤假設。','I click through the prototype alongside the diagram and check each step against acceptance criteria. Even when all three agree, I return to the original decision to catch shared assumptions.')],
  [t('資料正確性','Data quality'),
   t('報表排好了，資料卻可能來自不同日期','A finished report can mix dates'),
   t('從多張截圖彙整日報時，只要讀錯一天或一個數字，整張表的比較就失去依據。','One wrong date or misread value across several screenshots can undermine a daily comparison.'),
   t('我把日期比對和加總核對移到產出報表之前。任一項不符，流程就停下，列出有疑問的來源與欄位。','I moved date and total checks ahead of report generation. A mismatch stops the workflow and identifies the source and field to inspect.'),
   t('我回查原始截圖和統計口徑，修正後重新加總。數字一致，還要確認比較的是相同期間和單位。','I check the screenshots and metric definitions, then rerun the totals. I also confirm that the comparison uses matching periods and units.')],
  [t('規則更新','Rule changes'),
   t('改了一條規則，舊問題可能又出現','An update can bring back an old error'),
   t('例如初稿把數據追蹤交給團隊裡沒有的角色。只改那份工單，下次還可能遇到同樣的問題。','A draft assigned measurement to a role we did not have. Fixing one ticket left the next draft open to the same mistake.'),
   t('我把實際分工寫進規則。PM 定義指標、分析成效，工程驗證事件紀錄與傳輸。我再準備兩份範例，其中一份刻意把分工寫錯。','I specified that the PM defines metrics and analyzes results while engineering verifies logging and delivery. I kept a valid example and one with the wrong assignment.'),
   t('更新規則後，兩份都重跑。正確範例要能通過，錯誤範例要指出分工有誤。我還會換另一份需求，看規則能否用在不同情境。','I rerun both examples after each change. The valid one must pass and the bad assignment must be flagged. Then I try a different request to see if the rule holds.')]
 ]
 const selected=problems[issue]
 return <section className="frame lab8 ai10-work" id="revisions" tabIndex="-1">
  <div className="over">03 / Iteration</div>
  <h2>{t('AI 初稿裡的五種問題，我怎麼修正和驗證','Five problems I found in AI drafts and how I fixed them')}</h2>
  <p>{t('同一份需求交給 AI，規格、流程圖和原型可能各有一套理解。隨著工單反覆修改，我把常見的問題和同事的回饋寫進生成規則，也為每次修改留下檢查方法。','Given one brief, AI can produce a spec, flow and prototype that disagree. As I revised tickets, I turned repeated errors and feedback from colleagues into instructions, with a check for each change.')}</p>
  <div className="lab-box">
   <div className="ai10-options" role="group" aria-label={t('五個常見問題','Five recurring problems')}>
    {problems.map(([label],i)=><button key={i} type="button" id={'ai-issue-pick-'+i} aria-pressed={issue===i} aria-controls="ai-issue" onClick={()=>select(i)}>{label}</button>)}
   </div>
   <div id="ai-issue" aria-live="polite" aria-atomic="true" className="ai10-task">
    <h3 id="ai-issue-heading">{selected[1]}</h3>
    <ul className="ai10-list">{[t('發現的問題','Problem'),t('我怎麼改','What I changed'),t('怎麼驗證','How I check')].map((label,i)=><li key={i}><b>{label}</b><span id={'ai-fix-'+i}>{selected[i+2]}</span></li>)}</ul>
   </div>
  </div>
 </section>
}

export default function Workflow(){
 const en=useEnglish()
 const note=workflowInfo(en)
 const phrases=en?[note.title]:note.title.split(/(?<=，)/u)
 const date=new Intl.DateTimeFormat(en?'en-US':'zh-TW',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(note.date))
 const t=(zh,eng)=>en?eng:zh
 return <div id="landing" className="inside8 ai10" lang={en?'en':'zh-Hant'}>
  <Header page="workflow"/><main id="intro">
   <div className="welcome"><section className="frame workflow-head">
    <div><a className="back-samples" href={en?'/en/#projects':'/#projects'}><ArrowLeft size={17} aria-hidden="true"/>{t('文件範例','Document samples')}</a><div className="over">01 / AI workflow <time dateTime={note.date}>{en?date:date.replace(/([年月])/gu,' $1 ').replace('日',' 日')}</time></div>
    <h1>{phrases.map((part,i)=><span className="ai-title-part" key={part}>{part}{i===phrases.length-1&&<span>.</span>}</span>)}</h1>
    <p className="wn-summary">{note.summary}</p>
      <p>{t("在 1111 人力銀行，主管提供了共用的工單架構。我主動提議做兩套工具，分別用 AI 產出流程圖和互動原型。我設計生成規則與輸出格式，也分享給其他產品經理參考。","At 1111 Job Bank, my manager provided a common format for product tickets. I proposed two AI tools to generate user flows and interactive prototypes. I designed the instructions and output formats and shared them with other product managers.")}</p>
    <div className="ai10-links"><a className="read-specific" href="#pass-case">{t('看通行碼案例','Explore the event pass')} ↓</a><a className="read-specific" href="#revisions">{t('看五種問題與修正方式','See five fixes')} ↓</a></div></div>
   </section></div>
   <Review/>
  </main><Footer/>
 </div>
}
