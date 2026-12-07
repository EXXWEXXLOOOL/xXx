'use strict';
// Формулы экономики: доход, расходы, бонусы
function staffCount(role){return s.staff.filter(x=>x.role===role).length}
function payroll(){return s.staff.reduce((a,x)=>a+x.salary,0)}
function researchRate(){return (.018+(hasTech('selfplay')?.05:0)+staffCount('researcher')*.055+staffCount('data')*.025+(s.lab&&s.lab.eval?.025:0))*(1+(s.prestige?.upgrades?.research||0)*.1)*(1+(s.frontier?.academy||0)*.08)*(s.world?.policy==='research'?1.18:1)}
function qualityBonus(){return staffCount('researcher')*2+staffCount('data')*1.5+techQualityBonus()+(s.lab.augmentation?3:0)+(s.lab.regularization?3:0)+(s.lab.alignment?4:0)+(s.lab.distill?2:0)+(s.frontier?.foundation||0)*1.5+(s.datasets.clean||0)*.7+(s.datasets.domain||0)*1.2}
function operatingEfficiency(){return Math.min(.42,staffCount('ops')*.08+(s.cooling ? 0.22 : 0))}
function requestCostFactor(){return (hasTech('quant')?.8:1)*(hasTech('compiler')?.9:1)*(s.lab.cache?.82:1)*(s.lab.distill?.92:1)*(1-operatingEfficiency())*(1-(s.frontier?.safety||0)*.03)}
function modelDemand(m){let sizeFactor=Math.max(.7,Math.min(2.4,(m.compute||70)/70));return Math.max(0,Math.ceil(m.users/4*(m.type==='agent'?1.5:m.type==='image'?1.35:1)*sizeFactor))}
function incomeRate(){
 let revenue=0,cost=payroll()+s.servers*0.24*(hasTech('compiler')?.9:1)*(s.cooling ? 0.78 : 1)*(1-Math.min(.3,(s.infra.power||0)*.035+(s.infra.renewable||0)*.06))+(s.infra.sites||[]).reduce((a,id)=>a+((regions.find(r=>r.id===id)||{}).siteUpkeep||0),0)+(s.infra.cloud||0)*1.15+Object.keys(s.regions||{}).filter(id=>id!=='home'&&s.regions[id]).length*.18;
 s.models.forEach(m=>{if(m.live){revenue+=m.users*m.price/10000;cost+=m.users*m.typeCost/10000*requestCostFactor()}});
 if(hasTech('agi'))revenue*=1.15;
 revenue*=1+regionBonus('revenue');
 revenue*=1-Math.min(.24,regionBonus('tax')*(1-Math.min(.5,(s.infra.security||0)*.08)));
 revenue*=1+(s.prestige?.upgrades?.income||0)*.05+(s.frontier?.platform||0)*.04;if(s.world?.policy==='growth')revenue*=1.12;if(s.world?.policy==='safety')cost*=.9;return revenue-cost;
}
function valuation(){return Math.max(12000,s.money*1.2+s.rep*900+s.users*5+s.models.length*2200)}
function totalUsers(){return s.models.reduce((a,m)=>a+(m.live?m.users:0),0)}
function rankName(){return s.level<3?'СТАРТАП':s.level<6?'AI-ЛАБОРАТОРИЯ':s.level<10?'TECH-КОМПАНИЯ':'AI-КОРПОРАЦИЯ'}

// Бонусы от дерева технологий
function techQualityBonus(){return (hasTech('safety')?4:0)+(hasTech('datamix')?2:0)+(hasTech('federated')?2:0)+(hasTech('agi')?6:0)}
function techTypeBonus(type,architecture){
 let b=0;
 if(type==='chat')b+=(hasTech('rag')?8:0)+(hasTech('longctx')?4:0);
 if(type==='code')b+=(hasTech('longctx')?3:0)+(hasTech('agents')?4:0);
 if(type==='agent')b+=hasTech('agents')?6:0;
 if(type==='image')b+=hasTech('vision')?5:0;
 if(type==='voice')b+=hasTech('speech')?5:0;
 if(architecture==='multimodal'&&hasTech('multi'))b+=4;
 return b;
}

// Бонусы от открытых регионов: growth, revenue или userCap
function regionBonus(key){return regions.reduce((a,r)=>a+(s.regions&&s.regions[r.id]?r[key]||0:0),0)}
function userCap(){return Math.round(2000000*(1+regionBonus('userCap')))}
function regionalSites(){return (s.infra.sites||[]).length}
function siteCapacity(){return (s.infra.sites||[]).reduce((a,id)=>a+((regions.find(r=>r.id===id)||{}).siteCap||0),0)}
function infrastructureReliability(){return Math.min(98,92+(s.infra.security||0)*1.5+(s.infra.sites||[]).length*1.2)}
