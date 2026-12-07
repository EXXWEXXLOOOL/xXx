'use strict';
// Общие UI-компоненты и рендер
function toast(t){const el=$('toast');el.innerHTML=iconize(escapeHtml(t));el.style.opacity='1';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity='0',2100)}
function updateTopBar(){
 $('money').textContent=fmt(s.money);$('cashflow').textContent=(incomeRate()>=0?'+':'')+fmt(incomeRate())+' / сек';
 $('users').textContent=compact(totalUsers());$('usergrowth').textContent=s.models.length+' моделей в каталоге';
 $('rep').textContent=Math.floor(s.rep)+' / 100';$('valuation').textContent='Оценка '+fmt(valuation());
 $('rank').textContent=rankName()+' · LVL '+s.level;
 let demand=s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0),free=s.capacity-demand;
 if($('strip-money'))$('strip-money').textContent=fmt(s.money);
 if($('strip-rate'))$('strip-rate').textContent=(incomeRate()>=0?'+':'')+fmt(incomeRate())+'/с';
 if($('strip-cu'))$('strip-cu').textContent=Math.floor(free)+' CU';
 if($('strip-rp'))$('strip-rp').textContent=s.research.toFixed(1)+' RP';
 if($('strip-cu'))$('strip-cu').className=free<0?'red':free<s.capacity*.2?'gold':'green';
}
function head(title,sub){return '<div class="section-head"><div><div class="eyebrow">MY AI EMPIRE</div><h1>'+title+'</h1><p>'+sub+'</p></div></div>'}
function progress(p){return '<div class="progress"><i style="width:'+Math.max(0,Math.min(100,p))+'%"></i></div>'}
function card(title,body){return '<section class="panel"><h3>'+title+'</h3>'+body+'</section>'}
function render(){
 let previousScroll=window.scrollY;
 if(typeof openPlaygrounds!=='undefined')document.querySelectorAll('details[data-playground]').forEach(d=>{openPlaygrounds[d.dataset.playground]=d.open});
 let html=s.tab==='home'?home():s.tab==='studio'?studio():s.tab==='compute'?compute():s.tab==='team'?team():s.tab==='market'?market():s.tab==='research'?research():s.tab==='profile'?profile():s.tab==='settings'?settingsScreen():home();
 html=tutorialCard()+html+(s.world.active?worldEventModal():'');
 $('page').innerHTML=iconize(html);
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===s.tab));
 document.querySelectorAll('.top .icon-btn').forEach(b=>{if(!b.querySelector('svg'))b.innerHTML=iconize(b.innerHTML)});
 document.querySelectorAll('.top button[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===s.tab));
 updateTopBar();updateTutorialUI();updateNavBadges();updateTrainingMiniBar();if(s.tab==='studio')updateTrainingEstimate();window.scrollTo(0,previousScroll);
}
function worldEventModal(){let e=s.world.active;return '<div class="event-overlay"><section class="event-modal"><div class="eyebrow">СРОЧНОЕ РЕШЕНИЕ · СОВЕТ ДИРЕКТОРОВ</div><h2>'+escapeHtml(e.title)+'</h2><p>'+escapeHtml(e.desc)+'</p><div class="event-choices">'+e.choices.map((x,i)=>'<button class="btn" data-action="worldChoice" data-id="'+i+'">'+escapeHtml(x.label)+'</button>').join('')+'</div><small>Решение ограничено по времени</small></section></div>'}
function updateTrainingMiniBar(){let el=$('training-mini');if(!el)return;if(!s.training){el.hidden=true;el.innerHTML='';return}el.hidden=false;el.innerHTML='<button data-tab="studio"><span>🧠 '+escapeHtml(s.training.name)+'</span><b>'+trainingPercent()+'%</b><i class="mini-track"><u style="width:'+trainingPercent()+'%"></u></i><small>Осталось '+Math.max(1,Math.ceil((s.training.end-Date.now())/1000))+'с · открыть Студию</small></button>'}
function updateNavBadges(){let studio=s.training?'•':(s.models.some(m=>!m.live&&!m.archived)?'!':'');let research=techTree.some(t=>techStatus(t)==='available'&&s.research>=t.price&&s.money>=t.cost)?'!':'';let market=contractPool.some(c=>!s.contracts.includes(c.id)&&(!c.req||hasTech(c.req))&&s.models.some(m=>m.live&&m.type===c.type&&m.quality>=c.min))?'!':'';[['studio',studio],['research',research],['market',market]].forEach(([tab,badge])=>{let b=document.querySelector('#nav [data-tab="'+tab+'"]');if(!b)return;let old=b.querySelector('.nav-badge');if(old)old.remove();if(badge){let x=document.createElement('i');x.className='nav-badge';x.textContent=badge;b.appendChild(x)}})}
function tab(t){if(t==='studio'&&s.training)studioView='training';s.tab=t;checkTutorial();save();render();window.scrollTo(0,0)}
