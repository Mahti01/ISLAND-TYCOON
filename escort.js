// Follow a distance along the walked path, independent of render frequency.
const {hypot,sin,cos,atan2,min,max,exp,PI}=Math
export function escort(){
 const trail=[]
 let prevX,prevZ,distance=0,cursor=0,pace=0,offset=0,angle=0,heading=0,phase=0,speed=0
 const reset=()=>{trail.length=0}
 function advance(x,z,yaw,dt,clear){
  const last=trail.at(-1),d=last?hypot(last.x-x,last.z-z):0
  if(!last||d>3){
   distance=cursor=pace=phase=speed=0
   prevX=prevZ=undefined;angle=heading=yaw
   offset=0
   for(let i=0;i<8;i++){
    const a=yaw+PI*i/4
    if(clear(x+1.12*cos(a),z-1.12*sin(a),x,z)){heading=a;offset=1.12;break}
   }
   reset()
   trail.push({x,z,s:0,a:heading})
  }else if(d>.025){
   const delta=atan2(last.x-x,last.z-z)-heading
   heading+=atan2(sin(delta),cos(delta))*(1-exp(-d*3))
   distance+=d
   trail.push({x,z,s:distance,a:heading})
  }
  // Ease to a stop one step behind. Keep corners until the guest has passed them.
  const gap=max(0,distance-cursor-1.03)
  const target=min(10,gap*5)
  pace+=(target-pace)*(1-exp(-dt*12))
  cursor+=min(gap,pace*dt)
  while(trail.length>2&&trail[1].s<=cursor)trail.shift()
  const a=trail[0],b=trail[1]||a,f=(cursor-a.s)/(b.s-a.s||1)
  const px=a.x+(b.x-a.x)*f,pz=a.z+(b.z-a.z)*f,h=a.a+(b.a-a.a)*f
  const sideX=cos(h),sideZ=-sin(h)
  const side=clear(px+sideX*1.12,pz+sideZ*1.12,px,pz)?1.12:0
  offset+=(side-offset)*(1-exp(-dt*6))
  // Do not swing the passenger instantly around an abrupt U-turn.
  let gx=px+sideX*offset,gz=pz+sideZ*offset
  if(prevX!==undefined){
   const delta=hypot(gx-prevX,gz-prevZ)
   const travel=min(delta,dt*min(10,pace+min(4,delta*9)))
   if(delta>.00001){
    gx=prevX+(gx-prevX)*travel/delta
    gz=prevZ+(gz-prevZ)*travel/delta
   }
  }
  const dx=gx-(prevX??gx),dz=gz-(prevZ??gz)
  prevX=gx;prevZ=gz
  const step=hypot(dx,dz),v=step/max(dt,.001)
  const aim=v>.16?atan2(-dx,-dz):atan2(gx-x,gz-z)
  angle+=atan2(sin(aim-angle),cos(aim-angle))*(1-exp(-dt*(v>.16?10:4)))
  speed+=(min(1,v/4)-speed)*(1-exp(-dt*13))
  phase+=step*PI/(.61+.28*speed)
  return {x:gx,z:gz,angle,phase,speed}
 }
 return {advance,reset}
}
