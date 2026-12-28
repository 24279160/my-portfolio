import storeJobStyles from '../styles/storejob8.css?inline'
import CaseIntro from '../CaseIntro.jsx'
import { useEnglish } from '../language.js'
import { CaseNav, ZoomImage } from '../Widgets.jsx'
import { JobChoice, ResumeReminder } from '../JobDemos.jsx'

export default function Job() {
  const en = useEnglish()
  const t = (zh, english) => en ? english : zh
  return (
<div id="reader" lang={en ? "en" : "zh-Hant"}>
<style>{storeJobStyles}</style>
<header className="bar wrap"><b>RH</b><span>{t("鄭人豪 / 1111 求職 App", "Ren Hao Zheng / 1111 Job App")}</span><a href={en?"/en/":"/"}>{t("回首頁 ↗", "Home ↗")}</a></header><CaseNav id="job"><a href="#overview">{t("概覽", "Overview")}</a><a href="#entry">{t("健檢入口", "Entry")}</a><a href="#target">{t("職缺改選", "Job selection")}</a><a href="#reminder">{t("更新提醒", "Reminders")}</a><a href="#delivery">{t("交付與驗收", "Delivery")}</a></CaseNav><main className="wrap">
<CaseIntro id="job" en={en} />

<section id="entry">
<div className="eyebrow"><span className="idx">02</span>Entry</div>
<div>
<h2>{t("沿用已選的履歷，把目標職缺留給求職者決定", "Carry the résumé forward and let applicants choose the job")}</h2>
<p>{t("求職者在「我的履歷」選好一份履歷，打開健檢後，內嵌網頁又請他選一次。我提出改用 App 原生視窗，直接帶入剛選的履歷。", "Applicants picked a résumé in My Résumés, only to be asked to pick it again on an embedded web page. I proposed a native dialog that carries the selection forward.")}</p>
<div className="flowbox" aria-label={t("從履歷列表啟動健檢的流程比較", "Comparing the review flow from My Résumés")}>
<div className="flowline"><strong>{t("原流程", "Before")}</strong><span>{t("點選履歷健檢", "Start AI review")}</span><i>→</i><del>{t("重選履歷", "Choose résumé again")}</del><i>→</i><span>{t("選擇目標", "Pick a target")}</span></div>
<div className="flowline active"><strong>{t("改版後", "After")}</strong><span>{t("點選履歷健檢", "Start AI review")}</span><i>→</i><span>{t("帶入履歷，選擇目標", "Use selected résumé and pick a target")}</span></div></div>
<ul className="sj-list">
  <li><b>{t("履歷可以沿用。", "Keep the résumé. ")}</b>{t("視窗直接顯示履歷名稱。發現選錯時，關閉視窗就能回到原本的列表重選。", "The dialog shows the résumé name. Closing it returns applicants to the same list to correct their selection.")}</li>
  <li><b>{t("健檢目標要重新確認。", "Confirm the target. ")}</b>{t("同一份履歷投產品經理和專案經理，想強調的經驗可能不同。因此我保留選擇職缺或職類的步驟。", "A product manager and a project manager might highlight different skills in the same résumé. I kept the choice of a specific job or job category.")}</li>
</ul>
<figure className="photoarea">
<div className="gallery app-pics"><ZoomImage src="/images/resume.webp" alt={t("1111 求職 App，AI 履歷健檢", "1111 job app preview of the AI résumé review")} width={460} height={995} /><ZoomImage src="/images/advice.webp" alt={t("1111 求職 App，履歷建議", "1111 job app preview of résumé suggestions")} width={460} height={995} /></div><figcaption>{t("1111 求職 App 的 AI 履歷健檢與修改建議。點圖放大。", "AI review and suggested résumé edits in the 1111 app. Select an image to enlarge it.")}</figcaption></figure></div></section>

<section id="target">
<div className="eyebrow"><span className="idx">03</span>Selection</div>
<div>
<h2>{t("從「我的收藏」選擇職缺，確認後才更換健檢目標", "Change the target only after confirmation")}</h2>
<p>{t("已經收藏過的職缺，為什麼還要再搜一次？我提議把「我的收藏」加進健檢流程。和設計師討論後，我們沿用原來的排序，只列出有效職缺。這裡只需選一筆，所以省下了資料夾和清單內搜尋。", "Why search again for a job you’ve already saved? I proposed adding saved jobs to the review flow. The designer and I kept the existing order and showed only active listings. With just one job to choose, we left out folders and search within the list.")}</p>
<p>{t("假設求職者已選好職缺 A，點了 B 又反悔。試試「取消改選」→「取消返回」→「模擬送出」，看看畫面與送出的職缺是否一致。", "Imagine accepting job A as the review target, tapping B and then changing your mind. Try “Cancel a change” → “Cancel” → “Simulate send”. Compare the target on screen with the job submitted.")}</p>
<JobChoice />
<p>{t("我把「暫選」和「已確認」分開寫進規格。只有按下「確認改選」，新職缺才會取代原本的健檢目標。", "I specified separate pending and confirmed choices. A new job only replaces the original target once the applicant selects “Confirm change”.")}</p></div></section>

<section id="reminder">
<div className="eyebrow"><span className="idx">04</span>Reminders</div>
<div>
<h2>{t("履歷更新提醒｜先完成應徵，稍後再更新", "Let people apply first and update later")}</h2>
<p>{t("履歷太久沒更新，企業很難判斷求職者目前的經歷與意向。我把提醒門檻訂為 365 天，分別規劃首頁、履歷列表和應徵流程的提醒時機與頻率。", "An old résumé can leave employers guessing about current experience and goals. I set a 365-day threshold and defined when and how often to remind people on the home screen, résumé list and application form.")}</p>
<ul className="sj-list">
  <li><b>{t("投遞時收到提醒。", "While applying. ")}</b>{t("求職者可以先完成應徵，稍後再更新履歷。", "Applicants can defer the update and finish applying.")}</li>
  <li><b>{t("同一帳號有兩份舊履歷。", "Two outdated résumés on one account. ")}</b>{t("試著更新其中一份，比較儲存失敗與成功後，三個入口的提醒和另一份履歷的日期有什麼變化。", "Try saving one of them. Compare all three reminders and the other résumé’s date after a failed save and a successful one.")}</li>
</ul>
<ResumeReminder />
<p>{t("我用 AI 協助製作這段流程的互動原型，再逐一對照規格。把「略過提醒」和「儲存失敗」都操作一次，就能和工程、QA 確認哪些狀態要保留，哪些該同步清除。", "I used AI to help prototype the reminder flow, then checked it against the specification. Walking through a skipped reminder and a failed save gave engineering, QA and me a concrete way to agree on what should persist across screens.")}</p>
<a className="sj-review" href={en?"/en/workflow/#review":"/workflow/#review"}>{t("看我怎麼驗證 AI 產出的規格與原型", "See how I check AI-assisted specs and prototypes")} <span aria-hidden="true">→</span></a></div></section>

<section id="delivery">
<div className="eyebrow"><span className="idx">05</span>Delivery</div>
<div>
<h2>{t("工程協作與驗收｜從畫面選擇核對到實際送出", "Engineering and QA | Check what people see against what the app sends")}</h2>
<dl className="results">
  <div><dt>{t("工程協作", "Implementation")}</dt><dd>{t("我和工程師盤點既有 API，確認可以沿用網頁版的健檢服務。App 團隊負責串接，這次無須新增後台欄位或 API。", "I reviewed the existing APIs with engineers. The app could reuse the web review service, so the app team integrated it without new backend fields or endpoints.")}</dd></div>
  <div><dt>{t("團隊分工", "Team roles")}</dt><dd>{t("我撰寫操作規格、例外處理與驗收條件，設計師完成介面，QA 依規格撰寫測試案例並執行測試。", "I wrote the interaction rules, exception handling and acceptance criteria. Designers created the interface, and QA wrote and ran the test cases.")}</dd></div>
  <div><dt>{t("健檢驗收", "Review checks")}</dt><dd><ul className="sj-list">
    <li>{t("已確認 A，暫選 B 後取消，畫面和送出的職缺都要維持 A。", "After confirming A, selecting B and cancelling, the screen and the submitted request must both show A.")}</li>
    <li>{t("若 B 在確認前下架，提示重新選擇。", "If B closes before confirmation, prompt for another choice.")}</li>
    <li>{t("連續點擊只啟動一次，避免重複扣次。啟動失敗時保留已選履歷與職缺，讓求職者重試。", "Repeated taps must use only one review credit. If startup fails, keep the selected résumé and job for a retry.")}</li>
  </ul></dd></div>
  <div><dt>{t("提醒驗收", "Reminder checks")}</dt><dd><ul className="sj-list">
    <li>{t("儲存成功後，同一帳號的三處提醒一起消失，另一份履歷的日期維持不變。", "A successful save clears the reminders across all three screens for that account. The other résumé keeps its original date.")}</li>
    <li>{t("儲存失敗，提醒與原本的履歷日期都要保留。", "A failed save leaves both the reminders and the original dates intact.")}</li>
  </ul></dd></div>
  <div><dt>{t("回歸檢查", "Regression tests")}</dt><dd>{t("這次只改「我的履歷」的健檢入口。我把主動應徵與應徵匣的既有入口列入回歸檢查，確認原有流程可以照常使用。", "Only the review entry point in My Résumés changed. I included the application flow and application inbox in regression checks to protect their existing behavior.")}</dd></div>
</dl>

</div></section></main>
<footer className="wrap subnav"><a href={en?"/en/#card-job":"/#card-job"}>{t("← 精選作品", "← Selected work")}</a><a href={en?"/en/#projects":"/#projects"}>{t("工作文件", "Work samples")}</a><a href={en?"/en/bus-plus/":"/bus-plus/"}>{t("下一篇 Bus+ →", "Next · Bus+ →")}</a></footer></div>
  )
}
