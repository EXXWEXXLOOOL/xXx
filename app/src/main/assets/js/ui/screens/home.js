'use strict';
function home(){
 let live=s.models.filter(m=>m.live).length, train=s.training;
 let next= Math.max(0,s.level*5000-s.xp);
 let models=s.models.length?s.models.map(m=>'<div class="row"><div class="model"><div class="modelicon">'+types[m.type].icon+'</div><div class="model-info"><b>'+escapeHtml(m.name)+'</b><small>'+types[m.type].name+' · качество '+m.quality+'/100</small></div></div><span class="pill">'+(m.live?'В ПРОДЕ':'ГОТОВА')+'</span></div>').join(''):'<div class="empty">Пока нет моделей. Создай первую в AI Studio.</div>';
 let activity=s.news.slice(-4).reverse().map(n=>'<div class="feed"><i>'+n.icon+'</i><div>'+escapeHtml(n.text)+'<div class="tiny">'+n.time+'</div></div></div>').join('');
 return head('Твоя AI-компания','От гаражной лаборатории до лидера индустрии')+
 '<section class="hero"><span class="tag">ТВОЯ ШТАБ-КВАРТИРА</span><h2>Создавай интеллект. Строй империю.</h2><p>Разрабатывай собственные модели, собирай команду, развивай вычислительную инфраструктуру и зарабатывай на технологиях.</p><div class="big">'+fmt(valuation())+'</div><div class="tiny">Текущая оценка компании</div><div class="statline"><span>🧠 '+s.models.length+' моделей</span><span>⚡ '+s.capacity+' CU</span><span>👥 '+s.staff.length+' сотрудников</span></div></section>'+
 '<div class="grid2"><div class="tile"><div class="ico">📈</div><b>Доход в секунду</b><strong class="'+(incomeRate()>=0?'green':'red')+'">'+(incomeRate()>=0?'+':'')+fmt(incomeRate())+'</strong><small>После расходов на команду и серверы</small></div><div class="tile"><div class="ico">🌍</div><b>Активные пользователи</b><strong>'+compact(totalUsers())+'</strong><small>Клиенты всех опубликованных моделей</small></div></div>'+
 card('Прогресс компании','<div class="row"><span>Уровень '+s.level+'</span><b>'+Math.floor(s.xp)+' / '+(s.level*5000)+' XP</b></div>'+progress(s.xp/(s.level*5000)*100)+'<div class="tiny">До следующего уровня: '+compact(next)+' XP. Уровень открывает новые возможности и контракты.</div>')+
 (s.world.active?card('Срочное событие: '+s.world.active.title,'<p>'+s.world.active.desc+'</p><div class="row wrap">'+s.world.active.choices.map((x,i)=>'<button class="btn small" data-action="worldChoice" data-id="'+i+'">'+x.label+'</button>').join('')+'</div><div class="tiny">Решение ограничено по времени.</div>'):'')+card('Твои модели',models)+
 (train?card('Обучение в процессе','<div class="row"><b>'+escapeHtml(train.name)+'</b><span id="trainpct">'+trainingPercent()+'%</span></div>'+progress(trainingPercent())+'<div class="tiny">Завершение: '+Math.max(1,Math.ceil((train.end-Date.now())/1000))+' сек.</div>'):'')+
 card('Последние события',activity||'<div class="empty">Здесь появятся новости компании, результаты исследований и сделки.</div>')+
 '<div class="notice">💡 Совет: сначала выпусти небольшую модель, найди первых клиентов и реинвестируй прибыль в серверы и команду.</div>';
}
