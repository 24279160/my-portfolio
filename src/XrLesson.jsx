// The same grayscale checkpoint artwork appears in preparation and debrief.
// Crop within a responsive frame to preserve the original image file.
export default function XrLesson({en}){
 return <div className="rp-image" role="img" aria-label={en?'Road checkpoint illustration':'路檢站與車輛示意圖'}>
  <img width="960" height="540" loading="lazy" src="/images/xr-preparation.png" alt=""/>
 </div>
}
