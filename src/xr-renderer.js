// WebGL 1.0. A street-space shadow map remains stable as the instructor orbits.
// No external images, services, fonts or model downloads at runtime.
import {street} from './streetscape.js'
import {sedan} from './vehicles.js'

const vertex = `
attribute vec3 position, normal, color;
uniform vec3 eye, cx, cy, cz, sun;
uniform vec2 scale, center;
uniform float pass;
varying highp vec3 world;
varying mediump vec3 norm, albedo;
varying highp vec3 proj;

void main(){
 world=position;
 norm=normal;
 albedo=color;
 vec3 q=position;
 // Shear the world along the light vector for an orthographic depth pass.
 proj=vec3((q.xy-q.z*sun.xy/sun.z-vec2(0.,2.5))/vec2(16.,21.)+.5,q.z/20.);
 if(pass>1.5){
  gl_Position=vec4(proj.xy*2.-1.,1.-2.*proj.z,1.);

 }else{
  if(pass>.5)q.z=-q.z;
  vec3 d=q-eye;
  float depth=dot(d,cz);
  gl_Position=vec4(dot(d,cx)*scale.x+center.x*depth,dot(d,cy)*scale.y+center.y*depth,1.001*depth-.065,depth);
 }
}`
const fragment = `
precision highp float;
uniform sampler2D atlas, shadows, mirror, skinMap;
uniform vec3 eye,sun,fog,keyLight,skyLight;
uniform vec2 pixel, feet[7];
uniform float pass, actors, night, rain, cloud, tick, cars, lamps, softness;
varying highp vec3 world;
varying mediump vec3 norm,albedo;
varying highp vec3 proj;

float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 v){
 vec3 a=fract(v.xyx*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float shadeAt(vec2 uv,float z){
 vec2 bits=texture2D(shadows,uv).rg;
 return smoothstep(.0008,.0029,dot(bits,vec2(1.,1./255.))-z);
}
float visibility(vec3 n){
 vec2 uv=proj.xy;
 if(uv.x<.002||uv.y<.002||uv.x>.998||uv.y>.998)return 1.;
 vec2 a=vec2(.95,.44)*softness;
 float bias=.0004+.0012*(1.-max(0.,dot(n,sun)));
 float z=proj.z+bias;
 float o=(shadeAt(uv+a,z)+shadeAt(uv-a,z)+shadeAt(uv+vec2(-a.y,a.x),z)+shadeAt(uv+vec2(a.y,-a.x),z))*.25;
 vec2 m=abs(uv-.5);
 return 1.-o*(1.-smoothstep(.405,.5,max(m.x,m.y)));
}
bool nearRGB(vec3 col,vec3 ref){return all(lessThan(abs(col-ref/255.),vec3(.0022)));}
float carShade(vec2 p){
 vec2 d=abs(p)-vec2(.78,1.81);
 return 1.-smoothstep(0.,.42,length(max(d,0.)));
}
float beam(vec3 p,vec3 n,vec3 origin){
 vec3 d=origin-p;
 return (.16+.84*sat(dot(n,normalize(d))))/(1.+.155*dot(d,d));
}
vec3 specBRDF(vec3 n,vec3 l,vec3 v,float roughness,vec3 f0){
 vec3 h=normalize(l+v);
 float nh=sat(dot(n,h)),nl=sat(dot(n,l)),nv=sat(dot(n,v));
 float a=roughness*roughness,a2=a*a;
 float f=nh*nh*(a2-1.)+1.;
 float k=.125*(roughness+1.)*(roughness+1.);
 float g=nl/max(.001,(nl*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 fresnel=f0+(1.-f0)*pow(1.-sat(dot(h,v)),5.);
 return min(vec3(.85),fresnel*(g*a2/(12.56637*f*f+.0001)));
}
void main(){
 if(pass>1.5){
  float t=clamp(proj.z,0.,.99999)*255.;
  gl_FragColor=vec4(floor(t)/255.,fract(t),0.,1.);
  return;
 }
 vec3 p=world,n=normalize(norm),v=normalize(eye-world);
 vec2 xy=p.xy;
 vec3 c=albedo;
 bool portrait=c.r< -1.5;
 bool signFace=c.r<-.1&&!portrait;
 if(portrait)c=texture2D(skinMap,c.gb).rgb;
 if(signFace)c=texture2D(atlas,c.gb).rgb;
 bool road=p.z<.011&&n.z>.98&&abs(p.x)<3.45&&actors<.5;
 if(pass>.5&&p.z<.022)discard;
 float normalView=sat(dot(n,v)), rim=pow(sat(1.-abs(dot(n,v))),3.);
 float ndl=sat(dot(n,sun));
 bool glass=nearRGB(c,vec3(73,115,138));
 bool pane=nearRGB(c,vec3(56,78,92));
 bool chrome=nearRGB(c,vec3(185,199,209));
 bool paint=nearRGB(c,vec3(167,179,188))||nearRGB(c,vec3(221,222,218))||nearRGB(c,vec3(66,82,104))||nearRGB(c,vec3(224,219,205));
 bool skin=portrait||(actors>.5&&c.r>.575&&c.g>.645*c.r&&c.g<c.r*.86&&c.b<c.g);
 bool bright=nearRGB(c,vec3(255,204,131))||nearRGB(c,vec3(255,239,191))||nearRGB(c,vec3(255,87,53))||nearRGB(c,vec3(89,255,212));
 bool headlamp=nearRGB(c,vec3(255,244,215))||nearRGB(c,vec3(255,66,69))||nearRGB(c,vec3(65,139,255));
 float quality=1.-smoothstep(5.,19.,1./max(.0001,gl_FragCoord.w));
 float shade=pass>.5?1.:visibility(n);
 // Soft fill from the open end of the street remains visible under an awning.
 float fill=sat(dot(n,vec3(.57,-.74,.35)));
 float ao=.68+.32*smoothstep(0.,.32,p.z);
 float rough=skin?.49:actors>.5?.78:.88;
 float metal=0.;
 if(!portrait&&(paint||glass||pane||chrome)){rough=chrome?.24:paint?.325:.18;metal=chrome?.82:paint?.38:.07;}
 if(actors>.5){
  // Break up the larger fabric panels. The weave is fine enough to disappear in the wide view.
  vec2 cloth=vec2((p.x+p.y)*63.,p.z*89.);
  float fiber=(hash(floor(cloth*2.))-.5)*.088+sin(cloth.y+cloth.x*.3)*.014;
  if(!skin)c*=1.+quality*fiber;
  ao*=.95+.05*n.z;
 }else if(p.z>.115&&p.z<.13&&abs(p.x)>3.43&&n.z>.95){
  vec2 grout=abs(fract(p.xy*vec2(2.5,1.55))-.5);
  c*=.81+.13*hash(floor(p.xy*vec2(2.5,1.55)))-.20*smoothstep(.463,.498,max(grout.x,grout.y))*quality;
 }else if(!signFace&&!road&&!paint&&!chrome&&!glass&&!pane){
  c*=.96+.073*noise(vec2(p.x+p.y,p.z)*17.)*quality;
 }
 vec3 amb=skyLight*(.78+.22*n.z);
 vec3 direct=keyLight*mix(.115,1.,shade)*(.92*ndl+.035);
 vec3 warm=vec3(1.,.665,.37);
 float lane=beam(p,n,vec3(2.55,1.8,4.7))+beam(p,n,vec3(-2.55,8.3,4.7))+beam(p,n,vec3(-2.55,-4.7,4.7));
 float shops=exp(-.42*abs(abs(p.x)-4.9))*(.52+.32*cos(p.y*1.047))*(1.-smoothstep(2.8,4.,p.z));
 amb+=night*warm*(lane*.87+shops*.50);
 if(actors>.5){
  amb+=vec3(.14,.13,.12)*(.2+.67*normalView)+vec3(.13,.16,.2)*night+vec3(.23,.196,.172)*fill;
  if(skin){
   direct*=vec3(.51,.61,.68);
   amb+=vec3(.054,.042,.039)+.11*sat(dot(-n,sun))*vec3(.99,.43,.30);
  }
 }
 if(portrait){
  amb=amb*.64+vec3(.271,.276,.292)+.052*normalView;
  direct*=.78;
  rough=.58;
 }
 vec3 base=c*(1.-metal*.38)*(amb+direct)*ao;
 if(actors>.5)base*=.90+.12*max(n.z,fill);
 if(actors>.5&&skin)base=mix(base,base*vec3(1.02,.985,.978),.66);
 vec3 spec=specBRDF(n,sun,v,rough,mix(vec3(skin?.023:.04),c,metal));
 base+=spec*shade*keyLight*(skin?.41:1.);
 base+=rim*(actors>.5?.105:.044)*mix(vec3(.79,.86,1.),warm,.6*night);
 if(!portrait&&(paint||glass||chrome||pane)){
  vec3 r=reflect(-v,n);
  float heights=.17+.21*noise(vec2(floor(7.*r.x+3.*r.y),2.));
  float sky=smoothstep(heights-.14,heights+.09,r.z);
  vec3 env=mix(vec3(.11,.138,.19),fog*1.27,sky);
  float frame=smoothstep(.8,.99,sin(17.*r.x+10.*r.y+p.z*1.2));
  env+=warm*night*(1.-sky)*(.15+frame*.65)*smoothstep(-.65,.1,r.z);
  float f=glass?.41:pane?.34:chrome?.54:.19;
  base=mix(base,env,clamp(f+.47*rim,0.,.92));
  if(paint)base+=.08*sat(r.z)*skyLight;
 }
 if(!portrait&&(bright||headlamp||signFace)){
  float intensity=headlamp?1.:bright?.44+night:.3+.66*night;
  base=mix(base,c*(1.+.23*night),sat(intensity));
 }
 if(road){
  vec2 t=xy*vec2(1.45,.76);
  float grain=hash(floor(xy*112.))-.5;
  float aggregate=noise(t*21.)-.5;
  float wet=rain*(.29+.58*smoothstep(.29,.72,noise(t*1.65)+.14*aggregate));
  float gutter=smoothstep(2.96,3.45,abs(xy.x));
  float track=1.-smoothstep(.03,.34,abs(abs(xy.x)-.96));
  float shadow=step(.5,cars)*carShade(xy-vec2(-2.38,4.))+step(1.5,cars)*carShade(xy-vec2(2.36,7.54))+step(2.5,cars)*carShade(vec2(abs(xy.x)-2.32,xy.y+7.));
  float contact=0.;
  for(int j=0;j<7;j++){
   vec2 delta=xy-feet[j];
   contact+=.36*exp(-dot(delta,delta)*9.);
  }
  base*=1.33-contact+(.26*grain+.21*aggregate)*quality-.34*gutter-.064*track-.13*noise(t*4.)-.62*shadow;
  if(lamps>.5&&cars>.5){
   vec2 car=vec2(abs(xy.x+2.38)-.58,1.87-xy.y);
   float cone=1.-smoothstep(.04,.39+max(0.,car.y)*.42,abs(car.x));
   base+=vec3(1.,.89,.66)*cone*smoothstep(-.04,.62,car.y)*(1.-smoothstep(.7,5.6,car.y))*.58;
  }
  if(rain>.01){
   vec2 uv=gl_FragCoord.xy*pixel;
   vec2 ripple=vec2(grain*.003,(aggregate*.057+grain*.009+.004*sin(134.*xy.y+tick*3.)));
   vec2 q=uv+ripple;
   vec3 bounce=.50*texture2D(mirror,q).rgb+.25*(texture2D(mirror,q+vec2(0.,.014)).rgb+texture2D(mirror,q-vec2(0.,.014)).rgb);
   base=mix(base*.78,bounce*(1.-shadow*.58),wet*(.34+.40*(1.-normalView)));
   vec2 drop=floor(xy*2.4);
   float wave=fract(tick*1.82+hash(drop)*14.);
   float radius=length(fract(xy*2.4)-vec2(.3+.4*hash(drop),.3+.4*hash(drop.yx)));
   base+=quality*wet*.16*(1.-wave)*(1.-smoothstep(.001,.025,abs(radius-.24*wave)));
  }
 }
 float travel=1./max(.0001,gl_FragCoord.w);
 float mist=smoothstep(4.8,cloud>.5?31.:43.,travel)*.82;
 vec3 rgb=mix(base,fog,mist);
 // Shoulder roll-off for illuminated windows and bare metal, retain warm mids.
 rgb=max(vec3(0.),rgb);
 rgb=rgb/(vec3(1.)+.37*max(vec3(0.),rgb-.68));
 if(pass<.5){
  vec2 screen=gl_FragCoord.xy*pixel-.5;
  rgb*=1.035-.22*dot(screen,screen);
  rgb+=(hash(gl_FragCoord.xy)-.5)/255.;
 }
 gl_FragColor=vec4(rgb,glass?.43+.38*rim:1.);
}`

// Locally typeset signage is packed into one atlas. Vertices with a negative red
// channel carry UV coordinates in the other two, preserving the actor vertex format.
function lettering(gl,texture){
 const paper=document.createElement('canvas')
 paper.width=1024;paper.height=2048
 const pen=paper.getContext('2d'),slots=new Map()
 const css=c=>typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0')
 const plus=(a,b)=>a.map((x,i)=>x+b[i])
 let dirty=true
 function attach(g){
  g.sign=(p,r,u,word,bg=0x26323c,fg=0xf9f5ea)=>{
   const vert=Math.hypot(...u)>Math.hypot(...r)
   const label=String(word)
   const key=[label,bg,fg,vert].join('|')
   let id=slots.get(key)
   if(id===undefined){
    id=slots.size
    if(id>=32)return
    slots.set(key,id)
    pen.save();pen.translate(id%2*512+256,Math.floor(id/2)*128+64)
    pen.fillStyle=css(bg);pen.fillRect(-256,-64,512,128)
    pen.textAlign='center';pen.textBaseline='middle'
    pen.fillStyle=css(fg);pen.font='bold 94px "PingFang TC", "Noto Sans TC", sans-serif'
    const letters=Array.from(label),step=Math.min(142,448/letters.length)
    for(let j=0;j<letters.length;j++){
     pen.save();pen.translate(step*(j-(letters.length-1)*.5),0)
     if(vert)pen.rotate(-Math.PI/2)
     pen.fillText(letters[j],0,6,step*.95);pen.restore()
    }
    pen.restore();dirty=true
   }
   const b=plus(p,r),d=plus(p,u)
   g.quad(p,b,plus(b,u),d,0xffffff)
   const data=g.data()
   let i=data.length-48
   for(const [x,y] of [[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]]){
    data[i]=-1
    data[i+1]=(id%2*512+4+504*(vert?y:x))/1024
    data[i+2]=(Math.floor(id/2)*128+4+120*(vert?1-x:y))/2048
    i+=9
   }
  }
  return g
 }
 return {attach,sync(){
  if(!dirty)return
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paper)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  dirty=false
 }}
}

const times=[
 {fog:[.69,.805,.88],sky:[.69,.755,.84],key:[.76,.68,.55],sun:[.32,-.35,.91],night:0},
 {fog:[.806,.683,.647],sky:[.437,.49,.593],key:[.83,.566,.332],sun:[.245,-.764,.62],night:.55},
 {fog:[.081,.138,.235],sky:[.205,.287,.433],key:[.28,.33,.46],sun:[.49,.23,.84],night:1}
]
const tint=(c,t)=>c.map(x=>x*t)
export function renderContext(canvas,geometry,refresh){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const program=gl.createProgram(),buffers=[],textures=[],targets=[]
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(kind)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const un={}
 for(const key of 'eye cx cy cz scale center pass sun keyLight skyLight fog cars night cloud rain tick lamps pixel feet atlas shadows mirror skinMap actors softness'.split(' '))un[key]=gl.getUniformLocation(program,key==='feet'?'feet[0]':key)
 const attrib=['position','normal','color'].map(k=>gl.getAttribLocation(program,k))
 for(const a of attrib)gl.enableVertexAttribArray(a)
 function buffer(){
  const buf={handle:gl.createBuffer(),count:0}
  buffers.push(buf.handle)
  return buf
 }
 function fill(buf,data,stream=false){
  buf.count=data.length/9
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.handle)
  gl.bufferData(gl.ARRAY_BUFFER,data,stream?gl.STREAM_DRAW:gl.STATIC_DRAW)
 }
 function draw(buf){
  if(!buf.count)return
  gl.bindBuffer(gl.ARRAY_BUFFER,buf.handle)
  attrib.forEach((a,i)=>gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12))
  gl.drawArrays(gl.TRIANGLES,0,buf.count)
 }
 function texture(unit,slot,filter){
  gl.activeTexture(gl.TEXTURE0+unit)
  const tex=gl.createTexture()
  textures.push(tex);gl.bindTexture(gl.TEXTURE_2D,tex)
  for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,field,gl.CLAMP_TO_EDGE)
  for(const field of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,filter)
  gl.uniform1i(un[slot],unit)
  return tex
 }
 function target(unit,slot,w,h,filter){
  const tex=texture(unit,slot,filter)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  const fb=gl.createFramebuffer(),z=gl.createRenderbuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.bindRenderbuffer(gl.RENDERBUFFER,z)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('XR render target unavailable')
  const out={fb,z,w,h,tex,unit}
  targets.push(out);return out
 }
 const atlas=texture(0,'atlas',gl.LINEAR),signs=lettering(gl,atlas)
 const skinMap=texture(3,'skinMap',gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([197,143,110,255]))
 let faceImage=null
 if(typeof Image!=='undefined'){
  faceImage=new Image()
  faceImage.onload=()=>{
   gl.activeTexture(gl.TEXTURE0+3);gl.bindTexture(gl.TEXTURE_2D,skinMap)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,faceImage)
   refresh?.()
  }
  faceImage.src='/images/xr-skin.png'
 }
 const compact=canvas.clientWidth<500
 const size=compact?512:1024
 const shadow=target(1,'shadows',size,size,gl.NEAREST)
 const reflection=target(2,'mirror',compact?288:448,compact?144:224,gl.LINEAR)
 const world=buffer(),vehicle=buffer(),cast=buffer()
 const main=signs.attach(geometry(325000,true))
 let streetKey,carKey
 const bind=(dst,tex)=>{gl.activeTexture(gl.TEXTURE0+dst.unit);gl.bindTexture(gl.TEXTURE_2D,tex)}
 function paint(pass,dst,sky){
  if(dst)bind(dst,atlas)
  gl.bindFramebuffer(gl.FRAMEBUFFER,dst?.fb||null)
  gl.viewport(0,0,dst?.w||canvas.width,dst?.h||canvas.height)
  gl.clearColor(...sky,1)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(un.pass,pass);gl.uniform1f(un.actors,0)
  if(pass!==2){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
  draw(world);draw(vehicle)
  gl.disable(gl.BLEND)
  gl.uniform1f(un.actors,1);draw(cast)
  if(dst)bind(dst,dst.tex)
 }
 return {
  dispose(){
   if(faceImage)faceImage.onload=null
   buffers.forEach(buf=>gl.deleteBuffer(buf))
   textures.forEach(tex=>gl.deleteTexture(tex))
   targets.forEach(({fb,z})=>{gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(z)})
   gl.deleteProgram(program)
   queueMicrotask(()=>{if(!canvas.isConnected)gl.getExtension('WEBGL_lose_context')?.loseContext()})
  },
  render(cam,model,sim,now,quiet,persons){
   const feet=new Float32Array(14).fill(80)
   persons.forEach(({loc},i)=>{feet[i*2]=loc[0];feet[i*2+1]=loc[1]})
   gl.uniform2fv(un.feet,feet)
   const cars=sim.vehicles??4
   const key=[sim.scene,sim.lesson,cars].join('/')
   if(key!==streetKey){
    const landscape=signs.attach(geometry(1750000))
    street(landscape,{...sim,omitMain:true})
    fill(world,landscape.data());streetKey=key
   }
   const lamps=sim.time===2||sim.time===1||sim.weather===2
   const next=[cars,lamps].join('/')
   if(next!==carKey){
    main.clear()
    if(cars)sedan(main,-2.38,4,0xa7b3bc,1,{door:0,lamps})
    fill(vehicle,main.data());carKey=next
   }
   signs.sync()
   fill(cast,model,true)
   const {fog,sky,key:direct,sun,night}=times[sim.time]||times[0]
   const cloud=(sim.weather||0)/2,rain=Number(sim.weather===2)
   const mist=fog.map((v,i)=>v*(1-cloud*.64)+[.456,.512,.591][i]*(1-.67*night)*cloud*.64)
   gl.uniform2fv(un.center,cam.center);gl.uniform2f(un.scale,cam.focal/cam.ratio,cam.focal)
   gl.uniform2f(un.pixel,1/canvas.width,1/canvas.height)
   const level=sky.map((v,i)=>v*(1-cloud*.15)+cloud*[.052,.071,.099][i])
   for(const [key,value] of Object.entries({eye:cam.pos,cx:cam.x,cy:cam.y,cz:cam.z,sun:tint(sun,1/Math.hypot(...sun)),keyLight:tint(direct,1-cloud*.68),skyLight:level,fog:mist}))gl.uniform3fv(un[key],value)
   for(const [key,value] of Object.entries({cars,night,cloud,rain,lamps:+lamps,tick:quiet?0:now/1000%3600,softness:(1.08+cloud*.75)/shadow.w}))gl.uniform1f(un[key],value)
   paint(2,shadow,[0,0,0])
   if(rain)paint(1,reflection,mist)
   paint(0,null,mist)
  }
 }
}
