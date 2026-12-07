'use strict';
// Регионы: открываются за деньги, требуют репутацию и иногда технологию.
// growth — прибавка к росту пользователей, revenue — прибавка к доходу, userCap — прибавка к лимиту пользователей модели
const regions=[
 {id:'home',name:'Россия и СНГ',icon:'🏢',cost:0,rep:0,growth:0,revenue:0,userCap:0,tax:0,siteCost:0,siteCap:0,siteUpkeep:0,desc:'Домашний рынок. Открыт с самого начала.'},
 {id:'latam',name:'Латинская Америка',icon:'🌎',cost:12000,rep:20,growth:.15,revenue:.05,userCap:.3,tax:.025,siteCost:14500,siteCap:180,siteUpkeep:.42,desc:'Быстрорастущий рынок с низкой конкуренцией.'},
 {id:'europe',name:'Европа',icon:'🌍',cost:18000,rep:25,req:'safety',growth:.2,revenue:.15,userCap:.4,tax:.065,siteCost:22000,siteCap:240,siteUpkeep:.72,desc:'Строгие законы об ИИ. Нужна технология AI Safety Lab.'},
 {id:'mena',name:'Ближний Восток',icon:'🌍',cost:22000,rep:30,req:'security',growth:.15,revenue:.2,userCap:.3,tax:.035,siteCost:25000,siteCap:260,siteUpkeep:.62,desc:'Крупные госконтракты. Нужна технология Adversarial testing.'},
 {id:'asia',name:'Азия',icon:'🌏',cost:26000,rep:35,req:'speech',growth:.4,revenue:.1,userCap:.8,tax:.045,siteCost:28500,siteCap:320,siteUpkeep:.78,desc:'Огромная аудитория. Нужна локализация голоса (Speech foundation).'},
 {id:'usa',name:'США',icon:'🌎',cost:30000,rep:40,growth:.3,revenue:.25,userCap:.6,tax:.055,siteCost:32000,siteCap:360,siteUpkeep:1.05,desc:'Самый богатый и конкурентный рынок ИИ.'}
];
