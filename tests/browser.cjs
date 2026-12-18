const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const wk=!!process.argv[2]
const b=await (wk?webkit:chromium).launch(wk?{}:{executablePath:process.env.CHROME,args:['--disable-webgl']})
try{
 const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(25000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await p.addInitScript(()=>{
  const Native=window.AudioContext
  if(Native)window.AudioContext=class extends Native{constructor(...args){super(...args);window.soundContext=this}}
 })
 const tap=s=>p.locator(s).first().tap()
 await p.route('**/sdk.js',r=>r.fulfill({contentType:'application/javascript',body:`
 window.events={};window.ready=0
 window.YaGames={init:async()=>({environment:{i18n:{lang:'en'}},on(k,cb){events[k]=cb},
 features:{LoadingAPI:{ready(){if(document.querySelector('#start').hidden&&document.querySelector('#content button'))ready++}}},
 adv:{showRewardedVideo({callbacks}){window.ad=callbacks}}})}
 `}))
 const load=async()=>{await p.reload();await p.waitForFunction(()=>document.querySelector('#start').hidden)}
 const read=()=>p.evaluate(()=>JSON.parse(localStorage['novix-island-01']))
 const seed=async s=>{await p.goto("http://127.0.0.1:8129/");await p.evaluate(s=>localStorage['novix-island-01']=JSON.stringify(s),s);await p.goto("http://127.0.0.1:8129/build/index.html");await p.waitForFunction(()=>document.querySelector("#start").hidden)}
 await p.goto('http://127.0.0.1:8129/build/index.html')
 await p.waitForFunction(()=>window.ready===1)
 assert.deepEqual(await p.evaluate(()=>[ready,document.documentElement.lang,document.documentElement.scrollWidth]),[1,'ru',320])
 for(let i=0;i<3;i++)await tap('#content button.primary')
 await tap('#pause')
 if(!wk)await p.waitForFunction(()=>window.soundContext?.state==='suspended')
 const video=()=>p.getByText('Смотреть рекламу',{exact:false}).tap()
 await video()
 await p.evaluate(()=>{events.game_api_pause();ad.onRewarded();ad.onRewarded();ad.onClose()})
 assert.ok(await p.evaluate(()=>document.body.inert))
 await p.evaluate(()=>events.game_api_resume())
 for(const event of ['onError','onClose']){
  await video();await p.evaluate(k=>ad[k](),event)
 }
 await tap('#close')
 if(!wk){
  await p.waitForFunction(()=>window.soundContext?.state==='running')
  await p.evaluate(()=>events.game_api_pause())
  await p.waitForFunction(()=>window.soundContext?.state==='suspended')
  await p.evaluate(()=>events.game_api_resume())
  await p.waitForFunction(()=>window.soundContext?.state==='running')
  console.log('AudioContext pause/resume OK')
 }
 await load();assert.equal((await read()).coin,30)
 console.log('ready, intro, 320px, pause/ad, resume, reload OK')
 if(!wk){
 const cd=await p.context().newCDPSession(p)
 const r=await p.locator('#stick').boundingBox()
 const x=r.x+r.width/2,y=r.y+r.height*.15
 await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 await p.waitForTimeout(1100)
 await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await tap('#pause');await tap('#close')
 assert.notEqual((await read()).z,4)
 await cd.send('Page.setWebLifecycleState',{state:'frozen'})
 await p.waitForTimeout(700);await cd.send('Page.setWebLifecycleState',{state:'active'})
 await tap('#pause');await tap('#close');console.log('touch joystick, freeze/restore OK')
 }
 const old=await read();delete old.union;old.coin=57
 await seed(old);assert.equal((await read()).coin,57);assert.ok((await read()).union)
 assert.ok(await p.evaluate(()=>localStorage['novix-island-01-042-backup']))
 console.log('old v4 OK')
 const end=require('./end.json'),s=structuredClone(end)
 s.union.trades[1]=0;s.union.stock.juice=2;s.union.stock.crate=1;s.sea.fish=1
 await seed(s);await tap('#union');await p.getByText(/Шёлковый берег.*Рыба × 1/).tap()
 assert.equal(await p.locator('#heading').innerText(),'Рыбацкий пирс')
 await p.getByText(/Отметить на карте/).tap();assert.equal((await read()).sea.pin,'shore')
 console.log('fish waypoint OK')
 await seed(end);await tap('#union');await p.getByText('Подпиши хартию союза',{exact:true}).tap()
 await p.getByText('Подписать хартию',{exact:true}).tap()
 await p.getByText('Союз основан!').waitFor()
 await load();await tap('#union');await p.getByText('Союз основан!').waitFor()
 assert.ok((await read()).union.flags.union);assert.deepEqual(errors,[])
 console.log('charter + reload OK')
}finally{await b.close()}
})()
