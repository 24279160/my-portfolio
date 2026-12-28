import { Star, BriefcaseBusiness, FileText, LayoutGrid, Search, Settings, X } from 'lucide-react'

const teal = '#129d9f'
const purple = '#7661c5'
const gray = '#797d82'

function ResumeList({t,en}) {
  return <>
    <rect x="88" y="21" width="364" height="76" fill="#59bfbe"/>
    <g fill="#162328">
      <text x="122" y="44" fontWeight="700" fontSize="13">9:41</text>
      <rect x="221" y="28" width="98" height="23" rx="12" fill="#101216"/>
      <path d="M365 44v-3h3v3zM370 44v-6h3v6zM375 44v-9h3v9zM380 44V32h3v12zM387 36q7-7 14 0l-2 2q-5-5-10 0zm3 3q4-4 8 0l-2 2q-2-2-4 0zm2.5 3q1.5-1.5 3 0l-1.5 2z"/>
      <rect x="405" y="34" width="19" height="10" rx="2.5" stroke="#162328" strokeOpacity=".6" fill="none"/>
      <rect x="407" y="36" width="14" height="6" rx="1"/>
      <rect x="425" y="37" width="1.5" height="4" rx=".75"/>
    </g>
    <text x="270" y="83" fontWeight="600" fontSize="20" fill="#fff" textAnchor="middle">{t('履歷表','Résumés')}</text>
    <Settings x="410" y="63" width="23" height="23" color="white" strokeWidth="1.6"/>
    <text x="108" y="127" fontWeight="600" fontSize="17">{t('我的履歷','My résumés')} (<tspan fill={teal}>2</tspan>/6)</text>
    <FileText x={en?330:349} y="109" width="22" height="22" color={teal}/>
    <text x="432" y="126" textAnchor="end" fill="#55595c" fontSize="15">{t('履歷範本','Templates')}</text>
    <text x="381" y="153" textAnchor="end" fontSize="14.5">{t('自動更新日期：關閉中','Auto-update date: Off')}</text>
    <rect x="390" y="137" width="42" height="22" rx="11" fill="#e2e3e4"/>
    <circle cx="401" cy="148" r="9" fill="white"/>
    {[0,1].map(i=><g key={i} transform={'translate(0 '+(i*148)+')'}>
      <rect x="107" y="170" width="326" height="124" fill="white" rx="2" style={{filter:'drop-shadow(0 2px 5px #17394630)'}}/>
      <rect x="107" y="170" width="326" height="3" fill={teal}/>
      <text x="117" y="197" fontSize={en?16:19}>{i?t('專案管理履歷','Project management résumé'):t('產品企劃履歷','Product planning résumé')}</text>
      <text x="424" y="196" fill={teal} textAnchor="end" fontSize="14">{t('編輯履歷','Edit')} ›</text>
      <circle cx="125" cy="218" r="6" stroke="#59bfbe" strokeWidth="1.5" fill="none"/>
      <text x="125" y="222" textAnchor="middle" fontSize="11" fontWeight="600" fill={teal}>?</text>
      <text x="136" y="223" fontSize="14.5" fill={gray}>{t('更新日期','Updated')}  {i?'2025-12-03 17:16':'2025-11-03 09:43'}</text>
      <text x="117" y="249" fontSize="15">{t('履歷開啟狀態','Résumé visibility')}</text>
      <text x="364" y="249" textAnchor="end" fontSize="15">{i?t('關閉中','Off'):t('開啟中','On')}</text>
      <rect x="375" y="232" width="48" height="23" rx="12" fill={i?"#e2e3e4":"#59bfbe"}/>
      <circle cx={i?387:411} cy="243.5" r="9.5" fill="white"/>
      <path d="M107 262H433M188.5 262V294M270 262V294M351.5 262V294" stroke="#ccc"/>
      <rect x="351.5" y="262" width="81.5" height="32" fill="#e2faf7" stroke={teal} strokeWidth="2" rx="3"/>
      {[t('職缺配對','Matches'),t('預覽列印','Preview'),t('下載','Download'),t('AI健檢','AI review')].map((s,n)=>
        <text key={s} x={147.75+n*81.5} y="284" fill={n===3?teal:gray} fontWeight={n===3?700:400} textAnchor="middle" fontSize={en?13.5:15.5}>{s}</text>)}
    </g>)}
  </>
}

function ReviewSheet({t,en,confirm}) {
  const paths = [[<Search key="search" x="186" y="170" width="20" height="20" color={purple}/> ,t('輸入目標工作','Find a job')],[<LayoutGrid key="grid" x="186" y="170" width="20" height="20" color={purple}/> ,t('選擇目標職類','Choose a category')],[<Star key="bookmark" x="186" y="170" width="20" height="20" color={purple}/> ,t('選擇我的收藏','Saved jobs')]]
  return <>
    <rect x="88" y="-10" width="364" height="90" fill="#496b73"/>
    <rect x="88" y="17" width="364" height="375" rx="24" fill="white"/>
    <rect x="248" y="25" width="44" height="5" rx="3" fill="#d8d9df"/>
    <text x="270" y="56" textAnchor="middle" fontSize="19" fontWeight="600">{t('履歷健檢','Résumé review')}</text>
    <X x="411" y="38" width="22" height="22" color="#4a4d55"/>
    <g transform="translate(137 63)">
      <ellipse cx="27" cy="22" rx="32" ry="19" fill="#f1efff"/>
      <g transform="rotate(-12 22 19)">
        <rect x="11" y="4" width="24" height="32" rx="3" fill="#c5b7fc"/>
        <rect x="15" y="1" width="24" height="32" rx="3" fill="#fefeff" stroke="#9385e3" strokeWidth="1.5"/>
        <path d="M20 9h8m-8 5h13m-13 5h13m-13 5h7" stroke="#b7a8ee" strokeWidth="2.6" strokeLinecap="round"/>
      </g>
      <circle cx="37" cy="27" r="8.5" stroke="#7768c1" strokeWidth="3" fill="#ece8ff" fillOpacity=".8"/>
      <path d="m44 34 7 6" stroke="#7768c1" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <text x="206" y="91" fontSize={en?13.5:15.5} fill="#515665">{t('本月剩餘免費次數','Free reviews this month')} <tspan fill="#168fee" fontSize="18" fontWeight="700">5 / 5</tspan></text>
    <rect x="107" y="113" width="326" height="37" rx="8" fill="#edf1f7"/>
    <FileText x="120" y="121" width="20" height="20" color="#727e92"/>
    <text x="151" y="137" fontSize="16" fill="#536079">{t('產品企劃履歷','Product planning résumé')}</text>
    {confirm ? <>
      <rect x="107" y="159" width="326" height="62" rx="9" fill="#f5f3ff"/>
      <BriefcaseBusiness x="120" y="178" width="23" height="23" color={purple}/>
      <text x="154" y="184" fontSize={en?15:17} fontWeight="600">{t('產品經理','Product Manager')}</text>
      <text x="154" y="206" fontSize="14" fill="#606174">{t('星橋科技','Starbridge')}</text>
      <text x="422" y="206" fill={purple} textAnchor="end" fontSize={en?12:14}>{t('重新選擇職缺','Change job')} ›</text>
      <text x="270" y="244" textAnchor="middle" fill={gray} fontSize="14">{t('本次將扣除 1 次免費健檢','This uses one free review.')}</text>
      <rect x="107" y="254" width="326" height="43" rx="22" fill="#8975d5"/>
      <text x="270" y="282" textAnchor="middle" fill="white" fontSize="18" fontWeight="600">{t('立即健檢','Start review')}</text>
    </> : paths.map(([icon,label],n)=><g key={label} transform={'translate(0 '+n*49+')'}>
      <rect x="107" y="160" width="326" height="40" rx="9" fill="#efecff" stroke={n===2?'#8975d5':'none'} strokeWidth="2"/>
      {icon}
      <text x="220" y="186" fontSize={en?16:17} fill="#5c4c9f" fontWeight="600">{label}</text>
    </g>)}
    <rect x="206" y="320" width="128" height="5" rx="3" fill="#151619"/>
  </>
}

export function JobArt({step=0,en,uid}) {
  const t=(zh,eng)=>en?eng:zh
  const title=[t('從產品企劃履歷進入 AI 健檢','Open AI review on the product planning résumé'),t('沿用履歷，從收藏選擇職缺','Use the selected résumé and choose a saved job'),t('確認以產品經理職缺進行健檢','Review against the product manager job')][step]
  const y=step?-404:13
  return <svg viewBox="0 0 540 342" preserveAspectRatio="xMidYMin slice" role="img" aria-label={title}
    style={{width:'100%',height:'100%',display:'block',position:'absolute',inset:0,fontFamily:'-apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", sans-serif',fontWeight:400,letterSpacing:0}} fill="#232329">
    <defs>
      <linearGradient id={uid+'-bg'} x1="0" y1="0" x2="1" y2=".65">
        <stop stopColor="#b9efe5"/><stop offset=".52" stopColor="#e2f5f8"/><stop offset="1" stopColor="#ded9ff"/>
      </linearGradient>
      <clipPath id={uid+'-display'}><rect x="88" y={y+8} width="364" height="732" rx="39"/></clipPath>
    </defs>
    <rect width="540" height="342" fill={'url(#'+uid+'-bg)'}/>
    <rect x="80" y={y} width="380" height="748" rx="47" stroke="#788997" strokeWidth="2" fill="#16191e" style={{filter:'drop-shadow(3px 9px 14px #26356142)'}}/>
    <g clipPath={'url(#'+uid+'-display)'}>
      <rect x="88" y="0" width="364" height="342" fill="white"/>
      {step?<ReviewSheet t={t} en={en} confirm={step===2}/>:<ResumeList t={t} en={en}/>}
    </g>
  </svg>
}
