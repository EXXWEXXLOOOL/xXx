'use strict';
// Экран «Профиль»: статистика и достижения
function formatTime(sec){let h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+' ч '+m+' мин':m+' мин'}
function profile(){
 let st=s.stats,got=s.achievements.length,total=achievements.length,pt=s.prestige,need=prestigeThreshold(),reward=prestigeReward();
 let days=st.startedAt?Math.max(1,Math.ceil((Date.now()-st.startedAt)/864e5)):1;
 let rows=[
  ['📈','Заработано за всё время',fmt(st.earned)],['⭐','Уровень компании',s.level],
  ['🧠','Обучено моделей',st.trained],['🚀','Выпущено моделей',st.released],
  ['✨','Лучшее качество',st.bestQuality?st.bestQuality+' / 100':'—'],['👥','Пик пользователей',compact(st.peakUsers)],
  ['🤝','Выполнено контрактов',s.completed],['🧑','Нанято сотрудников',st.hired],
  ['🔬','Изучено технологий',techTree.filter(t=>hasTech(t.id)).length+' / '+techTree.length],['🌍','Открыто регионов',st.regions+' / '+(regions.length-1)],
  ['⚡','Апгрейдов серверов',st.upgrades],['📣','Маркетинговых кампаний',st.marketing],
  ['🌙','Время в игре',formatTime(st.playTime)],['📊','Дней с основания',days]
 ];
 let stats='<div class="stat-grid">'+rows.map(r=>'<div class="stat"><span>'+r[0]+'</span><small>'+r[1]+'</small><b>'+r[2]+'</b></div>').join('')+'</div>';
 let list=achievements.map(a=>{let done=s.achievements.includes(a.id),p=achievementProgress(a);
  return '<div class="ach '+(done?'done':'')+'"><div class="modelicon">'+a.icon+'</div><div class="model-info"><b>'+a.name+'</b><small>'+a.desc+'</small>'+
   (done?'<small class="green">Получено · +'+fmt(a.reward)+(a.rp?' и '+a.rp+' RP':'')+'</small>':progress(p.pct)+'<small class="gold">Награда '+fmt(a.reward)+(a.rp?' и '+a.rp+' RP':'')+'</small>')+'</div></div>'}).join('');
 return head('Профиль','Статистика компании и достижения')+
  '<div class="hero"><span class="tag">ACHIEVEMENTS</span><h2>Достижения</h2><div class="big">'+got+' / '+total+'</div>'+progress(got/total*100)+'</div>'+
  card('📊 Статистика',stats)+card('🏆 Все достижения',list)+prestigePanel(pt,need,reward);
}


function prestigePanel(pt,need,reward){
 const perks=[['capital','Стартовый капитал','+$5 000 к деньгам после престижа'],['training','Ускоренное обучение','−5% времени обучения за уровень'],['research','Научная школа','+10% скорости получения RP за уровень'],['income','Сила бренда','+5% дохода компании за уровень'],['offline','Автономные операции','+7% эффективности офлайн-дохода за уровень']];
 let upgrades=perks.map(([id,name,desc])=>{let lv=pt.upgrades[id]||0,cost=lv+1;return '<div class="row"><div class="model-info"><b>'+name+' · '+lv+'/5</b><small>'+desc+'</small></div><button class="btn" data-action="prestigeUpgrade" data-id="'+id+'" '+(lv>=5||pt.points<cost?'disabled':'')+'>'+(lv>=5?'MAX':'Улучшить · '+cost+' ✦')+'</button></div>'}).join('');
 let can=prestigeCan();
 return card('✦ Престиж и наследие','<div class="hero"><span class="tag">PERMANENT PROGRESSION</span><h2>'+(prestigeNames[pt.count]||'Eternal AI Dynasty')+'</h2><div class="big">'+pt.count+' престижей</div><div class="statline"><span>✦ '+pt.points+' очков</span><span>Всего уровней: '+pt.totalLevels+'</span></div><p>'+(can?'Порог достигнут! Можешь начать новую компанию и получить награду.':'Следующий престиж: уровень '+need+'. Текущий уровень: '+s.level+'.')+'</p>'+progress(s.level/need*100)+'<div class="tiny">Награда за следующий престиж: '+reward+' очк. престижа. '+(s.training?'Заверши активное обучение перед сбросом.':'Текущая компания будет перезапущена; достижения, статистика карьеры и постоянные улучшения сохранятся.')+'</div>'+(can?'<button class="btn primary wide" data-action="prestige">Получить престиж · начать заново</button>':'')+'</div><h3>Постоянные улучшения</h3>'+upgrades);
}
