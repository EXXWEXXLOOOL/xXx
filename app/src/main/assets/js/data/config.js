'use strict';
// Игровые данные и стартовое состояние
const types={
 chat:{name:'Текстовая модель',icon:'💬',desc:'Диалоги, поиск, помощники',demand:1.0,base:1.0},
 image:{name:'Генератор изображений',icon:'🎨',desc:'Иллюстрации, дизайн, реклама',demand:1.5,base:1.35},
 voice:{name:'Голосовой ИИ',icon:'🎙️',desc:'Речь, транскрибация, ассистенты',demand:1.25,base:1.2},
 agent:{name:'AI-агент',icon:'🤖',desc:'Автоматизация рабочих процессов',demand:1.8,base:1.55},
 code:{name:'Кодовая модель',icon:'⌘',desc:'Программирование и анализ кода',demand:1.4,base:1.45}
};
const labUpgrades=[
 {id:'augmentation',name:'Data augmentation',cost:5200,rp:12,desc:'Расширение датасета и вариативность примеров',effect:'Качество обучения +3'},
 {id:'regularization',name:'Regularization suite',cost:6800,rp:16,desc:'Dropout, weight decay и ранняя остановка',effect:'Снижает риск переобучения, качество +3'},
 {id:'synthetic',name:'Synthetic data factory',cost:9200,rp:20,desc:'Генерация искусственных обучающих примеров',effect:'Открывает синтетические данные'},
 {id:'distill',name:'Knowledge distillation',cost:12500,rp:26,desc:'Перенос знаний большой модели в компактную',effect:'Качество +2 и дешевле эксплуатация'},
 {id:'alignment',name:'Human feedback lab',cost:15800,rp:32,desc:'Оценка ответов и preference alignment',effect:'Качество +4 и репутация'},
 {id:'moe',name:'Sparse expert routing',cost:22000,rp:42,desc:'Маршрутизация запросов между экспертами',effect:'Открывает архитектуру MoE'},
 {id:'eval',name:'Evaluation harness',cost:8400,rp:18,desc:'Автоматические тесты, регрессии и контроль качества',effect:'Больше research points'},
 {id:'cache',name:'Inference cache',cost:11500,rp:24,desc:'Кэширование повторяющихся запросов',effect:'Расходы на инференс −18%'}
];
const roles=[
 {id:'researcher',name:'ML-исследователь',icon:'🧑‍🔬',salary:2.4,price:1800,desc:'+2 к качеству моделей и больше research points'},
 {id:'data',name:'Инженер данных',icon:'🧹',salary:1.8,price:1300,desc:'Повышает качество датасетов и обучения'},
 {id:'ops',name:'MLOps-инженер',icon:'🛠️',salary:2.1,price:1600,desc:'Снижает эксплуатационные расходы и сбои'},
 {id:'sales',name:'Менеджер продаж',icon:'🤝',salary:1.7,price:1400,desc:'Ускоряет рост пользователей и контрактов'}
];
const infraUpgrades=[
 {id:'gpu',name:'GPU-узел A100',desc:'+140 CU вычислительной мощности',price:6500,cap:140,icon:'🖥️'},
 {id:'cluster',name:'AI-кластер H200',desc:'+420 CU и доступ к крупным моделям',price:22000,cap:420,icon:'⚡'},
 {id:'cooling',name:'Жидкостное охлаждение',desc:'Снижает эксплуатационные расходы серверов',price:4800,cap:0,icon:'❄️'},
 {id:'memory',name:'HBM memory pool',desc:'+180 CU и больше памяти для крупных моделей',price:9200,cap:180,icon:'▤'},
 {id:'network',name:'InfiniBand fabric',desc:'+90 CU и быстрая связь между узлами',price:11800,cap:90,icon:'⌁'},
 {id:'storage',name:'Data lake storage',desc:'Увеличивает хранилище датасетов',price:7600,cap:0,icon:'▥'},
 {id:'power',name:'Smart power grid',desc:'Оптимизация энергопотребления дата-центра',price:14500,cap:0,icon:'ϟ'},
 {id:'cloud',name:'Cloud burst capacity',desc:'+160 CU облачного резерва, обслуживание дороже собственного железа',price:11200,cap:160,icon:'☁'},
 {id:'renewable',name:'Возобновляемая энергия',desc:'Снижает расходы на электричество на 6% за уровень',price:19000,cap:0,icon:'♻'},
 {id:'security',name:'Security Operations Center',desc:'Защищает инфраструктуру и снижает риски региональных операций',price:16500,cap:0,icon:'◈'}
];
const contractPool=[
 {id:'c1',name:'Чат-помощник для интернет-магазина',type:'chat',min:50,reward:5200,users:0,desc:'Нужна стабильная текстовая модель с качеством от 50.'},
 {id:'c2',name:'Генератор рекламных изображений',type:'image',min:62,reward:8800,desc:'Создать визуальный AI-инструмент для маркетинга.'},
 {id:'c3',name:'Голосовой оператор поддержки',type:'voice',min:60,reward:9400,desc:'Автоматизация входящих звонков и консультаций.'},
 {id:'c4',name:'Агент для автоматизации бизнеса',type:'agent',min:68,reward:14500,desc:'Автономное выполнение цепочек бизнес-задач.'},
 {id:'c6',name:'Робот-ассистент для склада',type:'agent',min:74,reward:26000,req:'robotics',desc:'Агент управляет роботами-сборщиками. Нужна технология Embodied AI.'},
 {id:'c7',name:'Мультимодальный гид для музеев',type:'image',min:70,reward:21000,req:'robotics',desc:'Видит экспонаты и рассказывает о них. Нужна технология Embodied AI.'},
 {id:'c5',name:'Ассистент разработчика',type:'code',min:64,reward:11200,desc:'Помощник программистов с генерацией и анализом кода.'}
];
const marketSectors=[
 {id:'enterprise',name:'Корпоративный AI',type:'chat',cost:9000,min:58,boost:1.35,desc:'B2B-ассистенты, внутренние базы знаний и поддержка сотрудников.'},
 {id:'creative',name:'Креативная индустрия',type:'image',cost:12500,min:62,boost:1.4,desc:'Дизайн-студии, рекламные агентства и генерация контента.'},
 {id:'contact',name:'Голосовые сервисы',type:'voice',cost:14500,min:60,boost:1.42,desc:'Колл-центры, транскрибация и голосовые интерфейсы.'},
 {id:'automation',name:'Автоматизация бизнеса',type:'agent',cost:22000,min:68,boost:1.5,desc:'AI-операторы, интеграции и автономные рабочие процессы.'},
 {id:'developer',name:'Developer tools',type:'code',cost:18000,min:64,boost:1.45,desc:'Инструменты для разработчиков, ревью и генерация кода.'}
];
const defaultState={
 tab:'home',money:12000,rep:12,users:0,level:1,xp:0,research:0,models:[],staff:[],servers:1,capacity:140,used:0,dataQuality:58,tech:Object.fromEntries(techTree.map(t=>[t.id,false])),marketing:0,contracts:[],completed:0,marketSectors:{},lab:{augmentation:false,regularization:false,synthetic:false,distill:false,alignment:false,moe:false,eval:false,cache:false},datasets:{clean:0,domain:0,synthetic:0},infra:{memory:0,network:0,storage:0,power:0,cloud:0,renewable:0,security:0,sites:[]},events:[],rivals:[{name:'NexaMind',users:18500,growth:1.05,quality:76},{name:'AstraCore',users:12800,growth:.82,quality:69},{name:'DeepCircuit',users:8400,growth:.64,quality:63},{name:'Lumen AI',users:5200,growth:.48,quality:58}],news:[],training:null,last:Date.now(),lastNews:Date.now(),modelSeq:1,cooling:false,saveVersion:8,world:{active:null,nextAt:Date.now()+90000,lastTournament:0,wins:0,experiments:0,policy:'balanced',trust:0},frontier:{foundation:0,compute:0,platform:0,safety:0,academy:0},prestige:{count:0,points:0,totalLevels:0,upgrades:{capital:0,training:0,research:0,income:0,offline:0}},
 stats:{earned:0,trained:0,released:0,bestQuality:0,hired:0,techs:0,marketing:0,upgrades:0,benchmarks:0,finetunes:0,regions:0,peakUsers:0,playTime:0,startedAt:0},
 achievements:[],regions:{home:true},tutorial:{step:0,done:false}
};
