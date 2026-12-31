import model from './xr-heads.gltf.js'
const cache=[]
let meshBytes
function read(key){
 if(!meshBytes){
  const stream=atob(model.buffers[0].uri.split(',')[1])
  meshBytes=Uint8Array.from(stream,c=>c.charCodeAt(0)).buffer
 }
 const a=model.accessors[key],v=model.bufferViews[a.bufferView]
 return a.type==='SCALAR'?new Uint16Array(meshBytes,v.byteOffset,a.count):new Float32Array(meshBytes,v.byteOffset,a.count*(a.type==='VEC2'?2:3))
}
// Convert glTF Y-up to the simulation's Z-up frame and skin to the animated head joint.
export function facialSurface(index,emotion,mouth,blink){
 const id=[0,1,3,2,2,3,1,0][index]
 if(!cache[id]){
  const p=model.meshes[id].primitives[0],a=p.attributes
  const vertices=read(p.indices)
  const base=read(a.POSITION),normal=read(a.NORMAL),tex=read(a.TEXCOORD_0)
  const targets=p.targets.map(t=>read(t.POSITION))
  cache[id]={vertices,base,normal,tex,targets,poses:new Map()}
 }
 const {vertices,base,normal,tex,targets:[jaw,close,brow],poses}=cache[id]
 const key=emotion*10+mouth*2+Number(blink)
 if(poses.has(key))return poses.get(key)
 const dst=new Float32Array(vertices.length*9)
 const gap=mouth*(emotion===2?.334:.19),shut=blink?1:0,tension=emotion*.5
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i]*3,b=i*9
  for(let k=0;k<3;k++){
   const j=a+[0,2,1][k],dir=k===1?-1:1
   dst[b+k]=dir*(base[j]+jaw[j]*gap+close[j]*shut+brow[j]*tension)
   dst[b+3+k]=dir*normal[j]
  }
  dst[b+6]=-2;dst[b+7]=tex[vertices[i]*2];dst[b+8]=tex[vertices[i]*2+1]
 }
 poses.set(key,dst)
 return dst
}
