'use strict';
function home(){
 let live=s.models.filter(m=>m.live).length,train=s.training;
 let next=Math.max(0,s.level*5000-s.xp);
 let models=s.models.length?s.models.slice(0,3).map(m=>'<div class="row"><div class="model"><div class="modelicon">'+types[m.type].icon+'</div><div class="model-info"><b>'+escapeHtml(m.name)+'</b><small>'+types[m.type].name+' · качество '+m.quality+'/100</small></div></div><span class="pill">'+(m.live?'В ПРОДЕ':'ГОТОВА')+'</span></div>').join(''):'<div class="empty">Твоя первая модель ещё впереди. Начни с AI Studio.</div>';
 let activity=s.news.slice(-3).reverse().map(n=>'<div class="feed"><i>'+n.icon+'</i><div>'+escapeHtml(n.text)+'<div class="tiny">'+n.time+'</div></div></div>').join('');
 return head('Компания','Главная панель управления')+
 '<section class="hero"><span class="tag">ОБЗОР КОМПАНИИ · УРОВЕНЬ '+s.level+'</span><h2>Строй технологии, которые меняют мир.</h2><p>Разрабатывай AI-модели, выпускай продукты и превращай исследования в прибыль.</p><div class="big">'+fmt(valuation())+'</div><div class="tiny">Оценочная стоимость компании</div><div class="statline"><span>'+s.models.length+' моделей</span><span>'+s.capacity+' CU мощности</span><span>'+s.staff.length+' сотрудников</span></div></section>'+
 '<div class="grid2"><div class="tile"><div class="ico">↗</div><b>Чистый доход</b><strong class="'+(incomeRate()>=0?'green':'red')+'">'+(incomeRate()>=0?'+':'')+fmt(incomeRate())+' / сек</strong><small>После зарплат и обслуживания</small></div><div class="tile"><div class="ico">◎</div><b>Активная аудитория</b><strong>'+compact(totalUsers())+'</strong><small>'+live+' опубликованных моделей</small></div></div>'+
 (s.world.active?card('Нужно твоё решение · '+s.world.active.title,'<p>'+s.world.active.desc+'</p><div class="grid2">'+s.world.active.choices.map((x,i)=>'<button class="btn small" data-action="worldChoice" data-id="'+i+'">'+x.label+'</button>').join('')+'</div>'):'')+
 card('Быстрый доступ','<div class="grid2"><button class="btn" data-tab="studio">Создать AI-модель</button><button class="btn secondary" data-tab="market">Найти клиентов</button></div><div class="grid2"><button class="btn secondary" data-tab="compute">Развить серверы</button><button class="btn secondary" data-tab="research">Новые технологии</button></div>')+
 card('Развитие компании','<div class="row"><span>Уровень '+s.level+'</span><b>'+Math.floor(s.xp)+' / '+(s.level*5000)+' XP</b></div>'+progress(s.xp/(s.level*5000)*100)+'<div class="tiny">До следующего уровня: '+compact(next)+' XP</div>')+
 card('Твои AI-продукты',models+(s.models.length>3?'<div class="tiny">И ещё '+(s.models.length-3)+' моделей в AI Studio</div>':''))+
 (train?card('Обучение модели','<div class="row"><b>'+escapeHtml(train.name)+'</b><span id="trainpct">'+trainingPercent()+'%</span></div>'+progress(trainingPercent())+'<div class="tiny">Осталось '+Math.max(1,Math.ceil((train.end-Date.now())/1000))+' сек.</div>'):'')+
 card('Последние новости',activity||'<div class="empty">Здесь появятся новости и события компании.</div>');
}
