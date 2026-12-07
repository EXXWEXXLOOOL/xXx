'use strict';
// Достижения: goal(s) возвращает [текущее значение, цель]. reward — деньги, rp — очки науки
const achievements=[
 {id:'first_model',icon:'🧠',name:'Первые веса',desc:'Обучи первую модель',goal:s=>[s.stats.trained,1],reward:1000},
 {id:'first_release',icon:'🚀',name:'Запуск',desc:'Выпусти модель на рынок',goal:s=>[s.stats.released,1],reward:1000},
 {id:'models5',icon:'🧠',name:'Портфель моделей',desc:'Обучи 5 моделей',goal:s=>[s.stats.trained,5],reward:5000},
 {id:'models15',icon:'🧠',name:'Фабрика моделей',desc:'Обучи 15 моделей',goal:s=>[s.stats.trained,15],reward:20000,rp:20},
 {id:'q80',icon:'📈',name:'Высокое качество',desc:'Получи модель с качеством 80+',goal:s=>[s.stats.bestQuality,80],reward:4000},
 {id:'q95',icon:'✨',name:'Почти идеал',desc:'Получи модель с качеством 95+',goal:s=>[s.stats.bestQuality,95],reward:15000,rp:15},
 {id:'users10k',icon:'👥',name:'Своя аудитория',desc:'10 000 пользователей одновременно',goal:s=>[s.stats.peakUsers,1e4],reward:3000},
 {id:'users100k',icon:'👥',name:'Популярный сервис',desc:'100 000 пользователей',goal:s=>[s.stats.peakUsers,1e5],reward:12000},
 {id:'users1m',icon:'🌐',name:'Миллион',desc:'1 000 000 пользователей',goal:s=>[s.stats.peakUsers,1e6],reward:50000,rp:30},
 {id:'hire1',icon:'🤝',name:'Не один',desc:'Найми первого сотрудника',goal:s=>[s.stats.hired,1],reward:800},
 {id:'team10',icon:'👥',name:'Команда мечты',desc:'10 сотрудников в штате',goal:s=>[s.staff.length,10],reward:8000},
 {id:'tech1',icon:'🔬',name:'Первое открытие',desc:'Изучи технологию',goal:s=>[s.stats.techs,1],reward:1000},
 {id:'branch',icon:'🔬',name:'Специалист',desc:'Полностью изучи одну ветку',goal:s=>[techBranches.some(b=>techTree.filter(t=>t.branch===b.id).every(t=>hasTech(t.id)))?1:0,1],reward:6000},
 {id:'agi',icon:'🏆',name:'Создатель AGI',desc:'Изучи AGI Prototype',goal:s=>[hasTech('agi')?1:0,1],reward:100000},
 {id:'contract1',icon:'🤝',name:'Первый клиент',desc:'Выполни контракт',goal:s=>[s.completed,1],reward:1500},
 {id:'contract5',icon:'🤝',name:'Надёжный подрядчик',desc:'Выполни 5 контрактов',goal:s=>[s.completed,5],reward:10000},
 {id:'region1',icon:'🌍',name:'За границей',desc:'Выйди в новый регион',goal:s=>[s.stats.regions,1],reward:4000},
 {id:'world',icon:'🌐',name:'Весь мир',desc:'Открой все регионы',goal:s=>[s.stats.regions,regions.length-1],reward:60000,rp:40},
 {id:'earn100k',icon:'📈',name:'Первые $100K',desc:'Заработай $100 000 за всё время',goal:s=>[s.stats.earned,1e5],reward:5000},
 {id:'earn1m',icon:'📈',name:'Миллионер',desc:'Заработай $1 000 000 за всё время',goal:s=>[s.stats.earned,1e6],reward:40000},
 {id:'level5',icon:'⭐',name:'Растущая компания',desc:'Достигни 5 уровня',goal:s=>[s.level,5],reward:5000},
 {id:'level10',icon:'⭐',name:'Корпорация',desc:'Достигни 10 уровня',goal:s=>[s.level,10],reward:25000},
 {id:'leader',icon:'🏆',name:'Лидер рынка',desc:'Обгони всех конкурентов по пользователям',goal:s=>[totalUsers()>Math.max(...(s.rivals||[]).map(r=>r.users),0)?1:0,1],reward:30000},
 {id:'marathon',icon:'🌙',name:'Марафон',desc:'Проведи в игре 1 час',goal:s=>[Math.floor(s.stats.playTime/60),60],reward:5000}
];
