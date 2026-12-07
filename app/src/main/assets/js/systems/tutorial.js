'use strict';
// Обучение для новичков: шаги проверяются после каждого события и раз в секунду
const tutorialSteps=[
 {title:'Добро пожаловать',text:'Ты основал AI-стартап. Открой вкладку AI Studio, чтобы создать первую модель.',tab:'studio',done:()=>s.tab==='studio'},
 {title:'Первое обучение',text:'Выбери тип модели и нажми «Начать обучение». Для старта хватит маленькой модели и базового датасета.',tab:'studio',done:()=>!!s.training||s.models.length>0},
 {title:'Следи за обучением',text:'Loss должен падать. Можно менять learning rate прямо во время обучения. Дождись окончания.',tab:'studio',done:()=>s.models.length>0},
 {title:'Релиз',text:'Модель готова. Нажми «Выпустить», чтобы она начала приносить деньги и пользователей.',tab:'studio',done:()=>s.models.some(m=>m.live)},
 {title:'Команда',text:'Открой вкладку «Команда» и найми первого специалиста. ML-исследователь повышает качество моделей.',tab:'team',done:()=>s.staff.length>0},
 {title:'Наука',text:'Очки науки (RP) копятся сами. Во вкладке «Наука» изучи первую технологию из любой ветки.',tab:'research',done:()=>s.stats.techs>0||techTree.some(t=>hasTech(t.id))},
 {title:'Рынок и регионы',text:'Во вкладке «Рынок» есть контракты, отрасли и регионы. Загляни туда, чтобы понять, куда расти дальше.',tab:'market',done:()=>s.tab==='market'}
];
const TUTORIAL_REWARD=3000;

function tutorialActive(){return settings.tutorial&&!s.tutorial.done&&s.tutorial.step<tutorialSteps.length}
function checkTutorial(){
 if(!tutorialActive())return;
 let moved=false;
 while(s.tutorial.step<tutorialSteps.length&&tutorialSteps[s.tutorial.step].done()){s.tutorial.step++;moved=true}
 if(!moved)return;
 if(s.tutorial.step>=tutorialSteps.length){
  s.tutorial.done=true;s.money+=TUTORIAL_REWARD;feedback('achievement');
  addNews('🎓','Обучение пройдено. Бонус '+fmt(TUTORIAL_REWARD)+'.');toast('Обучение пройдено · +'+fmt(TUTORIAL_REWARD));
 }else feedback('tap');
 updateTutorialUI();
}
function skipTutorial(){s.tutorial.done=true;save();render()}
function restartTutorial(){s.tutorial={step:0,done:false};setSetting('tutorial',true);save();tab('home')}

function tutorialCard(){
 if(!tutorialActive())return '';
 let st=tutorialSteps[s.tutorial.step],n=s.tutorial.step+1,total=tutorialSteps.length;
 let go=s.tab!==st.tab?'<button class="btn small" data-action="tutgo" data-id="'+st.tab+'">Перейти</button>':'';
 return '<section class="panel tut" id="tutorial"><div class="row"><span class="tag">ОБУЧЕНИЕ · ШАГ '+n+' / '+total+'</span><button class="tut-skip" data-action="tutskip">Пропустить</button></div>'+
  '<h3>💡 '+st.title+'</h3><p>'+st.text+'</p>'+progress((n-1)/total*100)+go+'</section>';
}
// Подсвечивает нужную вкладку в нижнем меню
function updateTutorialUI(){
 let target=tutorialActive()?tutorialSteps[s.tutorial.step].tab:null;
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('tut-target',b.dataset.tab===target&&s.tab!==target));
 let el=$('tutorial');
 if(el){let html=tutorialCard();if(!html)el.remove();else{let tmp=document.createElement('div');tmp.innerHTML=iconize(html);el.replaceWith(tmp.firstChild)}}
}
