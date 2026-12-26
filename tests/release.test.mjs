import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from '../progress.js?v=120'
import {next} from '../union.js?v=120'
import {connect,rewardButton} from '../platform.js'

function silk(fish){
 const s=fresh(),u=s.union
 s.mill=s.beacon=true
 Object.assign(u.flags,{cart:true,grotto:true,farm:true})
 u.sales=u.trades[0]=1
 Object.assign(u.stock,{juice:2,crate:1})
 s.sea.fish=fish
 return s
}
for(const n of [0,1,2])test('Silk Coast fish '+n,()=>{
 const [place,hint]=next(silk(n))
 assert.equal(place,n===2?'farm':'shore')
 assert.match(hint,/Шёлковый берег/)
 assert.ok(n===2?hint.includes('Погрузи'):hint.includes('Рыба × '+(2-n)))
})
test('crate, juice, cargo zero, ship take priority',()=>{
 const s=silk(0),u=s.union
 u.stock.crate=u.stock.juice=0
 assert.equal(next(s)[0],'mill')
 u.stock.crate=1
 assert.match(next(s)[1],/Сок × 2/)
 u.cargo=0
 assert.match(next(s)[1],/Доставь/)
 u.cargo=null
 u.ship={i:0,end:10}
 assert.match(next(s)[1],/корабль/)
})
test('reward confirmation is scoped to each impression',()=>{
 let cb,paused,coins=0,shown=0
 const show=rewardButton({adv:{showRewardedVideo({callbacks}){shown++;cb=callbacks}}},
  v=>paused=v,()=>coins+=30,()=>{})
 show();show();assert.equal(shown,1);assert.ok(paused)
 const old=cb
 cb.onRewarded();cb.onRewarded();cb.onClose()
 assert.equal(coins,30);assert.equal(paused,false)
 show();old.onClose();assert.ok(paused);cb.onError();cb.onRewarded()
 assert.equal(paused,false)
 show();cb.onClose();assert.equal(coins,30);assert.equal(paused,false)
})
test('repeat silk shipment for hotel still points to the pier',()=>{
 const s=silk(1),u=s.union
 u.trades[1]=1
 Object.assign(u.flags,{delivery:true,kitchen:true,bed:true,hollow:true,display:true})
 Object.assign(s.sea.steps,{span:3,hut:1})
 s.town.stage=2
 u.stock.glass=1
 assert.equal(next(s)[0],'shore')
})
test('synchronous SDK failure and rejected promise release the game',async()=>{
 for(const showRewardedVideo of [()=>{throw Error()},()=>Promise.reject(Error())]){
  const states=[]
  rewardButton({adv:{showRewardedVideo}},v=>states.push(v),()=>states.push('reward'),ok=>states.push(ok))()
  await Promise.resolve()
  assert.deepEqual(states,[true,false,false])
 }
})
test('the SDK adapter is opt-in and accepts platform pause events',async t=>{
 const events={},calls=[]
 globalThis.window={YaGames:{async init(){calls.push('init');return {
  environment:{i18n:{lang:'fr'}},on(k,fn){events[k]=fn}
 }}}}
 globalThis.document={documentElement:{},querySelector:()=>null}
 t.after(()=>{delete globalThis.window;delete globalThis.document})
 assert.equal(await connect(()=>{}),null)
 assert.deepEqual(calls,[])
 document.querySelector=k=>k==='#yandex-sdk'
 assert.ok(await connect(p=>calls.push(p)))
 assert.equal(document.documentElement.lang,'ru')
 events.game_api_pause()
 events.game_api_resume()
 assert.deepEqual(calls,['init',true,false])
})
