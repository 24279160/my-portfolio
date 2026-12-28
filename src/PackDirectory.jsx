import { useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import galleryStyles from './styles/pack-gallery.css?inline'
import { useEnglish } from './language.js'

const characters = [
  {
    name: 'HD Urban Kings',
    image: '/images/pack-hd-urban-kings.webp',
    letterboxed: true,
    url: 'https://www.reallusion.com/contentstore/character-creator/3d-character/hd-urban-kings-mixer/default.html',
    media: [
      ['creator', 'https://www.youtube.com/watch?v=Jgw3yJwSIuY'],
      ['creator', 'https://www.youtube.com/watch?v=kCpBmEw47Y8'],
      ['article', 'https://magazine.reallusion.com/2026/01/16/cc5-hd-pipeline-workflow-creating-fortnite-style-action-heroes-for-animation/'],
    ],
  },
  {
    name: 'HD Dark Explorers',
    image: '/images/pkdark.jpg',
    url: 'https://www.reallusion.com/contentstore/character-creator/3d-character/cartoon-characters-dark-explorers-combo/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=UnpZE5kop0Y'],
    ],
  },
  {
    name: 'HD Alien Mixer',
    image: '/images/pack-hd-alien-mixer.webp',
    url: 'https://www.reallusion.com/contentstore/character-creator/3d-character/hd-alien-mixer/default.html',
    media: [
      ['creator', 'https://www.youtube.com/watch?v=LrylzbdLFZQ'],
      ['creator', 'https://www.youtube.com/watch?v=HzKiada-fsg'],
      ['creator', 'https://www.youtube.com/watch?v=-EwWi3GNk3k'],
      ['creator', 'https://www.youtube.com/watch?v=DiLcVr3smaU'],
      ['article', 'https://magazine.reallusion.com/2025/09/24/mix-custom-aliens-into-infinite-characters-with-cc5-actormixer-pro/'],
    ],
  },
]

const motions = [
  {
    name: 'SWAT Stunts',
    image: '/images/wireswat.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-swat-stunts/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=jelcWCUGWPE'],
      ['behind', 'https://www.youtube.com/watch?v=mUF7KMa4RVM'],
      ['creator', 'https://www.youtube.com/watch?v=KszhWQMvA9o'],
    ],
  },
  {
    name: 'Laser Sword',
    image: '/images/pklaser.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/legendary-hero-series-laser-sword/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=GQUJ2nKEC4c'],
      ['creator', 'https://www.youtube.com/watch?v=AcTxP3CTm-M'],
      ['article', 'https://magazine.reallusion.com/2025/10/16/libertas-review-laser-sword-pack-for-epic-cinematic-fights/'],
    ],
  },
  {
    name: 'Gorilla Combo',
    image: '/images/pack-gorilla-combo.webp',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/gorilla-combo/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=lDozTwLeswM'],
      ['behind', 'https://www.youtube.com/watch?v=4e0VZlEmGW4'],
      ['article', 'https://magazine.reallusion.com/2025/11/10/the-making-of-3d-gorilla-animations/'],
    ],
  },
  {
    name: 'Fight Stunts',
    image: '/images/wirefight.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-fight-stunts/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=2LdM10wKdcA'],
      ['behind', 'https://www.youtube.com/watch?v=mUF7KMa4RVM'],
      ['creator', 'https://www.youtube.com/watch?v=KszhWQMvA9o'],
    ],
  },
  {
    name: 'Explosion Stunts',
    image: '/images/wireexplosion.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/film-wirework-series-explosion-stunts/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=ACpLcq7ypf4'],
      ['behind', 'https://www.youtube.com/watch?v=mUF7KMa4RVM'],
    ],
  },
  {
    name: 'BMX',
    image: '/images/pack-bmx.webp',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/bmx/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=1gSeYwJdSwA'],
      ['behind', 'https://www.youtube.com/watch?v=TjXtwN7Kn8I'],
      ['creator', 'https://www.youtube.com/watch?v=ByYpo-_LCBA'],
      ['article', 'https://magazine.reallusion.com/2024/12/23/how-bmx-pushes-the-boundaries-of-motion-capture/'],
    ],
  },
  {
    name: 'Avenging Warriors',
    image: '/images/pack-avenging-warriors.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/legendary-hero-series-avenging-warriors/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=b3BM4_6Uw9k'],
    ],
  },
  {
    name: 'Aquatic Legends',
    image: '/images/pkaquatic.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/legendary-hero-series-aquatic-legends/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=J4GreNAYuxw'],
    ],
  },
  {
    name: 'Aerial Fighter',
    image: '/images/pkaerial.jpg',
    url: 'https://www.reallusion.com/contentstore/iclone/3d-animation/legendary-hero-series-aerial-fighter/default.html',
    media: [
      ['trailer', 'https://www.youtube.com/watch?v=ddGiG0m34Nc'],
      ['creator', 'https://www.youtube.com/watch?v=EK5pN8_Tbx0'],
    ],
  },
]

const allPacks = [...characters, ...motions]

function PackLinks({pack, labels, active}) {
  const {name, url, media} = pack
  return <div className="pk-links" hidden={!active}>
    {[['page',url],...media].map(([kind, href], i, links) => {
      const repeated = links.filter(([k]) => k === kind).length > 1
      const index = links.slice(0, i + 1).filter(([k]) => k === kind).length
      const label = labels[kind] + (repeated ? ' ' + index : '')
      return <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={name+' · '+label}>
        {label}<ArrowUpRight size={16} aria-hidden="true" />
      </a>
    })}
  </div>
}

export default function PackDirectory() {
  const en = useEnglish()
  const labels = en
    ? {page:'Official product page', trailer:'Trailer', behind:'Behind the scenes', creator:'Creator showcase', article:'Magazine article'}
    : {page:'官方商品頁', trailer:'預告片', behind:'幕後製作', creator:'創作者作品', article:'雜誌專文'}
  const groups = [
    [en ? 'Characters' : '角色商品', characters],
    [en ? 'Motions' : '動作商品', motions],
  ]
  const viewer = useRef(null)
  const [current, setCurrent] = useState(0)
  const selected = allPacks[current]

  function show(pack) {
    setCurrent(allPacks.indexOf(pack))
    viewer.current.showModal()
    viewer.current.scrollTop = 0
  }

  function move(direction) {
    setCurrent(i => (i + direction + allPacks.length) % allPacks.length)
  }

  function onKey(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      // Keep focus on a visible control if the outgoing pack's link is focused.
      if (event.target.closest('a')) viewer.current.querySelector('.pk-close').focus()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return <div className="pk-showcase" id="packs">
    <style>{galleryStyles}</style>
    <h3>{en ? 'Character and motion packs' : '角色與動作商品一覽'}</h3>
    <div className="pk-hint">{en ? 'Select a cover or pack name for a larger image and links to the official page, videos and articles.' : '點選封面或商品名稱，放大查看圖片、前往官方商品頁，或瀏覽相關影片與專文。'}</div>
    {groups.map(([label, packs]) => <div key={packs[0].name}>
      <h4>{label}<span>{String(packs.length).padStart(2,'0')}</span></h4>
      <div className="pk-grid">
        {packs.map(pack =>
          <button key={pack.name} className="pk-tile" type="button" aria-haspopup="dialog" aria-controls="pk-preview" onClick={() => show(pack)}>
            <span className="pk-thumb"><img src={pack.image} data-letterboxed={pack.letterboxed} loading="lazy" alt="" /></span>
            <span className="pk-label" lang="en">{pack.name}<Plus size={17} aria-hidden="true" /></span>
          </button>
        )}
      </div>
    </div>)}
    <dialog ref={viewer} className="pk-pop" id="pk-preview" aria-labelledby="pk-name"
      onClick={event => { if (event.target === viewer.current) viewer.current.close() }}
      onKeyDown={onKey}>
      <div className="pk-top">
        <strong id="pk-name" lang="en" aria-live="polite">{selected.name}</strong>
        <span className="pk-counter">{current + 1} / {allPacks.length}</span>
        <button className="pk-close" type="button" aria-label={en?'Close preview':'關閉商品預覽'} onClick={() => viewer.current.close()}><X size={21} /></button>
        <button type="button" aria-label={en?'Previous pack':'上一款商品'} onClick={() => move(-1)}><ChevronLeft size={21} /></button>
        <button type="button" aria-label={en?'Next pack':'下一款商品'} onClick={() => move(1)}><ChevronRight size={21} /></button>
      </div>
      <div className="pk-image">
        <img key={selected.name} src={selected.image} data-letterboxed={selected.letterboxed} loading="lazy" alt={selected.name+(en?' pack artwork':' 商品主視覺')} />
      </div>
      {allPacks.map((pack, i) => <PackLinks key={pack.name} pack={pack} active={i===current} labels={labels} />)}
    </dialog>
  </div>
}
