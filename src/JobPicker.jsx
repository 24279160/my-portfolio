import { useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Search, Sparkles, X } from 'lucide-react'
import { jobs } from './jobData.js'

const families = [
  { names: ['行銷／企劃／專案管理', 'Marketing, planning & projects'], paths: [
    ['產品／企劃', 'Product planning', ['產品企劃', '行銷企劃']],
    ['專案管理', 'Project management', ['專案管理']],
  ] },
  { names: ['設計／美編', 'Design & creative'], paths: [
    ['網頁／互動設計', 'Web & interaction design', ['UI／UX 設計']],
  ] },
  { names: ['資訊／軟體', 'IT & software'], paths: [
    ['軟體開發', 'Software development', ['軟體工程']],
  ] },
  { names: ['行政／總務', 'Administration'], paths: [
    ['行政事務', 'Office administration', ['行政助理']],
  ] },
]
const normalized = text => text.normalize('NFKC').toLowerCase().replace(/[\s/·]+/g, '')
const searchData = item => [item.title, item.english, item.category, item.group, item.company, item.firm]
const matches = (values, query) => values.some(value => normalized(value).includes(query))

function Keyword({ label, value, onChange, en }) {
  const field = useRef(null)
  function clear() {
    onChange('')
    field.current?.focus({ preventScroll: true })
  }
  return <div className="jpk-search">
    <Search aria-hidden="true" />
    <input ref={field} type="text" inputMode="search" enterKeyHint="search"
      aria-label={label} placeholder={label} value={value} autoComplete="off"
      onChange={event => onChange(event.target.value)}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key === 'Escape' && value) { event.stopPropagation(); clear() }
      }} />
    {value && <button type="button" aria-label={en ? 'Clear search' : '清除搜尋'} onClick={clear}><X aria-hidden="true"/></button>}
  </div>
}

function Occupations({ en, onSelect, onBack, prefix = '' }) {
  const [keyword, setKeyword] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [sheet, setSheet] = useState(null)
  const issuer = useRef(null)
  const lang = en ? 1 : 0
  const term = normalized(keyword)
  const groups = families.map(family => ({
    ...family,
    paths: family.paths.filter(path => matches([...family.names, path[0], path[1],
      ...jobs.filter(job => path[2].includes(job.category)).flatMap(searchData)], term)),
  })).filter(family => family.paths.length)
  const close = () => {
    setSheet(null)
    requestAnimationFrame(() => issuer.current?.focus({ preventScroll: true }))
  }
  return <div className="jpk-tree" onKeyDown={event => {
    if (event.key === 'Escape' && sheet) { event.stopPropagation(); close() }
  }}>
    <div className="jpk-occupations" inert={!!sheet}>
      <div className="jpk-head">
        <button id={prefix + 'back'} type="button" aria-label={en ? 'Back' : '返回'} onClick={() => onBack()}><ChevronLeft /></button>
        <strong>{en ? 'Choose a category' : '選擇目標職類'}</strong>
      </div>
      <Keyword label={en ? 'Search categories' : '搜尋職類'} value={keyword} en={en}
        onChange={value => { setKeyword(value); setExpanded(null) }} />
      <div className="jpk-scroll">
        {groups.map(({ names, paths }) => {
          const open = expanded === null ? !!term : expanded === names[0]
          return <div className="jpk-family" key={names[0]}>
            <button type="button" aria-expanded={open} onClick={() => setExpanded(open ? '' : names[0])}>
              {names[lang]}<ChevronDown aria-hidden="true"/>
            </button>
            {open && paths.map(path => <button type="button" className="jpk-branch" key={path[0]} aria-haspopup="dialog"
              onClick={event => { issuer.current = event.currentTarget; setSheet({ names, path }) }}>
              {path[lang]}<ChevronRight aria-hidden="true"/>
            </button>)}
          </div>
        })}
        {!groups.length && <div className="jpk-empty" role="status">{en ? 'Try a different category.' : '找不到相關職類，請換個關鍵字。'}</div>}
      </div>
    </div>
    {sheet && <div className="jpk-mask" onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="jpk-sub" role="dialog" aria-label={sheet.path[lang]}>
        <div className="jpk-head">
          <button type="button" aria-label={en ? 'Close' : '關閉'} autoFocus onClick={close}><X/></button>
          <strong>{sheet.path[lang]}</strong>
        </div>
        {sheet.path[2].map(name => jobs.find(job => job.category === name)).filter(Boolean).map(job =>
          <button key={job.id} type="button" className="jpk-leaf" onClick={() => onSelect({ ...sheet, job })}>
            {en ? job.group : job.category}<ChevronRight aria-hidden="true"/>
          </button>)}
      </div>
    </div>}
  </div>
}

function JobRows({ en, options, saved, pending, onChoose, prefix = '' }) {
  const roving = options.some(item => item.id === pending) ? pending : options[0]?.id
  function move(event, index) {
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    const next = (index + step + options.length) % options.length
    event.currentTarget.parentNode.children[next].focus()
    onChoose(options[next].id)
  }
  return <div className="jpk-options" role="radiogroup" aria-label={en ? 'Job openings' : '職缺清單'}>
    {options.map((job, index) => <button type="button" role="radio" key={job.id}
      id={prefix + 'pick' + job.id} aria-checked={job.id === pending} tabIndex={job.id === roving ? 0 : -1}
      className="jpk-row" onClick={() => onChoose(job.id)} onKeyDown={event => move(event, index)}>
      <span className="jpk-dot" aria-hidden="true" />
      <span className="jpk-info">
        <strong>{en ? job.english : job.title}</strong>
        <span className="jpk-line"><span>{en ? job.firm : job.company}</span><span>{en ? job.area : job.location}</span></span>
        {saved && <span className="jpk-date">{en ? 'Saved on ' : '收藏於 '}{job.date}</span>}
      </span>
    </button>)}
  </div>
}

export function JobPicker({ en, mode, pending, onChoose, onBack, onConfirm, prefix = '' }) {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState(null)
  const saved = mode === 'favorites'
  const typed = mode === 'keyword'
  const lang = en ? 1 : 0
  const t = (zh, english) => en ? english : zh
  const term = normalized(keyword)
  const title = saved ? t('選擇我的收藏', 'Saved jobs') :
    typed ? t('輸入目標工作', 'Find a job') : t('選擇目標職類', 'Choose a category')
  if (mode === 'category' && !category) {
    return <div className="jpk"><Occupations en={en} onBack={onBack} prefix={prefix}
      onSelect={choice => { setCategory(choice); onChoose(null) }} /></div>
  }
  const options = saved ? jobs.filter(job => ['A','B','C'].includes(job.id)) :
    typed ? (term ? jobs.filter(job => matches(searchData(job), term)) : []) :
    jobs.filter(job => job.category === category.job.category)
  const blank = typed && !term
  return <div className="jpk">
    <div className="jpk-head">
      <button type="button" id={prefix + 'back'} aria-label={t('返回', 'Back')} onClick={() => onBack()}><ChevronLeft /></button>
      <strong>{title}</strong>
    </div>
    {typed && <Keyword label={t('請輸入職稱或公司名稱', 'Job title or company')} value={keyword} en={en}
      onChange={value => { setKeyword(value); onChoose(null) }} />}
    {category && <div className="jpk-current">
      <div><strong>{en ? category.job.group : category.job.category}</strong>
        <span>{category.names[lang]} › {category.path[lang]}</span>
      </div>
      <button type="button" aria-label={t('重新選擇職類', 'Change category')} onClick={() => { setCategory(null); onChoose(null) }}><X/></button>
    </div>}
    <div className="jpk-scroll">
      {blank ? <div className="jpk-empty">{t('搜尋一個職缺', 'Find a job')}<br/>{t('讓 AI 檢查您的履歷匹配度', 'to check how your résumé matches.')}</div>
        : !options.length ? <div className="jpk-empty" role="status">{t('請換個職稱或公司名稱試試。', 'Try a different job title or company.')}</div> :
        <div className="jpk-results">
          <div className="jpk-lead"><Sparkles aria-hidden="true"/>{t('選一個職缺，讓 AI 幫你檢查履歷匹配度', 'Choose a job to compare with your résumé.')}</div>
          <JobRows en={en} options={options} saved={saved} pending={pending} onChoose={onChoose} prefix={prefix} />
          <div className="jpk-end" role="status">
            {t('已顯示全部 ' + options.length + ' 筆', options.length === 1 ? 'Showing 1 job' : 'Showing all ' + options.length + ' jobs')}
          </div>
        </div>}
    </div>
    {!blank && <div className="jpk-foot">
      <button id={prefix + 'commit'} type="button" disabled={!options.some(job => job.id === pending)} onClick={() => onConfirm()}>
        {t('選擇職缺', 'Select job')}
      </button>
    </div>}
  </div>
}
