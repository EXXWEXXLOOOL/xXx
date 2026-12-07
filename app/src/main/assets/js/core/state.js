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
 if(!Array.isArray(v.models))v.models=[];v.models=v.models.filter(m=>m&&typeof m==='object');
 v.models.forEach((m,i)=>{if(!m||typeof m!=='object')return;if(!types[m.type])m.type='chat';m.id=Number.isFinite(m.id)?m.id:i+1;m.name=String(m.name||('Legacy Model '+(i+1))).slice(0,40);m.size=m.size||'small';m.architecture=m.architecture||'transformer';m.objective=m.objective||'pretrain';m.version=m.version||1;m.users=Math.max(0,Number(m.users)||0);m.quality=Math.max(1,Math.min(99,Number(m.quality)||50));m.compute=Math.max(20,Number(m.compute)||({small:70,medium:130,large:240}[m.size]||70));m.baseCompute=Math.max(m.compute,Number(m.baseCompute)||m.compute);m.typeCost=Number.isFinite(m.typeCost)?m.typeCost:({chat:.42,image:.58,voice:.5,agent:.72,code:.6}[m.type]);m.benchmarks=Math.max(0,Number(m.benchmarks)||0);m.live=!!m.live});
 v.tech=Object.assign({},defaultState.tech,v.tech||{});v.lab=Object.assign({},defaultState.lab,v.lab||{});v.datasets=Object.assign({},defaultState.datasets,v.datasets||{});v.infra=Object.assign({},defaultState.infra,v.infra||{});v.marketSectors=Object.assign({},defaultState.marketSectors,v.marketSectors||{});v.cooling=!!v.cooling;v.modelSeq=Math.max(Number(v.modelSeq)||1,...v.models.map(m=>(m.id||0)+1));
 if(v.training){let t=v.training;t.start=Number(t.start)||Date.now();t.duration=Math.max(1000,Number(t.duration)||45000);t.end=Number(t.end)||t.start+t.duration;t.lr=[.0001,.001,.01].includes(Number(t.lr))?Number(t.lr):.001;t.optimizer=['SGD','Momentum','RMSProp','Adam'].includes(t.optimizer)?t.optimizer:'Adam';t.steps=Math.max(0,Number(t.steps)||0);t.loss=Number(t.loss)||1.25;t.valLoss=Number(t.valLoss)||1.32;t.accuracy=Number(t.accuracy)||8;t.history=Array.isArray(t.history)?t.history.slice(-36):[t.loss];t.lastStep=Number(t.lastStep)||Number(t.start)||Date.now();t.overfit=Math.max(0,Number(t.overfit)||0)}
 v.regions=Object.assign({home:true},raw.regions||{});v.stats.regions=Object.keys(v.regions).filter(k=>k!=='home'&&v.regions[k]).length;
 if(!raw.tutorial)v.tutorial={step:0,done:(v.models||[]).length>0};
 ['models','staff','news','contracts'].forEach(k=>{if(!Array.isArray(v[k]))v[k]=[]});['money','rep','users','level','xp','research','servers','capacity'].forEach(k=>{if(!Number.isFinite(v[k]))v[k]=defaultState[k]});v.users=v.models.reduce((a,m)=>a+(m.live?m.users:0),0);v.stats.peakUsers=Math.max(v.stats.peakUsers||0,v.users);v.stats.bestQuality=Math.max(v.stats.bestQuality||0,...v.models.map(m=>m.quality||0));v.stats.techs=techTree.filter(t=>v.tech[t.id]).length;v.stats.regions=regions.filter(r=>r.id!=='home'&&v.regions[r.id]).length;v.completed=Math.max(0,Number(v.completed)||0);v.marketing=Math.max(0,Number(v.marketing)||0);v.saveVersion=5;return v}
function save(){try{s.last=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(s))}catch(e){toast('Не удалось сохранить прогресс на устройстве')}}
function addNews(icon,text){s.news.push({icon,text,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});if(s.news.length>16)s.news.shift()}
function checkLevel(){while(s.xp>=s.level*5000){s.xp-=s.level*5000;s.level++;s.money+=s.level*1200;addNews('🏆','Компания достигла уровня '+s.level+'. Бонус '+fmt(s.level*1200)+'.');emit('level')}}
