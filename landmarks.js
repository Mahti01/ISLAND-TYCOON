import {fittings} from './scenery.js?v=042'
import {buildHarbor} from './harbor.js?v=042'
import {buildPlaza} from './plaza.js?v=042'
import * as T from './lib/three.js'
import {node,ball,box,cyl,stick,bake,ground,structure,site,mill,beacon,plans,deckHeight,connectCape,sin,cos,PI} from './island.js?v=042'
const gold=0xffc33e,trim=0xffe6aa,wood=0x8c4a26,rail=0xb36a31,dark=0x50342b,sea=0x0aa4a5,blue=0x185877
function flag(g,x,y,z,tint=0xf4462e,h=2.7){
 stick(g,dark,[x,y,z],[x,y+h,z],.05)
 ball(g,gold,x,y+h,z,.092)
 box(g,tint,x+.45,y+h-.36,z,.83,.5,.05,-.095)
 box(g,trim,x+.18,y+h-.33,z,.092,.49,.068)
 box(g,trim,x+.46,y+h-.366,z,.213,.213,.069,.78)
}
function tent(g){
 for(let i=0;i<11;i++)box(g,i%2?rail:0xd08b4c,0,.115,(i-5)*.291,3.8,.22,.28)
 for(let k of [-1,1]){
  const m=node(g,k*.76,1.14,0);m.rotation.z=k*.665
  box(m,0xefa239,0,0,0,.088,2.52,2.5)
  for(let j of [-1,1])box(m,trim,0,0,j*1.25,.126,2.55,.107)
  box(m,0xe36125,0,-1.11,0,.12,.25,2.53)
  stick(g,wood,[k*1.32,.19,1.24],[0,2.18,1.24],.053)
  stick(g,trim,[k*.55,1.66,1.26],[k*1.91,.16,1.62],.016)
  for(let j=0;j<9;j++)box(g,sea,k*(.158+j*.102),1.96-j*.19,1.23,.32+j*.055,.23,.055)
 }
 stick(g,dark,[0,2.13,-1.55],[0,2.13,1.61],.068)
 for(let j=0;j<9;j++)box(g,0x924e27,0,1.96-j*.19,-1.19,.28+j*.298,.24,.055)
 box(g,blue,.09,.275,.48,1.6,.105,1.67)
 box(g,trim,.09,.425,-.15,1.21,.18,.51)
 flag(g,-1.86,.13,-1.27)
 const lamp=node(g,1.58,.26,1.26)
 cyl(lamp,dark,0,.07,0,.17,.18,.13)
 cyl(lamp,0xffdb53,0,.28,0,.13,.14,.33)
 cyl(lamp,blue,0,.51,0,.063,.17,.14)
}
function timber(g,stage){
 box(g,0x766f64,0,.23,0,4.59,.48,3.79)
 for(let i=-5;i<=5;i++)box(g,i%2?rail:0xd68b46,i*.405,.53,0,.395,.12,3.85)
 for(let k of [-1,1])for(let n of [-1,1]){
  const h=stage===1?.83:2.94
  box(g,wood,k*2.08,h*.5,n*1.58,.21,h,.21)
 }
 if(stage===2)for(let k of [-1,1]){
  box(g,wood,0,2.87,k*1.58,4.3,.19,.175)
  box(g,wood,k*2.08,2.87,0,.175,.19,3.32)
  for(let n=0;n<6;n++)box(g,0xcc8142,k*2.06,.7+n*.245,0,.185,.22,3.08)
  stick(g,rail,[-2,.64,k*1.58],[2,2.83,k*1.58],.079)
 }
 for(let n=0;n<4;n++)box(g,trim,1,.65+n*.157,.2,.29,.15,2.38)
 flag(g,-1.57,.61,-1.39)
}
function chest(g){
 box(g,wood,0,.32,0,1.35,.67,.842)
 box(g,sea,0,.769,0,1.39,.24,.875)
 box(g,blue,0,.907,0,1.36,.091,.68)
 for(let k of [-1,1]){
  box(g,gold,k*.51,.51,0,.126,.947,.902)
  box(g,trim,0,.59,k*.441,1.4,.077,.035)
  box(g,gold,0,.565,k*.462,.254,.275,.084)
  ball(g,dark,0,.58,k*.51,.049)
 }
 flag(g,-.69,0,-.35,sea,2.35)
}
function bridge(g,stage){
 for(let x of [2.41,5.59]){
  for(let i=0;i<=6;i++){
   let z=31.1+i*2.53,y=deckHeight(z)
   if(i>0&&i<6&&!stage)continue
   cyl(g,stage===1?0x8c8883:wood,x,(y-.25)*.5,z,.127,.155,y+1.84)
   cyl(g,trim,x,y+.55,z,.15,.15,.12)
   if(i&&stage===3)stick(g,0xffe293,[x,deckHeight(z-2.53)+.61,z-2.53],[x,y+.61,z],.036)
  }
 }
 for(let i=0;i<45;i++){
  if(stage<2&&i>3&&i<41)continue
  let z=30.96+i*.354
  box(g,i%2?0xc5793d:0xe49951,4,deckHeight(z)-.085,z,3.15,.161,.341)
 }
 if(stage<3){
  box(g,0xe5a34d,4,3.05,31.33,3.12,.36,.15)
  for(let k=-2;k<=2;k++)box(g,0xcf492a,4+.58*k,3.05,31.23,.236,.366,.04,-.43)
 }
 flag(g,2.46,2.5,31,stage===3?sea:0xff5d29)
}
function tower(g,stage){
 if(!stage){
  for(let i=0;i<10;i++){
   let a=i*PI/5
   box(g,0x949198,1.69*cos(a),.25,1.69*sin(a),.9,.51,.73).rotation.y=-a
  }
  flag(g,0,0,0);return
 }
 cyl(g,0x606a71,0,.44,0,1.93,2.27,.91,12)
 cyl(g,0xe5d3b1,0,1.01,0,1.79,1.96,.29,12)
 if(stage>=2){
  for(let j=0;j<5;j++)cyl(g,j%2?0xf25536:0xffedc4,0,1.87+j*1.47,0,1.57-.158*j,1.728-.158*j,1.49,14)
  box(g,blue,0,2.18,-1.65,1.07,2.13,.14)
  for(let j=0;j<3;j++)box(g,blue,0,4.51+j*1.51,-1.355+j*.157,.47,.77,.13)
  cyl(g,blue,0,8.52,0,1.64,1.32,.48,12)
 }
 if(stage===3){
  cyl(g,0xffdd51,0,9.54,0,.95,.95,1.65,12)
  for(let j=0;j<8;j++){
   let a=j*PI/4
   cyl(g,dark,sin(a),9.56,cos(a),.057,.06,1.76)
   cyl(g,blue,1.53*sin(a),9.16,1.53*cos(a),.03,.03,.87)
   stick(g,blue,[1.53*sin(a),9.57,1.53*cos(a)],[1.53*sin(a+PI/4),9.57,1.53*cos(a+PI/4)],.025)
  }
  cyl(g,0xf1351f,0,10.94,0,.14,1.53,1.24,12)
  flag(g,0,11.4,0,sea,1.75)
 }
}
export function landmarks(scene,s){
 connectCape(s.crossing)
 let built=[],light=null
 const create=(x,y,z,draw)=>{
  const g=node(scene,x,y,z);draw(g);bake(g);built.push(g);return g
 }
 if(s.home||!s.tent){
  const g=structure(scene,'home',s.home,fittings)
  if(!s.home){flag(g,-2,.6,-1.6);bake(g)}
  built.push(g)
 }else create(site.x,ground(site.x,site.z),site.z,g=>s.stages.home?timber(g,s.stages.home):tent(g))
 if(s.mill||!s.stages.mill)built.push(structure(scene,'mill',s.mill,fittings))
 else create(mill.x,ground(mill.x,mill.z),mill.z,g=>timber(g,s.stages.mill))
 if(s.intro&&!s.home)plans.forEach(({x,z},i)=>{if(!s.plans.includes(i))create(x,ground(x,z),z,chest)})
 create(0,0,0,g=>buildHarbor(g,s))
 create(0,0,0,g=>buildPlaza(g,s))
 create(0,0,0,g=>bridge(g,s.crossing?3:s.stages.crossing||0))
 const height=ground(beacon.x,beacon.z)
 create(beacon.x,height,beacon.z,g=>tower(g,s.beacon?3:s.stages.beacon||0))
 if(s.beacon){
  light=create(beacon.x,height+9.54,beacon.z,g=>{
   for(let j=0;j<2;j++)stick(g,0xfff29e,[0,0,0],[(j?1:-1)*13,.09,0],.33,1.52,12)
  })
  const beam=light.children[0]
  beam.userData.beam=true;beam.castShadow=false
  beam.material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   vertexShader:`varying float strength;
   void main(){
    strength=1.-abs(position.x)/13.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying float strength;
   void main(){gl_FragColor=vec4(1.,.84,.39,.61*strength*strength);}`
  })
 }
 const smoke=[]
 function chimney(x,y,z){
  for(let j=0;j<5;j++){
   const g=create(x,y,z,g=>ball(g,0xf9eed7,0,0,0,.22,.21,.23))
   g.children[0].userData.dynamic=true;g.children[0].castShadow=false
   smoke.push({x,y,z,j,g})
  }
 }
 if(s.home)chimney(site.x+1.43,ground(site.x,site.z)+4.78,site.z-.83)
 if(s.sea?.steps.forge)chimney(59.71,ground(60.5,1.55)+4.17,1.55)
 return {dispose(){light?.children[0].material.dispose();for(const g of built){scene.remove(g);g.children[0]?.geometry.dispose()}},
  animate(t){
   for(const {x,y,z,j,g} of smoke){
    const f=(t*.285+j*.2)%1
    g.position.set(x+f*f*1.51+.12*sin(7*f+t),y+f*2.87,z+.21*sin(f*6+t))
    g.scale.setScalar(.04+1.06*sin(f*PI))
   }
   if(light)light.rotation.y=t*.71}}
}
