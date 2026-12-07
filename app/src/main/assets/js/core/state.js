'use strict';
// Сохранение, загрузка, миграция, новости, уровни
function load(){
 try{const raw=localStorage.getItem('myai_empire_v3');if(raw){const v=JSON.parse(raw);return migrate(Object.assign(structuredClone(defaultState),v,{tech:Object.assign({},defaultState.tech,v.tech||{}),marketSectors:Object.assign({},defaultState.marketSectors,v.marketSectors||{}),lab:Object.assign({},defaultState.lab,v.lab||{}),datasets:Object.assign({},defaultState.datasets,v.datasets||{}),infra:Object.assign({},defaultState.infra,v.infra||{}),events:Array.isArray(v.events)?v.events:[],rivals:Array.isArray(v.rivals)&&v.rivals.length?v.rivals:defaultState.rivals.map(x=>Object.assign({},x))}))}}catch(e){}
 return structuredClone(defaultState);
}
function migrate(v){['models','staff','news','contracts'].forEach(k=>{if(!Array.isArray(v[k]))v[k]=[]});['money','rep','users','level','xp','research','servers','capacity'].forEach(k=>{if(!Number.isFinite(v[k]))v[k]=defaultState[k]});v.saveVersion=defaultState.saveVersion;return v}
function save(){try{s.last=Date.now();localStorage.setItem('myai_empire_v3',JSON.stringify(s))}catch(e){toast('Не удалось сохранить прогресс на устройстве')}}
function addNews(icon,text){s.news.push({icon,text,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});if(s.news.length>16)s.news.shift()}
function checkLevel(){while(s.xp>=s.level*5000){s.xp-=s.level*5000;s.level++;s.money+=s.level*1200;addNews('🏆','Компания достигла уровня '+s.level+'. Бонус '+fmt(s.level*1200)+'.')}}
