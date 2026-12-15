import * as T from './lib/three.js';

export const {sin,cos,sqrt,PI,abs,min,max,hypot}=Math, TAU=PI*2
export const clamp=(a,b=0,c=1)=>max(b,min(c,a)), mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let seed=54179
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const rand=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)]
const d=(x,z,a,b)=>hypot(x-a,z-b)
export const site={x:4,z:-10},shop={x:-4.8,z:-10.6},mill={x:17,z:5}
export const crossing={x:4,z:31.3},beacon={x:4,z:58}
export const plans=[{x:8,z:-19,name:'Водопад'},{x:27,z:-4,name:'Восточный склон'},{x:-5,z:20,name:'Южная роща'}]
export function coast(x,z){
 if(x>28&&z>39)return 10.1-hypot(x-(x<56?42:70),z-54)+.6*sin(z*.95+x*.33)+.45*cos(x*1.1)
 if(x>=45)return 17.1-hypot(x-65,(z-4)*.96)+.52*cos(x*.61+z*.37)+.61*sin(z*.58)
 if(z>=37)return 15-hypot((x-4)*.79,z-55)+.65*cos(x*.59-z*.31)+.75*sin(z*.49)

 let r=hypot((x-8)*1.13,z+3)
 let edge=36-r+1.25*sin(z*.44+x*.17)+1.2*sin(x*.34-z*.25)+1.3*sin(z*.21)
 return min(edge,hypot((x+27)*.96,(z+12)*.97)-23+.57*sin(z*.55)-.45*cos(x*.61),
   hypot(x-11,(z+27)*1.32)-5.9)
}
export function ground(x,z){
 const c=coast(x,z), f=smooth(-1,7.8,c)
 if(x>28&&z>39)return mix(max(-2,c*.29),1.92+.19*cos(z*.8+x)*smooth(2,5,abs(z-54)),smooth(0,5,c))
 if(x>=45){
  const high=2.88+.48*sin(x*.62+z*.27)+.49*cos(z*.76)+smooth(4,15,4-z)*2.65
  const town=1-smooth(0,3,max(abs(x-65)-7.4,abs(z-2)-3.4))
  const level=mix(mix(high,3.04,town),2.6,1-smooth(2,4,d(x,z,73,11)))
  return mix(max(-2,c*.235),level,f)
 }
 if(z>=37){
  const high=2.1+.36*sin(x*.5+.28*z)+.27*cos(z*.98)+1.2*smooth(8,15,abs(x-4))
  return mix(max(-2,c*.235),mix(2.4,high,smooth(2,5,d(x,z,4,58))),f)
 }
 let hill=1.48+.21*sin(x*.65+z*.23)*cos(.44*z)+.27*sin(z*.48+x*.25)+.07*sin(1.7*x-.67*z)
 hill+=smooth(8,19,x)*(1.3+1.3*cos(.33*z-.2*x)) + smooth(8,18,z)*(1.9+1.2*sin(x*.27))
 hill=mix(hill,1.76,1-smooth(3.35,6.6,max(abs(x-site.x),abs(z-site.z))))
 hill=mix(hill,2.9,1-smooth(3.5,6.5,max(abs(x-mill.x),abs(z-mill.z))))
 const plaza=1-smooth(0,3.8,max(abs(x-16)-7.35,abs(z-14.4)-4.5))
 hill=mix(hill,3.25,plaza)
 if(z>6&&z<15&&abs(x+1)<4)hill=mix(hill,1.58,1-smooth(2,3.8,max(abs(x+1),abs(z-10.7))))
 if(z<5&&z>-3&&abs(x-10.3)<4)hill=mix(hill,1.74,1-smooth(2,3.65,max(abs(x-10.3),abs(z-1.3))))
 if(z>21&&abs(x-15.6)<4)return mix(mix(max(-2,c*.235),hill,f),3.08,(1-smooth(2.1,3.8,max(abs(x-15.6),abs(z-25.9))))*smooth(.2,2,c))
 if(z>22&&abs(x+.5)<4)return mix(mix(max(-2,c*.235),hill,f),1.44,(1-smooth(2,3.8,max(abs(x+.5),abs(z-26.8))))*smooth(.1,1.65,c))
 return mix(max(-2,c*.235),hill,f)
}
export function pier(x,z){
 return abs(z-shop.z)<1.77&&x>-13.85&&x<-1.12||
 abs(z-4.15)<1.43&&x>-13.1&&x<-6.32||
 abs(x-65)<1.43&&z>17.15&&z<25.65
}
let linked=false,eastOpen=false
export function connectEast(on){eastOpen=on}
export const eastBridge=(x,z)=>eastOpen&&x>36.9&&x<53.35&&abs(z-4.7)<1.58
export const eastDeck=x=>mix(2.42,2.1,clamp((x-37)/16))+.54*sin(PI*clamp((x-37)/16))
export function connectCape(on){linked=on}
export const onBridge=(x,z)=>linked&&abs(x-4)<1.53&&z>30.8&&z<46.7
export const deckHeight=z=>mix(2.45,2.13,clamp((z-31)/15))+.39*sin(clamp((z-31)/15)*PI)
export function floor(x,z){
 if(eastBridge(x,z))return max(eastDeck(x),ground(x,z))
 if(onBridge(x,z))return max(deckHeight(z),ground(x,z))
 return pier(x,z)?max(.94,ground(x,z)):ground(x,z)}
const pathSegments=[[0,8,-.25,4],[-.25,4,.4,.7],[.4,.7,0,-3.6],[0,-3.6,-1.7,-8],[-1.7,-8,-3.6,-10.65],[0,-3.6,4.2,-6.8],[4.2,-6.8,4,-10],[.4,.7,6,2.9],[6,2.9,10,5],[10,5,17,5],[4,-9,7,-14],[7,-14,9,-18],[0,8,-3,14],[-3,14,-4,19]]
const lanes=[[10,5,11.48,8.85],[11.48,8.85,13.42,9.61],[13.42,9.61,13.42,15.5],[7.2,16.3,11,15.5],[11,15.5,23,15.5],[16,15.5,19,20],[0,8,7.2,16.3],[7.2,16.3,4,22]]
const roads=[...pathSegments,...lanes,[0,4,-7.2,4.15],[19,5,37,4.7]]
// Separate old spawn trails from new roads to keep the 0.1 resource IDs.
function trailForSpawn(x,z){return trail(x,z,true)}
export function trail(x,z,original=false){
 if(x>=45)return min(abs(z-4.7),abs(x-65+.38*sin(z*.49)),hypot(x-72,max(0,z-11)))
 if(z>=37)return abs(x-4+.7*sin(z*.6))
 let l=!original&&z>18?hypot(x-4,max(0,22-z)):99
 for(const [a,b,c,e] of (original?pathSegments:roads)){
 let dx=c-a,dz=e-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
 l=min(l,(x-a-dx*t)**2+(z-b-dz*t)**2)
 }return sqrt(l)
}
const vector=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),col=c=>new T.Color(c)
const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,flatShading:true})
const geoCache={},matCache={}
function flat(g){return g.index?g.toNonIndexed():g}
export function node(p,x=0,y=0,z=0){
 const n=new T.Group();p?.add(n);n.position.set(x,y,z);return n
}
export function mesh(p,g,c,x=0,y=0,z=0,w=1,h=1,b=1){
 const mat=c===null?material:matCache[c]??(matCache[c]=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:1,flatShading:true}))
 let m=new T.Mesh(g,mat);p.add(m);m.position.set(x,y,z);m.scale.set(w,h,b);m.castShadow=true;m.receiveShadow=true;return m
}
const cube=flat(new T.BoxGeometry()),ico=new T.DodecahedronGeometry(1,0),sphere=new T.IcosahedronGeometry(1,1)
export function box(p,c,x,y,z,w,h,b,rz=0){let m=mesh(p,cube,c,x,y,z,w,h,b);m.rotation.z=rz;return m}
export function ball(p,c,x,y,z,w,h=w,b=w,detail=false){return mesh(p,detail?sphere:ico,c,x,y,z,w,h,b)}
export function cyl(p,c,x,y,z,t,r,h,n=9){
 const ratio=t/r,k=n+':'+ratio
 return mesh(p,geoCache[k]??(geoCache[k]=flat(new T.CylinderGeometry(ratio,1,1,n))),c,x,y,z,r,h,r)
}
export function stick(p,c,a,b,r,t=r,n=8){
 const av=vector(...a),bv=vector(...b),v=bv.clone().sub(av)
 const m=cyl(p,c,...av.lerp(bv,.5).toArray(),t,r,v.length(),n);m.quaternion.setFromUnitVectors(vector(0,1,0),v.normalize());return m
}
function tris(p,pts,cs){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();return mesh(p,g,null)
}
function face(pts,cs,a,b,c,color){
 pts.push(...a,...b,...c)
 let v=col(color);for(let i=0;i<3;i++)cs.push(v.r,v.g,v.b)
}
// Collapse immobile geometry into one draw call, retaining per-vertex tints.
export function bake(group){
 group.updateWorldMatrix(true,true)
 const inverse=group.matrixWorld.clone().invert(),p=[],colors=[],v=vector()
 group.traverse(o=>{
  if(!o.isMesh)return
  const mat=inverse.clone().multiply(o.matrixWorld),pos=o.geometry.attributes.position,cs=o.geometry.attributes.color,k=o.material.color
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(mat);p.push(v.x,v.y,v.z)
   if(cs)colors.push(cs.getX(i),cs.getY(i),cs.getZ(i));else colors.push(k.r,k.g,k.b)
  }
 })
 group.clear();return tris(group,p,colors)
}
const sand=col(0xf3bd74), dune=col(0xffe6aa),grass=col(0x98ce44),grass2=col(0x37a357)
function makeLand(parent,south=false,east=false){
 const g=east?new T.PlaneGeometry(41,42,99,102):south?new T.PlaneGeometry(48,38,103,84):new T.PlaneGeometry(90,86,222,212)
 g.rotateX(-PI/2);g.translate(east?65:south?4:6,0,east?4:south?55:-3)
 const pos=g.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i)+rand(-.089,.089),z=pos.getZ(i)+rand(-.089,.089),h=(east?x<45:south?z<37:z>37||x>=45)?-2:ground(x,z),c=coast(x,z),l=trail(x,z)
 let noise=sin(x*1.67+cos(z*2))*cos(z*1.7+sin(x))*.33+sin(x*.87-z)*.2+rand(-.21,.21)
 let a=smooth(2.35,4,c+noise)*smooth(.81,1.55,l+noise*.78)
 h+=a*.068*sin(x*2.7+z)*cos(z*2.85-x)
 let tint=sand.clone().lerp(dune,.5+.28*sin(z*1.38+x*.7)).lerp(grass.clone().lerp(grass2,.44+.29*cos(x*.67+sin(z))+.19*sin(z*1.4)+noise*.31),a)
 if(east)tint.lerp(col(0xcc9b32),a*(.36+.24*cos(z*.48+x*.25)))
 if(l<1.6&&c>2)tint.lerp(col(0xda9453),.25*(1+sin(l*8+noise*2.3))*(1-a))
 if(c<1)tint.lerp(col(0xdcb77c),smooth(1,-.05,c))
 tint.multiplyScalar(rand(.90,1.05));colors.push(...tint.toArray())
 pos.setXYZ(i,x,h,z)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 let m=mesh(parent,g,null);m.castShadow=false
}
function ocean(scene){
 const geometry=new T.PlaneGeometry(166,128,260,200);geometry.rotateX(-PI/2)
 const a=geometry.attributes.position,shore=[]
 for(let i=0;i<a.count;i++){let x=a.getX(i)+21,z=a.getZ(i)*1.25;x+=Math.sign(x)*max(0,abs(x)-(x>0?86:44))*6;z+=Math.sign(z)*max(0,abs(z)-73)*14;a.setXYZ(i,x,0,z);shore.push(max(coast(x,z),7-hypot(x+14,z+54),9-hypot(x-22,z+53)))}
 geometry.setAttribute('shore',new T.Float32BufferAttribute(shore,1))
 const mat=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`
 uniform float t; attribute float shore; varying vec3 v;varying float c;
 void main(){v=position;c=shore;v.y+=.045*sin(t*1.4+v.x*1.7+v.z*.45)+.035*sin(v.z*2.7-t*1.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}
 `,fragmentShader:`
 uniform float t;varying vec3 v;varying float c;
 float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(12.7561, 41.276)))*4375.278);}
 void main(){
 vec2 uv=v.xz;
 float dist=length(v-cameraPosition);
 float w=sin(uv.y*2.+t+sin(uv.x*1.6))+sin(uv.x*.8-uv.y*3.1+t*.66)+sin(uv.y*4.4-t*1.2+uv.x*.5);
 float depth=-c+w*.09;
 vec3 sea=mix(vec3(.32,.918,.84),vec3(.035,.76,.82),smoothstep(.0,5.,depth));
 sea=mix(sea,vec3(.06,.48,.76),smoothstep(4.,24.,depth));
 float swash=sin(uv.x*3.+uv.y*1.6+t*.67+sin(uv.y*3.))+sin(uv.y*3.8-uv.x*2.7-t*.9);
 sea+=w*.019+vec3(.11,.095,.054)*(1.-smoothstep(.0,.36,abs(swash)))*(1.-smoothstep(.8,6.,depth));
 sea=mix(sea,vec3(.025,.305,.63),smoothstep(10.,46.,depth));
 float foam=1.-smoothstep(.105,.18,abs(depth-.29-.16*sin(t*1.5+uv.y*.76)));
 foam+=.65*(1.-smoothstep(.02,.068,abs(depth-1.6-.41*sin(t+uv.y*.9))))*smoothstep(.0,1.6,w);
 foam+=.52*(1.-smoothstep(.04,.09,abs(depth-.64-.18*sin(uv.x+t*1.5))))*smoothstep(-.4,.75,swash);
 vec2 p=uv*vec2(.85,4.5)+vec2(t*.48,t*.52);
 vec2 q=fract(p)-.5;
 float spark=(1.-smoothstep(.25,.36,length(q*vec2(1.,2.1))))*step(.91,hash(floor(p)))*(.62+.38*sin(t*2.+uv.y*25.));
 sea=mix(sea,vec3(.96,1.,.96),clamp(foam+spark+smoothstep(2.42,2.9,w)*.55,0.,1.));
 gl_FragColor=vec4(mix(sea,vec3(.59,.86,.98),smoothstep(45.,160.,dist)*.92),1.);
 }`})
 let m=new T.Mesh(geometry,mat);scene.add(m);return mat.uniforms.t
}
function sky(scene){
 scene.background=col(0x92e3ff);scene.fog=new T.FogExp2(0xffefd6,.0129)
 let dome=new T.Mesh(new T.SphereGeometry(195,40,22),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,vertexShader:`
 varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 v;void main(){vec3 n=normalize(v);
 vec3 c=mix(vec3(1.,.955,.86),vec3(.27,.75,1.),pow(smoothstep(-.05,.32,n.y),.52));
 c=mix(c,vec3(.11,.47,.89),smoothstep(.24,1.,n.y));
 float sun=max(0.,dot(n,normalize(vec3(-.58,.53,.49))));c+=vec3(.95,.74,.33)*pow(sun,64.)*.48+vec3(1.,.94,.69)*smoothstep(.9983,.99865,sun);
 gl_FragColor=vec4(c,1.);}`}))
 scene.add(dome)
 let clouds=node(scene)
 for(let i=0;i<25;i++){
 let angle=i*TAU/25,r=rand(94,117),s=rand(.6,1.7),g=node(clouds,sin(angle)*r,rand(6,19),-cos(angle)*r)
 for(let j=0;j<7;j++){
 let a=(j-3)*2.65*s,f=1-abs(j-3)/4
 ball(g,0xfffdf3,a*cos(angle),rand(.2,2.4)*f*s,a*sin(angle),rand(2.8,4.2)*s,(f*rand(2.1,4.5)+.46)*s,4*s,true)
 }
 }
 let c=bake(clouds);c.castShadow=false;c.receiveShadow=false
 return clouds
}
function palm(p,height,angle,lean){
 let x=0,y=0,z=0,u=cos(angle),v=sin(angle)
 const s=height/5,h=height/10
 for(let i=0;i<10;i++){
 let a=(i+1)/10,r=s*(.25-.09*a),off=lean*(sin(a*1.7))
 let tx=off*u,tz=off*v
 stick(p,i%2?0xb4723e:0xbf7d43,[x,y-.026,z],[tx,y+h,tz],r*1.04,r*.88,8)
 stick(p,0x885031,[x,y-.03,z],[mix(x,tx,.14),y+h*.14,mix(z,tz,.14)],r*1.06,r*1.1,8)
 x=tx;y+=h;z=tz
 }
 const pts=[],cs=[]
 for(let i=0;i<14;i++){
 let theta=i*2.4+angle,rise=i>8?rand(1.05,1.9):rand(.26,1.04),length=s*rand(2.25,3.4)*(i>10?.71:1),fall=i>8?rand(-.35,1.2):rand(1.1,2.1),w=rand(.42,.64)*s
 let base=pick(i>8?[0x7ed230,0x95d833,0x64c738]:[0x219348,0x32af3c,0x4ab332,0x18a654])
 const pt=(t,k)=>{let side=k*w*Math.pow(max(0,sin(t*PI)),.67);return [x+cos(theta)*length*t-sin(theta)*side,y+s*(rise*sin(PI*t*.84)-fall*t*t)-abs(side)*.53,z+sin(theta)*length*t+cos(theta)*side]}
 for(let j=0;j<7;j++)for(let k of [-1,1]){
 let a=j/7,b=(j+1)/7
 let c=col(base).multiplyScalar((k==1?1.06:.86)*rand(.91,1.07))
 face(pts,cs,pt(a,0),pt(a,k),pt(b,0),c);face(pts,cs,pt(b,0),pt(a,k),pt(b-(j>1?.028:.001),k*.97),c)
 if(j>2)face(pts,cs,pt(a,0),pt(a,k*.62),pt(a-.038,k),c)
 }
 }
 tris(p,pts,cs)
 for(let i=0;i<5;i++)ball(p,pick([0x784226,0x8e532b,0x9e6027]),x+cos(i*2.4)*s*.26,y-rand(.1,.45)*s,z+sin(i*2.4)*s*.26,.21*s,.265*s,.21*s)
}
function broadleaf(g,h){
 let r=h*.081
 stick(g,0x815439,[0,0,0],[.15,h*.77,0],r,r*.49)
 for(let j=0;j<6;j++){
 const a=j*2.4,d=j==0?0:rand(.16,.27)*h,x=cos(a)*d,z=sin(a)*d,y=j==0?h:h*rand(.62,.85)
 stick(g,0x865235,[0,h*.36,0],[x,y,z],r*.6,r*.34,6)
 ball(g,pick([0x47a836,0x479f33,0x5ab439,0x71bf3e,0x2a963e]),x,y,z,h*.29,h*rand(.23,.32),h*.29,j==0)
 }
}
function deposit(g,s){
 for(let j=0;j<5;j++){
 const a=j*2.4,d=j==0?0:rand(.4,.62)*s,r=j==0?.69*s:rand(.24,.47)*s
 let m=ball(g,pick([0x86909b,0x939daa,0xa7adb4,0x737e93]),cos(a)*d,r*.38,sin(a)*d,r,r*rand(.88,1.36),r*.88);m.rotation.set(rand(-.3,.3),a,rand(-.3,.3))
 }
}
function logs(g,s){
 for(let i=0;i<3;i++){
 let a=(i-1)*.08,z=i==2?0:(i-.5)*.37,y=i==2?.48:.17
 const r=.192*s,w=rand(.61,.82)*s
 stick(g,i==1?0x834424:0x9f542a,[-w,y,z+a],[w,y,z-a],r)
 for(let k of [-1,1]){
 stick(g,0xffc475,[k*w,y,z-a*k],[k*(w+.014),y,z-a*k],r*.83)
 stick(g,0xd78d43,[k*w,y,z-a*k],[k*(w+.018),y,z-a*k],r*.37)
 }
 }
}
function sprout(pts,cs,x,y,z,s,big=false){
 const n=big?10:4
 for(let i=0;i<n;i++){
 let a=rand(0,TAU),w=s*(big?.18:.12),r=rand(.23,.82)*s,h=rand(.42,1.16)*s
 const u=sin(a),v=cos(a),base=[x,y-.06,z],point=[x+u*r,y+h,z+v*r],tint=pick(big?[0x138844,0x2f9e36,0x4db829,0x7fc92a]:[0x80c537,0xa7d92f,0x5db12e,0x6ab93b])
 if(big){
 let center=[x+u*r*.52,y+h*.63,z+v*r*.52]
 for(let k of [-1,1]){
 let e=[center[0]+v*w*k,center[1]-.16*s,center[2]-u*w*k],c=col(tint).multiplyScalar(k==1?1.04:.75)
 face(pts,cs,base,center,e,c);face(pts,cs,center,point,e,c)
 }
 }else face(pts,cs,[x-v*w,y-.05,z+u*w],[x+v*w,y-.05,z-u*w],point,tint)
 }
}
function bloom(p,x,y,z,s){
 let c=pick([0xff5d46,0xff7752,0xffee64,0xfffaf3,0xfff2d9])
 stick(p,0x469831,[x,y,z],[x,y+2.6*s,z],s*.16,s*.12,4)
 for(let i=0;i<5;i++)ball(p,c,x+cos(i*1.257)*s*.73,y+2.66*s,z+sin(i*1.257)*s*.73,.57*s,.43*s,.57*s)
 ball(p,0xffad21,x,y+2.99*s,z,.55*s,.48*s,.55*s)
}
function wharf(root){
 const p=node(root,0,.94,shop.z)
 for(let i=0;i<38;i++){
 let x=-1.24-i*.333
 box(p,pick([0xc37d40,0xce9048,0xbd733a,0xd6924d]),x,-.074,0,.322,.14,rand(3.55,3.69))
 if(i%5==1)for(let k of [-1,1]){
 cyl(p,0x71412b,x,-.92,k*1.72,.123,.14,2.77)
 cyl(p,0xf6d39b,x,.32,k*1.72,.134,.134,.095)
 }
 }
 let g=node(p,shop.x,0,0);g.rotation.y=.62
 for(let k of [-1,1])for(let n of [-1,1])box(g,0x854725,k*1.26,1.15,n*.69,.122,2.34,.122)
 for(let i=0;i<9;i++){
 let x=(i-4)*.36
 for(let k of [-1,1]){
 let m=box(g,i%2?0xfff2d9:0xef5032,x,2.48,k*.54,.363,.09,1.3);m.rotation.x=k*.5
 box(g,i%2?0xffefd0:0xe9432c,x,2.08,k*1.08,.363,.245,.058)
 ball(g,i%2?0xffefd0:0xe9432c,x,1.96,k*1.08,.192,.12,.044)
 }
 }
 box(g,0x945124,0,.49,.5,2.63,.98,.69)
 for(let j=0;j<4;j++)box(g,0xc17b35,0,.15+j*.223,.858,2.55,.195,.04)
 box(g,0xffbb60,0,1,.54,2.86,.12,.89)
 for(let j=0;j<30;j++)ball(g,[0xf14c28,0xffb819,0x83c733][j%3],(j%3-1)*.84+rand(-.26,.26),1.1+rand(0,.14),.57+rand(-.22,.22),.143)
 cyl(g,0x028c97,0,.87,-.08,.31,.23,.76)
 ball(g,0xc77a48,0,1.52,-.08,.29,.34,.29,true)
 cyl(g,0xffbd3f,0,1.78,-.08,.45,.46,.07)
 cyl(g,0xf9b543,0,1.88,-.08,.2,.3,.22)
 for(let k of [-1,1])ball(g,0x382425,k*.116,1.55,.185,.032,.054,.03)
 for(let i=0;i<4;i++){
 let b=node(p,-8.2-i*.78,0,-.96+rand(-.26,.22));b.rotation.y=rand(-.28,.28)
 if(i%2==0){
 box(b,0xac612d,0,.39,0,.76,.76,.76)
 for(let k of [-1,1])box(b,0xe9a75b,0,.39+k*.326,0,.81,.079,.81)
 box(b,0xe9a75b,0,.4,.4,.083,.9,.036,.77)
 }else{
 cyl(b,0x9b582d,0,.51,0,.42,.42,1)
 for(let k of [-1,1])cyl(b,0x525668,0,.51+k*.31,0,.438,.438,.09)
 }
 }
}
function boat(scene,x,z,yaw,s){
 let g=node(scene,x,0,z);g.rotation.y=yaw;g.scale.setScalar(s)
 let hull=cyl(g,0x77412c,0,.27,0,1.16,.82,.8,10);hull.scale.x*=2.83
 let rim=cyl(g,0xffc45a,0,.64,0,1.2,1.19,.13,10);rim.scale.x*=2.83
 let deck=cyl(g,0x924c2c,0,.73,0,1.06,1.06,.08,10);deck.scale.x*=2.83
 cyl(g,0x764433,0,3.02,0,.06,.098,5.26)
 const pts=[],cs=[]
 for(let k of [-1,1]){
 let a=[k*.1,5.3,0],b=[k*.12,1.29,0],c=[k*2.53,1.1,0],m=[k*.79,2.62,.55]
 face(pts,cs,a,b,m,0xfff1cc);face(pts,cs,a,m,c,k===1?0xffb63b:0xfff6d9);face(pts,cs,m,b,c,k===1?0xff7c28:0xffe6aa)
 }
 face(pts,cs,[0,5.73,0],[0,5.12,0],[-1.28,5.5,.1],0xf43e29)
 tris(g,pts,cs);bake(g);return g
}
function vista(g){
 for(let [x,z,r] of [[-14,-54,7],[25,-55,13],[-58,12,10],[-45,49,11],[77,-34,8],[50,94,18]]){
 let p=node(g,x,0,z)
 cyl(p,0xf8ce77,0,.26,0,r*.75,r,1)
 for(let i=0;i<14;i++){
 let k=i*2.399,b=rand(.15,.55)*r,h=rand(.14,.41)*r
 let a=cos(k)*b,c=sin(k)*b
 ball(p,0x918b87,a,h*.43,c,r*.29,h*.57,r*.28)
 ball(p,0x71b940,a,h*.84,c,r*.295,h*.35,r*.283)
 }
 for(let i=0;i<3;i++)palm(node(p,(i%2?1:-1)*r*rand(.39,.58),.6,r*.35*(i-1)),rand(3,5),rand(0,6),1.25)
 if(x==-14){
 for(let i=0;i<4;i++)cyl(p,i%2?0xf04736:0xfff8df,0,2.85+i*1.86,0,1.5-i*.143,1.65-i*.143,1.91,12)
 cyl(p,0x385676,0,9.56,0,1.61,1.53,.39,12)
 cyl(p,0xffdb79,0,10.47,0,.88,.88,1.52)
 cyl(p,0xe83425,0,11.63,0,.18,1.53,1.04,12)
 cyl(p,0x183953,0,12.58,0,.06,.08,1.4)
 for(let k=-1;k<=1;k++)box(p,0x365375,k*.78,10.45,.8,.099,1.5,.13)
 }
 }
}
function cliffs(g,obstacles){
 for(let [x,z,r,h] of [[6,-32,4,8],[8,-35,4,11],[13,-34,5,12],[18,-34,5,9],[22,-31,5,14],[25,-29,4,16],[29,-26,5,11],[20,-26,4,6],[33,-21,6,9],[28,-20,4,5],[34,-16,3,7],[36,-11,4,4],[32,16,5,4],[29,21,6,7],[23,25,5,4]]){
 obstacles.push({x,z,r:r*1.03})
 const k=node(g,x,0,z)
 for(let i=0;i<7;i++){
 let u=i==0?0:cos(i*2.41)*r*.59,v=i==0?0:sin(i*2.41)*r*.59,b=i==0?h:h*rand(.51,1.03),a=i==0?r*.8:r*.58
 cyl(k,pick([0x847978,0x90817a,0xb0957f,0x937d6c]),u,b*.48-.3,v,a*.71,a*1.13,b+.75,7)
 cyl(k,0x549334,u,b*.99-.21,v,a*.79,a*.7,.68,7)
 ball(k,pick([0x63b733,0x7dc936,0x3da141]),u,b,v,a*.83,.68,a*.83)
 if(i%2===0){
  for(let j=0;j<4;j++){
   const a=j*1.57+i
   const x=u+cos(a)*r*.43,z=v+sin(a)*r*.43
   stick(k,0x358140,[x,b,z],[x+.09,b*(.72+.05*j),z+.12],.16,.045,5)
   for(let q=1;q<=3;q++)ball(k,q%2?0x459845:0x76ad39,x+.12*sin(q),b*(1-q*.065),z+.11*q,.27,.39,.27)
  }
 }
 if(i%3==0)broadleaf(node(k,u,b,v),rand(1.7,3.2))
 }
 }
 for(let i=0;i<11;i++){
 let x=9.05+i*.37
 stick(g,pick([0x48ceec,0x90eeff,0xa9f5ff,0x61d6f5]),[x,9.3,-30.45],[x,.25,-26.8],.36,.55,6)
 ball(g,0xf5ffff,x,.21,-26.29,rand(.43,1.07),rand(.29,.92),rand(.7,1.7))
 }
}
export function structure(scene,type,built,finish){
 const pos=type=='home'?site:mill, h=ground(pos.x,pos.z)
 const g=node(scene,pos.x,h,pos.z)
 if(!built){
 for(let x of [-2,2])for(let z of [-1.6,1.6]){
 cyl(g,0x8e532e,x,.45,z,.085,.12,1)
 cyl(g,0xffcc48,x,.89,z,.092,.101,.21)
 }
 for(let z of [-1.6,1.6])box(g,0xf7cd89,0,.27,z,4,.038,.06)
 for(let x of [-2,2])box(g,0xf7cd89,x,.27,0,.06,.038,3.2)
 box(g,0x764124,0,.73,1.59,.16,1.48,.16)
 for(let i of [-1,1])box(g,0xcb8142,0,1.25+i*.18,1.61,1.19,.35,.14,.04)
 const a=node(g,0,1.28,1.694)
 if(type=='home'){
 for(let k of [-1,1])box(a,0xfff2c4,k*.156,.11,0,.46,.082,.04,k*-.7)
 box(a,0xfff2c4,0,-.072,0,.51,.28,.044)
 box(a,0xaf6939,0,-.132,.03,.13,.16,.02)
 }else logs(node(g,-1.23,.04,.32),1)
 }else{
 box(g,0x7c492c,0,.24,0,4.7,.49,3.94)
 for(let j=0;j<12;j++)box(g,0xe3a757,0,.55,(j-5.5)*.338,4.78,.14,.325)
 for(let k of [-1,1])for(let l of [-1,1])box(g,0x673420,k*2,1.66,l*1.55,.2,2.89,.2)
 for(let i=0;i<10;i++){
 let c=i%2?0xf7c170:0xeeb266
 box(g,c,0,.7+i*.23,-1.49,4,.215,.13)
 if(type=='home'){
 box(g,c,0,.7+i*.23,1.48,4,.215,.13)
 for(let k of [-1,1])box(g,c,k*1.981,.7+i*.23,0,.125,.215,3)
 }
 }
 for(let j=0;j<7;j++){
 let r=4-.56*j
 box(g,0xb77137,0,2.96+j*.157,0,r,.176,3.11)
 }
 for(let k of [-1,1]){
 let b=node(g,k*1.23,3.46,0);b.rotation.z=-k*.48
 for(let i=0;i<8;i++)box(b,type=='home'?(i%2?0xd34827:0xf16a36):0x208b9b,(i-3.5)*.36,.05,0,.38,.16,4.6)
 for(let i=-3;i<=3;i++)box(b,type==='home'?0xb83f29:0x146578,0,.135,i*.61,2.88,.047,.048)
 for(let l of [-1,1])box(b,0xffdc98,0,0,l*2.305,2.99,.23,.15)
 if(type=='home'){
 box(g,0x80472a,k*1.26,1.96,1.582,1.01,1.11,.1)
 box(g,0x54b8d0,k*1.26,1.96,1.65,.85,.96,.08)
 box(g,0xffe6aa,k*1.26,1.96,1.714,.077,.96,.06)
 box(g,0xffe6aa,k*1.26,1.96,1.712,.88,.075,.06)
 }else logs(node(g,k*1.14,.65,.16),1.27)
 }
 if(type=='home'){
 box(g,0x713823,0,1.63,1.591,1.11,2.14,.1)
 box(g,0x1b9793,0,1.6,1.67,.88,1.99,.09)
 ball(g,0xffc039,.31,1.51,1.755,.071)
 box(g,0xc47a41,1.43,3.72,-.83,.56,1.77,.57)
 box(g,0x774433,1.43,4.66,-.83,.71,.22,.71)
 }
 finish?.(g,type==='home')
 box(g,0x9f542a,0,.23,2.33,1.85,.42,.75)
 }
 bake(g);return g
}
export function world(scene){
 const resources=[],obstacles=[],birds=[]
 const clouds=sky(scene),t=ocean(scene),statics=node(scene),flowers=node(scene)
 makeLand(scene);makeLand(scene,true);makeLand(scene,false,true);seed=3428187927 // Keep resource IDs stable when terrain resolution changes.
 cliffs(statics,obstacles);wharf(statics);vista(statics)
 const boats=[boat(scene,-13.1,-19,.28,1.12),boat(scene,-27,22,-.38,1.4),boat(scene,45,-11,1.27,1.7)]
 obstacles.push({x:shop.x,z:shop.z,r:1.04},{x:-9.29,z:-11.6,r:1.4})
 function add(type,x,z,s=1,angle=0,lean=.85){
 let g=node(scene,x,ground(x,z)-.028,z),r=.35
 if(type=='palm'){palm(g,s,angle,lean);r=.27*s/5}
 if(type=='tree'){broadleaf(g,s);r=s*.08}
 if(z>37&&type=='tree'){
  for(let i=0;i<8;i++)ball(g,i%2?0xffab30:0xff6239,cos(i*2.4)*s*.23,s*(.63+.04*sin(i)),sin(i*2.4)*s*.23,.21)
 }
 if(type==='cedar'){
  r=.45
  cyl(g,0x844323,0,s*.38,0,.19,.36,s*.8)
  for(let i=0;i<4;i++){
   const h=s*(.33+i*.178),w=s*(.35-.046*i)
   cyl(g,[0x235943,0x287356,0x39955c,0x6ab05d][i],0,h,0,.035,w,s*.52,9).rotation.y=i*.63
   cyl(g,0x18573f,0,h-s*.257,0,w,.41*w,.16,9).rotation.y=i*.63
  }
  for(const k of [-1,1])stick(g,0x71391e,[0,.15,0],[.55*k,.015,.22],.164,.077)
 }
 if(type==='ore'||type==='amber'){
  r=.84
  const amber=type==='amber'
  for(let j=0;j<6;j++){
   const a=j*2.39
   ball(g,j%2?0x495565:0x64596a,cos(a)*.5,.38,sin(a)*.45,.64,.41+.15*cos(j),.55)
   const top=[cos(a)*.61,.91+(j%3)*.33,sin(a)*.58]
   stick(g,amber?0xf29813:0xb75830,[cos(a)*.26,.36,sin(a)*.25],top,.24,.21,5)
   stick(g,amber?0xffdb51:0xf79454,top,[top[0]*1.17,top[1]+.27,top[2]*1.16],.21,.012,5)
  }
 }
 if(type=='rock'){
  deposit(g,s);r=.66*s
  if(z>37)for(let k of [-1,1])cyl(g,0x3cdedb,k*.29,s*.98,0,.03,.19,.67,5).rotation.z=-k*.48
 }
 if(type=='log'){logs(g,s);g.rotation.y=angle;r=.39}
 const id=resources.length
 if(type==='tree'||type==='palm'){
  for(let j=0;j<6;j++){
   const a=j*1.047+angle
   stick(g,0x844933,[0,.38,0],[.69*cos(a),.019,.69*sin(a)],.121,.019,5)
  }
  if(type==='tree'){
   const palette=[0xff8c32,0xff6582,0xfac931]
   for(let j=0;j<12;j++){
    const a=2.4*j
    ball(g,palette[id%3],.345*s*cos(a),s*(.65+.13*sin(3*a)),.345*s*sin(a),.126,.15,.126)
   }
   for(const m of g.children)if(m.position.y>.61*s&&m.scale.x>.5){
    m.material=m.material.clone()
    m.material.color.lerp(col([0x92be28,0x107751,0x49a746][id%3]),.39)
    m.scale.y*=id%3===1?1.18:.93
   }
  }
 }
 if(type==='rock'){
  for(let j=0;j<7;j++){
   const a=j*2.39
   ball(g,j%2?0x767587:0xe6be93,.86*s*cos(a),.06,.86*s*sin(a),.16,.119,.14)
  }
  for(const [j,m] of g.children.slice(0,5).entries()){
   m.material=m.material.clone()
   m.material.color.lerp(col([0x887d77,0x50687f,0x665d82][id%3]),.42)
   if(j===0)ball(g,0x98bc40,0,m.position.y+m.scale.y*.85,0,.42*s,.156*s,.45*s)
  }
 }
 bake(g)
 let o={id:resources.length,type,south:z>37,x,z,r,g,ready:0,scale:s,angle,lean}
 resources.push(o);obstacles.push(o)
 }
 add('log',-1.92,1.95,1,-.53);add('rock',2.92,1.59,1.18)
 add('palm',-4.52,0,5.25,-2.62,1.22);add('palm',5.51,-2.13,5.67,-.76,1.43)
 add('palm',-3.79,-3.62,4.43,-2.65,1.16);add('palm',1.33,-15.31,5.5,2.38,1.38)
 add('tree',8.49,-7.42,4.36);add('palm',7.9,-12.1,5.45,1.49,.89)
 add('rock',-3.57,-1.7,1.03);add('rock',2.64,-5.2,.98);add('log',-1.63,-3.04,.91,.84)
 add('rock',-1.13,-13.75,1.2);add('rock',5.1,5.9,1.33);add('tree',6.9,6.6,4.7);add('log',3.31,6.08)
 for(let i=0;i<320;i++){
 let x=rand(-23,39),z=rand(-27,31),c=coast(x,z)
 if(c<1.38||trailForSpawn(x,z)<2.16||d(x,z,site.x,site.z)<5||d(x,z,mill.x,mill.z)<5||x<8&&x>-10&&z>-18&&z<10||obstacles.some(o=>d(x,z,o.x,o.z)<o.r+2.25))continue
 if(c<4.2||rnd()<.29)add('palm',x,z,rand(3.9,6.5),rand(0,TAU),rand(.44,1.72))
 else if(rnd()<.48)add('tree',x,z,rand(3.25,5.69))
 else if(rnd()<.74)add('rock',x,z,rand(.72,1.48))
 else add('log',x,z,1,rand(0,PI))
 }
 // Clear the square after generation. Preserve IDs and respawn timers in existing saves.
 for(const [id,x,z] of [[16,23.9,17.4],[19,9.3,20.7],[33,7.4,10.8],[44,6.1,17.3],[61,27,10],[67,20.1,21.2],[51,21.9,23.8],[38,-4.4,26.2]]){
  const o=resources[id];o.x=x;o.z=z;o.g.position.set(x,ground(x,z)-.028,z)
 }
 const oldSeed=seed
 for(let [x,z,type] of [[-5,49,1],[-1,46,2],[9,46,1],[15,49,2],[9,52,2],[0,52,0],[-8,54,1],[-2,56,2],[-9,60,2],[13,56,0],[19,56,1],[10,60,2],[16,61,1],[3,64,2],[8,65,0],[-2,63,0],[-5,59,1],[0,67,1],[13,63,0],[8,55,1],[1,49,2]]){
  add(['tree','palm','rock'][type],x,z,type==2?1.39:rand(4.4,6.1),rand(0,TAU))
 }
 let pts=[],cs=[]
 for(let i=0;i<1530;i++){
  const x=rand(-15,23),z=rand(41,70)
  if(coast(x,z)<2.9||trail(x,z)<1.45||d(x,z,beacon.x,beacon.z)<3)continue
  sprout(pts,cs,x,ground(x,z),z,rand(.26,.65),i%9==0)
  if(i%36==0)bloom(flowers,x,ground(x,z),z,.17)
 }
 for(const [type,spots] of [
  ['cedar',[[54,0],[55,10],[58,-6],[62,-8],[69,-8],[74,-4],[78,2],[77,8],[69,16],[59,16],[52,7]]],
  ['ore',[[55,2],[57,8],[62,12],[72,-3],[66,-5],[75,5],[68,9],[57,-3]]],
  ['amber',[[53,-3],[70,13],[60,-3],[75,-1],[62,8],[65,-10]]],
  ['rock',[[59,11],[71,7],[66,15],[63,-4]]]
 ]){
  for(const [x,z] of spots)add(type,x,z,type==='cedar'?rand(4.4,6.42):1.23)
 }
 for(let i=0;i<1850;i++){
  const x=rand(48,82),z=rand(-14,22)
  if(coast(x,z)<2.33||trail(x,z)<1.37||abs(x-65)<7&&abs(z-2)<2.8)continue
  sprout(pts,cs,x,ground(x,z),z,rand(.16,.66),false)
  if(i%27===0)bloom(flowers,x,ground(x,z),z,.17)
 }
 seed=oldSeed
 for(let i=0;i<8900;i++){
 let x=rand(-24,40),z=rand(-31,32),c=coast(x,z),l=trail(x,z),y=ground(x,z)
 if(c<.12||abs(x-16)<7.3&&abs(z-14)<4.4||d(x,z,site.x,site.z)<3.15||d(x,z,mill.x,mill.z)<3.2)continue
 if(c>3.32&&l>1.3){
 let big=rnd()<.074
 sprout(pts,cs,x,y,z,big?rand(.47,1.1):rand(.12,.43),big)
 if(rnd()<.033)for(let j=0;j<3;j++)bloom(flowers,x+rand(-.27,.27),y-.06,z+rand(-.27,.27),rand(.074,.141))
 }else if(rnd()<.11){
 let s=rand(.04,.137)
 ball(statics,pick([0xffecc0,0xdeac6e,0xd7b982]),x,y,z,s,.032,s*.78)
 }
 }
 for(let [x,z] of [[-2.94,3.8],[-2.8,1.35],[-4.5,.38],[3.3,1],[3.17,.54],[4.3,-1.66],[2.5,4.28],[-1.95,-4.73],[-3.4,2.49]]){
 let y=ground(x,z)
 for(let j=0;j<3;j++)sprout(pts,cs,x+j*.25,y,z+.23*j,rand(.5,1.25),true)
 for(let j=0;j<5;j++)bloom(flowers,x+rand(-.49,.59),y,z+rand(.4,.83),rand(.11,.18))
 }
 // Enrich the verge without consuming any of the resource generator stream.
 for(let i=0;i<5800;i++){
  const x=rand(-15,82),z=rand(-22,70),l=trail(x,z)
  if(l<1.2||coast(x,z)<2.6||abs(x-16)<8&&abs(z-14)<5)continue
  const y=ground(x,z)
  for(let j=0;j<3;j++)sprout(pts,cs,x+rand(-.25,.25),y,z+rand(-.25,.25),rand(.18,.57))
  if(i%21===0)bloom(flowers,x,y,z,rand(.09,.18))
 }
 let foliage=tris(scene,pts,cs);foliage.castShadow=false
 const breeze={value:0},pos=foliage.geometry.attributes.position
 const weight=new Float32Array(pos.count)
 for(let i=0;i<pos.count;i++)weight[i]=max(0,pos.getY(i)-ground(pos.getX(i),pos.getZ(i)))
 foliage.geometry.setAttribute('sway',new T.BufferAttribute(weight,1))
 foliage.material=material.clone()
 foliage.material.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.vertexShader='uniform float breeze; attribute float sway;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sway * (.075*sin(breeze*1.8 + position.x + position.z*.43)+.029*sin(breeze*3.1-position.z));')
 }
 bake(statics);bake(flowers).userData.detail=true;foliage.userData.detail=true
 for(let i=0;i<12;i++){
 let g=node(scene),w=[]
 for(let k of [-1,1]){
 let wing=node(g);w.push(wing)
 stick(wing,0xfffcf4,[0,0,0],[.38*k,.17,0],.066,.054,5)
 stick(wing,0xfffcf4,[.38*k,.17,0],[.76*k,.025,.12],.059,.012,5)
 bake(wing).castShadow=false
 }
 birds.push({g,w})
 }
 for(let b of boats)b.traverse(o=>o.userData.dynamic=true)
 for(let bird of birds)bird.g.traverse(o=>o.userData.dynamic=true)
 function animate(time){
 t.value=breeze.value=time;clouds.rotation.y=time*.0025
 boats.forEach((g,i)=>{g.position.y=.12*sin(time*1.6+i);g.rotation.z=.04*sin(time*1.67+i)})
 birds.forEach(({g,w},i)=>{
 let a=time*.099+i*.77
 g.position.set((i>=8?64:-6)+sin(a)*(14+i),6+.51*(i%8)+cos(a*3.1),(i>=8?4:-13)+cos(a)*15)
 g.rotation.y=a+PI/2
 w[0].rotation.z=.34*sin(time*4+i);w[1].rotation.z=-w[0].rotation.z
 })
 }
 return {resources,obstacles,animate,boats}
}

