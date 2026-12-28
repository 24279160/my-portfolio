import { useEffect, useRef, useState } from 'react'
import { ZoomImage } from './Widgets.jsx'
import { useEnglish } from './language.js'

const originals = [
  ['/images/alien-horn.jpg','Horn Alien'],
  ['/images/alien-lizard.jpg','Lizard Alien'],
  ['/images/alien-toad.jpg','Toad Alien']
]

export function CharacterDemo(){
  const en = useEnglish()
  const [mode,setMode] = useState(0)
  const [clip,setClip] = useState(0)
  const modes = en ? ['Originals','Blends'] : ['角色原型','混合造型']
  const notes = en ? [
    'The three source models have distinct features. Look for the crest, scales and spotted skin.',
    clip ? 'Watch the silhouette change while the green skin and yellow spots remain visible.' : 'The mixer shows the selected preset on the left and the changes in body shape and facial features on the right.'
  ] : [
    '先看三個原始角色的頭冠、鱗片和斑點，再比較混合後保留了哪些特徵。',
    clip ? '觀察綠色皮膚和黃色斑點如何隨著角色體型變化。' : '左側切換混合參數，右側同步呈現身形與五官的變化。'
  ]
  const clips = [
    ['/media/alien-mixer.mp4','/images/alien-slim.jpg',en?'Shape controls':'體型與五官'],
    ['/media/alien-turntable.mp4','/images/alien-color.jpg',en?'Textured blends':'上色後的變化']
  ]
  const [movie,poster,label]=clips[clip]
  return <figure className="photoarea store-aliens">
    <div className="store-switch" role="group" aria-label={en?'Character views':'角色展示方式'}>
      {modes.map((item,i)=><button type="button" key={i} aria-pressed={mode===i} onClick={()=>setMode(i)}>{item}</button>)}
    </div>
    {mode===1 ? <div className="alien-reel">
      <video key={movie} controls playsInline muted loop preload="metadata"
        autoPlay={typeof window!=='undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches}
        src={movie} poster={poster} aria-label={'ActorMIXER · '+label}/>
      <div role="group" aria-label={en?'Silent excerpts':'無聲示範片段'}>
        {clips.map(([src,,title],i)=><button type="button" key={src} aria-pressed={i===clip} onClick={()=>setClip(i)}>{title}</button>)}
      </div>
    </div> : <div key={mode} className="gallery alien-frames alien-originals">
      {originals.map(([src,alt])=>{
        return <div key={src}><ZoomImage src={src} alt={alt} width={960} height={540} /><b>{alt}</b></div>
      })}
    </div>}
    <figcaption aria-live="polite">{en?'Fig. 01':'圖 01'} {notes[mode]} <span>{mode===1?(en?'Silent excerpt':'無聲節錄'):(en?'Enlarge image':'點圖放大')}</span>
      <a href="https://www.youtube.com/watch?v=R6gX4iU6oJ4" target="_blank" rel="noopener noreferrer">{en?'Full video':'完整影片'} ↗</a>
    </figcaption>
  </figure>
}

const behind = {
  video:'/media/bts.mp4', poster:'/images/filmbts.jpg',
  film:'https://www.youtube.com/watch?v=mUF7KMa4RVM'
}
const collection = [
  {
    title:'Fight Stunts', src:'/images/wirefight.jpg',
    page:'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-fight-stunts/default.html',
    screens:['/images/fightpage.jpg'], video:'/media/fight.mp4', poster:'/images/filmfight.jpg',
    film:'https://www.youtube.com/watch?v=2LdM10wKdcA',
    zh:['格鬥','踢擊與摔投','近身對打時，攻擊與受擊的動作必須彼此配合。','格鬥動作包中的騰空踢擊與雙人摔投','商品頁列出不同類型的踢擊和摔投。搭配《忍者學校》的應用片段，可以看出兩個角色的動作如何銜接。','《忍者學校》應用片段'],
    en:['','Kicks and throws','A close fight depends on the timing of both the strike and the reaction.','A flying kick and a two-person throw','The page groups kicks and throws by type. The Ninja School scene shows how the timing of one performer’s move depends on the other.','Ninja School · scene excerpt']
  },
  {
    title:'SWAT Stunts', src:'/images/wireswat.jpg',
    page:'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-swat-stunts/default.html',
    screens:['/images/swatpage.png'], video:'/media/swat.mp4', poster:'/images/filmswat.jpg',
    film:'https://www.youtube.com/watch?v=jelcWCUGWPE',
    zh:['特勤','翻牆與垂降','攻堅鏡頭中，人物可從不同高度攀爬或垂降進入現場。','特勤動作包中的繩索垂降與外牆攀爬','同樣是進入現場，從地面攀上牆面與從高處垂降，需要的動作不同。商品頁分開展示，方便創作者依場景高度挑選。','特勤垂降示範'],
    en:['','Climbs and rappels','A tactical entry can start at ground level or high above the scene.','A rope descent and wall climb','Climbing up a wall and rappelling from above call for different movements. Separate previews help creators choose a move that fits the elevation of their scene.','Rappelling demo']
  },
  {
    title:'Explosion Stunts', src:'/images/wireexplosion.jpg',
    page:'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-explosion-stunts/default.html',
    screens:['/images/blast0.png','/images/blast1.png','/images/blast2.png'], video:'/media/explosion.mp4', poster:'/images/filmexplosion.jpg',
    film:'https://www.youtube.com/watch?v=ACpLcq7ypf4',
    zh:['爆炸','衝擊與拋飛','爆破鏡頭中，人物會隨爆炸位置向不同方向拋飛。','爆炸動作包中，角色受衝擊後的不同飛行方向','這一款依角色拋飛的方向分類。創作者先確認爆炸點和人物的相對位置，再選擇往前、往後或側向的動作。','爆炸衝擊示範'],
    en:['','Blast reactions','The position of the blast determines the direction of the fall.','Characters thrown in different directions by a blast','This pack groups reactions by direction. After placing the blast in a scene, artists can choose a forward, backward or sideways fall.','Blast reaction demo']
  }
]

function ExplosionPage({pack}){
  const en=useEnglish()
  const labels=en?['Forward · 3','Backward · 7','Sideways · 7']:['向前 3 組','向後 7 組','側向 7 組']
  return <span className="blast-story">
    <small>{en?'Adapted from the official page · Trailer stills':'依官網內容重排 · 搭配官方影片截圖'}</small>
    <img loading="lazy" src={pack.src} alt="Explosion Stunts" />
    <strong>{en?'17 reactions, grouped by direction':'17 組動作，依拋飛方向分成三類'}</strong>
    <span className="blast-types">{pack.screens.map((src,i)=><img loading="lazy" src={src} key={src} alt={labels[i]}/>)}</span>
    <strong>{en?'Placing the blast':'爆炸點與角色位置'}</strong>
    <span>{en?'The same explosion sends characters in different directions depending on where they stand.':'同一場爆炸中，角色的站位不同，受到衝擊後拋飛的方向也不同。'}</span>
    <img loading="lazy" src="/images/explosion-scene.jpg" alt={en?'Characters caught in a street blast':'街道上的爆炸場景'}/>
    <strong>{en?'Matching a fall to the set':'讓動作配合場景'}</strong>
    <span>{en?'In this example, the character flies backward into a wall. The preview shows where the two make contact.':'角色向後拋飛時，畫面保留牆面的位置，方便創作者確認碰撞的時間與落點。'}</span>
    <img loading="lazy" src="/images/explosion-wall.jpg" alt={en?'A backward reaction with a wall for reference':'向後拋飛與牆面接觸的動作示範'}/>
    <strong>{en?'On the motion capture set':'幕後的動作捕捉'}</strong>
    <span>{en?'A wire rig lifts the performer. A padded surface breaks the fall.':'特技演員透過鋼絲完成拋飛動作，現場以軟墊承接落地。'}</span>
    <img loading="lazy" src="/images/explosion-studio.jpg" alt={en?'A stunt performer on the wirework set':'特技演員與現場軟墊'}/>
  </span>
}

const alienPack = {
  title:'HD Alien Mixer',
  src:'/images/alien-page.png',
  page:'https://www.reallusion.com/contentstore/character-creator/3d-character/hd-alien-mixer/default.html',
  film:'https://www.youtube.com/watch?v=R6gX4iU6oJ4',
  article:'https://magazine.reallusion.com/2025/09/24/mix-custom-aliens-into-infinite-characters-with-cc5-actormixer-pro/'
}
const creatorFilms = [
  ['/images/alien-showcase-mixer.jpg','https://www.youtube.com/watch?v=-EwWi3GNk3k','用 ActorMIXER Pro 混合角色','Blending characters in ActorMIXER Pro'],
  ['/images/alien-showcase-zbrush.jpg','https://www.youtube.com/watch?v=DiLcVr3smaU','從 ZBrush 雕塑到 CC5 動畫角色','From ZBrush sculpts to animated CC5 characters'],
  ['/images/alien-showcase-marmoset.jpg','https://www.youtube.com/watch?v=HzKiada-fsg','用 Marmoset Toolbag 渲染角色','Rendering characters in Marmoset Toolbag'],
  ['/images/alien-showcase-artstation.jpg','https://www.youtube.com/watch?v=LrylzbdLFZQ','將互動模型展示在 ArtStation','Showing interactive models on ArtStation']
]
const alienTabs=[
  ['page','商品頁','Page','/images/alien-scene.jpg'],
  ['demo','功能示範','Demo','/images/alien-slim.jpg'],
  ['creators','創作者作品','Creators','/images/alien-showcase-zbrush.jpg'],
  ['article','專文','Article','/images/alien-magazine.jpg'],
  ['cover','封面','Cover',alienPack.src]
]

function AlienPage(){
  const en=useEnglish()
  return <span className="blast-story alien-story">
    <small>{en?'Product page highlights · Reassembled with official images':'商品頁節選 · 使用官網圖片重新編排'}</small>
    <img src="/images/alien.jpg" alt="HD Alien Mixer"/>
    <strong>{en?'Three original characters':'三個原始角色'}</strong>
    <span className="alien-products">
      <img src="/images/alien-pack-lizard.jpg" alt="Lizard Alien"/>
      <img src="/images/alien-pack-horn.jpg" alt="Horn Alien"/>
      <img src="/images/alien-pack-toad.jpg" alt="Toad Alien"/>
    </span>
    <strong>{en?'What makes each one recognizable?':'在同一場景辨認角色特徵'}</strong>
    <span>{en?'Compare the horned profile, the scales and the spotted skin. Each character gives the artist a different starting point.':'從頭冠、鱗片到皮膚上的斑點，三個角色各有清楚的輪廓與紋理，方便創作者挑選混合的起點。'}</span>
    <img className="alien-stage" src="/images/alien-scene.jpg" alt={en?'The three alien characters posed together':'三個外星角色在同一場景中展示造型'}/>
    <strong>{en?'From original shapes to a new silhouette':'從原始造型到混合角色'}</strong>
    <span>{en?'In ActorMIXER, changing the contribution of each character affects the face and build. The textured model shows which details carry over.':'在 ActorMIXER 中調整各角色的混合比例，觀察體型與五官的改變，再看上色後保留了哪些細節。'}</span>
    <img src="/images/alien-slim.jpg" alt={en?'Body controls in ActorMIXER':'ActorMIXER 體型調整介面'}/>
    <img src="/images/alien-color.jpg" alt={en?'Example of a textured blend':'混合後的上色範例'}/>
  </span>
}

function AlienDialog({tab,setTab}){
  const en=useEnglish()
  const dialog=useRef(null)
  const [clip,setClip]=useState(0)
  const active=tab==='zoom'?'cover':tab
  const current=alienTabs.findIndex(([key])=>key===active)
  const label=alienTabs[current][en?2:1]
  const clips=en?['Face and body','Texture and detail']:['體型與五官','上色後的變化']
  const close=()=>setTab(null)
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog className="store-dialog" ref={dialog} aria-labelledby="alien-title"
    onCancel={e=>{e.preventDefault();close()}}
    onClick={e=>{if(e.target===e.currentTarget)close()}}
    onKeyDown={e=>{
      if(e.target.tagName==='VIDEO'||!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      const n=alienTabs.length
      setTab(alienTabs[(current+(e.key==='ArrowLeft'?-1:1)+n)%n][0])
    }}>
    <div className="store-sheet alien-sheet">
      <div className="store-heading">
        <div><small>CHARACTER · SHOWCASE</small><h3 id="alien-title">HD Alien Mixer</h3></div>
        <button type="button" aria-label={en?'Close':'關閉'} onClick={close}>×</button>
      </div>
      <div className="store-switch" role="group" aria-label={en?'Choose a view':'切換展示內容'}>
        {alienTabs.map(([key,zh,english])=><button type="button" key={key} aria-pressed={active===key} onClick={()=>setTab(key)}>{en?english:zh}</button>)}
      </div>
      <div className="store-view" key={tab} tabIndex={0} role="region" aria-label={'HD Alien Mixer · '+label}>
        {tab==='page' && <PageZoom pack={alienPack}/>}
        {tab==='demo' && <div className="alien-reel">
          <video key={clip} playsInline controls loop muted preload="metadata"
            autoPlay={typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
            aria-label={clips[clip]} src={clip?'/media/alien-turntable.mp4':'/media/alien-mixer.mp4'}
            poster={clip?'/images/alien-color.jpg':'/images/alien-slim.jpg'}/>
          <div role="group" aria-label={en?'Silent excerpts':'無聲示範片段'}>
            {clips.map((name,i)=><button key={i} type="button" aria-pressed={clip===i} onClick={()=>setClip(i)}>{name}</button>)}
          </div>
        </div>}
        {tab==='creators' && <div className="alien-creators">
          {creatorFilms.map(([img,url,zh,english])=>
            <a href={url} key={url} target="_blank" rel="noopener noreferrer">
              <img src={img} alt=""/><span>{en?english:zh} ↗</span>
            </a>
          )}
        </div>}
        {tab==='article' && <a className="alien-article" href={alienPack.article} target="_blank" rel="noopener noreferrer">
          <img src="/images/alien-magazine.jpg" alt="ActorMIXER Pro"/>
          <span><small>REALLUSION MAGAZINE · 2025.09.24</small>
          <strong>{en?'How to combine three aliens into new characters':'三款角色如何混合出更多外星造型'} ↗</strong>
          {en?'Follow the artist’s workflow from choosing the three source models to adjusting proportions and combining surface details.':'從三個角色挑選特徵，調整臉部與身體比例，再混合各自的皮膚細節。'}</span>
        </a>}
        {active==='cover' && <button className="store-cover" type="button" aria-pressed={tab==='zoom'} aria-label={en?'Toggle cover zoom':'切換封面大小'} onClick={()=>setTab(tab==='cover'?'zoom':'cover')}>
          <img src={alienPack.src} alt={en?'HD Alien Mixer trailer cover':'HD Alien Mixer 商品影片封面'}/><span>{tab==='zoom'?'−':'＋'}</span>
        </button>}
      </div>
      <div className="store-foot">
        <span>{active==='page'?(en?'Scroll to explore ↓':'向下捲動瀏覽 ↓'):active==='creators'?(en?'Watch on YouTube':'點圖前往 YouTube'):label}</span>
        <div className="store-links">
          <a href={alienPack.page} target="_blank" rel="noopener noreferrer">{en?'Full product page':'完整商品頁'} ↗</a>
          {tab==='article'?<a href={alienPack.article} target="_blank" rel="noopener noreferrer">{en?'Read article':'閱讀專文'} ↗</a>:
            <a href={alienPack.film} target="_blank" rel="noopener noreferrer">{en?'Official video':'官方完整影片'} ↗</a>}
        </div>
      </div>
    </div>
  </dialog>
}

export function AlienShowcase(){
  const en=useEnglish()
  const [tab,setTab]=useState(null)
  return <>
    <div className="alien-launchers" role="group" aria-label={en?'Open HD Alien Mixer showcase':'展開 HD Alien Mixer 商品展示'}>
      {alienTabs.map(([key,zh,english,src])=><button key={key} type="button" aria-haspopup="dialog" onClick={()=>setTab(key)}>
        <img src={src} alt="" loading="lazy" />
        <span>{en?english:zh} <span aria-hidden="true">＋</span></span>
      </button>)}
    </div>
    {tab && <AlienDialog tab={tab} setTab={setTab}/>}
  </>
}

export function ShootReels(){
  const en=useEnglish()
  const area=useRef(null)
  useEffect(()=>{
    const clips=Array.from(area.current.querySelectorAll('video'))
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const update=()=>clips.forEach(el=>{
      if(motion.matches || document.hidden)el.pause()
      else if(el.getBoundingClientRect().top<window.innerHeight && el.getBoundingClientRect().bottom>0)el.play().catch(()=>{})
      else el.pause()
    })
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(update)
    clips.forEach(el=>observer?.observe(el))
    motion.addEventListener('change',update)
    document.addEventListener('visibilitychange',update)
    update()
    return ()=>{
      observer?.disconnect()
      motion.removeEventListener('change',update)
      document.removeEventListener('visibilitychange',update)
    }
  },[])
  return <div className="shoot-reels" ref={area}>
    <figure className="photoarea">
      <video controls playsInline muted loop preload="metadata" src={behind.video} poster="/images/stunts.webp" aria-label={en?'Stunt performers on the motion capture set':'動作捕捉現場的特技演員'}/>
      <figcaption><b>01</b><a href={behind.film+'&t=2s'} target="_blank" rel="noopener noreferrer">{en?'The wirework shoot':'吊鋼絲與動作捕捉現場'} ↗</a></figcaption>
    </figure>
    <figure className="photoarea">
      <video controls playsInline muted loop preload="metadata" src="/media/fight.mp4" poster="/images/filmfight.jpg" aria-label={en?'A fight scene from Ninja School':'《忍者學校》的格鬥場景'}/>
      <figcaption><b>02</b><a href="https://www.youtube.com/watch?v=KszhWQMvA9o" target="_blank" rel="noopener noreferrer">{en?'Ninja School · the finished scene':'《忍者學校》創作者應用'} ↗</a></figcaption>
    </figure>
  </div>
}

function ProductScreen({pack}){
  const en=useEnglish()
  if(pack===alienPack)return <AlienPage/>
  return pack.screens.length>1 ? <ExplosionPage pack={pack}/> : <img src={pack.screens[0]} alt={pack.title+(en?' product page':' 商品頁截圖')} loading="lazy"/>
}

function PageZoom({pack}){
  const en=useEnglish()
  const [large,setLarge]=useState(false)
  const label=large?(en?'Restore product page':'還原商品頁大小'):(en?'Zoom product page':'放大商品頁')
  function toggle(event){
    const button=event.currentTarget
    const box=button.parentElement
    const frame=box.getBoundingClientRect()
    const x=event.detail?event.clientX-frame.left:frame.width/2
    const y=event.detail?event.clientY-frame.top:frame.height/2
    const targetX=(box.scrollLeft+x)/button.offsetWidth
    const targetY=(box.scrollTop+y)/button.offsetHeight
    setLarge(!large)
    requestAnimationFrame(()=>{
      box.scrollLeft=button.offsetWidth*targetX-x
      box.scrollTop=button.offsetHeight*targetY-y
    })
  }
  return <button type="button" className="store-page" aria-pressed={large} aria-label={label} onClick={toggle}>
    <ProductScreen pack={pack}/>
    <span className="store-zoom-icon">{large?'−':'＋'}</span>
  </button>
}

function StoreLinks({pack,bts=false}){
  const en=useEnglish()
  return <div className="store-links">
    <a target="_blank" rel="noopener noreferrer" href={pack.page}>{en?'Full product page':'完整商品頁'} ↗</a>
    <a target="_blank" rel="noopener noreferrer" href={bts?behind.film:pack.film}>{bts?(en?'Making of':'完整幕後影片'):(en?'Official video':'官方完整影片')} ↗</a>
  </div>
}

function StoreDocs(){
  const en=useEnglish()
  return <div hidden="hidden" className="wire-docs">
    {collection.map(pack=><div key={pack.title}>
      <h3>{pack.title}</h3>
      <div>{pack[en?'en':'zh'][4]}</div>
      <StoreLinks pack={pack} />
      <div className="store-page"><ProductScreen pack={pack}/></div>
      <img src={pack.poster} alt={pack[en?'en':'zh'][5]} loading="lazy"/>
    </div>)}
    <a href={behind.film} target="_blank" rel="noopener noreferrer">{en?'Behind the scenes':'幕後影片'} ↗</a>
    <img src={behind.poster} alt={en?'The wire rig on set':'動作捕捉現場'} loading="lazy"/>
  </div>
}

function PackDialog({current,choose,tab,setTab}){
  const en=useEnglish()
  const dialog=useRef(null)
  const pack=collection[current]
  const [,scene,,alt,,clip]=pack[en?'en':'zh']
  const backstage=tab==='bts'
  const media=backstage?behind:pack
  const options=[['page','商品頁','Page'],['movie','示範片','Video'],['bts','幕後','Making of'],['cover','封面','Cover']]
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  const close=()=>setTab(null)
  const change=step=>{
    if(tab==='zoom') setTab('cover')
    choose(current+step)
  }
  return <dialog className="store-dialog" ref={dialog} aria-labelledby="pack-dialog-title"
    onCancel={event=>{event.preventDefault();close()}}
    onClick={event=>{if(event.target===event.currentTarget) close()}}
    onKeyDown={event=>{
      if(event.target.tagName==='VIDEO')return
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
        event.preventDefault()
        change(event.key==='ArrowLeft'?-1:1)
      }
    }}>
    <div className="store-sheet">
      <div className="store-heading">
        <div><small>WIRE STUNTS 0{current+1} / 03</small><h3 id="pack-dialog-title" aria-live="polite">{pack.title}</h3></div>
        <button type="button" aria-label={en?'Previous pack':'上一款商品'} onClick={()=>change(-1)}>←</button>
        <button type="button" aria-label={en?'Next pack':'下一款商品'} onClick={()=>change(1)}>→</button>
        <button type="button" aria-label={en?'Close':'關閉'} onClick={close}>×</button>
      </div>
      <div className="store-switch" role="group" aria-label={en?'Choose a view':'切換展示內容'}>
        {options.map(([key,zh,eng])=><button type="button" key={key} aria-pressed={(tab==='zoom'?'cover':tab)===key} onClick={()=>setTab(key)}>{en?eng:zh}</button>)}
      </div>
      <div key={pack.title+tab} className="store-view" tabIndex={0} role="region" aria-label={pack.title+' · '+scene}>
        {tab==='page' && <PageZoom pack={pack}/>}
        {(tab==='movie'||backstage) && <div className="store-movie">
          <video controls playsInline muted preload="metadata" src={media.video} poster={media.poster}
            aria-label={backstage?(en?'Wire Stunts behind the scenes':'Wire Stunts 幕後'):clip} />
          <div>{backstage?(en?'Wire Stunts · on the motion capture set':'Wire Stunts 全系列｜吊鋼絲與動作捕捉現場'):clip} · {en?'Silent excerpt':'無聲節錄'}</div>
        </div>}
        {(tab==='cover'||tab==='zoom') && <button className="store-cover" type="button" aria-pressed={tab==='zoom'} aria-label={en?'Toggle cover zoom':'切換封面大小'} onClick={()=>setTab(tab==='cover'?'zoom':'cover')}>
          <img src={pack.src} alt={alt}/><span>{tab==='zoom'?'−':'＋'}</span>
        </button>}
      </div>
      <div className="store-foot">
        <span>{tab==='page' ? (en?'Scroll to explore ↓':'向下捲動瀏覽 ↓') : scene}</span>
        <StoreLinks pack={pack} bts={backstage}/>
      </div>
    </div>
  </dialog>
}

export default function WireGallery() {
  const gallery = useRef(null)
  const touch = useRef(null)
  const swiped = useRef(false)
  const [manual,setManual]=useState(false)
  const [tab,setTab]=useState(null)
  const [current, setCurrent] = useState(0)
  const [play, setPlay] = useState(null)
  const [inView, setInView] = useState(typeof window !== 'undefined' && !('IntersectionObserver' in window))
  const [visible, setVisible] = useState(true)
  const [hovering, setHovering] = useState(false)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const preference = () => setPlay(!motion.matches)
    const visibility = () => setVisible(!document.hidden)
    preference()
    visibility()
    motion.addEventListener('change', preference)
    document.addEventListener('visibilitychange', visibility)
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35)
    }, {threshold: [0, 0.35]}) : null
    observer?.observe(gallery.current)
    return () => {
      observer?.disconnect()
      motion.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  const rotating = play && inView && visible && !hovering && !manual && !tab
  useEffect(() => {
    if (!rotating) return
    const timer = setInterval(() => setCurrent(index => (index + 1) % collection.length), 3000)
    return () => clearInterval(timer)
  }, [rotating])
  function choose(index) {
    setManual(true)
    setCurrent((index + collection.length) % collection.length)
  }
  const en=useEnglish()
  const show=(i,view='page')=>{choose(i);setTab(view)}
  const texts=pack=>pack[en?'en':'zh']
  return <>
  <figure className="wire" ref={gallery} aria-label={en?'Wire Stunts motion packs':'Wire Stunts 三款動作商品'} aria-roledescription={en?'carousel':'輪播'}
    onPointerEnter={e => { if (e.pointerType === 'mouse') setHovering(true) }}
    onPointerLeave={() => setHovering(false)}
    onFocus={()=>setManual(true)}
    onKeyDown={e => {
      if (!e.currentTarget.contains(e.target)) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const step=e.key === 'ArrowRight' ? 1 : -1
        const selector=e.target.matches('.pack-thumb')?'.pack-thumb':e.target.matches('.wire-steps button')?'.wire-steps button':null
        const items=selector && e.currentTarget.querySelectorAll(selector)
        const start=items ? Array.from(items).indexOf(e.target) : current
        const next=(start + step + collection.length) % collection.length
        choose(next)
        if(items) items[next].focus()
        else if(e.target.matches('.pack-open')) e.currentTarget.querySelectorAll('.wire-steps button')[next].focus()
      }
    }}>
    <div className="pack-controls">
      <div role="group" aria-label={en?'Choose a motion pack':'選擇動作商品'}>
        {collection.map((pack,i)=>{
          const [label,scene]=texts(pack)
          return <div key={pack.title} className={current===i?'pack-tile active':'pack-tile'}>
            <button type="button" className="pack-thumb" aria-haspopup="dialog" aria-label={(en?'Open ':'開啟 ')+label+' '+pack.title+' · '+scene} onClick={()=>show(i)}>
              <img src={pack.src} alt="" width={1550} height={872} loading="lazy" />
              <span className="pack-name">{label}<small lang="en">{pack.title}</small></span>
              <span className="pack-scene">{scene}</span>
            </button>
          </div>
        })}
      </div>
    </div>
    <div className="wire-images"
      onTouchStart={e=>{
        swiped.current=false
        touch.current=e.touches.length===1?e.touches[0]:null
        setHovering(true)
      }}
      onTouchCancel={()=>{touch.current=null;setHovering(false)}}
      onTouchEnd={e=>{
        const start=touch.current
        touch.current=null
        setHovering(false)
        if(!start || !e.changedTouches.length)return
        const end=e.changedTouches[0]
        const dx=end.clientX-start.clientX
        if(Math.abs(dx)<40 || Math.abs(dx)<=Math.abs(end.clientY-start.clientY))return
        swiped.current=true
        choose(current+(dx<0?1:-1))
      }}
      onClickCapture={e=>{
        if(swiped.current && e.detail && e.nativeEvent.pointerType!=='mouse')e.stopPropagation()
        swiped.current=false
      }}>
      {collection.map((pack,i)=><div data-pack-frame={pack.title} key={pack.src} hidden={current!==i}>
        <button className="pack-open" type="button" aria-haspopup="dialog" onClick={()=>show(i)}>
          <img src={pack.src} alt={texts(pack)[3]} width={1550} height={872} loading="lazy" />
          <span>{en?'View page & videos':'看商品頁與影片'} ＋</span>
        </button>
      </div>)}
    </div>
    <figcaption>
      <div className="wire-caption" aria-live={rotating?'off':'polite'} aria-atomic="true">
        <b>0{current+1} / 03</b>{texts(collection[current])[2]}
      </div>
      <div className="wire-controls">
        <button type="button" aria-label={en?'Previous pack':'上一款商品'} onClick={()=>choose(current-1)}>←</button>
        <div className="wire-steps" role="group" aria-label={en?'Preview a pack':'切換商品預覽'}>
          {collection.map((pack,i)=><button key={pack.title} type="button" aria-label={(en?'Preview ':'預覽 ')+pack.title} aria-pressed={current===i} onClick={()=>choose(i)} />)}
        </div>
        <button type="button" aria-label={en?'Next pack':'下一款商品'} onClick={()=>choose(current+1)}>→</button>
      </div>
    </figcaption>
  </figure>
  <StoreDocs/>
  {tab && <PackDialog current={current} choose={choose} tab={tab} setTab={setTab}/>}
  </>
}
