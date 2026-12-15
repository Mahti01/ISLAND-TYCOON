import * as T from './lib/three.js'
import {node,box,ball,cyl,stick,bake,ground,floor,coast,sin,cos,PI,TAU} from './island.js?v=120'
import {points,partners} from './union.js?v=120'
import {explorer} from './hero.js?v=120'
const oak=0xae6035,wood=0xe5964c,dark=0x613224,red=0xe74332,teal=0x008d9e,gold=0xffbc28,white=0xffefc6,iron=0x25445d

export function offshore(scene,obstacles){
 for(const [i,x] of [42,70].entries()){
  const g=new T.PlaneGeometry(26,26,54,54)
  g.rotateX(-PI/2);g.translate(x,0,54)
  const p=g.attributes.position,cs=[]
  for(let j=0;j<p.count;j++){
   const X=p.getX(j),Z=p.getZ(j),c=coast(X,Z),a=new T.Color(c<2.8||Math.abs(X-x)<1.22?0xffdc92:i?0x56b887:0xbad649)
   p.setY(j,ground(X,Z))
   cs.push(...a.multiplyScalar(.94+.06*sin(j*4.6)).toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
  mesh.receiveShadow=true;scene.add(mesh)

  for(let n=0;n<16;n++){
   const a=n*2.4,r=5.1+2.6*sin(n*14)**2,X=x+cos(a)*r,Z=54+sin(a)*r
   if(Math.abs(x-X)<2.4)continue
   const t=node(scene,X,ground(X,Z),Z)
   t.scale.setScalar(.66+.26*cos(n*7))
   cyl(t,oak,0,1.8,0,.15,.29,4)
   if(i){
    for(let b=0;b<4;b++)cyl(t,[0x104f4b,0x12675b,0x298364,0x64b172][b],0,2+b,0,.04,1.7-b*.27,2.4,8)
    ball(t,0x8993aa,.53,.27,.25,.8,.68,.78)
   }else{
    for(let b=0;b<8;b++){
     const a=b*PI/4
     const m=ball(t,b%2?0x35a34c:0x84c13b,cos(a),3.7,sin(a),1.58,.22,.46)
     m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=-.29
    }
    for(let b=0;b<5;b++)stick(t,b%2?red:0xff916e,[.54,.02,.02],[.7+cos(b*2),1+.5*sin(b),.43],.14,.085)
   }
   bake(t)
   obstacles.push({g:t,x:X,z:Z,r:.28,type:"tree",scale:(i?4.7:5.7)*t.scale.x})
  }
 }
}
function flag(g,x,z,color,h=2.4){
 cyl(g,dark,x,h/2,z,.05,.077,h);ball(g,gold,x,h,z,.112)
 box(g,color,x+.415,h-.39,z,.82,.57,.047)
 box(g,white,x+.385,h-.39,z,.237,.237,.061,PI/4)
}
function lodge(g,color,tall){
 box(g,oak,0,-.17,0,4,.86,3.54)
 for(let j=0;j<=(tall?1:0);j++){
  const floor=node(g,0,2.35*j,0)
  box(floor,white,0,1.47,0,3.62,2.42,3.05)
  for(const k of [-1,1]){
   box(floor,oak,k*1.72,1.46,1.54,.165,2.38,.175)
   box(floor,color,k*1.09,1.56,1.55,.986,1.19,.114)
   box(floor,0x57cde4,k*1.09,1.57,1.612,.79,1,.054)
   box(floor,white,k*1.09,1.58,1.679,.068,1,.05)
   box(floor,wood,k*1.09,.92,1.72,1.1,.146,.278)
  }
  box(floor,dark,0,1.25,1.55,.88,2,.15)
  box(floor,color,0,1.25,1.642,.755,1.84,.076)
  ball(floor,gold,.247,1.24,1.723,.069)
  if(j){
   box(floor,oak,0,.31,1.82,4.14,.18,.94)
   box(floor,color,0,1.12,2.23,4.14,.116,.14)
   for(let i=-6;i<=6;i++)box(floor,white,i*.32,.72,2.23,.074,.74,.074)
  }
 }
 const y=tall?5:2.65
 for(let k of [-1,1]){
  const roof=node(g,k*1.091,y+.42,0);roof.rotation.z=-k*.48
  box(roof,color,0,0,0,2.54,.2,4.15)
  for(let j=-4;j<=4;j++)box(roof,white,0,.096,j*.492,2.55,.059,.042)
 }
 flag(g,0,0,gold,y+2.6)
 for(let j=0;j<10;j++)box(g,j%2?color:white,(j-4.5)*.4,2.36,1.867,.412,.18,.805).rotation.x=.24
}
function cavern(g,color,done){
 for(let j=0;j<9;j++){
  const a=PI*j/8
  ball(g,j%2?0x525673:0x67718a,1.63*cos(a),2.06*sin(a),0,.821,.9,1.12)
 }
 ball(g,0x142137,0,.4,.19,1.57,1.89,.52)
 for(let k of [-1,1]){
  box(g,oak,k,1,1,.18,2.32,.19)
  for(let j=0;j<3;j++)cyl(g,j%2?gold:color,k*(1.46+.22*j),.34,1,.012,.22,1.21-j*.253,5).rotation.z=-.15*k*j
 }
 box(g,wood,0,2.07,1,2.65,.21,.23)
 box(g,done?teal:gold,0,2.14,1.143,.44,.44,.095,PI/4)
}
export function buildDestinations(scene,s){
 const u=s.union,f=u.flags,root=node(scene),lots=[],plant=[]
 function place(k,hx,hz,h){
  const {x,z}=points[k],y=ground(x,z)
  if(hx)lots.push({x,y,z,hx,hz,h})
  return node(root,x,y,z)
 }
 for(const k of ['hollow','grotto'])cavern(place(k,1.94,1,3.2),k==='grotto'?teal:0xff9132,f[k])
 for(const k of ['depot','farm','hotel','sky','quay',...partners]){
  const built=(k==='depot'&&f.cart)||f[k]||u.partners[k]
  const g=place(k,built&&k!=='farm'?1.97:0,k==='depot'?1.3:1.75,k==='hotel'?6.7:4.7)
  if(!built){
   flag(g,-1.2,0,k==='farm'?0x62a235:teal)
   for(let side of [-1,1])box(g,wood,0,.25,side*1.24,3.05,.133,.123)
   continue
  }
  if(k==='farm'){
   for(let i=0;i<3;i++){
    const x=points.farm.x+(i-1)*1.31,z=points.farm.z
    const row=node(root,x,ground(x,z),z)
    box(row,0x804332,0,-.176,0,1.18,.63,3.46)
    for(let a of [-1,1])box(row,wood,a*.577,.11,0,.099,.23,3.49)
    const b=u.beds[i]
    if(!b)continue
    const sprout=node(scene,x,ground(x,z)+.1,z)
    for(let j=0;j<8;j++){
     const a=node(sprout,j%2?.25:-.25,0,Math.floor(j/2)*.74-1.11)
     const h=b.k==='mango'?1.19:.76
     cyl(a,0x50852d,0,h*.5,0,.035,.056,h,5)
     for(let v of [-1,1]){
      ball(a,0x7ab72a,v*.12,.34,0,.21,.095,.138).rotation.z=v*.67
      if(b.k==='grain')stick(a,gold,[0,.58,0],[.15*v,.99,0],.083,.037,5)
      else ball(a,b.k==='tomato'?red:gold,.148*v,h-.15,0,.14,.16,.14)
     }
     if(b.k==='mango')ball(a,0x399443,0,h+.053,0,.309,.209,.31)
    }
    const m=bake(sprout);m.castShadow=false;m.userData.dynamic=true
    plant.push({b,sprout})
   }
   flag(g,-2.16,-1.32,0x6ab23c)
  }else if(k==='depot'){
   box(g,iron,0,-.056,0,4.08,.46,2.96)
   for(let a of [-1,1])for(let b of [-1,1])box(g,teal,1.71*a,1.42,1.15*b,.18,2.65,.18)
   box(g,teal,0,2.79,0,4.42,.258,3.18)
   box(g,gold,0,2.647,1.57,4.41,.19,.075)
   for(let j=0;j<3;j++)cyl(g,iron,-1,.29+j*.27,.21,.49,.49,.238,12)
   if(f.press){
    box(g,red,.69,1,0,1.51,1.76,1.2)
    for(let j=0;j<4;j++)cyl(g,gold,.24+j*.295,.66,.82,.12,.12,.36)
    box(g,iron,.69,.43,.84,1.56,.16,.56)
   }
  }else if(k==='sky'){
   cyl(g,white,0,1.17,0,1.82,2.05,2.65,14)
   ball(g,teal,0,2.4,0,1.94,1.78,1.94,true)
   cyl(g,gold,0,2.48,0,1.98,1.98,.16,18)
   for(let j=0;j<12;j++){
    const a=TAU*j/12
    const pane=box(g,iron,1.86*sin(a),1.75,1.86*cos(a),.44,.59,.22)
    pane.rotation.y=a
   }
   stick(g,iron,[0,3,0],[1.84,4.67,1.09],.39,.54,12)
   stick(g,gold,[1.78,4.61,1.05],[1.94,4.77,1.16],.59,.59,12)
   stick(g,0x6aeaff,[1.94,4.77,1.16],[1.97,4.8,1.18],.49,.49,12)
   box(g,oak,0,1,1.9,1,2,.24)
  }else if(k==='quay'){
   const station=node(g);station.rotation.y=PI
   lodge(station,teal,false)
   for(let j=0;j<17;j++)box(g,wood,0,-.36,j*.357+1.53,2.74,.36,.33)
   for(let j of [-1,1])flag(g,j*1.59,1.67,f.season?gold:red,4.3)
   if(f.season)for(let i=0;i<9;i++)box(g,gold,.21*i,4.35-i*.275,0,.38*i+.11,.29,.12)
  }else lodge(g,k==='hotel'?red:u.partners[k]==='inn'?0x008c9b:0xab5195,k==='hotel')
 }
 const batch=bake(root)
 return {lots,animate(now){
  for(const {b,sprout} of plant)sprout.scale.y=Math.max(.15,Math.min(1,1-(b.end-now)/({grain:25000,tomato:40000,mango:65000}[b.k])))
 },dispose(){
  scene.remove(root);batch.geometry.dispose()
  for(let {sprout} of plant){scene.remove(sprout);sprout.children[0].geometry.dispose()}
 }}
}
export function vehicles(scene){
 const car=node(scene),load=node(scene)
 const make=g=>{let m=bake(g);m.userData.dynamic=true;m.castShadow=false}
 box(car,teal,0,.25,0,1.22,.212,2.07)
 box(car,red,0,.57,-.89,1.22,.62,.365)
 box(car,iron,0,.29,-1.12,1.31,.109,.106)
 for(let k of [-1,1]){
  ball(car,white,.409*k,.64,-1.094,.144,.139,.051)
  box(car,teal,k*.567,.52,.62,.098,.37,.862)
  for(let j of [-1,1]){
   cyl(car,iron,k*.645,.246,j*.73,.268,.268,.216,10).rotation.z=PI/2
   cyl(car,gold,k*.765,.246,j*.73,.125,.125,.041,10).rotation.z=PI/2
  }
 }
 box(car,teal,0,.52,1,1.21,.37,.092)
 box(load,wood,0,.754,.648,.99,.757,.64)
 for(let i of [-1,1])box(load,0xffe6a7,i*.288,.754,.648,.083,.784,.685)
 make(car);make(load);car.add(load)
 const guest=explorer(scene,2)
 guest.root.traverse(m=>{m.castShadow=false;m.userData.dynamic=true})
 const path=[]
 return (s,p,t,onSea,driving)=>{
  const u=s.union
  car.visible=driving
  if(driving){
   car.position.copy(p.position);car.rotation.y=p.rotation.y
   load.visible=u.cargo!==null
  }
  guest.root.visible=false
  if(!u.tour||onSea||driving){path.length=0;return}
  const {x,z}=p.position,last=path.at(-1),d=last?Math.hypot(last.x-x,last.z-z):0
  if(d>3)path.length=0
  if(!path.length||d>.125)path.push({x,z})
  if(path.length>15)path.shift()
  const a=path[0],distance=Math.hypot(x-a.x,z-a.z)
  if(distance<.88)return
  const bx=a.x+(a.z-z)*.98/distance,bz=a.z+(x-a.x)*.98/distance
  const side=coast(bx,bz)>1.2&&Math.abs(floor(bx,bz)-floor(a.x,a.z))<.55
  guest.root.visible=true
  guest.root.position.set(side?bx:a.x,side?floor(bx,bz):floor(a.x,a.z),side?bz:a.z)
  guest.root.rotation.y=Math.atan2(a.x-x,a.z-z)
  guest.update(t,t*9,Math.min(1,d*6),false,0,-1)
 }
}
