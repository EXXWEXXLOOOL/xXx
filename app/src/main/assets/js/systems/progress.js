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
