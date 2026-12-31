import { createElement } from "react"
import { BookOpenText, BriefcaseBusiness, GraduationCap, History, ArrowRight } from 'lucide-react'
import { useEnglish } from './language.js'

const audiences = [
  [BriefcaseBusiness, '暑期打工', '開學前能排哪些班？', '在「兼差打工」先選職類、略過地點，看過班別再縮小範圍。', 'Summer work', 'Which shifts fit before term starts?', 'Browse by job category first, then narrow the location after checking shifts.'],
  [GraduationCap, '畢業求職', '同一段專題經驗，應徵不同工作該怎麼寫？', '帶入選好的履歷，讓求職者從收藏挑選健檢目標。', 'Graduation', 'Which parts of a project matter for this job?', 'Carry over the résumé and let applicants review it against a saved job.'],
  [History, '重新求職', '上次投遞後，履歷還少了哪些經歷？', '提醒回到平台的求職者檢查舊資料，仍可直接應徵。', 'Returning applicants', 'What has changed since the last application?', 'Flag outdated résumés while keeping the option to apply immediately.']
]

export function Priorities() {
  const en=useEnglish()
  const t=(zh,eng)=>en?eng:zh
  return <section id="job-priorities">
    <div className="eyebrow"><span className="idx">02</span>Priorities</div>
    <div>
      <h2>{t('暑期求職旺季，從找工作到準備履歷','Summer priorities from search to application')}</h2>
      <p>{t('在 1111 規劃暑期版本時，我比較了前一年七、八月的職缺瀏覽、點擊和投遞資料，再依求職者當下要完成的事，整理出三種不同的需求。','For the summer plan at 1111, I compared job views, clicks and completed applications from the previous July and August. I grouped the work around three tasks people came to the app to do.')}</p>
      <div className="jp-needs" role="list" aria-label={t('求職情境、問題與對應設計','Job search needs and design decisions')}>
        {audiences.map(([Icon,zh,q,a,eng,ask,answer])=>
          <div key={eng} role="listitem">
            <span>{createElement(Icon,{"aria-hidden":true,size:20,strokeWidth:1.75})}{t(zh,eng)}</span>
            <div><strong>{t(q,ask)}</strong><span>{t(a,answer)}</span></div>
          </div>)}
      </div>
      <p>{t('AI 履歷健檢入口改版列為 P1。當時已有能對照職缺提供修改建議的服務，求職者卻得先重選履歷、重新搜尋收藏過的工作。我把改版範圍集中在「我的履歷」，讓準備投遞的人能直接用手上的資料開始健檢。','The AI review entry redesign was a P1 priority. The service already offered feedback for a specific job, yet people had to pick the same résumé and look up a saved job again. I focused on My Résumés so applicants could start with what they had already selected.')}</p>
      <a className="jp-deep" href={en?'/en/notes/summer/':'/notes/summer/'}>
        <BookOpenText aria-hidden="true" size={22}/><span><small>{t('工作筆記 03　／　產品策略','Work note 03 · Product strategy')}</small>
        {t('看我如何用投遞數據安排暑期開發順序','How application data informed my summer priorities')}</span>
        <ArrowRight size={22} aria-hidden="true"/>
      </a>
    </div>
  </section>
}

export function ResumeValue() {
  const en=useEnglish()
  const t=(zh,eng)=>en?eng:zh
  return <figure className="jp-value">
    <figcaption>{t('履歷內容更新後，求職者和企業各能多看見什麼？','How a current résumé can help both sides')}</figcaption>
    <div className="jp-path">
      <div><span>{t('求職者補上近期經歷','New information')}</span><strong>{t('研究專案、實習與新技能','Projects, internships and new skills')}</strong></div>
      <ol>
        <li><strong>{t('求職者','Job seekers')}</strong>{t('履歷能呈現最近做過的工作，推薦職缺也有較新的資料可參考。','Their latest work is visible and job recommendations can use fresher information.')}</li>
        <li><strong>{t('企業招募人員','Recruiters')}</strong>{t('搜尋人才時，能從近期專案和技能判斷是否值得邀約。','Recent work helps recruiters decide whom to invite for an interview.')}</li>
      </ol>
    </div>
    <div className="jp-hyp"><b>{t('長期商業假設','Long-term business hypothesis')}</b>{t('企業持續找到合適且願意回覆的人選，可能更願意訂閱或續訂求才服務。','Finding relevant candidates who respond may give employers a reason to subscribe or renew.')}</div>
  </figure>
}

export function FollowThrough() {
  const en=useEnglish()
  const t=(zh,eng)=>en?eng:zh
  return <div className="review-plan" id="job-follow-up">
    <h3>{t('從健檢到投遞，求職者接著做了什麼？','What did applicants do after the review?')}</h3>
    <p>{t('健檢和提醒都可能促使求職者修改履歷。我規劃分開觀察兩種行為，另外標記兩者都用過的人。以下以七天為例，說明後續的追蹤方式。','I would track report viewers and reminder viewers separately and flag people who see both. The examples below use a proposed seven-day window.')}</p>
    <dl>
      <div><dt>{t('健檢後修改與投遞','Edits and applications')}</dt><dd>{t('以看過報告的求職者為分母，分別計算七天內修改該份履歷、投遞該目標職缺的人數比例。兩種行為分開計算，同一人各算一次。','Of people who viewed a report, measure the share who edited that résumé within seven days and the share who applied to that job. Count each person once per measure.')}</dd></div>
      <div><dt>{t('提醒後履歷更新率','Updates after a reminder')}</dt><dd>{t('看過提醒的人中，七天內有多少人修改並成功儲存履歷內容？只刷新日期不計入。','What share of reminder viewers saved a content change within seven days? Exclude date-only refreshes.')}</dd></div>
      <div><dt>{t('應徵完成率','Application completion')}</dt><dd>{t('在符合提醒條件的人中，比較顯示與未顯示提醒兩組，進入應徵流程後成功送出的比例。','Among eligible applicants, compare completion rates for those shown a reminder and a holdout group. Use people who started an application as the denominator.')}</dd></div>
    </dl>
    <div className="plan-action"><strong>{t('更新變多，投遞卻變少','More updates, fewer applications')}</strong>{t('先查求職者是不是跳到編輯頁後沒回來。若離開集中在這一步，可測試把提醒移到送出應徵後，再比較兩項指標。','Check whether people left to edit and never came back. If that explains the drop, test moving the reminder after submission and compare both measures again.')}</div>
    <details>
      <summary>{t('企業邀約與訂閱意願怎麼驗證','How to test the employer subscription hypothesis')}<span aria-hidden="true">＋</span></summary>
      <p>{t('先看企業發出的邀約有多少收到回覆，再按產業、職類和招募規模比較相近的企業。首次付費看試用企業轉訂閱的比例，續訂則以合約到期的企業為分母。兩者都會受價格與招募需求影響，無法單憑履歷更新率推算。','Start with the share of invitations that receive replies. Compare employers with similar sectors, roles and hiring volumes. Track trial-to-paid conversion separately from renewals among expiring accounts. Pricing and hiring demand affect both measures.')}</p>
    </details>
  </div>
}
