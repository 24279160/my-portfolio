// All dimensions in metres. The longitudinal axis runs from nose to tail.
// Glazing is submitted last, so the seats and steering column show through.
const {PI,sin,cos,min,max,hypot}=Math
const sides=[-1,1]
const stations=[0,.24,.44,.62,.738,.82,.872]
const glass=0x49738a, chrome=0xb9c7d1, tyre=0x18191c, gasket=0x141920
const cabin=0x222831, trim=0x39404a, leather=0x41444b, reflector=0x6d8193
const whiteLED=0xfff4d7,redLED=0xff4245,blueLED=0x418bff
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
function normal([a,b,c]){
 const d=hypot(a,b,c)||1
 return [a/d,b/d,c/d]
}
export function sedan(g,x,y,paint,reverse,opts={}){
 const {quad,box,ball,stick}=g
 const detailed=y===4, suv=reverse<0 && y>0, patrol=!!opts.patrol || (y<0 && reverse<0)
 const beams=detailed?!!opts.lamps:patrol
 const head=beams?whiteLED:0xc3d2de, red=beams?redLED:0x9a242c
 const roof=suv?1.594:1.407, roofEnd=suv?1.34:.736, rearEdge=suv?1.872:1.514
 const rise=suv?.079:0
 const entry=detailed?min(1,max(0,opts.door||0))*.667:0
 const windows=[]
 const P=([u,v,w])=>[x+reverse*u,y+reverse*v,w]
 const N=([a,b,c])=>[a*reverse,b*reverse,c]
 const Q=(q,c,...ns)=>quad(...q.map(P),c,...ns.map(N))
 const B=(p,d,c,a=0)=>box(P(p),d,c,a)
 const E=(p,d,c,a=0,n=8)=>ball(P(p),d,c,a,n)
 const rod=(a,b,r,c,k=r,n=5)=>stick(P(a),P(b),r,c,k,n)
 const pane=(q,n)=>windows.push([q,n])
 // Hidden floor, wheel cavity backing, dashboard, cabin and seats.
 B([0,0,.246],[1.52,3.96,.115],gasket)
 B([0,-.765,.71],[1.59,.414,.366+rise],cabin)
 B([0,-.61,.813+rise],[1.58,.257,.115],trim)
 B([0,.051,.457+rise],[.257,1.432,.312],cabin)
 B([0,.122,.616+rise],[.204,.343,.077],leather)
 B([0,1.213,.632+rise],[1.58,.69,.45],cabin)
 B([0,1.089,.867+rise],[1.38,.129,.321],leather)
 const driver=[.372,-.391,.901+rise]
 for(let i=0;i<16;i++){
  const rim=a=>[driver[0]+.175*cos(a),driver[1]-.073*sin(a),driver[2]+.156*sin(a)]
  rod(rim(i*PI/8),rim((i+1)*PI/8),.015,gasket,.015,4)
 }
 rod([.372,-.69,.724+rise],driver,.053,cabin,.064)
 B(driver,[.148,.071,.093],gasket)
 B(driver,[.32,.026,.028],trim)
 B([0,-.305,roof-.134],[.22,.043,.074],gasket)
 rod([0,-.296,roof-.12],[0,-.244,roof+.016],.01,gasket)
 for(const s of sides){
  const cx=s*.385
  B([cx,-.018,.487+rise],[.526,.512,.203],leather)
  B([cx,.168,.777+rise],[.484,.166,.507],leather)
  for(const k of sides){
   E([cx+k*.205,.101,.835+rise],[.059,.111,.219],trim,0,6)
   rod([cx+k*.066,.18,1+rise],[cx+k*.066,.192,1.175+rise],.009,chrome)
  }
  E([cx,.187,1.144+rise],[.148,.107,.122],leather)
  E([cx,1.102,1.074+rise],[.139,.081,.103],leather,0,6)
 }
 // The arch lip and the tyre tread have distinct surfaces and silhouettes.
 function wheel(s,cy){
  const n=detailed?24:16
  const arc=(a,r,u)=>[s*u,cy+r*cos(a),.346+r*sin(a)]
  const radial=(a,b)=>normal([s*b,cos(a),sin(a)])
  const rings=[[.676,.295,-2],[.692,.338,-.5],[.714,.346,0],[.845,.346,0],[.871,.333,.8],[.884,.298,4],[.878,.241,8],[.889,.233,4],[.889,.208,6],[.876,.198,4]]
  for(let i=0;i<n;i++){
   const a=2*PI*i/n,b=2*PI*(i+1)/n
   for(let j=1;j<rings.length;j++){
    const [u,r,d]=rings[j-1],[v,t,f]=rings[j]
    Q([arc(a,r,u),arc(b,r,u),arc(b,t,v),arc(a,t,v)],j<7?tyre:chrome,
     radial(a,d),radial(b,d),radial(b,f),radial(a,f))
   }
   Q([arc(a,.199,.877),arc(b,.199,.877),arc(b,.036,.87),arc(a,.036,.87)],trim,[s,0,0])
   if(detailed){
    Q([arc(a,.347,.713),arc(a+.044,.347,.713),arc(a+.153,.347,.844),arc(a+.106,.347,.844)],0x303237,radial(a,0))
    Q([arc(a,.274,.884),arc(b,.274,.884),arc(b,.268,.884),arc(a,.268,.884)],0x303339,[s,0,0])
   }
  }
  for(let i=0;i<5;i++){
   const a=i*2*PI/5
   for(const k of sides){
    Q([arc(a,.044,.904),arc(a+.365*k,.051,.899),arc(a+.295*k,.216,.888),arc(a+.161*k,.22,.897)],chrome,[s,.14*k*cos(a),.18*k*sin(a)])
   }
  }
  rod(arc(0,0,.868),arc(0,0,.904),.064,chrome,.055,10)
  rod(arc(0,0,.904),arc(0,0,.909),.035,gasket,.035,8)
 }
 // Rounded front/rear bumper, fenders and longitudinal creases.
 // Each section follows the wheel arch down to a recessed liner.
 for(const k of sides){
  const light=k<0?head:red
  const cover=k<0?.735:.876
  const end=k<0?.925:rearEdge
  const inset=u=>.196*u*u+.097*u**8
  const skin=(u,d,h,w=0)=>[u,k*(2.154-inset(u)-d+w),h+rise]
  const height=u=>cover-.056*u*u
  const face=([u,h],d)=>skin(u,0,h,d)
  const detail=(s,pts,c,d=.009)=>Q(pts.map(([u,h])=>face([s*u,h],d)),c,normal([s*.27,k,.066]))
  for(const s of sides){
   let previous
   for(const u of stations){
    const U=s*u, v=height(u)
    const row=[skin(U,0,.18,-.061),skin(U,0,.27,-.013),skin(U,0,.492),skin(U,0,v-.061),skin(U,0,v,-.029)]
    if(previous){
     for(let j=1;j<row.length;j++){
      Q([previous[j-1],row[j-1],row[j],previous[j]],j===1?gasket:paint,normal([s*u*.45,k,j===1?-.54:j===4?.49:0]))
     }
    }
    previous=row
   }
   const edge=previous
   // Cross-sections from the bumper around the wheel opening and up to the sill.
   let last
   const arch=[]
   for(let j=0;j<=12;j++){
    const a=PI*j/12
    arch.push([1.34+.415*cos(a),.346+.415*sin(a)])
   }
   const profile=[[1.842,.181],[1.755,.19],...arch,[.925,.19]]
   for(const [v,h] of profile){
    const t=(1.842-v)/.917, z=(k<0?.816:.901)+t*(k<0?.093:.076)+rise
    const u=.874+.021*sin(PI*t)
    const side=[[s*u,k*v,h],[s*(u-.005),k*v,h+(z-.055-h)*.69],[s*(u-.016),k*v,z-.055],[s*.81,k*v,z]]
    if(!last){
     const corner=[edge[0],edge[2],edge[3],edge[4]]
     Q([edge[0],edge[1],edge[2],edge[0]],paint,[s*.93,k*.34,0])
     for(let j=1;j<4;j++)Q([corner[j-1],corner[j],side[j],side[j-1]],paint,[s*.84,k*.47,.27])
    }else{
     for(let j=1;j<4;j++){
      const na=normal([s,k*(.17-.27*t),j===3?.86:.129])
      Q([last[j-1],last[j],side[j],side[j-1]],paint,na)
     }
     const inner=([,v,h])=>[s*.67,v,h]
     Q([last[0],side[0],inner(side[0]),inner(last[0])],gasket,[s,0,-.5])
     const edge=([u,v,h])=>[u+s*.003,v,h+.021]
     Q([last[0],side[0],edge(side[0]),edge(last[0])],suv?gasket:paint,[s,0,-.29])
    }
    last=side
   }
   wheel(s,k*1.34)
   // Bonnet and deck are curved across both axes. The central rib catches sky highlights.
   let prev
   // Follow the curve of the arch instead of using a single planar side patch.
   const seamA=[s*.81,k*1.842,(k<0?.816:.901)+rise]
   const seamB=[s*.81,k*.925,(k<0?.909:.977)+rise]
   let flank=seamA
   for(const t of [0,.11,.36,.68,1]){
    const curve=u=>{
     const q=skin(s*u*.872,0,height(u*.872),-.029)
     const v=end+(1-u*u)*(k<0?.077:.027)
     const z=k<0?.909:.977
     return mix(q,[s*u*.81,k*v,z+rise+(1-u*u)*.037],t).map((a,i)=>i===2?a+sin(t*PI)*(.044-.012*u):a)
    }
    const row=stations.map(v=>curve(v/.872))
    if(prev){
     for(let j=1;j<row.length;j++){
      const at=(i,u)=>normal([s*[0,.041,.071,.124,-.042,.229,.448][i],k*(.364-.32*u),1])
      Q([prev[j-1],prev[j],row[j],row[j-1]],paint,at(j-1,t-.22),at(j,t-.22),at(j,t),at(j-1,t))
     }
     const tip=mix(seamA,seamB,t*(k<0?1:suv?0:.358))
     Q([flank,prev.at(-1),row.at(-1),tip],paint,[s*.643,k*.034,.76])
     flank=tip
    }
    prev=row
   }
   if(k>0){
    Q([seamB,flank,prev.at(-1),[s*.795,.925,.931+rise]],paint,[s,.066,.12])
    if(s===1)B([0,1.227,.864+rise],[1.559,.656,.149],cabin)
   }
   // Black optical housings, projector lenses, bent daytime running lights.
   const H=k<0?.616:.744
   const part=(p,c,d)=>detail(s,p.map(([u,z])=>[u,z+H]),c,d)
   part([[.33,-.061],[.775,-.051],[.843,.061],[.38,.066]],gasket,.022)
   part([[.383,-.047],[.752,-.042],[.812,.043],[.384,.048]],k<0?reflector:0x841928,.032)
   for(const u of [.495,.638]){
    rod(face([u*s,H-.011],.029),face([u*s,H-.011],.049),.041,k===1?red:gasket,.039,8)
    rod(face([u*s,H-.011],.05),face([u*s,H-.011],.052),.026,light,.026,8)
   }
   part([[.365,.027],[.774,.024],[.814,.051],[.393,.054]],light,.056)
   part([[.736,-.046],[.764,-.045],[.818,.054],[.778,.036]],light,.057)
   part([[.78,-.047],[.811,-.023],[.85,.048],[.83,.049]],0xef9740,.054)
   if(k<0){
    detail(s,[[0,.532],[.341,.531],[.394,.674],[0,.683]],gasket,.026)
    detail(s,[[0,.641],[.393,.639],[.406,.659],[0,.666]],chrome,.035)
    detail(s,[[0,.248],[.547,.248],[.427,.487],[0,.501]],gasket,.023)
    for(let j=0;j<5;j++){
     const h=.27+j*.044,w=.497-j*.023
     detail(s,[[0,h],[w,h],[w,h+.011],[0,h+.011]],trim,.031)
    }
    detail(s,[[.546,.283],[.739,.281],[.814,.492],[.644,.472]],gasket,.027)
    detail(s,[[.621,.298],[.708,.307],[.79,.472],[.767,.467]],chrome,.04)
    detail(s,[[.599,.351],[.705,.352],[.721,.383],[.618,.383]],head,.043)
   }else{
    detail(s,[[0,.726],[.441,.724],[.46,.76],[0,.763]],red,.035)
    detail(s,[[.472,.327],[.704,.332],[.779,.377],[.54,.36]],red,.033)
    rod(face([s*.62,.235],.012),face([s*.62,.235],.077),.054,chrome,.053,10)
    rod(face([s*.62,.235],.077),face([s*.62,.235],.08),.042,gasket,.042,10)
   }
  }
  const h=(k<0?.453:.552)+rise
  B([0,k*2.182,h],[.473,.037,.158],gasket)
  B([0,k*2.203,h],[.445,.008,.133],0xf7f5ed)
  const text=detailed?'XR-028':suv?'XR-036':patrol?'XR-051':'XR-042'
  g.sign?.(P([k*.219,k*2.208,h-.063]),[-k*reverse*.438,0,0],[0,0,.126],text,'#f7f5ed','#18222b')
 }
 // Continuous roof crown and swept glass with separate painted pillars.
 const cap=(u,t)=>[u*.647,-.268+(roofEnd+.268)*t,roof+.041*(1-u*u)+.035*sin(t*PI)]
 for(const s of sides){
  for(const t of [0,.25,.5,.75]){
   for(const u of [0,.5]){
    Q([cap(s*u,t),cap(s*(u+.5),t),cap(s*(u+.5),t+.25),cap(s*u,t+.25)],paint,normal([s*(.06+.15*u),.119*(t-.5),1]))
   }
  }
  for(const k of sides){
   const top=u=>cap(s*u,k<0?0:1)
   const low=u=>[s*u*.81,k*((k<0?.925:rearEdge)+(1-u*u)*(k<0?.077:.027)),(k<0?.909:.977)+rise+(1-u*u)*.037]
   for(let j=1;j<stations.length;j++){
    const a=stations[j-1]/.872,b=stations[j]/.872
    pane([low(a),low(b),top(b),top(a)],normal([s*a*.18,k,k===1&&suv?.68:1.21]))
    rod(top(a),top(b),.018,gasket)
    if(k<0)rod(low(a),low(b),.017,gasket)
   }
   rod(low(1),top(1),k<0?.043:.076,paint,k<0?.036:.056,7)
   if(k<0&&detailed)rod(mix(low(.09),top(.09),.067),mix(low(.821),top(.821),.092),.009,gasket)
  }
  if(suv){
   rod([s*.542,-.136,roof+.072],[s*.542,1.238,roof+.072],.021,chrome)
   for(const v of [-.136,1.238])B([s*.542,v,roof+.041],[.06,.129,.085],gasket)
  }
  B([s*.816,0,.206+rise*.42],[.107,1.912,.083+rise],gasket)
  B([s*.874,0,.209+rise*.32],[.01,1.886,.019],chrome)
  const waist=v=>.909+rise+.068*(v+.925)/1.85
  if(suv){
   const e=[s*.81,.925,waist(.925)],f=[s*.81,rearEdge,waist(.925)],a=cap(s,1),b=cap(s,.81)
   pane([e,f,a,b],[s,0,.316])
   rod(e,f,.013,chrome)
  }
  // Front assembly rotates as a unit, including its glazing, handle and mirror.
  for(const front of [true,false]){
   const angle=front&&s===1?entry:0, C=cos(angle), S=sin(angle)
   const move=([u,v,h])=>[.862+(u-.862)*C+(v+.925)*S,-.925-(u-.862)*S+(v+.925)*C,h]
   const turn=([u,v,h])=>[u*C+v*S,-u*S+v*C,h]
   const panel=(p,c,n=[s,0,0])=>Q(p.map(move),c,turn(n))
   const line=(a,b,w,c)=>rod(move(a),move(b),w,c)
   const va=front?-.925:.17,vb=front?.17:.925
   const edge=v=>[[s*.86,v,.231+rise*.48],[s*.879,v,.328+rise],[s*.858,v,.516+rise],[s*.883,v,.782+rise],[s*.873,v,waist(v)-.053],[s*.81,v,waist(v)]]
   const a=edge(va),b=edge(vb)
   for(let j=1;j<a.length;j++){
    panel([a[j-1],b[j-1],b[j],a[j]],patrol&&j===3?0x283a5e:paint,normal([s,0,[0,-.19,.109,-.089,.123,.936][j]]))
    line(a[j-1],a[j],.006,gasket)
    if(front)line(b[j-1],b[j],.007,gasket)
   }
   const ha=a.at(-1),hb=b.at(-1)
   const middle=cap(s,.42/(roofEnd+.268))
   const ta=front?cap(s,0):middle,tb=front?middle:cap(s,suv?.81:1)
   pane([ha,hb,tb,ta].map(move),turn([s,0,.316]))
   line(ha,hb,.015,chrome)
   line(ta,tb,.014,gasket)
   line(hb,tb,front?.032:.024,gasket)
   line(ha,ta,front?.021:.042,gasket)
   if(!front&&!suv){
    const rear=[s*.81,rearEdge,waist(.925)]
    panel([hb,rear,tb,tb],paint,[s,.116,.37])
   }
   const handle=[s*.887,vb-.172,.772+rise]
   B(move(handle),[.023,.178,.042],trim,-angle)
   B(move([s*.905,handle[1],handle[2]+.011]),[.029,.162,.025],chrome,-angle)
   if(front){
    line([s*.795,-.762,.93+rise],[s*.936,-.683,.962+rise],.03,gasket)
    E(move([s*.957,-.693,.982+rise]),[.136,.086,.064],paint,-angle,8)
    E(move([s*.957,-.642,.983+rise]),[.124,.052,.054],gasket,-angle,7)
    E(move([s*.957,-.618,.984+rise]),[.111,.034,.047],reflector,-angle,7)
    B(move([s*.989,-.765,.979+rise]),[.129,.017,.011],head,-angle)
    if(angle>0){
     const inset=([u,v,z])=>[u-.087,v,z]
     for(const row of [a,b]){
      for(let j=1;j<row.length;j++)panel([row[j-1],row[j],inset(row[j]),inset(row[j-1])],trim,[0,row===a?-1:1,0])
     }
     panel([a[0],b[0],inset(b[0]),inset(a[0])],gasket,[0,0,-1])
     panel([ha,hb,inset(hb),inset(ha)],trim,[0,0,1])
     panel([a[0],b[0],hb,ha].map(inset),cabin,[-1,0,0])
     B(move([.738,-.28,.61]),[.092,.536,.074],trim,-angle)
     B(move([.73,-.44,.786]),[.035,.151,.023],chrome,-angle)
    }
   }
  }
 }
 if(patrol){
  B([0,.109,roof+.092],[1.16,.256,.068],gasket)
  for(const s of sides){
   B([s*.298,.109,roof+.151],[.573,.238,.071],s>0?blueLED:redLED)
   B([s*.298,.109,roof+.197],[.571,.228,.023],trim)
  }
 }
 for(const [q,n] of windows)Q(q,glass,n)
}
