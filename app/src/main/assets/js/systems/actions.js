'use strict';
// Обработка кнопок data-action
function action(a,id){
 if(a==='train'){startTraining();return}
 if(a==='release'){release(id);return}
 if(a==='lab'){buyLab(id);return}
 if(a==='dataset'){buyDataset(id);return}
 if(a==='benchmark'){runBenchmark(id);return}
 if(a==='finetune'){fineTune(id);return}
 if(a==='hire'){
  let r=roles.find(x=>x.id===id);if(!r)return;if(s.money<r.price){toast('Недостаточно средств');return}
  s.money-=r.price;s.staff.push({role:r.id,roleName:r.name,icon:r.icon,salary:r.salary});addNews(r.icon,'В команду принят специалист: '+r.name+'.');save();render();toast('Сотрудник нанят');return
 }
 if(a==='upgrade'){
  let u=infraUpgrades.find(x=>x.id===id);if(!u||s.money<u.price)return;
  s.money-=u.price;if(id==='cooling'){s.cooling=true}else if(id==='storage'){s.infra.storage++}else if(id==='power'){s.infra.power++;s.cooling=true}else if(id==='memory'||id==='network'){s.capacity+=u.cap;s.infra[id]++;s.servers++}else{s.capacity+=u.cap;s.servers++}
  addNews('⚡','Инфраструктура улучшена: '+id+'.');save();render();toast('Инфраструктура улучшена');return
 }
 if(a==='tech'){
  let t=techById(id);if(!t||hasTech(id))return;
  let miss=techMissing(t);if(miss.length){toast('Сначала изучи: '+miss.map(r=>techById(r).name).join(', '));return}
  if(s.research<t.price){toast('Нужно '+t.price+' RP');return}
  s.research-=t.price;s.tech[id]=true;
  if(id==='safety'||id==='security')s.rep=Math.min(100,s.rep+4);
  if(id==='federated')s.dataQuality=Math.min(100,s.dataQuality+4);
  s.xp+=t.tier*400;checkLevel();
  addNews(t.icon,(id==='agi'?'Прорыв! ':'Исследование завершено: ')+t.name+'.');save();render();toast(id==='agi'?'AGI создан. Доход +15%':'Новая технология открыта');return
 }
 if(a==='marketing'){
  if(s.money<2500)return;s.money-=2500;s.marketing++;
  s.models.filter(m=>m.live).forEach(m=>m.users=Math.round(m.users*1.32+100));
  s.rep=Math.min(100,s.rep+2);s.xp+=500;checkLevel();addNews('📣','Маркетинговая кампания привлекла новых пользователей.');save();render();toast('Кампания запущена');return
 }
 if(a==='sector'){
  let x=marketSectors.find(z=>z.id===id),m=x&&s.models.find(z=>z.live&&z.type===x.type&&z.quality>=x.min);
  if(!x||s.marketSectors[id]||!m||s.money<x.cost){toast('Нужны деньги и подходящая опубликованная модель');return}
  s.money-=x.cost;s.marketSectors[id]=true;s.rep=Math.min(100,s.rep+3);s.xp+=800;
  addNews('🌐','Открыт новый рынок: '+x.name+'.');checkLevel();save();render();toast('Новый рынок открыт! Рост аудитории ускорен.');return
 }
 if(a==='contract'){
  let c=contractPool.find(x=>x.id===id);if(!c||s.contracts.includes(id))return;
  if(c.req&&!hasTech(c.req)){toast('Нужна технология '+techById(c.req).name);return}
  let m=s.models.find(x=>x.live&&x.type===c.type&&x.quality>=c.min);if(!m){toast('Нет подходящей опубликованной модели');return}
  s.contracts.push(id);s.completed++;s.money+=c.reward;s.rep=Math.min(100,s.rep+3);s.xp+=1300;s.research+=3;checkLevel();addNews('🤝','Контракт выполнен: '+c.name+'. Получено '+fmt(c.reward)+'.');save();render();toast('Контракт выполнен! +'+fmt(c.reward));return
 }
}
