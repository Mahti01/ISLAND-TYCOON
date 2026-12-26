import test from 'node:test'
import assert from 'node:assert/strict'
import {escort} from '../escort.js?v=122'
import {vehicles} from '../union-world.js?v=122'
import {explorer} from '../hero.js?v=122'
import {fresh} from '../progress.js?v=120'
import {bill,panelHeader} from '../panels.js?v=122'
import * as T from '../lib/three.js'

test('escort takes steps along the route, decelerates at rest and resets on landing',()=>{
 for(const hz of [30,60,120]){
  const walker=escort(),dt=1/hz
  let prev=walker.advance(0,0,0,dt,()=>true)
  for(let i=1;i<=hz*5;i++){
   const t=i/hz
   const next=walker.advance(0,-5*Math.min(t,4-t,1.8),0,dt,()=>t<1||t>1.8)
   assert.ok(Math.hypot(next.x-prev.x,next.z-prev.z)<=10*dt+.0001)
   assert.ok(Math.abs(next.angle-prev.angle)<.95)
   prev=next
  }
  for(let i=0;i<2*hz;i++)prev=walker.advance(0,5,0,dt,()=>true)
  assert.ok(prev.speed<.001)
  assert.ok(Math.abs(prev.z-3.97)<.04)
  assert.ok(Math.abs(prev.x+1.12)<.04)
  assert.ok(walker.advance(70,54,0,dt,()=>true).x>70)
 }
})
test('driver and passenger sit in distinct seats, wheel motion and cargo match state',()=>{
 const scene=new T.Scene(),hero=explorer(scene),p=hero.root
 const rig=vehicles(scene),s=fresh()
 const tick=()=>rig.update(s,p,1,false,s.union.ride,.025,()=>true)
 s.union.tour={i:0};tick()
 assert.ok(rig.guest.root.visible&&!rig.car.visible)
 s.union.ride=true;hero.sit(1);tick()
 assert.ok(rig.car.visible&&!rig.load.visible)
 const hip=p.children[0]
 assert.ok(hip.position.x<0&&rig.guest.root.children[0].position.x>0)
 assert.ok(hip.children[1].rotation.x>1.4)
 assert.ok(hip.children[1].children[0].rotation.x< -1.1)
 s.union.cargo=0;p.position.z-=.16;tick()
 assert.ok(rig.load.visible&&rig.wheels.every(w=>w.rotation.x<0))
 s.union.ride=false;hero.update(1,0,0,false,0,-1);tick()
 assert.equal(hip.position.x,0)
 assert.ok(!rig.car.visible&&rig.guest.root.visible)
 s.union.tour=null;tick();assert.ok(!rig.guest.root.visible)
})
test('dialog categories and material balances distinguish paid, available and missing',()=>{
 const attrs={},el={setAttribute:(k,v)=>attrs[k]=v}
 for(const [key,theme] of [['journey-hotel','rose'],['hut','lagoon'],['forge','copper'],['member2','fern'],['shop','gold'],['reset','danger']]){
  assert.match(panelHeader(el,key),/panelTitle/)
  assert.equal(attrs['data-theme'],theme)
 }
 const html=bill(['wood','rock'],{wood:5,rock:0},{wood:10,rock:6},()=>1,{wood:'Дерево',rock:'Камень'})
 assert.match(html,/5 \/ 10/)
 assert.match(html,/--pct:50%/)
 assert.match(html,/short/)
 assert.match(html,/✓/)
})
