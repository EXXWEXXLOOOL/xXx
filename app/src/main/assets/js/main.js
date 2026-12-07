'use strict';
// Игровой цикл и запуск
function tick(){
 let now=Date.now(),dt=Math.min(5,Math.max(0,(now-(s._tick||now))/1000));s._tick=now;
 if(s.training){advanceTraining(now);if(now>=s.training.end){finishTraining();return}}
 let demand=s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0),factor=demand>s.capacity?Math.max(.35,s.capacity/demand):1;
 s.models.forEach(m=>{if(m.live){let sector=marketSectors.find(x=>x.type===m.type&&s.marketSectors[x.id]),growth=(1+regionBonus('growth'))*(1+(staffCount('sales')*.0015)+(s.marketing*.0001)+(sector?sector.boost-1:0));let priceGrowth=m.pricing==='dump'?1.45:m.pricing==='premium'?.62:1;m.users=Math.min(userCap(),m.users+(0.22+staffCount('sales')*.12)*growth*factor*priceGrowth*dt);}});
 (s.rivals||[]).forEach(r=>{r.users=Math.min(9000000,r.users+r.growth*dt*(1+Math.max(0,s.level-1)*.025));if(Math.random()<.0007)r.quality=Math.min(96,r.quality+1)});
 let income=incomeRate();s.money+=income*dt;trackStats(dt,income);updateWorldEvents(now);
 if(Math.floor(now/1000)%3===0){checkAchievements();checkTutorial()}
 s.research+=researchRate()*dt;
 if(hasTech('autoeval'))s.rep=Math.min(100,s.rep+.004*dt);
 if(demand>s.capacity&&Math.random()<.08){s.rep=Math.max(0,s.rep-.1);if(Math.random()<.15){addNews('⚠️','Перегрузка серверов: часть запросов обрабатывается медленно.');if(s.tab==='home')render()}}
 if(incomeRate()<-20&&s.money<0){s.money=0;s.rep=Math.max(0,s.rep-.04)}
 if(s.money<0)s.money=0;
 if(now-(s._save||0)>5000){s._save=now;save()}
 updateTopBar();updateTrainingMiniBar();
 let pct=$('trainpct');if(pct)pct.textContent=trainingPercent()+'%';
 if(s.training&&s.tab==='studio'){let bar=document.querySelector('#page .progress i');if(bar)bar.style.width=trainingPercent()+'%';let el=$('trainloss');if(el)el.textContent=s.training.loss.toFixed(4);el=$('trainval');if(el)el.textContent=s.training.valLoss.toFixed(4);el=$('trainacc');if(el)el.textContent=s.training.accuracy.toFixed(1)+'%';el=$('trainsteps');if(el)el.textContent=s.training.steps.toLocaleString('ru-RU');el=$('losscurve');if(el)el.innerHTML=lossBars(s.training.history);el=$('trainhint');if(el)el.textContent=trainingHint(s.training)}
}
function init(){
 $('nav').innerHTML=iconize($('nav').innerHTML);
 let now=Date.now(),away=Math.min(4*60*60*1000,Math.max(0,now-(s.last||now)));
 if(away>60000){let seconds=away/1000,offlineRate=incomeRate(),demand=s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0),capacityFactor=demand>s.capacity?Math.max(.35,s.capacity/demand):1;s.models.forEach(m=>{if(!m.live)return;let sector=marketSectors.find(x=>x.type===m.type&&s.marketSectors[x.id]),growth=(1+regionBonus('growth'))*(1+staffCount('sales')*.0015+s.marketing*.0001+(sector?sector.boost-1:0)),priceGrowth=m.pricing==='dump'?1.45:m.pricing==='premium'?.62:1;m.users=Math.min(userCap(),m.users+(0.22+staffCount('sales')*.12)*growth*capacityFactor*priceGrowth*seconds)});let gain=Math.max(0,offlineRate)*seconds*(.65+(s.prestige?.upgrades?.offline||0)*.07);s.money+=gain;if(gain>1||s.models.some(m=>m.live&&m.users>0)){addNews('🌙','Пока тебя не было, компания заработала '+fmt(gain)+' и нарастила аудиторию.');toast('Офлайн доход: +'+fmt(gain))}}
 if(s.training){advanceTraining(Math.min(now,s.training.end));if(now>=s.training.end)finishTraining();}
 s.last=now;save();render();}
$('nav').addEventListener('click',e=>{let b=e.target.closest('button[data-tab]');if(b){playSound('tap');tab(b.dataset.tab)}});
document.querySelector('.top').addEventListener('click',e=>{let b=e.target.closest('button[data-tab]');if(b){playSound('tap');tab(s.tab===b.dataset.tab?'home':b.dataset.tab)}});
$('page').addEventListener('click',e=>{let tabBtn=e.target.closest('button[data-tab]');if(tabBtn){playSound('tap');tab(tabBtn.dataset.tab);return}let b=e.target.closest('[data-action]');if(b&&!b.disabled){playSound('tap');action(b.dataset.action,b.dataset.id,b.dataset.count)}});
// Настройки: переключатели и ползунок громкости
$('page').addEventListener('input',e=>{let k=e.target.dataset&&e.target.dataset.setting;if(!k)return;let v=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);setSetting(k,v);if(k==='volume'){let l=$('volval');if(l)l.textContent=Math.round(v*100)+'%'}if(k==='tutorial')updateTutorialUI();if(e.target.type==='checkbox'&&v)feedback('tap')});
$('page').addEventListener('change',e=>{if(e.target.matches('select[data-price-model]')){setModelPricing(e.target.dataset.priceModel,e.target.value);return}if(s.training&&e.target.id==='trainlr'){s.training.lr=Number(e.target.value);save()}if(s.training&&e.target.id==='trainopt'){s.training.optimizer=e.target.value;save()}if(['modelsize','dataset','architecture','objective','dataprep'].includes(e.target.id))updateTrainingEstimate();if(e.target.name==='modeltype'){document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x.contains(e.target))) }});
// Кнопка «назад» на Android: true — игра обработала нажатие сама
function handleBack(){if(s.tab!=='home'){tab('home');return true}return false}
let s=load();
checkAchievements(true);
init();setInterval(tick,1000);
