'use strict';
// Обработка кнопок data-action
function action(a,id){
 if(a==='prestige'){performPrestige();return}
 if(a==='studioView'){studioView=id;render();return}
 if(a==='studioFilter'){studioFilter=id;render();return}
 if(a==='scienceFilter'){scienceAvailableOnly=id==='available';render();return}
 if(a==='upgradeBulk'){let u=infraUpgrades.find(x=>x.id===id),count=bActionCount(id);return}
 if(a==='datasetBulk'){let x={clean:{cost:2600,rp:4},domain:{cost:5200,rp:8},synthetic:{cost:7400,rp:12}}[id],n=5;while(x&&s.money>=x.cost&&s.research>=x.rp&&n-->0)buyDataset(id);return}
 if(a==='frontier'){investFrontier(id);return}
 if(a==='worldChoice'){resolveWorldEvent(Number(id));return}
 if(a==='tournament'){runWorldTournament();return}
 if(a==='experiment'){runSecretExperiment();return}
 if(a==='policy'){setBoardPolicy(id);return}
 if(a==='prestigeUpgrade'){buyPrestigeUpgrade(id);return}
 if(a==='tutgo'){tab(id);return}
 if(a==='tutskip'){skipTutorial();return}
 if(a==='tutrestart'){restartTutorial();return}
 if(a==='testsound'){playSound('achievement');return}
 if(a==='testvibe'){vibrate('level');toast(settings.vibration?'Вибрация отправлена':'Вибрация выключена в настройках');return}
 if(a==='export'){exportSave();return}
 if(a==='import'){importSave();return}
 if(a==='reset'){resetProgress();return}
 if(a==='region'){openRegion(id);return}
 if(a==='site'){buildRegionalSite(id);return}
 if(a==='train'){startTraining();return}
 if(a==='release'){release(id);return}
 if(a==='retire'){retireModel(id,false);return}
 if(a==='opensource'){retireModel(id,true);return}
 if(a==='pricing'){setModelPricing(id,document.querySelector('[data-price-model="'+id+'"]')?.value||'standard');return}
 if(a==='playground'){playground(id);return}
 if(a==='lab'){buyLab(id);return}
 if(a==='dataset'){buyDataset(id);return}
 if(a==='benchmark'){runBenchmark(id);return}
 if(a==='finetune'){fineTune(id);return}
 if(a==='hire'){
  let r=roles.find(x=>x.id===id);if(!r)return;if(s.money<r.price){toast('Недостаточно средств');return}
  s.money-=r.price;emit('hired');s.staff.push({role:r.id,roleName:r.name,icon:r.icon,salary:r.salary});addNews(r.icon,'В команду принят специалист: '+r.name+'.');save();render();toast('Сотрудник нанят');return
 }
 if(a==='upgrade'){
  let u=infraUpgrades.find(x=>x.id===id);if(!u||s.money<u.price)return;
  s.money-=u.price;if(id==='cooling'){s.cooling=true}else if(id==='storage'){s.infra.storage++}else if(id==='power'){s.infra.power++;s.cooling=true}else if(id==='renewable'||id==='security'){s.infra[id]++}else if(id==='cloud'){s.infra.cloud++;s.capacity+=u.cap}else if(id==='memory'||id==='network'){s.capacity+=u.cap;s.infra[id]++;s.servers++}else{s.capacity+=u.cap;s.servers++}
  emit('upgrade');addNews('⚡','Инфраструктура улучшена: '+id+'.');save();render();toast('Инфраструктура улучшена');return
 }
 if(a==='tech'){
  let t=techById(id);if(!t||hasTech(id))return;
  let miss=techMissing(t);if(miss.length){toast('Сначала изучи: '+miss.map(r=>techById(r).name).join(', '));return}
  if(s.research<t.price){toast('Нужно '+t.price+' RP');return}
  s.research-=t.price;s.tech[id]=true;emit('tech');
  if(id==='safety'||id==='security')s.rep=Math.min(100,s.rep+4);
  if(id==='federated')s.dataQuality=Math.min(100,s.dataQuality+4);
  s.xp+=t.tier*400;checkLevel();
  addNews(t.icon,(id==='agi'?'Прорыв! ':'Исследование завершено: ')+t.name+'.');save();render();toast(id==='agi'?'AGI создан. Доход +15%':'Новая технология открыта');return
 }
 if(a==='marketing'){
  if(s.money<2500)return;s.money-=2500;s.marketing++;emit('marketing');
  s.models.filter(m=>m.live).forEach(m=>m.users=Math.round(m.users*1.32+100));
  s.rep=Math.min(100,s.rep+2);s.xp+=500;checkLevel();addNews('📣','Маркетинговая кампания привлекла новых пользователей.');save();render();toast('Кампания запущена');return
 }
 if(a==='sector'){
  let x=marketSectors.find(z=>z.id===id),m=x&&s.models.find(z=>z.live&&z.type===x.type&&z.quality>=x.min);
  if(!x||s.marketSectors[id]||!m||s.money<x.cost){toast('Нужны деньги и подходящая опубликованная модель');return}
  s.money-=x.cost;s.marketSectors[id]=true;emit('sector');s.rep=Math.min(100,s.rep+3);s.xp+=800;
  addNews('🌐','Открыт новый рынок: '+x.name+'.');checkLevel();save();render();toast('Новый рынок открыт! Рост аудитории ускорен.');return
 }
 if(a==='contract'){
  let c=contractPool.find(x=>x.id===id);if(!c||s.contracts.includes(id))return;
  if(c.req&&!hasTech(c.req)){toast('Нужна технология '+techById(c.req).name);return}
  let m=s.models.find(x=>x.live&&x.type===c.type&&x.quality>=c.min);if(!m){toast('Нет подходящей опубликованной модели');return}
  s.contracts.push(id);s.completed++;s.money+=c.reward;emit('contract',{reward:c.reward});s.rep=Math.min(100,s.rep+3);s.xp+=1300;s.research+=3;checkLevel();addNews('🤝','Контракт выполнен: '+c.name+'. Получено '+fmt(c.reward)+'.');save();render();toast('Контракт выполнен! +'+fmt(c.reward));return
 }
}

function bActionCount(id){let u=infraUpgrades.find(x=>x.id===id),el=document.querySelector('[data-action="upgradeBulk"][data-id="'+id+'"][data-count]'),max=el&&el.dataset.count==='max';if(!u)return 0;let count=max?Math.min(100,Math.floor(s.money/u.price)):5;for(let i=0;i<count&&s.money>=u.price;i++)action('upgrade',id);return count}
function buildRegionalSite(id){let r=regions.find(x=>x.id===id);if(!r||!s.regions[id]||!r.siteCap){toast('Сначала открой регион');return}if((s.infra.sites||[]).includes(id)){toast('В этом регионе дата-центр уже построен');return}if(s.money<r.siteCost){toast('Нужно '+fmt(r.siteCost));return}s.money-=r.siteCost;s.infra.sites.push(id);s.capacity+=r.siteCap;s.servers++;s.xp+=900;emit('upgrade');checkLevel();addNews('🏢','Построен региональный дата-центр: '+r.name+'. Мощность +'+r.siteCap+' CU.');save();render();toast('Региональный дата-центр построен');}

function openRegion(id){
 let r=regions.find(x=>x.id===id);if(!r||s.regions[id])return;
 if(r.req&&!hasTech(r.req)){feedback('error');toast('Нужна технология '+techById(r.req).name);return}
 if(s.rep<r.rep){feedback('error');toast('Нужна репутация '+r.rep);return}
 if(s.money<r.cost){feedback('error');toast('Нужно '+fmt(r.cost));return}
 if(!s.models.some(m=>m.live)){feedback('error');toast('Сначала выпусти модель');return}
 s.money-=r.cost;s.regions[id]=true;s.rep=Math.min(100,s.rep+3);s.xp+=1500;checkLevel();
 s.models.forEach(m=>{if(m.live)m.users=Math.round(m.users*(1+r.growth))});
 emit('region');addNews('🌍','Компания вышла на рынок: '+r.name+'.');save();render();toast('Новый регион: '+r.name);
}
