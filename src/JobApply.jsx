import { useId, useRef, useState } from 'react'
import { ChevronLeft, Eye, Pencil, TriangleAlert, X } from 'lucide-react'

const CV = {
  A: ['產品企劃履歷', 'Product planning résumé'],
  B: ['專案管理履歷', 'Project management résumé'],
}
const TEMPLATES = [
  ['系統範本', 'Default', '您好，我叫陳小安，近日得知貴公司正在徵求產品經理，誠懇期盼能有機會參與面試，謝謝。',
    'Hello, I’m An Chen. I’m applying for the Product Manager position and would appreciate the opportunity to interview. Thank you.'],
  ['自訂範本1', 'Custom 1', '您好，我是陳小安。我曾規劃求職 App 的履歷流程，想和您分享我如何透過使用者回饋改善產品體驗。',
    'Hello, I’m An Chen. I planned résumé flows for a job app and would love to share how I used feedback to improve the product.'],
  ['自訂範本2', 'Custom 2', '您好，我是陳小安。過去我和設計、工程及測試團隊合作，負責需求確認與版本交付。期待有機會與您面談。',
    'Hello, I’m An Chen. I worked with design, engineering and QA on requirements and releases. I look forward to discussing the role.'],
  ['自訂範本3', 'Custom 3', '您好，我是陳小安，想應徵星橋科技的產品經理職缺。隨信附上我的履歷，謝謝您撥空閱讀。',
    'Hello, I’m An Chen. I’m interested in the Product Manager role at Starbridge. Please find my résumé attached. Thank you for your time.'],
]

export function JobApply({
  en, getExperience, onBack, onEdit, onSend, selected, onSelect, letters, setLetters,
  showNotice, onDismiss, notify, setNotify,
}) {
  const t = (zh, english) => en ? english : zh
  const lang = en ? 1 : 0
  const [preview, setPreview] = useState(null)
  const buttonRef = useRef(null)
  const uid = useId()
  const tab = letters.active ?? 0
  const draftKey = `${lang}-${tab}`
  const text = letters[draftKey] ?? TEMPLATES[tab][2 + lang]
  function saveText(value) {
    setLetters(prev => ({ ...prev, [draftKey]: value }))
  }
  function pickTab(event, index) {
    const row = event.currentTarget.parentElement
    const item = event.currentTarget
    row.scrollLeft = item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2
    setLetters(prev => ({ ...prev, active: index }))
  }
  function closePreview() {
    setPreview(null)
    requestAnimationFrame(() => buttonRef.current?.focus({ preventScroll: true }))
  }

  return <div className="jpa" lang={en ? 'en' : 'zh-Hant'} onKeyDown={event => {
    if (preview && event.key === 'Escape') { event.stopPropagation(); closePreview() }
  }}>
    <div className="jpa-head">
      <button className="jpa-back" type="button" onClick={preview ? closePreview : onBack}
        aria-label={preview ? t('回到應徵', 'Back to application') : t('返回', 'Back')}>
        <ChevronLeft aria-hidden="true" strokeWidth={2.6}/>
      </button>
      {preview ? t('履歷預覽', 'Résumé preview') : t('我要應徵', 'Apply for job')}
    </div>
    {preview && <div className="jpa-scroll jpa-preview">
      <div className="jpa-job">
        <strong>{CV[preview][lang]}</strong>
        <div>{t('陳小安', 'An Chen')}</div>
        <div>{t('希望職務', 'Target role')}&emsp;{preview === 'A' ? t('產品經理', 'Product Manager') : t('專案經理', 'Project Manager')}</div>
      </div>
      <div className="jpa-label">{t('工作經歷', 'Experience')}</div>
      <div className="jpa-experience">{getExperience(preview)||t('尚未填寫工作經歷','No experience listed')}</div>
      <button className="jpa-send" type="button" autoFocus onClick={closePreview}>
        {t('回到應徵', 'Back to application')}
      </button>
    </div>}
    <div className="jpa-scroll" hidden={!!preview}>
      <div className="jpa-job-section">
        {t('應徵職務，共 1 筆', 'Applying for 1 position')}
        <div className="jpa-job">
          <strong>{t('產品經理', 'Product Manager')}</strong>
          <div>{t('星橋科技', 'Starbridge')}</div>
          <div className="jpa-meta">
            {t('台北市內湖區', 'Neihu, Taipei')}<span>{t('月薪 4.5 萬元以上', 'NT$45,000+ / month')}</span>
          </div>
        </div>
      </div>
      <div className="jpa-resumes" role="radiogroup" aria-labelledby={uid + '-resumes'}>
        <div className="jpa-label" id={uid + '-resumes'}>{t('選擇履歷', 'Select résumé')}</div>
        {Object.entries(CV).map(([id, names]) => <div className="jpa-row" key={id}>
          <label><input type="radio" name={uid} checked={selected === id} onChange={() => onSelect(id)}/>
            {names[lang]}</label>
          <button type="button" aria-label={t('預覽', 'Preview ') + names[lang]} onClick={e => {
            buttonRef.current = e.currentTarget
            setPreview(id)
          }}><Eye aria-hidden="true"/></button>
          <button type="button" aria-label={t('編輯', 'Edit ') + names[lang]} onClick={() => onEdit(id)}>
            <Pencil aria-hidden="true"/>
          </button>
        </div>)}
      </div>
      <div className="jpa-letter">
        <div className="jpa-label">
          {t('選擇推薦信', 'Choose cover letter')}
          <button type="button" className="jpa-reset" onClick={() => saveText(TEMPLATES[tab][2 + lang])}>
            {t('還原預設', 'Reset')}
          </button>
        </div>
        <div className="jpa-tabs">
          {TEMPLATES.map((item, index) => <button type="button" key={index}
            aria-pressed={tab === index} onClick={e => pickTab(e, index)}>{item[lang]}</button>)}
        </div>
        {!tab && showNotice && <div className="jpa-tip">
          <TriangleAlert fill="#f59b24" color="white" aria-hidden="true"/>
          <span>{t('如需保留本次編輯的推薦函，請使用「自訂範本」。', 'Use a custom template to keep your changes.')}</span>
          <button type="button" aria-label={t('關閉推薦信提示', 'Dismiss cover letter tip')} onClick={onDismiss}>
            <X aria-hidden="true"/>
          </button>
        </div>}
        <div className="jpa-message">
          <div className="jpa-label">
            <label htmlFor={uid + '-letter'}>{t('信件內容', 'Message')}</label>
            <span className="jpa-count"><span>{text.length}</span>/1000</span>
          </div>
          <textarea id={uid + '-letter'} rows={2} value={text} maxLength={1000}
            onChange={e => saveText(e.target.value)}/>
        </div>
      </div>
      <div className="jpa-notify">
        <div className="jpa-label">{t('信件通知', 'Email notifications')}</div>
        <label><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)}/>
          {t('收取此公司已讀取履歷的通知信', 'Notify me when this company reads my résumé')}
        </label>
      </div>
    </div>
    <div className="jpa-bottom" hidden={!!preview}>
      <button type="button" className="jpa-send" disabled={!selected} onClick={() => onSend(selected)}>
        {t('送出履歷', 'Send résumé')}
      </button>
    </div>
  </div>
}
