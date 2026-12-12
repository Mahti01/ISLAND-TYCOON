import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from '../progress.js'
import {connectCape,onBridge,coast,floor} from '../island.js'

test('0.1 saves retain progress, capacity, upgrades, harvested resources and old level',()=>{
 const old={wood:25,rock:11,coin:14,tool:2,bag:1,xp:249,gathered:{3:500},milled:7}
 for(const [building,goal] of [[{},'tent'],[{home:true},'freight'],[{home:true,mill:true},'crossing']]){
  const s=p.upgradeSave({...old,...building})
  assert.equal(p.current(s),goal)
  assert.equal(p.level(s),7)
  assert.equal(p.capacity(s),36)
  for(const key in old)if(key!=='xp')assert.deepEqual(s[key],old[key])
  assert.deepEqual(p.upgradeSave(JSON.parse(JSON.stringify(s))),s)
 }
})

test('resources respect cooldown and bag limits, southern deposits yield more',()=>{
 const s=p.fresh(),log={id:1,type:'log'},rock={id:2,type:'rock'}
 assert.equal(p.work(s,log).hits,1)
 assert.equal(p.work(s,{type:'palm'}).hits,4)
 assert.equal(p.work(s,rock).hits,5)
 assert.equal(p.harvest(s,log,0).count,2)
 assert.equal(p.harvest(s,log,94999),null)
 assert.equal(p.harvest(s,log,95000).count,2)
 assert.equal(p.harvest(s,rock).count,3)
 assert.equal(p.harvest(s,{...rock,id:3,south:true}).count,6)
 assert.equal(p.harvest(s,{...rock,id:4,south:true}).count,3)
 assert.equal(p.room(s),0)
 assert.equal(p.harvest(s,{...log,id:5}),null)
 assert.equal(s.gathered[5],undefined)
})

test('site deposits persist across reload, cannot pay twice or skip a stage',()=>{
 let s={...p.fresh(),wood:10}
 assert.equal(p.deliver(s,'beacon',0),null)
 assert.equal(p.deliver(s,'order',0),null)
 assert.deepEqual(p.deliver(s,'tent',0),{done:false})
 s=p.upgradeSave(JSON.parse(JSON.stringify(s)))
 assert.equal(s.wood,4)
 assert.deepEqual(p.request(s,'tent').due,{wood:0,rock:3,coin:0})
 s.rock=4
 assert.ok(p.deliver(s,'tent',0).done)
 assert.equal(p.deliver(s,'tent',0),null)
 assert.equal(s.xp,32)
 assert.equal(s.rock,1)
 assert.equal(p.current(s),'intro')
})

// Complete all deliveries using just ordinary deposits, the initial backpack
// and actual earnings. Extra orders pay for the late construction stages.
test('all ten objectives are reachable with a 16-slot bag and no daily bonuses',()=>{
 const s=p.fresh(),goals=[]
 let id=0
 function complete(k){
  const stage=p.request(s,k).stage
  if(k!=='order')while(s.coin<p.request(s,k).due.coin)complete('order')
  for(let turn=0;turn<20;turn++){
   const j=p.request(s,k)
   for(let [key,type] of [['wood','palm'],['rock','rock']]){
    while(s[key]<j.due[key]&&p.room(s))p.harvest(s,{type,id:id++})
   }
   const result=p.deliver(s,k,stage)
   assert.ok(result)
   assert.ok(p.room(s)>=0&&s.coin>=0)
   if(result.done){
    assert.equal(p.deliver(s,k,stage),null)
    p.sell(s,s.wood,s.rock)
    return
   }
  }
  assert.fail('No progress at '+k)
 }
 for(let turn=0;turn<20&&p.current(s)!=='free';turn++){
  const g=p.current(s)
  goals.push(g)
  if(g==='intro'){s.intro=true;p.award(s,12)}
  else if(g==='tools')assert.ok(p.buy(s,'tool'))
  else if(g==='plans')for(let i=0;i<3;i++){s.plans.push(i);p.award(s,25,15)}
  else if(g==='freight')while(s.orders<4)complete('order')
  else if(g==='order')complete(g)
  else while(!s[g])complete(g)
 }
 assert.deepEqual(goals,p.story.slice(0,10).map(([k])=>k))
 assert.equal(p.current(s),'free')
 assert.equal(s.stamps,0)
 assert.equal(p.saleBonus(s),20)
})

test('seven separate days, partial deliveries and skipped days count correctly',()=>{
 const s=p.fresh()
 assert.equal(p.dailyReady(s,'2026-12-01'),false)
 s.orders=1;s.wood=1
 assert.deepEqual(p.deliver(s,'daily',0,'2026-12-01'),{done:false})
 assert.equal(s.stamps,0)
 for(let i=0;i<7;i++){
  const day=p.dayCode(new Date(2026,11,2+i*2))
  assert.equal(p.dailyReady(s,day),true)
  while(s.stamps===i){
   const {due}=p.request(s,'daily')
   s.wood=Math.min(p.capacity(s),due.wood)
   s.rock=Math.min(p.capacity(s)-s.wood,due.rock)
   assert.ok(p.deliver(s,'daily',i,day))
  }
  assert.equal(p.dailyReady(s,day),false)
  assert.equal(p.deliver(s,'daily',i+1,day),null)
 }
 assert.equal(p.dailyReady(s,'2027-01-01'),false)
 assert.equal(p.request(s,'daily'),null)
 assert.equal(p.saleBonus(s),15)
 s.beacon=true;s.wood=10
 const value=p.saleValue(s,10,0),before=s.coin
 for(let i=0;i<10;i++)p.sell(s,1,0)
 assert.equal(s.coin-before,value)
 assert.equal(value,40)
})

test('skill points, level limit and sawmill storage',()=>{
 const s=p.fresh()
 assert.equal(p.train(s,'carry'),false)
 assert.equal(p.award(s,1e6),49)
 assert.equal(p.level(s),50)
 assert.equal(s.coin,490)
 for(let i=0;i<10;i++)assert.ok(p.train(s,'saw'))
 assert.equal(p.train(s,'saw'),false)
 assert.equal(p.points(s),39)
 p.production(s,15)
 assert.equal(s.milled,0)
 s.mill=true
 p.production(s,15)
 assert.equal(s.milled,2)
 p.production(s,300)
 assert.equal(s.milled,12)
})

test('the bridge opens a continuous path over the channel and resets on a new game',()=>{
 assert.ok(coast(4,36)<-.44)
 assert.equal(onBridge(4,36),false)
 connectCape(true)
 for(let z=29;z<48;z+=.1){
  assert.ok(coast(4,z)>=-.41||onBridge(4,z))
  assert.ok(Math.abs(floor(4,z)-floor(4,z+.1))<.25)
 }
 connectCape(false)
 assert.equal(onBridge(4,36),false)
})
