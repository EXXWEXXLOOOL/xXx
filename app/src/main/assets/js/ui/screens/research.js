'use strict';
// Экран «Наука»: дерево технологий по веткам

function techNode(t){
 let st=techStatus(t),miss=techMissing(t);
 let btn=st==='done'?'<button class="btn small good" disabled>Изучено</button>'
  :st==='locked'?'<button class="btn small" disabled>Закрыто</button>'
  :'<button class="btn small" data-action="tech" data-id="'+t.id+'" '+(s.research<t.price?'disabled':'')+'>Изучить · '+t.price+' RP</button>';
 let need=st==='locked'?'<small class="tt-need">Нужно: '+miss.map(r=>techById(r).name).join(', ')+'</small>':'';
 return '<div class="tt-node '+st+'"><div class="tt-head"><div class="modelicon">'+t.icon+'</div><div class="model-info"><b>'+t.name+'</b><small>'+t.desc+'</small></div></div>'+
  '<small class="cyan">'+t.effect+'</small>'+need+btn+'</div>';
}

function techBranchCard(b){
 let items=techTree.filter(t=>t.branch===b.id),done=items.filter(t=>hasTech(t.id)).length;
 let tiers=[...new Set(items.map(t=>t.tier))].sort();
 let body=tiers.map((tier,i)=>(i?'<div class="tt-link"></div>':'')+'<div class="tt-tier"><span class="tt-label">Уровень '+tier+'</span><div class="tt-row">'+items.filter(t=>t.tier===tier).map(techNode).join('')+'</div></div>').join('');
 return '<section class="panel tt-branch" style="--branch:'+b.color+'"><div class="row"><h3>'+b.icon+' '+b.name+'</h3><b class="muted">'+done+' / '+items.length+'</b></div>'+progress(done/items.length*100)+body+'</section>';
}

function research(){
 let total=techTree.length,done=techTree.filter(t=>hasTech(t.id)).length,agi=techById('agi');
 let checklist=agi.req.map(r=>'<div class="row"><span>'+techById(r).name+'</span><b class="'+(hasTech(r)?'green':'muted')+'">'+(hasTech(r)?'✓':'—')+'</b></div>').join('');
 return head('Research Lab','Открывай технологии по веткам: каждая следующая требует предыдущую')+
 '<div class="hero"><span class="tag">R&D DEPARTMENT</span><h2>Дерево технологий</h2><p>Пять веток развития. Чтобы открыть технологию, сначала изучи те, от которых она зависит. Все технологии 3-го уровня ведут к AGI.</p><div class="big">'+s.research.toFixed(1)+' RP</div><div class="tiny">Скорость '+researchRate().toFixed(2)+' RP/сек · изучено '+done+' из '+total+'</div>'+progress(done/total*100)+'</div>'+
 techBranches.map(techBranchCard).join('')+
 '<section class="panel tt-branch tt-final" style="--branch:var(--gold)"><h3>🏆 Финал</h3>'+techNode(agi)+'<div class="tiny" style="margin:10px 0 4px">Для AGI нужны:</div>'+checklist+'</section>';
}
