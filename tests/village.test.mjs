import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from '../progress.js'
import * as v from '../village.js'
import {activeLots} from '../plaza.js'
import {villagers} from '../villagers.js'
import * as T from '../lib/three.js'
import {floor,coast,world as island} from '../island.js?v=042'

const home=()=>({...p.fresh(),home:true,coin:500})
const saved=s=>p.upgradeSave(JSON.parse(JSON.stringify(s)))

test('0.2 players keep their old chapter, deliveries, perks, stamps and production',()=>{
 const original={...home(),mill:true,orders:5,tent:true,intro:true,version:2,stamps:5,day:'2026-12-10',milled:9,bag:2,
  stages:{crossing:1},paid:{crossing:{wood:17,rock:0,coin:0}},perks:{legs:2}}
 delete original.town;delete original.sea
 const s=saved(original)
 assert.equal(p.current(s),'crossing')
 assert.equal(p.request(s,'crossing').due.wood,31)
 assert.equal(p.capacity(s),32)
 for(const k in original)if(k!=='version')assert.deepEqual(s[k],original[k])
 assert.equal(s.version,4)
 assert.equal(v.rank(s),1)
 assert.equal(v.population(s),0)
 assert.deepEqual(saved(s),s)
})

test('one-time hiring respects available rooms, funds, market and construction order',()=>{
 const s={...p.fresh(),coin:80}
 assert.equal(v.hire(s,1),false)
 s.home=true
 assert.equal(v.hire(s,2),false)
 assert.ok(v.hire(s,1))
 assert.equal(s.coin,0)
 s.coin=250
 assert.equal(v.hire(s,1),false)
 assert.equal(v.hire(s,0),false)
 assert.equal(s.coin,250)
 assert.equal(v.population(s),1)
 assert.equal(v.invest(s,1),null)
 s.town.stage=1
 assert.equal(v.hire(s,2),false)
 s.coin=64
 assert.equal(v.hire(s,0),false)
 s.coin++
 assert.ok(v.hire(s,0))
 assert.equal(v.milestone(s).kind,'story')
 assert.equal(v.invest(s,1),null)
})

test('workers use their own inventory, pause at capacity, and retain fractional time',()=>{
 const s=home()
 v.hire(s,0)
 v.advance(s,19)
 let sync=saved(s)
 v.advance(sync,1)
 assert.deepEqual(sync.town.stock,{wood:2,rock:0,coin:0})
 assert.equal(sync.wood,0)
 v.advance(sync,500)
 assert.equal(sync.town.stock.wood,18)
 sync.rock=15
 assert.equal(v.collect(sync,'wood',p.room(sync)),1)
 assert.equal(v.collect(sync,'wood',p.room(sync)),0)
 assert.equal(sync.town.stock.wood,17)
 v.advance(sync,19)
 assert.equal(sync.town.stock.wood,17)
 v.advance(sync,1)
 assert.equal(sync.town.stock.wood,18)
 assert.equal(sync.coin,435)
})

test('returning to the game pays only once and limits offline inventory',()=>{
 const s=home()
 s.town.stage=2
 for(let i=0;i<3;i++)v.hire(s,i)
 v.resume(s,100000)
 const gain=v.resume(s,160000)
 assert.deepEqual(gain,{wood:6,rock:4,coin:24})
 const reloaded=saved(s)
 assert.deepEqual(v.resume(reloaded,160000),{wood:0,rock:0,coin:0})
 v.resume(reloaded,120000)
 assert.deepEqual(v.resume(reloaded,160000),{wood:0,rock:0,coin:0})
 v.resume(reloaded,2e9)
 assert.deepEqual(reloaded.town.stock,{wood:46,rock:46,coin:276})
 const cash=reloaded.coin
 assert.equal(v.collect(reloaded,'coin',0),276)
 assert.equal(v.collect(reloaded,'coin',0),0)
 assert.equal(reloaded.coin,cash+276)
})

test('a project consumes stock first, cannot spend twice and persists partial payments',()=>{
 const s=home()
 v.hire(s,0)
 s.wood=8;s.rock=4;s.town.stock.wood=18
 assert.deepEqual(v.invest(s,0),{done:false,xp:0})
 const r=saved(s)
 assert.deepEqual(r.town.paid,{wood:26,rock:4,coin:90})
 assert.equal(v.invest(r,0),null)
 assert.equal(r.coin,345)
 r.rock=16;v.invest(r,0)
 r.rock=4;r.wood=12;r.town.stock.wood=10
 assert.ok(v.invest(r,0).done)
 assert.equal(r.wood,6)
 assert.equal(r.town.stock.wood,0)
 assert.equal(r.town.stage,1)
 assert.equal(v.invest(r,0),null)
 assert.equal(v.beds(r),2)
})

test('personal quests count live harvests and port orders only after hiring',()=>{
 const s={...home(),intro:true}
 s.town.stage=2
 p.harvest(s,{type:'rock',id:111})
 for(let i=0;i<3;i++)v.hire(s,i)
 p.harvest(s,{type:'log',id:1})
 assert.deepEqual(s.town.goals,[0,0,0])
 for(let i=0;i<8;i++){
  s.wood=s.rock=0
  p.harvest(s,{type:'tree',id:i+10})
  p.harvest(s,{type:'rock',id:i+20})
 }
 assert.deepEqual(s.town.goals,[8,8,0])
 for(let i=0;i<4;i++){
  const j=p.request(s,'order')
  s.wood=j.due.wood;s.rock=0
  assert.ok(!p.deliver(s,'order',i).done)
  assert.equal(s.town.goals[2],i)
  s.rock=j.due.rock
  assert.ok(p.deliver(s,'order',i).done)
 }
 for(let i=0;i<3;i++){
  assert.ok(v.promote(s,i))
  assert.equal(v.promote(s,i),false)
 }
 assert.deepEqual(s.town.workers,[2,2,2])
 v.advance(s,30)
 assert.deepEqual(s.town.stock,{wood:3,rock:3,coin:18})
})

test('a complete village is possible with a basic backpack, in either hiring order',()=>{
 for(let first of [0,1]){
  const s={...home(),mill:true,beacon:true,coin:600}
  for(let stage=0;stage<4;stage++){
   if(stage<3)assert.ok(v.hire(s,[first,1-first,2][stage]))
   else {
    assert.equal(v.milestone(s).kind,'master')
    assert.equal(v.invest(s,stage),null)
    v.crew.forEach((resident,i)=>{
     for(let j=0;j<resident.goal;j++)v.record(s,i)
     assert.ok(v.promote(s,i))
    })
   }
   for(let trip=0;trip<40&&s.town.stage===stage;trip++){
    const job=v.project(s)
    s.wood+=Math.min(p.room(s),Math.max(0,job.due.wood-s.wood))
    s.rock+=Math.min(p.room(s),Math.max(0,job.due.rock-s.rock))
    v.advance(s,32)
    if(!job.due.wood&&!job.due.rock&&job.due.coin>s.coin)v.advance(s,300)
    v.invest(s,stage)
    p.sell(s,s.wood,s.rock)
    assert.ok(p.room(s)>=0&&s.coin>=0)
   }
   assert.equal(s.town.stage,stage+1)
  }
  assert.ok(v.festival(s))
  assert.equal(p.saleBonus(s),30)
  assert.equal(v.project(s),null)
  assert.equal(v.milestone(s).kind,'done')
 }
})

test('animated residents stay on land and reach their workplaces without walking through buildings',()=>{
 const s=home(),world=new T.Scene(),village=villagers(world,new T.Object3D())
 const {obstacles}=island(world)
 const clear=a=>obstacles.every(b=>Math.hypot(a.position.x-b.x,a.position.z-b.z)>b.r+.35)
 village.reset(s)
 for(let n=0;n<670;n++){
  village.advance(s,{x:0,z:30},.05,.05*n)
  for(const a of village.people){
   assert.ok(clear(a))
   if(a.i<2)assert.ok(a.position.z<6,'Unhired worker left the starting area')
  }
 }
 s.town.stage=3
 for(let i=0;i<3;i++)v.hire(s,i)
 const lots=activeLots(s),arrived=new Set()
 for(let n=0;n<800;n++){
  village.advance(s,{x:0,z:30},.05,.05*n)
  for(const a of village.people){
   const {x,y,z}=a.position
   assert.equal(y,floor(x,z))
   assert.ok(clear(a))
   assert.ok(coast(x,z)>-.44)
   for(let b of lots)assert.ok(Math.abs(x-b.x)>b.hx+.25||Math.abs(z-b.z)>b.hz+.25,'resident '+a.i+' at '+x+' '+z)
   if(Math.hypot(x-[10.8,21.65,21][a.i],z-[16.9,17.1,14.38][a.i])<.1)arrived.add(a.i)
  }
 }
 assert.equal(arrived.size,3)
})
