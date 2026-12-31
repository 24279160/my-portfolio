// Rebuild the four original head meshes, in metres and glTF Y-up coordinates.
// The little reader in xr-faces.js consumes this precise glTF subset. No loader or CDN.
import {writeFileSync} from 'node:fs'
const gltf={asset:{version:'2.0',generator:'Ren · XR head studies'},scene:0,
 scenes:[{nodes:[0,1,2,3]}],nodes:[],meshes:[],materials:[{pbrMetallicRoughness:{baseColorTexture:{index:0},roughnessFactor:.55,metallicFactor:0}}],
 textures:[{source:0}],images:[{uri:'/images/xr-skin.png'}],accessors:[],bufferViews:[]}
const chunks=[]
let total=0
function accessor(data,type){
 const n={SCALAR:1,VEC3:3,VEC2:2}[type]
 const buffer=type==='SCALAR'?new Uint16Array(data):new Float32Array(data)
 const bytes=Buffer.from(buffer.buffer)
 const id=gltf.bufferViews.push({buffer:0,byteOffset:total,byteLength:bytes.length})-1
 chunks.push(bytes);total+=bytes.length
 if(total%4){chunks.push(Buffer.alloc(4-total%4));total+=4-total%4}
 const a={bufferView:id,componentType:type==='SCALAR'?5123:5126,count:data.length/n,type}
 if(n===3){
  a.min=[Infinity,Infinity,Infinity];a.max=[-Infinity,-Infinity,-Infinity]
  for(let j=0;j<buffer.length;j++){a.min[j%3]=Math.min(a.min[j%3],buffer[j]);a.max[j%3]=Math.max(a.max[j%3],buffer[j])}
 }
 return gltf.accessors.push(a)-1
}
const {sin,cos,PI,abs,exp,min,max}=Math
const gauss=(value,width)=>exp(-((value/width)**2))
const profiles=[
 // v, horizontal radius, depth at face, depth at back of cranium in mm, u radius
 [4,2,9,12,2],[12,28,39,62,45],[29,50,69,86,82],[55,70,87,104,138],[82,81,99,111,161],
 [108,87,105,114,176],[143,90,108,116,181],[178,89,107,115,177],
 [202,85,106,112,172],[219,83,106,109,163],[232,82,105,107,160],[241,82,103,105,157],
 [251,82,101,103,156],[260,82,101,101,156],[264,82,101,100,156],[270,82,101,99,156],
 [279,82,102,97,155],[295,83,103,94,156],[313,82,103,89,155],[332,80,102,83,152],
 [346,79,101,78,149],[357,77,101,73,147],[367,76,101,67,146],[377,75,100,61,144],
 [386,74,100,54,142],[400,73,100,43,140],[416,72,101,32,138],
 [428,71,102,23,136],[436,70,101,17,134],[436,70,101,17,134],[444,69,102,12,133],
 [454,68,101,6,131],[470,65,98,0,125],[484,61,98,-8,114],[502,54,99,-18,96],
 [519,45,98,-32,78],[533,33,92,-49,58],[541,22,86,-59,40],[546,10,79,-66,15],[548,1,73,-71,1]
]
const layout=[
 [322,0,264,436,548,1,1,1],[941,0,263,430,544,1.045,1.035,.97],
 [318,627,263,429,533,.996,.99,.98],[944,627,262,432,535,1,1.01,1.01]
]
for(let model=0;model<4;model++){
 const [mx,my,eye,mouth,chin,wide,uScale,height]=layout[model]
 const pos=[],uv=[],indices=[],jaw=[],blink=[],brow=[]
 const seg=48
 const bias=t=>t<264?t*eye/264:t<436?eye+(t-264)*(mouth-eye)/172:mouth+(t-436)*(chin-mouth)/112
 for(let row=0;row<profiles.length;row++){
  const [v,r,front,rear,span]=profiles[row]
  for(let j=0;j<=seg;j++){
   // Non-uniform sampling puts most edges around the eyelids, nares, cheeks and lips.
   const s=(j-seg*.5)*2/seg,a=s*(1.16+(PI-1.16)*s*s),c=cos(a),p=sin(a)
   const x=p*r*wide,ax=abs(x)
   const face=max(0,c)
   const m=gauss(ax,22),lids=gauss(ax-32,17)*gauss(v-264,18)
   const base=(front-rear)*.5+(front+rear)*.5*c
   const cheeks=gauss(ax-43,22)*gauss(v-320,44)*6
   const socket=gauss(ax-34,23)*gauss(v-262,30)*8
   const bridge=gauss(ax,10.3)*gauss(v-310,67)*15
   const tip=gauss(ax,12)*gauss(v-350,21)*19
   const nostril=gauss(ax-14,6.1)*gauss(v-360,16)*9
   const philtrum=gauss(ax-4,3.5)*gauss(v-398,23)*1.1
   const lip=gauss(ax,22)*(gauss(v-428,8)*2.6+gauss(v-444,9)*3.2)
   const depth=base+face*(cheeks-socket+bridge+tip+nostril+philtrum+lip+lids*5.1+gauss(ax-33,23)*gauss(v-224,16)*3)
   const z=(264-v)*.418*height-6+max(0,-c)*max(0,v-387)*.18
   pos.push(x*.001,z*.001,depth*.001)
   // Side hair wraps around the back of the skull. UVs are attached to the mesh.
   let u=mx+p*span*uScale,t=my+bias(v)
   if(c<-.04){
    const edge=min(1,(-c-.04)*5)
    const tuft=model===1?32:55
    const nape=tuft
    u=u*(1-edge)+(mx+p*max(10,span*.52))*edge
    t=t*(1-edge)+(my+(v<24?bias(v):nape+v*.045))*edge
   }
   if(v<12)t=my+max(14,bias(v))
   uv.push(u/1254,t/1254)
   const lower=row>=29
   const gape=lower?max(0,1-ax*ax/610)*gauss(v-436,85)*face:0
   const chinDrop=lower?min(1,(v-436)/45)*face:0
   jaw.push(x*m*gauss(v-435,24)*face*.00009,-.017*gape-.004*chinDrop,-.003*chinDrop)
   const close=(265-v)*.00042*gauss(ax-33,20)*gauss(v-264,16)*face
   blink.push(0,close,max(0,.0017*lids*face))
   brow.push(0,gauss(v-224,31)*face*(.0027-.009*gauss(ax-17,20)),.001*gauss(v-221,23)*face)
   if(row&&j&&row!==29){
    const k=row*(seg+1)+j,prev=k-seg-1
    indices.push(prev-1,k-1,k,prev-1,k,prev)
   }
  }
 }
 // Vertex normals, shared through the neutral mouth seam.
 const normal=new Array(pos.length).fill(0)
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=indices.slice(i,i+3).map(k=>k*3)
  for(let k=0;k<3;k++){
   const u=(k+1)%3,v=(k+2)%3
   const q=(pos[b+u]-pos[a+u])*(pos[c+v]-pos[a+v])-(pos[b+v]-pos[a+v])*(pos[c+u]-pos[a+u])
   for(const n of [a,b,c])normal[n+k]+=q
  }
 }
 // Smooth the duplicated mouth ring beyond the lip corners and the rear UV seam.
 function join(a,b){
  for(let k=0;k<3;k++){const sum=normal[3*a+k]+normal[3*b+k];normal[3*a+k]=sum;normal[3*b+k]=sum}
 }
 for(let j=0;j<=seg;j++)if(abs(pos[(28*(seg+1)+j)*3])>.019)join(28*(seg+1)+j,29*(seg+1)+j)
 for(let i=0;i<profiles.length;i++)join(i*(seg+1),i*(seg+1)+seg)
 for(let i=0;i<normal.length;i+=3){
  const len=Math.hypot(...normal.slice(i,i+3))||1
  for(let j=0;j<3;j++)normal[i+j]/=len
 }
 const primitive={attributes:{POSITION:accessor(pos,'VEC3'),NORMAL:accessor(normal,'VEC3'),TEXCOORD_0:accessor(uv,'VEC2')},
 indices:accessor(indices,'SCALAR'),material:0,targets:[jaw,blink,brow].map(d=>({POSITION:accessor(d,'VEC3')}))}
 gltf.nodes.push({mesh:model,name:'Head '+(model+1)})
 gltf.meshes.push({primitives:[primitive],weights:[0,0,0],extras:{targetNames:['Jaw open','Blink','Brow tension']}})
}
gltf.buffers=[{byteLength:total,uri:'data:application/octet-stream;base64,'+Buffer.concat(chunks).toString('base64')}]
writeFileSync('src/xr-heads.gltf.js','// Generated with node scripts/sculpt-heads.mjs\nexport default '+JSON.stringify(gltf)+'\n')
