'use strict';
// Единая точка игровых событий: статистика, звуки, вибрация, достижения, обучение.
// Вызывай emit('событие', данные) из игровой логики.

const eventFeedback={trained:'success',released:'coin',contract:'coin',hired:'success',tech:'tech',level:'level',region:'success',upgrade:'success',marketing:'coin',sector:'success',train_start:'train',finetune:'success',benchmark:'success'};
const eventStats={trained:'trained',released:'released',hired:'hired',tech:'techs',marketing:'marketing',upgrade:'upgrades',benchmark:'benchmarks',finetune:'finetunes',region:'regions'};

function emit(evt,data){
 if(eventStats[evt])s.stats[eventStats[evt]]++;
 if(evt==='trained'&&data)s.stats.bestQuality=Math.max(s.stats.bestQuality,data.quality||0);
 if(evt==='contract'&&data)s.stats.earned+=data.reward||0;
 if(eventFeedback[evt])feedback(eventFeedback[evt]);
 checkTutorial();
 checkAchievements();
}

function achievementProgress(a){let [cur,goal]=a.goal(s);return {cur:Math.min(cur,goal),goal,pct:Math.min(100,cur/goal*100)}}
function checkAchievements(silent){
 let fresh=achievements.filter(a=>!s.achievements.includes(a.id)&&achievementProgress(a).pct>=100);
 if(!fresh.length)return;
 let money=0,rp=0;
 fresh.forEach(a=>{s.achievements.push(a.id);money+=a.reward||0;rp+=a.rp||0;addNews('🏆','Достижение: '+a.name+'.')});
 s.money+=money;s.research+=rp;
 if(silent)return;
 feedback('achievement');
 toast(fresh.length===1?'🏆 '+fresh[0].name+' · +'+fmt(money)+(rp?' и '+rp+' RP':''):'🏆 Новых достижений: '+fresh.length+' · +'+fmt(money));
}

// Вызывается каждую секунду из tick()
function trackStats(dt,income){
 s.stats.playTime+=dt;
 if(income>0)s.stats.earned+=income*dt;
 s.stats.peakUsers=Math.max(s.stats.peakUsers,totalUsers());
}

// Престиж: сброс текущей компании в обмен на постоянный прогресс
const frontierProjects=[
 {id:'foundation',name:'Foundation Consortium',desc:'Совместные фундаментальные модели и исследовательские датасеты',effect:'Качество обучения +1.5 за уровень; время обучения −2.5%',money:[50000,250000,900000],rp:[60,180,450],level:[15,30,50],prestige:[0,1,2],quality:[70,82,92]},
 {id:'compute',name:'Global Compute Network',desc:'Международная сеть вычислительных центров',effect:'+180 CU к мощности за уровень; бонус сохраняется после престижа',money:[80000,320000,1100000],rp:[80,220,520],level:[20,35,55],prestige:[0,1,2],quality:[0,0,0]},
 {id:'platform',name:'AI Platform',desc:'Единая платформа API, интеграций и корпоративных клиентов',effect:'+4% дохода от моделей за уровень',money:[65000,280000,950000],rp:[70,200,480],level:[18,34,52],prestige:[0,1,2],quality:[0,0,0]},
 {id:'safety',name:'AI Safety Institute',desc:'Независимые испытания, аудит и надёжность моделей',effect:'Эксплуатационные расходы −3% за уровень',money:[55000,240000,850000],rp:[90,240,560],level:[22,38,58],prestige:[0,1,2],quality:[75,86,94]},
 {id:'academy',name:'AI Academy',desc:'Подготовка исследователей и открытая научная программа',effect:'+8% скорости получения RP за уровень',money:[45000,210000,780000],rp:[55,170,420],level:[16,32,50],prestige:[0,1,2],quality:[0,0,0]}
];
function frontierStatus(p){let lv=s.frontier[p.id]||0,i=lv,modelQuality=Math.max(0,...s.models.map(m=>m.quality||0));return {level:lv,max:3,unlocked:s.level>=p.level[i]&&s.prestige.count>=p.prestige[i]&&modelQuality>=p.quality[i],money:p.money[i],rp:p.rp[i],quality:p.quality[i]};}
function investFrontier(id){
 let p=frontierProjects.find(x=>x.id===id);if(!p)return;let st=frontierStatus(p);if(st.level>=3){toast('Проект полностью завершён');return}
 if(!st.unlocked){toast('Не выполнены требования следующего этапа');return}
 if(s.money<st.money||s.research<st.rp){toast('Нужно '+fmt(st.money)+' и '+st.rp+' RP');return}
 s.money-=st.money;s.research-=st.rp;s.frontier[id]=st.level+1;
 if(id==='compute')s.capacity+=180;
 s.xp+=1800;checkLevel();addNews('✦','Этап проекта завершён: '+p.name+' · '+(st.level+1)+'/3');save();render();toast('Проект улучшен: '+p.name);
}
const prestigeNames=['Startup Prestige','AI Pioneer','Tech Empire','AI Titan','AGI Legacy'];
function prestigeThreshold(){return s.prestige.count<5?[10,25,50,100,200][s.prestige.count]:200+(s.prestige.count-4)*100}
function prestigeReward(){return 1+Math.floor(s.prestige.count/2)}
function prestigeCan(){return s.level>=prestigeThreshold()&&!s.training}
function buyPrestigeUpgrade(id){
 const labels={capital:'Стартовый капитал',training:'Ускоренное обучение',research:'Научная школа',income:'Сила бренда',offline:'Автономные операции'};
 if(!labels[id])return;let level=s.prestige.upgrades[id]||0,cost=level+1;
 if(level>=5){toast('Улучшение уже максимального уровня');return}
 if(s.prestige.points<cost){toast('Нужно '+cost+' очков престижа');return}
 s.prestige.points-=cost;s.prestige.upgrades[id]=level+1;addNews('✦','Престижное улучшение получено: '+labels[id]+' · уровень '+(level+1)+'.');save();render();toast('Постоянное улучшение усилено');
}
function performPrestige(){
 if(!prestigeCan()){toast(s.training?'Заверши обучение перед престижем':'Нужен уровень компании '+prestigeThreshold());return}
 if(!confirm('Престиж перезапустит компанию: деньги, модели, сотрудников, технологии, регионы и инфраструктура будут сброшены. Престижные очки, улучшения и достижения сохранятся. Продолжить?'))return;
 const old=s,reward=prestigeReward(),nextCount=old.prestige.count+1;
 const career=Object.assign({},old.stats,{startedAt:old.stats.startedAt||Date.now()});
 const frontier=Object.assign({},old.frontier);const meta={count:nextCount,points:old.prestige.points+reward,totalLevels:(old.prestige.totalLevels||0)+old.level,upgrades:Object.assign({},old.prestige.upgrades)};
 const achievements=old.achievements.slice();s=newGame();s.frontier=frontier;s.capacity+=((frontier.compute||0)*180);s.prestige=meta;s.achievements=achievements;s.stats=career;s.money+=meta.upgrades.capital*5000;s.tab='profile';
 addNews('✦','Престиж '+nextCount+' достигнут! Получено '+reward+' очк. престижа. Компания начинает новую эпоху.');save();render();toast('Престиж получен · +'+reward+' очк. престижа');
}

 
// Динамический мир: кризисы, выборы совета и глобальные соревнования
const worldEventPool=[
 {id:'leak',title:'Утечка данных',desc:'В сеть попали фрагменты внутреннего датасета. Пресса требует объяснений.',choices:[['Раскрыть расследование','transparency'],['Замять инцидент','coverup'],['Нанять аудиторов','audit']]},
 {id:'blackout',title:'Сбой энергосети',desc:'Региональный дата-центр потерял стабильное питание. Нужно быстро решить проблему.',choices:[['Арендовать резервные мощности','rent'],['Остановить часть обучения','shutdown'],['Экстренно чинить сеть','repair']]},
 {id:'viral',title:'Вирусный запуск',desc:'Независимый обзор сделал одну из твоих моделей популярной. Спрос резко вырос.',choices:[['Запустить кампанию','viral'],['Открыть доступ исследователям','open'],['Сдержать рост ради стабильности','stable']]},
 {id:'regulator',title:'Проверка регулятора',desc:'Регулятор запросил документы о безопасности и обработке пользовательских данных.',choices:[['Полное сотрудничество','cooperate'],['Оспорить требования','contest'],['Заказать внешний аудит','audit']]},
 {id:'discovery',title:'Неожиданное открытие',desc:'Исследователь заметил необычное поведение модели. Возможно, это научный прорыв.',choices:[['Выделить вычислительные ресурсы','breakthrough'],['Опубликовать наблюдения','publish'],['Остановить эксперимент','stop']]}
];
function updateWorldEvents(now){
 if(!s.world.active&&now>=(s.world.nextAt||0)){
  let e=worldEventPool[Math.floor(Math.random()*worldEventPool.length)];
  s.world.active={id:e.id,title:e.title,desc:e.desc,choices:e.choices.map(x=>({label:x[0],effect:x[1]})),expires:now+120000};
  s.world.nextAt=now+150000+Math.random()*120000;addNews('⚡','Событие: '+e.title+'. Решение ждёт в штабе.');if(s.tab==='home'||s.tab==='market')render();
 }
 if(s.world.active&&now>s.world.active.expires){s.world.active=null;s.world.trust=Math.max(0,s.world.trust-2);addNews('⚠','Время на решение кризиса истекло. Доверие −2.');save();if(s.tab==='home'||s.tab==='market')render();}
}
function resolveWorldEvent(index){
 let e=s.world.active;if(!e||!e.choices[index])return;let fx=e.choices[index].effect,models=s.models.filter(m=>m.live);
 const result={
 transparency:()=>{s.money-=Math.min(s.money,9000);s.world.trust+=8;s.rep=Math.min(100,s.rep+5);},
 coverup:()=>{s.money+=12000;s.world.trust=Math.max(0,s.world.trust-12);s.rep=Math.max(0,s.rep-5);},
 audit:()=>{s.money-=Math.min(s.money,6500);s.world.trust+=12;s.rep=Math.min(100,s.rep+3);},
 rent:()=>{s.money-=Math.min(s.money,11000);s.capacity+=90;},
 shutdown:()=>{s.rep=Math.max(0,s.rep-2);s.money+=3500;},
 repair:()=>{s.money-=Math.min(s.money,4500);s.capacity+=45;},
 viral:()=>{models.forEach(m=>m.users=Math.round(m.users*1.18+250));s.rep=Math.min(100,s.rep+3);s.money-=Math.min(s.money,2500);},
 open:()=>{s.research+=18;s.world.trust+=5;},
 stable:()=>{s.money+=5000;s.world.trust+=3;},
 cooperate:()=>{s.money-=Math.min(s.money,5000);s.world.trust+=10;s.rep=Math.min(100,s.rep+4);},
 contest:()=>{s.money+=7000;s.world.trust=Math.max(0,s.world.trust-8);},
 breakthrough:()=>{s.research+=35;s.world.experiments++;if(models.length){let m=models.sort((a,b)=>b.quality-a.quality)[0];m.quality=Math.min(99,m.quality+2);}},
 publish:()=>{s.research+=20;s.rep=Math.min(100,s.rep+2);s.world.trust+=4;},
 stop:()=>{s.money+=2500;s.world.trust+=2;}
 };
 (result[fx]||(()=>{}))();s.world.trust=Math.max(0,Math.min(100,s.world.trust));s.world.active=null;s.xp+=650;checkLevel();addNews('✦','Решение принято: '+e.title+'.');save();render();toast('Решение принято');
}
function setBoardPolicy(id){
 if(!['balanced','growth','safety','research'].includes(id))return;
 s.world.policy=id;let names={balanced:'Сбалансированная стратегия',growth:'Агрессивный рост',safety:'Безопасность прежде всего',research:'Научный прорыв'};
 addNews('🏛','Совет директоров утвердил стратегию: '+names[id]+'.');save();render();toast('Стратегия обновлена');
}
function runWorldTournament(){
 if(Date.now()-(s.world.lastTournament||0)<60000){toast('Следующий мировой бенчмарк через '+Math.ceil((60000-(Date.now()-s.world.lastTournament))/1000)+' сек.');return}
 let candidates=s.models.filter(m=>m.live);if(!candidates.length){toast('Нужна опубликованная модель');return}
 let model=candidates.sort((a,b)=>b.quality-a.quality)[0],rival=(s.rivals||[]).slice().sort((a,b)=>b.quality-a.quality)[0],score=Math.min(100,model.quality+(hasTech('autoeval')?3:0)+(s.world.policy==='research'?2:0)),opponent=Math.min(98,52+rival.quality*.42+Math.random()*18);
 s.world.lastTournament=Date.now();
 if(score>=opponent){s.world.wins++;let cash=12000+score*180; s.money+=cash;s.research+=12;s.rep=Math.min(100,s.rep+2);s.xp+=1800;addNews('🏆','Победа в мировом AI-бенчмарке! '+model.name+' набрала '+score.toFixed(1)+' балла.');toast('Победа! +'+fmt(cash)+' · +12 RP');}
 else{s.money+=2500;s.research+=5;addNews('◈','Бенчмарк проигран: '+score.toFixed(1)+' против '+opponent.toFixed(1)+'. Получены данные для анализа.');toast('Поражение, но получено +5 RP')}
 checkLevel();save();render();
}
function runSecretExperiment(){
 if(s.money<25000||s.research<20){toast('Нужно $25 000 и 20 RP');return}
 if(!s.models.length){toast('Сначала обучи хотя бы одну модель');return}
 s.money-=25000;s.research-=20;s.world.experiments++;let roll=Math.random();
 if(roll<.58){let m=s.models.slice().sort((a,b)=>b.quality-a.quality)[0];let boost=2+Math.floor(Math.random()*4);m.quality=Math.min(99,m.quality+boost);s.rep=Math.min(100,s.rep+2);s.world.trust=Math.min(100,s.world.trust+3);s.research+=12;addNews('✦','Секретный эксперимент успешен: '+m.name+' улучшена на '+boost+' пунктов качества.');toast('Технологический прорыв! +'+boost+' качества');}
 else if(roll<.83){s.research+=8;s.world.trust=Math.max(0,s.world.trust-2);addNews('⚠','Эксперимент не дал прорыва, но команда собрала новые данные.');toast('Нейтральный результат · +8 RP')}
 else{s.rep=Math.max(0,s.rep-4);s.world.trust=Math.max(0,s.world.trust-6);addNews('⚠','Секретный эксперимент вызвал нестабильность. Репутация −4.');toast('Эксперимент провалился · репутация −4')}
 save();render();
}
