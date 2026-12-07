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
 const meta={count:nextCount,points:old.prestige.points+reward,totalLevels:(old.prestige.totalLevels||0)+old.level,upgrades:Object.assign({},old.prestige.upgrades)};
 const achievements=old.achievements.slice();s=newGame();s.prestige=meta;s.achievements=achievements;s.stats=career;s.money+=meta.upgrades.capital*5000;s.tab='profile';
 addNews('✦','Престиж '+nextCount+' достигнут! Получено '+reward+' очк. престижа. Компания начинает новую эпоху.');save();render();toast('Престиж получен · +'+reward+' очк. престижа');
}
