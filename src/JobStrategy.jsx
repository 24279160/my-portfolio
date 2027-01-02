import { JobAudienceTable } from './JobAudience.jsx'
import { useState } from 'react'
import { BookOpenText, ArrowRight, ChevronDown } from 'lucide-react'
import { useEnglish } from './language.js'

function SummerTimeline({en}) {
  const [selected, select] = useState(0)
  const t=(zh,eng)=>en?eng:zh
  const periods = [
    {
      date:t('7 月','July'), focus:t('短期打工','Temp jobs'),
      question:t('短期打工要先顯示哪些資訊？','Which details should students see first in a temporary job listing?'),
      reason:t('暑假只剩兩個月。學生就算找到喜歡的工作，班別寫得不清楚，也很難決定要不要投。','With only two months off, students need to know the hours before they can decide whether to apply.'),
      plan:t('七月先推薦短期、餐飲和工讀職缺。班別旁直接列出上下班時間，讓學生一眼看出能不能配合。','I proposed shortcuts to temporary roles, restaurant jobs and student work, with start and end times for each shift.')
    },
    {
      date:t('8 月上旬','Early Aug'), focus:t('畢業求職','First jobs'),
      question:t('畢業生等回覆時，我能怎麼協助下一次投遞？','How can we help graduates apply again while waiting for replies?'),
      reason:t('這時仍有學生在找短期打工，畢業生也開始投遞正職。我希望他們在等回覆時，可以從已投過的工作找出下一個機會。','Students still need temporary jobs as graduates apply for full-time work. I wanted graduates to be able to find their next opportunity from jobs they had already applied for.'),
      plan:t('保留短期打工，優先讓求職者從應徵紀錄找到相似職缺、再次投遞。也能用履歷健檢對照下一份職缺，調整履歷。','I proposed keeping temporary jobs visible and prioritizing similar openings in application history so people could apply again. Résumé reviews could help them tailor the next application.')
    },
    {
      date:t('8 月下旬','Late Aug'), focus:t('課後兼職','After class'),
      question:t('首頁的打工推薦什麼時候該換？','When should home screen recommendations change?'),
      reason:t('只剩一兩週就開學。學生現在找到的暑期工作，開學後可能沒辦法繼續做。','With just a week or two left, students may have to give up a summer job as soon as classes start.'),
      plan:t('把首頁的「暑假打工」換成「課後兼職」，讓學生先找下週就能開始、開學後也能接著排班的工作。','I proposed changing the home screen from summer jobs to after-class work, highlighting roles students could start next week and keep during term.')
    },
    {
      date:t('9 月','Sept'), focus:t('穩定排班','Steady shifts'),
      question:t('開學後，哪些班別值得優先推薦？','Which shifts should we recommend once classes start?'),
      reason:t('前一年八、九月的兼差打工職缺數相近。開學後，能不能配合每週的課表，比是不是暑期工作更重要。','The previous August and September had similar numbers of part-time listings. Once classes start, the weekly schedule matters more than a summer label.'),
      plan:t('延續兼職推薦，改以晚班、假日班和能固定排班的職缺為主，方便學生按課表挑選。','I proposed continuing part-time recommendations with an emphasis on evening, weekend and recurring shifts.')
    }
  ]
  return <figure id="job-trends" aria-labelledby="job-trend-caption">
    <figcaption id="job-trend-caption">
      <strong>{t('2026 暑期提案｜從放暑假到開學','Summer 2026 proposal · From break to the new term')}</strong>
      <span>{t('點選月份，看我建議優先處理哪些需求。','Select a period to see what I proposed and why.')}</span>
    </figcaption>
    <div className="jp-insight">
      <div className="jp-measures" role="group" aria-label={t('切換暑期提案時段','Choose a period')}>
        {periods.map(({date,focus},i)=>
          <button type="button" key={date} aria-pressed={i===selected} onClick={()=>select(i)} aria-controls="job-trend-detail">
            <span>{date}</span><i aria-hidden="true"/><strong>{focus}</strong>
          </button>
        )}
      </div>
      <div className="jp-panels" aria-live="polite" aria-atomic="true">
        {periods.map(({date,question,reason,plan},i)=>
          <dl key={date} className="jp-month" id={i===selected?'job-trend-detail':undefined} hidden={i!==selected}>
            <dt><span>{date}</span>{question}</dt>
            <dd>{reason}</dd>
            <dd><b>{t('我的提案','My proposal')}</b>{plan}</dd>
          </dl>
        )}
      </div>
    </div>
  </figure>
}

export function Priorities() {
  const en=useEnglish()
  const t=(zh,eng)=>en?eng:zh
  return <section id="job-priorities">
    <div className="eyebrow"><span className="idx">02</span>Priorities</div>
    <div>
      <h2>{t('從放暑假到開學，求職者的需求怎麼變？','How do job seekers’ needs change over the summer?')}</h2>
      <p>{t('規劃 2026 年暑期版本時，我和主管一起回顧前一年的 App 使用紀錄。七月的日均瀏覽和點擊高於五、六月的平均。到了八月，兩項數字都回落，成功送出應徵的次數降幅更大。','My manager and I reviewed the previous year’s app usage when planning the summer 2026 release. Daily views and clicks in July exceeded the May–June average. Both fell in August, and submitted applications fell more sharply.')}</p>
      <p>{t('我們討論後認為，暑期不同階段要分開看。我在六月的提案裡把七月的重點放在短期打工和班別資訊。八月上旬，我把畢業生求職時需要的履歷健檢與再次投遞列入規劃。接近開學時，則要讓學生看得出哪些工作能配合新課表。','We agreed that priorities should change over the summer. In June, I proposed highlighting temporary jobs and shift times in July, then helping graduates review their résumés and apply again in early August. As classes approached, students would need to spot jobs that fit their new schedules.')}</p>
      <SummerTimeline en={en}/>
      <details className="jp-source">
        <summary>{t('當時怎麼看待轉職意願？','What might have affected people’s willingness to change jobs?')}<ChevronDown size={18} aria-hidden="true"/></summary>
        <p>{t('我也考慮到景氣的不確定性和 AI 帶來的工作變化，可能讓部分在職者更謹慎地評估轉職。這是我當時對市場的觀察。從 App 整體的瀏覽、點擊和應徵總量，還無法判斷個別求職者減少投遞的原因。','I thought economic uncertainty and changes in the workplace due to AI might make some employees more cautious about switching jobs. This was my reading of the market. App-wide totals for views, clicks and applications can’t tell us why an individual applied less often.')}</p>
      </details>
      <JobAudienceTable en={en}/>
      <a className="jp-deep" href={en?'/en/notes/summer/':'/notes/summer/'}>
        <BookOpenText aria-hidden="true" size={22}/><span><small>{t('工作筆記 03　／　產品策略','Work note 03 · Product strategy')}</small>
        {t('求職需求正在改變，暑期版本應該優先開發哪些功能？','As job seekers’ needs change, what should we build first for summer?')}</span>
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
