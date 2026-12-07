'use strict';
const SAVE_KEY='myai_empire_v3';
// Сохранение, загрузка, миграция, новости, уровни
function load(){
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw){const v=JSON.parse(raw);return migrate(v,Object.assign(structuredClone(defaultState),v,{tech:Object.assign({},defaultState.tech,v.tech||{}),marketSectors:Object.assign({},defaultState.marketSectors,v.marketSectors||{}),lab:Object.assign({},defaultState.lab,v.lab||{}),datasets:Object.assign({},defaultState.datasets,v.datasets||{}),infra:Object.assign({},defaultState.infra,v.infra||{}),events:Array.isArray(v.events)?v.events:[],rivals:Array.isArray(v.rivals)&&v.rivals.length?v.rivals:defaultState.rivals.map(x=>Object.assign({},x))}))}}catch(e){}
 return newGame();
}
function newGame(){let g=structuredClone(defaultState);g.stats.startedAt=Date.now();g.last=Date.now();return g}
function migrate(raw,v){
 v.stats=Object.assign(structuredClone(defaultState.stats),raw.stats||{});
 if(!v.stats.startedAt)v.stats.startedAt=Date.now();
 if(!raw.stats){v.stats.trained=v.models.length;v.stats.released=v.models.filter(m=>m.live).length;v.stats.bestQuality=Math.max(0,...v.models.map(m=>m.quality||0));v.stats.hired=v.staff.length;v.stats.techs=Object.values(v.tech||{}).filter(Boolean).length}
 if(!Array.isArray(v.achievements))v.achievements=[];
 // Модели из старых версий: заполняем недостающие поля
 v.models.forEach(m=>{if(!types[m.type])m.type='chat';m.size=m.size||'small';m.architecture=m.architecture||'transformer';m.objective=m.objective||'pretrain';m.version=m.version||1;m.users=m.users||0;m.quality=m.quality||50});
 v.regions=Object.assign({home:true},raw.regions||{});v.stats.regions=Object.keys(v.regions).filter(k=>k!=='home'&&v.regions[k]).length;
 if(!raw.tutorial)v.tutorial={step:0,done:(v.models||[]).length>0};
 ['models','staff','news','contracts'].forEach(k=>{if(!Array.isArray(v[k]))v[k]=[]});['money','rep','users','level','xp','research','servers','capacity'].forEach(k=>{if(!Number.isFinite(v[k]))v[k]=defaultState[k]});v.saveVersion=defaultState.saveVersion;return v}
function save(){try{s.last=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){toast('Не удалось сохранить прогресс на устройстве')}}
function addNews(icon,text){s.news.push({icon,text,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});if(s.news.length>16)s.news.shift()}
function checkLevel(){while(s.xp>=s.level*5000){s.xp-=s.level*5000;s.level++;s.money+=s.level*1200;addNews('🏆','Компания достигла уровня '+s.level+'. Бонус '+fmt(s.level*1200)+'.');emit('level')}}
