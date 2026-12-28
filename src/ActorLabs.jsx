import {useState} from 'react'
import {ZoomImage} from './Widgets.jsx'

export function ActorAnnotation({en}){
  const [detailed,setDetailed] = useState(true)
  const clues = en ? ['Sideways','Leaning forward','One knee down'] : ['身體側向','上身前傾','單膝著地']
  return <figure className="ac8-lab" id="actor-annotation">
    <div className="ac8-compare">
      <div className="ac8-pose">
        <ZoomImage src="/images/actor-label.png" width={1157} height={489}
          alt={en?'AI illustration of a figure turning sideways and leaning forward on one knee':'AI 示意圖，人物側身向前傾並單膝跪下'} />
        {detailed && <div className="ac8-points" aria-hidden="true">
          {clues.map((clue,i)=><span key={i}>{i+1}</span>)}
        </div>}
      </div>
      <div className="ac8-caption">
        <div className="ac8-options" role="group" aria-label={en?'Compare motion labels':'比較兩種動作標註'}>
          <button type="button" aria-controls="ac8-description" aria-pressed={!detailed} onClick={()=>setDetailed(false)}>{en?'Action only':'只寫動作'}</button>
          <button type="button" aria-controls="ac8-description" aria-pressed={detailed} onClick={()=>setDetailed(true)}>{en?'Include posture':'補上姿態'}</button>
        </div>
        <div id="ac8-description" aria-live="polite" aria-atomic="true">
          <strong>{detailed
            ?(en?'“Turn sideways and lean forward on one knee”':'「側身向前傾並單膝跪下」')
            :(en?'“Kneel”':'「跪下」')}</strong>
          {detailed && <ol className="ac8-clues">{clues.map((clue,i)=><li key={i}><span aria-hidden="true">{i+1}</span>{clue}</li>)}</ol>}
          <p>{detailed
            ?(en?'The label captures how the figure faces, leans and rests on one knee. A creator can specify each of those details.':'創作者如果想拍一個人側身跪下的鏡頭，就能從描述看出人物朝向、上身角度和著地的姿勢。')
            :(en?'This label could describe someone upright on both knees just as easily as the figure shown here, leaning forward on one knee.':'只看「跪下」，無法分辨人物是雙膝跪直，還是像圖中一樣側身前傾、單膝著地。')}</p>
        </div>
      </div>
    </div>
    <figcaption>{en?'Compare the two labels on the same pose. Select the image to see the full sequence. The AI illustration protects confidential material.':'切換標註，對照同一個姿勢。點圖可放大查看完整動作。基於保密考量，這裡使用 AI 生成的示意圖。'}</figcaption>
  </figure>
}
