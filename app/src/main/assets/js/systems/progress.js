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
