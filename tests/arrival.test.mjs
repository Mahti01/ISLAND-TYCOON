import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,upgradeSave} from '../progress.js?v=120'
import {lesson,prologue} from '../arrival.js?v=121'

test('arrival pages and device hints do not change previous saves',()=>{
 const s=upgradeSave({...fresh(),wood:2,rock:3,xp:33})
 for(let i=0;i<3;i++)assert.match(prologue(i),new RegExp((i+1)+'/3'))
 assert.equal(lesson(s,true),null)
 s.lesson={}
 assert.match(lesson(s,true)[2],/джойстик/)
 assert.match(lesson(s,false)[2],/WASD/)
 s.lesson.walk=true
 assert.equal(lesson(s,true)[0],'look')
 s.lesson.look=true
 assert.match(lesson(s,true)[1],/2\/6/)
 assert.equal(s.xp,33)
})
test('guidance accounts for partial deliveries, inventory limits and completion',()=>{
 const s=fresh()
 const step=()=>lesson(s,true)?.[0]
 s.lesson={walk:true,look:true}
 s.wood=16
 assert.equal(step(),'site')
 s.paid.tent={wood:6};s.wood=10
 assert.equal(step(),'rock')
 s.rock=3
 assert.equal(step(),'site')
 s.tent=true
 assert.equal(step(),'shop')
 s.intro=true
 assert.equal(lesson(s,true),null)
})
