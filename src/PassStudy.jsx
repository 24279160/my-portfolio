import {useState} from 'react'
import {ArrowRight,ChevronDown,FileText,Smartphone,Workflow} from 'lucide-react'
import {useEnglish} from './language.js'

const illustrations=[FileText,Workflow,Smartphone]
const targets=['sample-doc-0','sample-doc-1','pass-invite']

export default function PassStudy(){
 const [index,setIndex]=useState(0)
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 const home=en?'/en/#':'/#'
 const stages=[
  [t('需求規格','PRD'),
   t('AI 先把報名條件整理成初稿。我逐條核對哪些由 App 檢查、哪些需要等後端回覆。','AI drafts the registration rules. I check each one to decide what the app can verify locally and what requires a server response.'),
   t('輸入至少一個非空白字元就能送出。一般場次要檢查活動狀態與報名紀錄，邀請場次還要核對帳號是否受邀。','A single non-space character enables Submit. The server checks event status and past registrations. For a private event, it also checks the invitation list.'),
   t('對照需求規格','View the PRD')],
  [t('操作流程','User flow'),
   t('這次我自己畫出掃碼和手動輸入兩條路徑，再用 AI 核對圖上有沒有漏掉取消、失敗和重試的步驟。','I drew both the scanning and manual entry paths, then used AI to check the diagram for missing cancellation, failure and retry steps.'),
   t('掃碼後先回填通行碼，確認後才送出。帳號未受邀時，關閉提示應該留在輸入頁，方便修改通行碼。','Scanning fills in the code. The user still has to submit it. Dismissing an invitation warning should leave them on the same screen, free to edit the code.'),
   t('查看操作流程','View the user flow')],
  [t('互動原型','Prototype'),
   t('我把確認過的規則交給 AI 製作互動原型，再用同一個帳號連續試兩次，檢查上一次的錯誤會不會影響下一次報名。','AI builds a prototype from the agreed rules. I try two codes with the same account to check whether a failed attempt blocks the next one.'),
   t('先送出 DEMO-INVITE，關閉未受邀提示。接著選 DEMO-OPEN 再送出，確認能加入一般場次。','Submit DEMO-INVITE and dismiss the warning. Then select DEMO-OPEN and submit again. You should be able to join the public event.'),
   t('帶入測試碼試跑','Try both codes')]
 ]
 const changes=[
  [t('盤點現有做法','Check existing rules'),
   t('我先對照需求、舊版規格和現有畫面，找出彼此矛盾的地方。','I compare the request, the previous spec and the current screen for conflicting rules.'),
   t('舊版要求輸入七碼，新版取消了長度限制。沿用舊版的檢查方式，短碼就無法送出。','The old version required seven characters. Keeping that check would block short codes even though the new version allows them.')],
  [t('確認開發範圍','Agree on scope'),
   t('AI 把這次要改的項目和待確認的問題分開列。我核對範圍後，再決定哪些需求要拆成不同工單。','AI separates proposed changes from open questions. I review the scope and decide which changes need their own tickets.'),
   t('掃碼和手動輸入共用同一個欄位。兩條路徑一起改，後端沿用既有的驗證服務。','Scanning and typing share an input. Both paths change together and keep the existing verification service.')],
  [t('撰寫正式工單','Write the ticket'),
   t('範圍確認後，AI 依共用格式整理操作、例外與驗收條件。我再核對每項限制的依據。','Once scope is agreed, AI drafts the steps, exceptions and acceptance criteria in the shared format. I check the basis for each restriction.'),
   t('欄位空著或只有空白時停用「送出」。輸入其他字元就能送出，通行碼是否有效由後端判斷。','An empty field or spaces alone keep Submit disabled. Any other input can be sent to the server for validation.')],
  [t('追蹤變更','Check the impact'),
   t('我保留原本的決議，另記變更原因，再檢查流程圖、原型、API 回覆和驗收條件有沒有一起更新。','I keep the original decision, record why it changed and check the flow, prototype, API response and acceptance criteria against the revision.'),
   t('輸入 A-9 應該可以送出。示範資料裡沒有這場活動，因此送出後會看到「查無活動，請核對通行碼。」','A-9 should be accepted for submission. No demo event matches it, so the response should read “Event not found. Check the code.”')]
 ]
 function cycle(e,i){
  const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
  if(next===undefined)return
  e.preventDefault()
  setIndex(next)
  e.currentTarget.parentElement.children[next].focus()
 }
 return <section className="frame lab8 ai10-work pass-study" id="pass-case" tabIndex="-1">
  <div className="over">02 / {t('活動通行碼','Event pass')}</div>
  <h2>{t('輸入通行碼，就能加入活動嗎？','Does entering a code guarantee a place?')}</h2>
  <p>{t('在我離職後製作的「活動通行碼」模擬案例裡，按下「送出」才開始驗證。遇到限定邀請的場次，還得核對帳號有沒有受邀。下面可以切換三份文件，對照這條規則怎麼寫、怎麼驗證。','I adapted this example after leaving 1111. Submitting a code starts verification. For invitation-only events, the account also needs an invitation. Here’s how I checked that rule across three deliverables.')}</p>
  <div className="pass-stages" role="tablist" aria-label={t('對照三份交付內容','Compare deliverables')}>
   {stages.map(([title],i)=>{const Icon=illustrations[i];return <button type="button" role="tab" key={i} tabIndex={index===i?0:-1} id={'stage-'+i} aria-controls={'stage-content-'+i} aria-selected={index===i} onKeyDown={e=>cycle(e,i)} onClick={()=>setIndex(i)}><Icon size={19} aria-hidden="true"/>{title}</button>})}
  </div>
  {stages.map(([,how,check,label],i)=><div key={i} hidden={index!==i} role="tabpanel" className="pass-stage" tabIndex="0" id={'stage-content-'+i} aria-labelledby={'stage-'+i}>
    <dl><div><dt>{t('我和 AI 的分工','How we split the work')}</dt><dd>{how}</dd></div>
    <div><dt>{t('這一步要確認什麼','What I check')}</dt><dd>{check}</dd></div></dl>
    <a href={home+targets[i]}>{label}<ArrowRight size={18} aria-hidden="true"/></a>
   </div>)}
  <details id="ticket-skill" className="ai-fold"><summary><span>{t('我的 PRD 工單 Skill 怎麼運作？','How does my PRD writing skill work?')}<small>{t('需求盤點、範圍確認、正式工單、變更追蹤','Existing rules, scope, ticket writing and change tracking')}</small></span><ChevronDown size={22} aria-hidden="true"/></summary>
   <p>{t('我把寫工單時反覆要確認的事，整理成一套 AI 每次都能沿用的工作指引。拿通行碼來說，取消固定碼數限制後，原本的驗收條件還能沿用嗎？','I turned recurring checks into reusable instructions for AI. Consider a small change to the event pass. Once the length restriction is removed, which acceptance criteria need to change?')}</p>
   <ol>{changes.map(([title,how,example],i)=><li key={i}><span aria-hidden="true">0{i+1}</span><div><b>{title}</b><p>{how}</p><p className="change-note">{example}</p></div></li>)}</ol>
   <a href={home+'pass-short'}>{t('試試輸入短碼 A-9','Try the short code A-9')}<ArrowRight size={18} aria-hidden="true"/></a>
  </details>
 </section>
}
