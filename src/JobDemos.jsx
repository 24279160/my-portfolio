import { useEnglish } from './language.js'
import { useEffect, useRef, useState } from 'react'
import {
  BatteryFull, BellRing, Bookmark, BriefcaseBusiness, Check, ChevronRight,
  CircleCheck, FileText, RotateCcw, Signal, Sparkles, X,
} from 'lucide-react'

// Store both versions of a status so changing language never discards a selection.
const jobNames = [{ A: '產品經理', B: '專案經理' }, { A: 'Product Manager', B: 'Project Manager' }]
const resumeNames = [{ A: '產品企劃', B: '專案管理' }, { A: 'Product planning', B: 'Project management' }]
const jobName = (id, en = false) => id ? id + ' · ' + jobNames[en ? 1 : 0][id] : '—'

function useDemoCopy() {
  const en = useEnglish()
  const t = (zh, english) => en ? english : zh
  return {
    en, t,
    resumes: resumeNames[en ? 1 : 0],
    jobs: jobNames[en ? 1 : 0],
    jobLabel: id => jobName(id, en),
    entrances: en ? { home: 'Home', resume: 'Résumés', apply: 'Apply' }
      : { home: '首頁', resume: '履歷列表', apply: '應徵流程' },
  }
}

const initialJob = {
  screen: 'list', resume: null, chosen: null, pending: null, sent: null,
  expireOnConfirm: false, expired: false, failOnSend: false, failed: false,
  message: ['點任一份履歷的「AI 健檢」，看它如何帶入下一步。',
        'Tap AI review on either résumé and see which one carries over.'],
}

const initialReminder = {
  screen: 'apply', editing: null, saved: [], failed: false,
  message: ['試著略過提醒，或先到履歷列表更新一份履歷。',
        'Skip the reminder or update a résumé from your list.'],
}

// Keep keyboard focus in the phone when an action changes screens.
function useDemo(initial) {
  const [state, setState] = useState(initial)
  const root = useRef(null)
  const focusId = useRef(null)

  useEffect(() => {
    const id = focusId.current
    focusId.current = null
    if (id) root.current?.querySelector('#' + id)?.focus()
  }, [state])

  function step(event, changes, nextId) {
    focusId.current = event.detail === 0 ? nextId : null
    setState(previous => ({ ...previous, tone: '', ...changes }))
  }

  return [root, state, step]
}

function DemoFrame({ root, id, number, title, reset, name, state, children, details, note }) {
  const en = useEnglish()
  return (
    <div className="lab" ref={root} id={id} role="group" aria-label={title}>
      <div className="labtop">
        <h3><small>{number}</small>{title}</h3>
        <button type="button" className="reset" onClick={reset}>
          <RotateCcw size={15} aria-hidden="true" />{en ? 'Reset' : '重設情境'}
        </button>
      </div>
      <div className="sim-grid">
        <div className="sim-phone">
          <div className="sim-status" aria-hidden="true">
            9:41<span /><Signal size={15} /><BatteryFull size={19} />
          </div>
          <div className="sim-title">{name}</div>
          <div className="sim-body">
            <div className="sim-hint" role="status" aria-atomic="true" data-tone={state.tone}>
              {state.message[en ? 1 : 0]}
            </div>
            {children}
          </div>
        </div>
        <div className="sim-details">
          {details}
          <p className="sim-note">{note}</p>
        </div>
      </div>
    </div>
  )
}

function Readout({ rows }) {
  return (
    <dl className="sim-readout">
      {rows.map(([id, label, value]) => (
        <div key={id}><dt>{label}</dt><dd id={id}>{value}</dd></div>
      ))}
    </dl>
  )
}

function ResumeCards({ onChoose, saved, active }) {
  const {t, en, resumes} = useDemoCopy()
  const check = !saved
  return Object.entries(resumes).map(([id, title]) => {
    const updated = saved?.includes(id)
    const label = check ? t("AI 健檢", "AI review") : updated ? t("已更新", "Updated") : t("更新", "Update")
    return (
      <div className="sim-card" key={id}>
        <div className="sim-row">
          <b>{title}{t('履歷', ' résumé')}</b>
          <button type="button" className="sim-main" id={(check ? 'check' : 'edit') + id}
            disabled={updated} aria-label={title + t('履歷，',' résumé, ') + label} onClick={event => onChoose(event, id)}>
            {check && <Sparkles size={15} aria-hidden="true" />}{label}
          </button>
        </div>
        <small data-alert={active}>
          {check ? (id === 'A' ? t("數位產品開發・需求規劃", "Digital products and requirements") : t("跨部門協調・時程管理", "Coordination and scheduling"))
            : age(id, saved, en)}
        </small>
      </div>
    )
  })
}

export function JobChoice() {
  const {t, jobs, resumes, jobLabel} = useDemoCopy()
  const [root, state, step] = useDemo(initialJob)
  const { screen, resume, chosen, pending, sent, expired, expireOnConfirm, failOnSend, failed } = state
  const reset = event => step(event, initialJob, 'checkA')

  function start(event, id) {
    step(event, {
      screen: 'sheet', resume: id,
      message: ['已帶入這份履歷。從收藏選一筆職缺，作為健檢目標。',
        'Your résumé is selected. Choose a saved job for the review.'],
    }, 'favorites')
  }

  function choose(event) {
    step(event, {
      screen: 'favorites', pending: null, failed: false,
      message: [chosen ? '目前目標為 ' + jobName(chosen) + '。確認後才會變更。' : '選一筆職缺，再按「確認選擇」。',
        chosen ? 'Current job is ' + jobName(chosen, true) + '. Confirm to change it.' : 'Pick a job and choose Confirm.'],
    }, expired || chosen !== 'A' ? 'pickA' : 'pickB')
  }

  function pick(event, id) {
    step(event, {
      pending: id,
      message: ['暫選 ' + jobName(id) + '。' + (chosen ? '取消會保留 ' + jobName(chosen) + '。' : '確認後就能啟動健檢。'),
        'Selected ' + jobName(id, true) + '. ' + (chosen ? 'Cancel to keep ' + jobName(chosen, true) + '.' : 'Confirm to start the review.')],
    }, 'commit')
  }

  function cancel(event) {
    step(event, {
      screen: 'sheet', pending: null, expireOnConfirm: false,
      message: [chosen ? '已取消改選，保留 ' + jobName(chosen) + '。試著送出核對。' : '尚未選擇職缺。可重新開啟收藏。',
        chosen ? 'Change canceled. Send to check that ' + jobName(chosen, true) + ' was kept.' : 'No job selected. Open saved jobs to pick one.'],
    }, chosen ? 'send' : 'favorites')
  }

  function confirm(event) {
    if (!pending) return
    if (expireOnConfirm && pending === 'B') {
      step(event, {
        pending: null, expired: true, expireOnConfirm: false, tone: 'warn',
        message: ['職缺 B 已下架。請重新選擇，或取消返回原目標 A。',
        'Job B has closed. Select another job or cancel to keep A.'],
      }, 'pickA')
      return
    }
    step(event, {
      screen: 'sheet', chosen: pending, pending: null, expireOnConfirm: false,
      message: ['已確認 ' + jobName(pending) + '。可改選職缺或模擬送出。',
        'Confirmed ' + jobName(pending, true) + '. Change jobs or simulate sending.'],
    }, 'send')
  }

  function send(event) {
    if (!chosen || sent || screen !== 'sheet') return
    if (failOnSend) {
      step(event, {
        failed: true, failOnSend: false, tone: 'warn',
        message: ['健檢啟動失敗，已保留履歷和職缺。可直接重試。',
        'Couldn’t start the review. Both selections are saved. Try again.'],
      }, 'send')
      return
    }
    step(event, {
      screen: 'result', sent: chosen, failed: false, tone: 'done',
      message: ['模擬送出成功。送出的職缺與畫面上確認的目標一致。',
        'Sent in this demo. The submitted job matches the confirmed job.'],
    }, 'again')
  }

  // Shortcuts load an example transition, never a real saved job or résumé.
  function example(event, scenario) {
    const retry = scenario === 'retry'
    const expire = scenario === 'expire'
    step(event, {
      ...initialJob, resume: resume || 'A', chosen: retry && chosen ? chosen : 'A',
      screen: retry ? 'sheet' : 'favorites', pending: retry ? null : 'B',
      expireOnConfirm: expire, failOnSend: retry,
      message: retry ? ['這次會模擬啟動失敗。按「模擬送出」，再試一次。',
        'This attempt will fail. Choose Simulate send, then retry.']
        : expire ? ['暫選的 B 剛下架。按「確認改選」檢查失效處理。',
        'Job B just closed. Choose Confirm change to see what happens.']
        : ['已確認 A、暫選 B。按「取消返回」，再送出核對。',
        'A is confirmed and B is tentative. Cancel, then send to check the result.'],
    }, retry ? 'send' : expire ? 'commit' : 'back')
    if (event.detail) root.current.querySelector('.sim-phone').scrollIntoView({ block: 'nearest' })
  }

  const details = <>
    <strong>{t("健檢目標核對", "Check your review target")}</strong>
    <Readout rows={[
      ['jobResume', t("帶入履歷", "Résumé"), resumes[resume] || '—'],
      ['pending', t("收藏暫選", "Tentative"), jobLabel(pending)],
      ['active', t("畫面已確認", "Confirmed"), jobLabel(chosen)],
      ['sent', t("模擬送出", "Sent"), jobLabel(sent)],
    ]} />
    <strong>{t("直接試一個情境", "Try a scenario")}</strong>
    <div className="sim-examples">
      <button type="button" id="change" onClick={event => example(event, 'change')}>{t("取消改選", "Cancel a change")}</button>
      <button type="button" id="expire" onClick={event => example(event, 'expire')}>{t("職缺失效", "Job closed")}</button>
      <button type="button" id="retry" onClick={event => example(event, 'retry')}>{t("啟動失敗", "Review failed")}</button>
    </div>
  </>

  return (
    <DemoFrame root={root} id="interactive" number="01" title={t("試用 AI 履歷健檢", "Try an AI résumé review")} reset={reset}
      state={state} name={{ list: t("我的履歷", "My résumés"), sheet: t("AI 履歷健檢", "AI résumé review"), favorites: t("我的收藏", "Saved jobs"), result: t("健檢已啟動", "Review started") }[screen]}
      details={details} note={t("依原型改寫，資料為虛構。僅模擬送出目標，未連接健檢服務。", "This prototype uses fictional data. Sending only simulates a review request.")}>
      {screen === 'list' && <ResumeCards onChoose={start} />}
      {screen === 'sheet' && (
        <div className="sim-sheet">
          <div className="sim-row">
            <small>{t("使用這份履歷", "Selected résumé")}</small>
            <button type="button" id="closeCheck" className="sim-close" aria-label={t("關閉並重選履歷", "Close and choose another résumé")} onClick={reset}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <b className="sim-inline"><FileText size={18} aria-hidden="true" />{resumes[resume]}{t('履歷', ' résumé')}</b>
          <button type="button" className="sim-choice" id="favorites" onClick={choose}>
            <Bookmark size={18} aria-hidden="true" />
            <span>{chosen ? jobLabel(chosen) : t("從我的收藏選擇", "Choose a saved job")}{chosen && <small>{t("改選職缺", "Change job")}</small>}</span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
          <button type="button" id="send" className="sim-main" disabled={!chosen} onClick={send}>
            {failed ? t("重新啟動健檢", "Retry review") : t("模擬送出", "Simulate send")}
          </button>
        </div>
      )}
      {screen === 'favorites' && <>
        {Object.entries(jobs).map(([id, title]) => {
          const invalid = id === 'B' && expired
          return (
            <button key={id} type="button" className="sim-choice" id={'pick' + id}
              aria-pressed={pending === id} disabled={invalid} onClick={event => pick(event, id)}>
              <b className="sim-token">{id}</b>
              <span>{title}<small>{invalid ? t("已下架", "Closed") : chosen === id ? t("原本的目標", "Current target") : id === 'A' ? t("星橋科技", "Starbridge Tech") : t("拾光設計", "Daylight Design")}</small></span>
              {pending === id && <Check size={18} aria-hidden="true" />}
            </button>
          )
        })}
        <div className="sim-actions">
          <button type="button" id="back" onClick={cancel}>{t("取消返回", "Cancel")}</button>
          <button type="button" id="commit" className="sim-main" disabled={!pending} onClick={confirm}>
            {chosen ? t("確認改選", "Confirm change") : t("確認選擇", "Confirm")}
          </button>
        </div>
      </>}
      {screen === 'result' && <>
        <div className="sim-card sim-result">
          <CircleCheck size={32} aria-hidden="true" />
          <b>{resumes[resume]}{t('履歷', ' résumé')}</b>
          <span>{t('送出目標', 'Sent job')}&emsp;{jobLabel(sent)}</span>
        </div>
        <button type="button" id="again" onClick={reset}>{t("再試一次", "Try again")}</button>
      </>}
    </DemoFrame>
  )
}

function age(id, saved, en) {
  if (saved.includes(id)) return en ? 'Updated today' : '今日已更新'
  return (id === 'A' ? '420' : '390') + (en ? ' days ago' : ' 天未更新')
}

export function ResumeReminder() {
  const {t, en, entrances, resumes} = useDemoCopy()
  const [root, state, step] = useDemo(initialReminder)
  const { screen, editing, saved, failed } = state
  const active = !saved.length
  const reset = event => step(event, initialReminder, 'later')

  function open(event, page) {
    const message = {
      home: ['從首頁提醒前往履歷列表，就能挑選要更新的履歷。',
        'Open your résumé list from the home reminder. Choose one to update.'],
      resume: ['兩份履歷都超過 365 天。選一份更新，再看三處提醒。',
        'Both résumés are over 365 days old. Update one, then check all three reminders.'],
      apply: initialReminder.message,
    }
    step(event, {
      screen: page, editing: null, failed: false,
      message: active ? message[page] : ['這個帳號已有近期更新的履歷，三個入口都不再提醒。',
        'One résumé was recently updated. All three reminders are off.'],
    }, 'page-' + page)
  }

  function edit(event, id) {
    step(event, {
      screen: 'edit', editing: id,
      message: ['已填入一筆示範經歷。試著儲存，或模擬一次失敗。',
        'A sample work entry is ready. Save it or simulate a failure.'],
    }, 'success')
  }

  function failure(event) {
    step(event, {
      failed: true, tone: 'warn',
      message: ['儲存失敗。履歷日期與提醒狀態都沒有改變，請再試一次。',
        'Save failed. Both dates and reminders are unchanged. Try again.'],
    }, 'success')
  }

  function success(event) {
    step(event, {
      screen: 'resume', saved: [...saved, editing], editing: null, failed: false, tone: 'done',
      message: [resumeNames[0][editing] + '履歷已更新。' + (active ? '另一份日期不變，三處提醒一起取消。' : '兩份履歷今天都已更新。'),
        resumeNames[1][editing] + ' updated. ' + (active ? 'The other date stayed the same. All reminders cleared.' : 'Both résumés were updated today.')],
    }, 'page-home')
  }

  function proceed(event) {
    step(event, {
      screen: 'proceed', tone: 'done',
      message: [active ? '已略過這次提醒，仍可繼續應徵。兩份履歷的日期不變。' : '已進入應徵確認，沒有顯示更新提醒。',
        active ? 'Reminder skipped. You can still apply. Both résumé dates are unchanged.' : 'Ready to apply. No reminder appeared.'],
    }, 'editLater')
  }

  const details = <>
    <strong>{t("帳號提醒狀態", "Account reminders")}</strong>
    <Readout rows={Object.entries(entrances).map(([id, label]) => [id, label, active ? t("符合提醒條件", "Eligible") : t("已取消", "Cleared")])} />
    <strong>{t("履歷更新時間", "Last updated")}</strong>
    <Readout rows={Object.entries(resumes).map(([id, label]) => ['state' + id, label, age(id, saved, en)])} />
  </>
  const page = screen === 'edit' ? 'resume' : screen === 'proceed' ? 'apply' : screen
  const list = event => open(event, 'resume')

  return (
    <DemoFrame root={root} id="interactive2" number="02" title={t("試用履歷更新提醒", "Try update reminders")} reset={reset}
      state={state} name={{ ...entrances, edit: t("編輯履歷", "Edit résumé"), proceed: t("應徵確認", "Confirm application") }[screen]}
      details={details} note={t("依原型改寫，資料為虛構。各入口的提醒頻率不同，這裡只比較提醒條件，不會儲存履歷或送出應徵。", "This prototype uses sample data. Reminder frequency varies by screen. The demo only compares eligibility and never saves or submits your information.")}>
      <div className="sim-tabs" role="group" aria-label={t("切換求職 App 入口", "Switch app screens")}>
        {Object.entries(entrances).map(([id, label]) => (
          <button key={id} id={'page-' + id} type="button" aria-pressed={page === id}
            onClick={event => open(event, id)}>{id === 'apply' ? t("應徵", "Apply") : label}</button>
        ))}
      </div>
      {screen === 'home' && (
        <div className="sim-card sim-summary">
          <b className="sim-inline">
            {active ? <BellRing size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}
            {active ? t("履歷超過一年沒更新", "Your résumés are over a year old") : t("我的履歷", "My résumés")}
          </b>
          <span>{active ? t("補上最近的經歷，讓企業認識現在的你。", "Add recent experience so employers know what you do now.") : t("共有兩份履歷，最近一次更新在今天。", "Two résumés. Last update today.")}</span>
          <button type="button" className="sim-main" id="fromHome" onClick={list}>{t("查看履歷", "View résumés")}</button>
        </div>
      )}
      {screen === 'resume' && <ResumeCards onChoose={edit} saved={saved} active={active} />}
      {screen === 'edit' && (
        <div className="sim-card sim-summary">
          <b>{resumes[editing]}{t('履歷', ' résumé')}</b>
          <small>{t("新增工作經歷", "New work experience")}</small>
          <span>{editing === 'A' ? t("規劃會員中心的註冊流程", "Designed the registration flow for new members") : t("協調網站改版上線時程", "Coordinated the website release schedule")}</span>
          <button type="button" id="success" className="sim-main" onClick={success}>
            {failed ? t("重試儲存", "Retry save") : t("儲存更新", "Save update")}
          </button>
          <button type="button" id="failure" onClick={failure}>{t("模擬儲存失敗", "Simulate a failed save")}</button>
        </div>
      )}
      {(screen === 'apply' || screen === 'proceed') && (
        <div className="sim-card sim-summary">
          <b className="sim-inline"><BriefcaseBusiness size={18} aria-hidden="true" />{t("產品經理 · 星橋科技", "Product Manager · Starbridge Tech")}</b>
          <span>{t("使用產品企劃履歷", "Using the product planning résumé")}</span>
          {screen === 'apply' ? <>
            {active && <small data-alert="true">{t("這份履歷已經 420 天未更新", "Last updated 420 days ago")}</small>}
            {active && <button type="button" className="sim-main" id="fromApply" onClick={list}>{t("先更新履歷", "Update résumé first")}</button>}
            <button type="button" id="later" onClick={proceed}>{active ? t("略過，先應徵", "Skip and apply") : t("繼續應徵", "Continue applying")}</button>
          </> : <button type="button" id="editLater" className="sim-main" onClick={list}>{t("回履歷列表", "Back to résumés")}</button>}
        </div>
      )}
    </DemoFrame>
  )
}
