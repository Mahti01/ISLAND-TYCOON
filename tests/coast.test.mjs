import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from '../progress.js'
import * as c from '../coast.js'
import * as island from '../island.js?v=042'
import * as T from '../lib/three.js'

const save=s=>p.upgradeSave(JSON.parse(JSON.stringify(s)))
function catchAt(s,place,roll) {
 const t=c.cast(s,place,()=>.5)
 t.elapsed=t.bite
 return c.hook(s,t,()=>roll)
}
test('0.3 migration preserves villagers, island and partial construction payments',()=>{
 const original={...p.fresh(),version:3,home:true,tent:true,intro:true,orders:7,stamps:4,
  perks:{swing:2},coin:175,xp:712,gathered:{3:500,92:888},paid:{mill:{wood:8}}}
 delete original.sea
 original.town.seen=12345678
 const next=save(original)
 assert.equal(next.version,4)
 assert.deepEqual(next.sea,c.newSea())
 for(const key of Object.keys(original))if(key!=='version')assert.deepEqual(next[key],original[key])
 assert.deepEqual(next,save(next))
})
test('fish only bite within the window, with one strike per cast and no bag slots',()=>{
 const s=p.fresh()
 s.rock=p.capacity(s)
 assert.equal(c.cast(s,'reef'),null)
 for(const early of [true,false]){
  const t=c.cast(s,'shore',()=>0)
  t.elapsed=early?t.bite-.01:t.end
  assert.equal(c.nibble(t),false)
  assert.equal(c.hook(s,t),null)
  t.elapsed=t.bite
  assert.equal(c.hook(s,t),null)
 }
 assert.equal(s.sea.fish,0)
 const t=c.cast(s,'shore',()=>0)
 t.elapsed=t.end-.01
 assert.equal(c.nibble(t),true)
 assert.equal(c.hook(s,t,()=>0).qty,1)
 assert.equal(c.hook(s,t),null)
 assert.equal(save(s).sea.fish,1)
 assert.equal(p.room(s),0)
 assert.equal(c.sellFish(s,true),0)
 assert.equal(c.sellFish(s),8)
 assert.equal(c.sellFish(s),0)
 assert.equal(s.coin,8)
 s.sea.steps.hut=1
 const t2=c.cast(s,'shore',()=>0)
 assert.ok(t2.end>t.end)
 assert.equal(catchAt(s,'shore',0).qty,2)
 assert.equal(c.sellFish(s,true),24)
 assert.equal(s.coin,32)
})
test('the two spots have distinct fish and the album pays exactly once, including after reload',()=>{
 let s=p.fresh(),bonus=0
 for(const place of ['shore','reef']){
  if(place==='reef')s.sea.steps.span=3
  for(const roll of [0,.6,.98]){
   const result=catchAt(s,place,roll)
   assert.ok(result.first)
   bonus+=result.bonus
   s=save(s)
  }
 }
 assert.equal(bonus,350)
 assert.deepEqual(s.sea.album,[1,1,1,1,1,1])
 c.sellFish(s)
 const repeat=catchAt(save(s),'reef',.98)
 assert.equal(repeat.bonus,0)
 assert.equal(repeat.first,false)
})
test('level 6 bridge can be finished in small deposits with a starter bag and stale buttons are harmless',()=>{
 let s=p.fresh()
 s.wood=16;s.coin=210
 assert.equal(c.contribute(s,'span',0,5),null)
 assert.equal(s.wood,16)
 assert.deepEqual(c.contribute(s,'span',0,6),{paid:true,xp:0})
 s=save(s)
 assert.equal(c.plan(s,'span').due.wood,12)
 assert.equal(c.contribute(s,'span',0,6),null)
 for(let i=0;i<30&&!c.built(s,'span');i++){
  const j=c.plan(s,'span')
  s.wood=Math.min(p.room(s),j.due.wood)
  s.rock=Math.min(p.room(s),j.due.rock)
  assert.ok(c.contribute(s,'span',j.stage,6))
  s=save(s)
  if(j.stage!==s.sea.steps.span){
   const before=save(s)
   assert.equal(c.contribute(s,'span',j.stage,6),null)
   assert.deepEqual(s,before)
  }
 }
 assert.ok(c.built(s,'span'))
 assert.equal(c.plan(s,'span'),null)
 assert.equal(s.coin,0)
 assert.equal(s.sea.paid.span,undefined)
 assert.equal(s.crossing,false)
})
test('island projects have prerequisites and accept mixed materials without overcharging',()=>{
 const s=p.fresh()
 s.coin=300
 Object.assign(s.sea,{fish:10,amber:3,ore:6,cedar:14})
 assert.ok(c.restriction(s,'boat',6))
 assert.ok(c.restriction(s,'shoppe',7))
 s.sea.steps.span=3
 assert.ok(c.restriction(s,'mine',9))
 s.sea.steps.forge=1
 assert.ok(c.restriction(s,'mine',8))
 assert.equal(c.restriction(s,'mine',9),'')
 assert.equal(c.restriction(s,'shoppe',7),'')
 assert.equal(c.contribute(s,'boat',0,6).xp,0)
 assert.equal(s.sea.ore+s.sea.cedar,0)
 s.wood=16
 c.contribute(s,'boat',0,6)
 s.wood=12
 assert.equal(c.contribute(s,'boat',0,6).complete,false)
 assert.equal(s.wood,6)
 assert.equal(c.contribute(s,'boat',1,6).complete,true)
 assert.equal(s.sea.amber+s.sea.fish,0)
 assert.equal(s.coin,160)
})
test('special resources respect bridge and respawn timers while the forge increases yield',()=>{
 const s=p.fresh()
 s.wood=p.capacity(s)
 let id=93
 for(const type of c.specials){
  const o={id:id++,type}
  s.sea.steps.span=2
  assert.equal(p.harvest(s,o,1),null)
  s.sea.steps.span=3
  const out=p.harvest(s,o,1)
  assert.equal(out.key,type)
  assert.equal(p.harvest(s,o,2),null)
  assert.equal(p.harvest(s,o,s.gathered[o.id]).count,out.count)
  assert.equal(s.sea[type],2*out.count)
 }
 assert.equal(p.room(s),0)
 for(const type of [...c.specials,'palm','tree','rock','log']){
  s.sea.steps.forge=0
  const before=p.work(s,{type})
  s.sea.steps.forge=1
  const diff=c.specials.includes(type)?1:type==='log'?0:2
  assert.equal(p.work(s,{type}).amount,before.amount+diff)
 }
})
test('mine caps at 24, preserves partial production and jewelry is sold only with a full recipe',()=>{
 let s=p.fresh()
 c.produce(s,180)
 assert.equal(c.unload(s),0)
 s.sea.steps.mine=2
 c.produce(s,17)
 s=save(s)
 c.produce(s,1)
 assert.equal(c.unload(s),1)
 c.produce(s,9999)
 assert.equal(c.unload(s),24)
 assert.equal(c.unload(s),0)
 assert.equal(s.sea.progress,0)
 Object.assign(s.sea,{amber:3,cedar:1})
 assert.equal(c.craft(s),false)
 s.sea.steps.shoppe=1
 assert.equal(c.craft(s),true)
 assert.equal(c.craft(s),false)
 assert.equal(s.sea.ore,23)
 assert.equal(s.sea.jewels,1)
 assert.equal(s.coin,125)
})
test('both jetties are walkable and the new bridge spans water continuously only when enabled',()=>{
 for(const key of ['shore','reef','boat']){
  const {x,z}=c.locations[key]
  assert.ok(island.pier(x,z))
  assert.ok(island.floor(x,z)>=.94)
 }
 island.connectEast(false)
 assert.ok(island.floor(44,4.7)<0)
 assert.equal(island.eastBridge(44,4.7),false)
 island.connectEast(true)
 for(let x=37;x<=53;x+=.25)assert.ok(island.floor(x,4.7)>2)
 island.connectEast(false)
 assert.equal(island.eastBridge(44,4.7),false)
})
test('all 29 new deposits follow the original 93 and are on dry land',()=>{
 const {resources}=island.world(new T.Scene())
 assert.equal(resources.length,122)
 assert.ok(resources.slice(0,93).every(o=>o.x<45&&!c.specials.includes(o.type)))
 const east=resources.slice(93)
 assert.ok(east.every((o,i)=>o.x>45&&o.id===93+i&&island.coast(o.x,o.z)>0))
 for(const [k,n] of Object.entries({amber:6,ore:8,cedar:11,rock:4}))
  assert.equal(east.filter(o=>o.type===k).length,n)
})
