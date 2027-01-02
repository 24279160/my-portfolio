import {useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Film,Search} from 'lucide-react'
import {allTags,shotCues} from './motionTerms.js'
import styles from './styles/recording.css?inline'

const query='A soldier walks forward, stops, then kneels on one knee.'
const live='https://actorcore.reallusion.com/3d-motion?orderBy=Relevance&keyword='+encodeURIComponent(query)+'&searchType='
const cues=[
  [11,'Run','主要動作','Action','只輸入「跑步」，結果裡有跑上樓梯，也有跑到一半跌倒的動作。這個詞說明了角色在做什麼，還看不出他為什麼跑。','“Run” brings up running upstairs and falling while running. The word describes the movement, but leaves the reason open.'],
  [21,'A Kid Run','加入角色','Add a character','加上「小孩」後，結果裡出現孩子張開雙臂跑、兩人一起跑的動作。角色更接近分鏡了，但玩耍和逃跑都可能符合這句話。','Adding “a kid” brings up children running with arms out or in pairs. The character is closer, but the child might be playing or fleeing.'],
  [28,'A Kid Run From Scary Things','補上情境','Add context','補上「受到驚嚇」的情境後，搜尋結果裡出現了逃離、躲藏等動作。創作者可以先從 Kid Scared Flee to Hide 這類符合情節的素材看起，確認小孩逃跑的反應和節奏。','Adding a reason for running brings fleeing and hiding into the results. Kid Scared Flee to Hide reflects both the child’s fear and the action of running for cover.']
]
function Clip({en,visible}){
  const t=(a,b)=>en?b:a
  const movie=useRef(null)
  const [index,pick]=useState(-1)
  const [failed,failedToPlay]=useState(false)
  useEffect(()=>{
    if(!visible)movie.current?.pause()
  },[visible])
  function follow(e){
    const s=e.currentTarget.currentTime
    pick(s<8?-1:s<17?0:s<24?1:2)
  }
  function seek(i){
    const v=movie.current
    if(!v)return
    v.pause()
    v.currentTime=cues[i][0]
    pick(i)
  }
  return <div className="mr-film">
    <div className="mr-heading"><Film size={17} aria-hidden="true"/><b>{t('實際操作錄影','Screen recording')}</b><span>Deep Search / 1080p</span></div>
    <video ref={movie} id="mt-movie" width="1920" height="1080" controls playsInline muted
      aria-label={t('ActorCore 實錄，從跑步到小孩害怕逃跑','ActorCore search recording, from running to a child fleeing in fear')}
      preload={visible?'metadata':'none'} poster="/images/actor-search-cover.jpg" src="/media/actor-search.mp4"
      onTimeUpdate={follow} onSeeked={follow} onError={()=>failedToPlay(true)}/>
    {failed&&<a className="mr-link" href="https://www.youtube.com/watch?v=AM50tAZAT8s" target="_blank" rel="noopener noreferrer">{t('在 YouTube 觀看原始教學','Watch the original on YouTube')} ↗</a>}
    <div className="mr-results" role="group" aria-label={t('跳到指定時間並暫停','Jump to a result and pause')}>
      {cues.map(([sec,term,zh,eng],i)=><button key={term} type="button" id={'mt-jump-'+i}
        onClick={()=>seek(i)} aria-controls="mt-movie mt-result" aria-pressed={index===i} disabled={failed}>
        <span><time>00:{sec}</time>{en?eng:zh}</span><strong lang="en">{term}</strong>
      </button>)}
    </div>
    <div id="mt-result" role="status" aria-atomic="true">{index<0
      ?t('按播放看完整操作，或點上方時間停在該次搜尋結果。三次都使用 Deep Search。','Play the recording or select a time to pause on that result. All three queries use Deep Search.')
      :cues[index][en?5:4]}</div>
  </div>
}
export default function Comparison({en,tags,visible}){
  const t=(a,b)=>en?b:a
  const missing=shotCues(allTags.filter(key=>!tags.includes(key)),en)
  return <div id="mt-compare" hidden={!visible}>
    <style>{styles}</style>
    <Clip en={en} visible={visible}/>
    <p className="mr-why">{t('這也是我整理標註規範時會保留情境的原因。只寫「跑步」，就漏掉了創作者可能用來區分玩耍和逃跑的線索。','This is why I kept observable context in the tagging guidelines. “Run” alone leaves out the clues that distinguish play from escape.')}</p>
    <div className="mr-check">
      <h4>{t('換回士兵的分鏡，兩種搜尋會找到什麼？','Back to the soldier. What does each mode find?')}</h4>
      <div id="mt-shot"><Search size={17} aria-hidden="true"/><span lang="en">{query}</span></div>
      <div className="mr-pair">
        <div id="mt-a">
          <b>Keyword Search</b>
          <p>{t('用上面這句話試搜，清單裡有 One-Knee Takeoff。名字裡有「單膝」，動作卻是起跳。已經知道素材叫 SWAT Motion-Kneel 時，直接查名稱更合適。','The sentence returned One-Knee Takeoff. It shares “one knee” but describes a takeoff. When you know the name SWAT Motion-Kneel, searching by title makes more sense.')}</p>
          <a className="mr-link" target="_blank" rel="noopener noreferrer" href={live+'1'}>{t('在官網用關鍵字模式重查','Repeat Keyword Search')} <ArrowUpRight size={15}/></a>
        </div>
        <div id="mt-b">
          <b>Deep Search</b>
          <p>{t('同一句話也找到了 C085 Run To Kneel。它把移動和跪下連在一起，值得先看。但分鏡要走過去，還得確認跑步的節奏能不能接上。','The same sentence surfaced C085 Run To Kneel. The clip combines an approach with a kneel. Preview it to see whether a run can fit a shot that calls for walking.')}</p>
          <a className="mr-link" target="_blank" rel="noopener noreferrer" href={live+'0'}>{t('在官網用描述式搜尋重查','Repeat Deep Search')} <ArrowUpRight size={15}/></a>
        </div>
      </div>
      <p id="mt-feedback">{missing.length
        ?t('你在第 02 步的描述少了「'+missing.join('、')+'」。加回去後，這段素材才能把分鏡裡的動作順序和姿勢交代清楚。','Step 2 left out '+missing.join(', ').toLowerCase()+'. Restore those details to describe the full shot.')
        :t('第 02 步保留了「往前走、停步、單膝跪地」。我把這些差異寫進標註，讓搜尋有線索區分走近後跪下、跑過去跪下和原地跪下。','Step 2 kept the walk, stop and one-knee landing. I recorded those details to distinguish walking into a kneel from running into it or kneeling in place.')}</p>
      <small>{t('以上節選自 2027/01/02 官網同句試搜，結果可能隨時間改變。第 02 步的勾選只更新示意描述。','Selected matches from the same live query on 2 Jan 2027. Results may change. Step 2 edits the example description only.')}</small>
    </div>
  </div>
}
