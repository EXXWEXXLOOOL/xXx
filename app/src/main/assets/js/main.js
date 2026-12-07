'use strict';
// Игровой цикл и запуск
function tick(){
 let now=Date.now(),dt=Math.min(5,Math.max(0,(now-(s._tick||now))/1000));s._tick=now;
 if(s.training){advanceTraining(now);if(now>=s.training.end){finishTraining();return}}
 let demand=s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0),factor=demand>s.capacity?Math.max(.35,s.capacity/demand):1;
 s.models.forEach(m=>{if(m.live){let sector=marketSectors.find(x=>x.type===m.type&&s.marketSectors[x.id]),growth=1+(staffCount('sales')*.0015)+(s.marketing*.0001)+(sector?sector.boost-1:0);m.users=Math.min(2000000,m.users+(0.22+staffCount('sales')*.12)*growth*factor*dt);}});
 (s.rivals||[]).forEach(r=>{r.users=Math.min(9000000,r.users+r.growth*dt*(1+Math.max(0,s.level-1)*.025));if(Math.random()<.0007)r.quality=Math.min(96,r.quality+1)});
 s.money+=incomeRate()*dt;
 s.research+=researchRate()*dt;
 if(hasTech('autoeval'))s.rep=Math.min(100,s.rep+.004*dt);
 if(demand>s.capacity&&Math.random()<.08){s.rep=Math.max(0,s.rep-.1);if(Math.random()<.15){addNews('⚠️','Перегрузка серверов: часть запросов обрабатывается медленно.');if(s.tab==='home')render()}}
 if(incomeRate()<-20&&s.money<0){s.money=0;s.rep=Math.max(0,s.rep-.04)}
 if(s.money<0)s.money=0;
 if(now-(s._save||0)>5000){s._save=now;save()}
 updateTopBar();
 let pct=$('trainpct');if(pct)pct.textContent=trainingPercent()+'%';
 if(s.training&&s.tab==='studio'){let bar=document.querySelector('#page .progress i');if(bar)bar.style.width=trainingPercent()+'%';let el=$('trainloss');if(el)el.textContent=s.training.loss.toFixed(4);el=$('trainval');if(el)el.textContent=s.training.valLoss.toFixed(4);el=$('trainacc');if(el)el.textContent=s.training.accuracy.toFixed(1)+'%';el=$('trainsteps');if(el)el.textContent=s.training.steps.toLocaleString('ru-RU');el=$('losscurve');if(el)el.innerHTML=lossBars(s.training.history);el=$('trainhint');if(el)el.textContent=trainingHint(s.training)}
}
function init(){
 let now=Date.now(),away=Math.min(4*60*60*1000,Math.max(0,now-(s.last||now)));
 if(away>60000){let gain=Math.max(0,incomeRate())*away/1000*.65;s.money+=gain;if(gain>1){addNews('🌙','Пока тебя не было, компания заработала '+fmt(gain)+'.');toast('Офлайн доход: +'+fmt(gain))}}
 if(s.training&&now>=s.training.end)finishTraining();
 s.last=now;save();render();}
$('nav').addEventListener('click',e=>{let b=e.target.closest('button[data-tab]');if(b)tab(b.dataset.tab)});
$('page').addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b&&!b.disabled)action(b.dataset.action,b.dataset.id)});
$('page').addEventListener('change',e=>{if(s.training&&e.target.id==='trainlr'){s.training.lr=Number(e.target.value);save()}if(s.training&&e.target.id==='trainopt'){s.training.optimizer=e.target.value;save()}if(['modelsize','dataset','architecture','objective','dataprep'].includes(e.target.id)){let size=$('modelsize').value,dataset=$('dataset').value;let costs={small:1800,medium:4200,large:9800},times={small:45,medium:85,large:140},data={basic:0,curated:1200,premium:3800},need={small:70,medium:130,large:240},prep=$('dataprep')?.value||'raw',arch=$('architecture')?.value||'transformer',obj=$('objective')?.value||'pretrain',pc={raw:0,dedup:650,balanced:1100,synthetic:1800}[prep],ac={transformer:0,recurrent:450,diffusion:1800,moe:2600,retrieval:950,multimodal:3200}[arch],oc={pretrain:0,instruction:900,preference:1600,efficient:700}[obj];let el=$('trainestimate');if(el)el.textContent='Оценка стоимости: '+fmt(costs[size]+data[dataset]+pc+ac+oc)+' · время: '+times[size]+' сек. · мощность зависит от архитектуры';}if(e.target.name==='modeltype'){document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x.contains(e.target))) }});
let s=load();
init();setInterval(tick,1000);
