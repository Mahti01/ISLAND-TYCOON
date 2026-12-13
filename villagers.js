import {explorer} from './hero.js?v=042'
import {floor,clamp,sin,cos,PI} from './island.js?v=042'
import {crew,limit} from './village.js?v=042'

// Routes follow the walkable paths. The last two numbers are rest time and facing.
const routes=[
 {wait:[[-1.85,-6.5,2.7,PI],[-.65,-3.78,0],[-1.08,-1.4,4,PI],[-.55,-3.7,0]],
  move:[[.16,.5],[1.04,2.6],[3.6,3.17],[6,2.85],[9.85,5],[11.48,8.85],[13.42,9.61],[13.42,14.6],[12,16]],
  work:[[10.8,16.9,5,PI],[12.25,15.92,0],[14.49,15.85,2,-.8],[12.51,16.4,0]]},
 {wait:[[7.92,3.54,4,2.25],[9.96,4.59,0],[13.5,4.9,2,PI],[10,5.56,0]],
  move:[[10.5,5],[11.48,8.85],[13.42,9.61],[13.42,14.6],[15,16.5],[19.4,16.7]],
  work:[[21.65,17.1,5,PI],[19,16.35,0],[17.31,15.95,2,.75],[19.31,16.92,0]]},
 {wait:[[19.05,15.4,3,PI],[16.36,16.42,0],[12.65,15.35,3,PI],[16.28,15.92,0]],
  move:[[16,15.95],[19.04,15.4]],
  work:[[21,14.38,4,0],[19.14,15.17,0],[17.23,15.12,3,1.58],[19.16,14.87,0]]}
]
export function villagers(scene,shade){
 const people=routes.map((r,i)=>{
  const model=explorer(scene,i),shadow=shade.clone()
  shadow.material=shade.material?.clone();scene.add(shadow)
  model.root.traverse(o=>{o.castShadow=false;o.userData.hero=true})
  return {i,...model,shadow,position:model.root.position,phase:i,route:null,wait:0}
 })
 function reset(s){
  for(const a of people){
   const t=routes[a.i],hired=!!s.town.workers[a.i]
   a.route=hired?t.work:t.wait
   a.hired=hired;a.index=0;a.wait=1.2+a.i*.45;a.phase=0;a.speed=0
   const [x,z,,angle]=a.route[0]
   a.position.set(x,floor(x,z),z);a.root.rotation.y=angle
   a.update(0,0,0,false,0,-1)
   setShadow(a)
  }
 }
 function setShadow(a){
  const {x,y,z}=a.position
  a.shadow.position.set(x,y+.045,z)
  a.shadow.rotation.order='ZXY'
  a.shadow.rotation.x=-PI/2-Math.atan((floor(x,z+.14)-floor(x,z-.14))/.28)
  a.shadow.rotation.y=Math.atan((floor(x+.14,z)-floor(x-.14,z))/.28)
 }
 function advance(s,player,dt,time){
  for(const a of people){
   const i=a.i,route=routes[i],pos=a.position
   if(!a.hired&&s.town.workers[i]){
    a.route=route.move;a.hired=true;a.wait=0;a.index=0
   }
   const dx=player.x-pos.x,dz=player.z-pos.z,d=Math.hypot(dx,dz)
   const talk=d<2.35&&a.route!==route.move
   let angle=a.root.rotation.y,walking=0,work=false
   if(talk)angle=Math.atan2(-dx,-dz)
   else if(a.wait>0){
    a.wait-=dt
    angle=a.route[a.index][3]??angle
    work=a.route===route.work&&a.index===0&&s.town.stock[crew[i].item]<limit(s,crew[i].item)
    if(a.wait<=0)a.index=(a.index+1)%a.route.length
   }else{
    const [x,z,pause]=a.route[a.index],vx=x-pos.x,vz=z-pos.z
    const dist=Math.hypot(vx,vz),step=Math.min(dist,dt*(a.route===route.move?2.45:1.55))
    if(dist>.001){
     angle=Math.atan2(-vx,-vz)
     pos.x+=step*vx/dist;pos.z+=step*vz/dist;pos.y=floor(pos.x,pos.z)
     a.phase+=step*4.74;walking=a.route===route.move?.87:.65
    }
    if(dist<=step+.001){
     if(pause)a.wait=pause
     else if(++a.index===a.route.length){a.route=a.hired?route.work:route.wait;a.index=0}
    }
   }
   const diff=angle-a.root.rotation.y
   a.root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*12))
   a.speed+=(walking-a.speed)*clamp(dt*11)
   a.root.visible=d<40
   a.shadow.visible=a.root.visible
   if(a.root.visible){
    setShadow(a)
    a.update(time+i,a.phase,a.speed,false,work?.5+.5*cos(time*5.2):0,work&&i<2?i:-1,talk&&!a.hired)
   }
  }
 }
 return {people,reset,advance}
}
