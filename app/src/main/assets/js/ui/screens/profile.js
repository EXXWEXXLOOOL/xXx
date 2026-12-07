'use strict';
// Экран «Профиль»: статистика и достижения
function formatTime(sec){let h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+' ч '+m+' мин':m+' мин'}
function profile(){
 let st=s.stats,got=s.achievements.length,total=achievements.length;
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
  card('📊 Статистика',stats)+card('🏆 Все достижения',list);
}
