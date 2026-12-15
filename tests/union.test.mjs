import test from 'node:test'
import assert from 'node:assert/strict'
import * as U from '../union.js?v=120'
import * as P from '../progress.js?v=120'
import * as I from '../island.js?v=120'
const reload=s=>P.upgradeSave(JSON.parse(JSON.stringify(s)))

function solve(s,k){
 const m=U.mazes[k],a=U.cave(s,k)
 for(const target of ['K','D','X']){
  for(let y=0;y<m.length;y++)for(let x=0;x<m.length;x++)if(m[y][x]===target){
   let queue=[[a.x,a.y,[]]],seen=new Set()
   while(queue.length){
    const [u,v,path]=queue.shift(),id=u+v*m.length
    if(!m[v]?.[u]||m[v][u]==='#'||seen.has(id))continue
    seen.add(id)
    if(u===x&&v===y){
     for(const [i,j] of path)assert.ok(U.explore(s,k,i,j))
     break
    }
    for(const [i,j] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]])queue.push([i,j,[...path,[i,j]]])
   }
  }
 }
 assert.ok(s.union.flags[k],k)
}
test('0.4.2 save migration and both traversable vaults with unique rewards',()=>{
 const old={...P.fresh(),coin:50,beacon:true}
 delete old.union
 const s=reload(old)
 assert.ok(s.beacon)
 assert.equal(U.explore(s,'grotto',2,2),false)
 solve(s,'grotto')
 solve(s,'hollow')
 const after=s.coin
 assert.equal(U.explore(s,'grotto',5,6),false)
 assert.equal(s.coin,after)
 assert.deepEqual(reload(s),s)
})
test('harvest and transport survive reload and cannot be duplicated',()=>{
 let s=P.fresh()
 assert.equal(U.transact(s,'farm','farm'),null)
 solve(s,'grotto');s.wood=4;s.rock=2
 assert.ok(U.transact(s,'farm','farm'))
 assert.ok(U.transact(s,'farm','plant0grain',0))
 assert.equal(U.transact(s,'farm','plant0tomato',1),null)
 assert.equal(U.transact(s,'farm','reap0',24999),null)
 s=reload(s)
 assert.ok(U.transact(s,'farm','reap0',25000))
 assert.equal(U.transact(s,'farm','reap0'),null)
 s.union.stock.crate=1;s.union.stock.tomato=2;s.union.flags.cart=true
 assert.ok(U.transact(s,'farm','load0'))
 assert.equal(U.transact(s,'port','ship'),null)
 assert.ok(U.transact(s,'port','cancel'))
 assert.equal(s.union.stock.grain,5)
 assert.equal(U.transact(s,'port','cancel'),null)
})
test('full economic chain from planted crops to charter, seasonal reward, two different colonies',()=>{
 const s=P.fresh()
 let now=Date.UTC(2026,1,1,12)
 const doIt=(k,id)=>assert.ok(U.transact(s,k,id,now),k+' '+id+' '+JSON.stringify(s.union.stock))
 solve(s,'grotto')
 s.wood=4;s.rock=2;doIt('farm','farm')
 for(let j=0;j<6;j++){
  U.fields.forEach((v,i)=>doIt('farm','plant'+i+v))
  now+=66000
  for(let i=0;i<3;i++)doIt('farm','reap'+i)
 }
 Object.assign(s,{home:true,orders:1,mill:true,beacon:true,crossing:true,coin:3200,wood:8,rock:4,bag:3})
 Object.assign(s.sea,{steps:{span:3,hut:1,forge:1,mine:2,shoppe:1,boat:2},cedar:30,fish:28,ore:33,amber:18})
 s.town.stage=3
 doIt('port','sell');assert.equal(s.orders,2)
 doIt('depot','cart')
 s.wood=20
 for(let i=0;i<2;i++)doIt('mill','boxes')
 for(let i=0;i<9;i++)doIt('farm','juice')
 function send(i){
  doIt('farm','load'+i);doIt('port','ship')
  assert.equal(U.transact(s,'port','unload',now),null)
  now+=100000;doIt('port','unload')
  assert.equal(U.transact(s,'port','unload',now),null)
 }
 send(0);send(1)
 solve(s,'hollow')
 for(const k of ['bed','kitchen','display'])doIt('room',k)
 for(let i=0;i<6;i++)doIt('room','cook')
 doIt('hotel','hotel')
 function tour(i){
  doIt('hotel','tour'+i)
  assert.equal(U.transact(s,'hotel','finish',now),null)
  for(const stop of U.visitors[i].slice(2))doIt(stop,'stamp')
  doIt('hotel','finish')
 }
 tour(0);tour(1);tour(2)
 assert.equal(s.union.days.length,1)
 for(let i=0;i<3;i++)doIt('shoppe','gift')
 send(2);s.rock=16
 for(let i=0;i<6;i++)doIt('forge','gear')
 doIt('sky','sky');doIt('quay','quay')
 assert.ok(U.ready(s))
 doIt('mist','art')
 assert.equal(U.transact(s,'coral','art'),null)
 doIt('coral','inn')
 assert.equal(U.transact(s,'town','union'),null)
 tour(4);doIt('town','union')
 assert.ok(U.chapters(reload(s)).every(x=>x[3]))
 assert.equal(U.transact(s,'hotel','season',now),null)
 for(let i=0;i<6;i++){now+=86400000;tour(i%4)}
 doIt('hotel','season')
 assert.ok(s.union.flags.season)
})
test('remote island landing areas are dry and isolated by water',()=>{
 for(const k of U.partners){
  const {x,z}=U.points[k]
  assert.ok(I.floor(x,z+3.05)>1)
  for(const step of [-12,12])assert.ok(I.coast(x+step,z)<0)
 }
})

test('direct site shipment lets produce pay for the missing part only, once',()=>{
 const s=P.fresh()
 Object.assign(s,{wood:3,rock:1,coin:23})
 assert.equal(P.supplies(s,'tent'),null)
 s.union.sales=1
 assert.equal(P.supplies(s,'tent').total,24)
 const before=JSON.stringify(s)
 assert.equal(P.deliver(s,'tent',0,undefined,true),null)
 assert.equal(JSON.stringify(s),before)
 assert.equal(P.deliver(s,'tent',0).done,false)
 assert.equal(P.supplies(s,'tent').total,24)
 s.coin++
 assert.equal(P.deliver(s,'tent',0,undefined,true).done,true)
 assert.equal(s.coin+s.wood+s.rock,0)
 assert.equal(P.deliver(s,'tent',0,undefined,true),null)
})
test('materials bought at port cannot be flipped for profit with maximum perks',()=>{
 const s=P.fresh()
 Object.assign(s,{stamps:7,beacon:true,coin:500})
 s.perks.prices=10;s.town.stage=4
 for(const k of ['wood','rock']){
  const before=s.coin
  assert.ok(U.transact(s,'port','buy'+k))
  P.sell(s,s.wood,s.rock)
  assert.ok(s.coin<=before)
 }
})
