import {icon} from './icons.js?v=122'

// Each activity has its own palette, pictogram and context line.
const families=[
 ['lagoon','Рыболовство','fish','sea shore reef hut album coral'],
 ['gold','Торговля','coin','shop order port shoppe daily'],
 ['fern','Хозяйство','cedar','farm mill supply mist'],
 ['copper','Мастерская','hammer','depot forge mine upgrades vwork span crossing tent'],
 ['rose','Гостеприимство','people','hotel home room welcome'],
 ['sky','Путешествия','ship','boat quay union atlas map beacon victory'],
 ['iris','Исследования','chest','grotto hollow sky skills'],
 ['fern','Жители','town','town people ranks member0 member1 member2'],
 ['sky','Дневник','quest','quest training chapter arrival help'],
 ['copper','Снаряжение','bag','bag recipes'],
 ['lagoon','Island Tycoon','pause','pause'],
 ['danger','Подтверждение','close','reset']
]
const themes=new Map()
for(const [theme,label,pic,keys] of families)for(const k of keys.split(' '))themes.set(k,{theme,label,pic})
const special={depot:'car',home:'home',room:'home',sky:'beacon',beacon:'beacon',atlas:'map',map:'map',skills:'hero',mill:'wood',mine:'ore',tent:'tent',shoppe:'amber',arrival:'ship',order:'quest',mist:'cedar',help:'hand',people:'people',farm:'cedar',forge:'pick'}
export function panelHeader(panel,id){
 const key=id.replace(/^journey-/,'')
 const {theme,label,pic}=themes.get(key)||themes.get('quest')
 panel.setAttribute('data-theme',theme)
 panel.setAttribute('data-place',key)
 return '<span class="crest">'+icon(special[key]||pic)+'</span><span class="panelName"><small>'+label+'</small><span id="panelTitle"></span></span>'
}
export function metrics(...pairs){
 return '<div class="metrics">'+pairs.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')+'</div>'
}
export function bill(keys,due,total,available,names,source='С собой'){
 return '<div class="bill"><div class="billHead"><span>Материал</span><span>Внесено</span><span>'+source+'</span></div>'+keys.map(k=>{
  const paid=total[k]-due[k],ratio=100*paid/total[k]
  return '<div class="billItem"><span>'+icon(k)+names[k]+'</span><b class="'+(!due[k]?'ready':'')+'">'+paid+' / '+total[k]+'</b><b class="'+(available(k)>=due[k]?'ready':'short')+'">'+(!due[k]?'✓':available(k))+'</b><i style="--pct:'+ratio+'%"></i></div>'
 }).join('')+'</div>'
}
