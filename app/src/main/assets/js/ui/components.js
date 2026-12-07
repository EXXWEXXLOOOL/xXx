'use strict';
// Общие UI-компоненты и рендер
function toast(t){const el=$('toast');el.innerHTML=iconize(escapeHtml(t));el.style.opacity='1';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity='0',2100)}
function updateTopBar(){
 $('money').textContent=fmt(s.money);$('cashflow').textContent=(incomeRate()>=0?'+':'')+fmt(incomeRate())+' / сек';
 $('users').textContent=compact(totalUsers());$('usergrowth').textContent=s.models.length+' моделей в каталоге';
 $('rep').textContent=Math.floor(s.rep)+' / 100';$('valuation').textContent='Оценка '+fmt(valuation());
 $('rank').textContent=rankName()+' · LVL '+s.level;
}
function head(title,sub){return '<div class="section-head"><div><div class="eyebrow">MY AI EMPIRE</div><h1>'+title+'</h1><p>'+sub+'</p></div></div>'}
function progress(p){return '<div class="progress"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>'}
function card(title,body){return '<section class="panel"><h3>'+title+'</h3>'+body+'</section>'}
function render(){
 let html=s.tab==='home'?home():s.tab==='studio'?studio():s.tab==='compute'?compute():s.tab==='team'?team():s.tab==='market'?market():research();
 $('page').innerHTML=iconize(html);
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===s.tab));
 $('nav').innerHTML=iconize($('nav').innerHTML);
 updateTopBar();
}
function tab(t){s.tab=t;save();render();window.scrollTo(0,0)}
