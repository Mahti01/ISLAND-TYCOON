// Only the archive built by build.sh loads /sdk.js.
export async function connect(pause){
 if(!document.querySelector('#yandex-sdk'))return null
 try{
  const sdk=await window.YaGames.init()
  const lang=sdk.environment.i18n.lang
  document.documentElement.lang=['ru'].includes(lang)?lang:'ru'
  sdk.on('game_api_pause',()=>pause(true))
  sdk.on('game_api_resume',()=>pause(false))
  return sdk
 }catch(error){console.warn('Yandex SDK',error);return null}
}
export function rewardButton(sdk,pause,grant,finish){
 let busy=false
 return ()=>{
  if(busy)return
  busy=true
  pause(true)
  let rewarded=false,done=false
  const end=()=>{
   if(done)return
   done=true
   busy=false
   pause(false)
   finish(rewarded)
  }
  try{
   const pending=sdk.adv.showRewardedVideo({callbacks:{
    onRewarded(){
     if(done||rewarded)return
     rewarded=true
     grant()
    },
    onClose:end,onError:end
   }})
   pending?.catch?.(end)
  }catch{end()}
 }
}
