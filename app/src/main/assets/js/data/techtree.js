'use strict';
// Дерево технологий: ветки, уровни, зависимости и реальные эффекты.
// req — список технологий, которые нужно изучить раньше.
// Эффекты считаются в economy.js через techTypeBonus(), techQualityBonus() и т.п.

const techBranches = [
  {id:'language', name:'Языковые модели', icon:'📚', color:'var(--cyan)'},
  {id:'efficiency', name:'Эффективность', icon:'⚡', color:'var(--green)'},
  {id:'safety', name:'Безопасность', icon:'🛡️', color:'var(--gold)'},
  {id:'multimodal', name:'Мультимодальность', icon:'🎨', color:'var(--purple)'},
  {id:'data', name:'Данные', icon:'🧪', color:'var(--red)'}
];

const techTree = [
  // Языковые модели
  {id:'rag', branch:'language', tier:1, req:[], price:20, icon:'📚', name:'RAG и базы знаний',
    desc:'Модель ищет ответы в базе знаний.', effect:'Текстовые модели +8 к качеству'},
  {id:'longctx', branch:'language', tier:2, req:['rag'], price:52, icon:'📖', name:'Long context systems',
    desc:'Работа с длинными документами.', effect:'Текстовые модели +4, кодовые +3'},
  {id:'agents', branch:'language', tier:3, req:['longctx'], price:48, icon:'🤖', name:'Agent orchestration',
    desc:'Планирование и вызов инструментов.', effect:'AI-агенты +6, кодовые +4'},

  // Эффективность
  {id:'quant', branch:'efficiency', tier:1, req:[], price:28, icon:'🧊', name:'Квантизация моделей',
    desc:'Модели занимают меньше памяти.', effect:'Расходы на запросы −20%'},
  {id:'dist', branch:'efficiency', tier:2, req:['quant'], price:60, icon:'🌐', name:'Распределённое обучение',
    desc:'Обучение на нескольких узлах сразу.', effect:'Мощность для обучения −20%'},
  {id:'compiler', branch:'efficiency', tier:3, req:['dist'], price:85, icon:'🛠️', name:'Inference compiler',
    desc:'Компиляция моделей под конкретные GPU.', effect:'Расходы на запросы ещё −10%, серверы −10%'},

  // Безопасность
  {id:'safety', branch:'safety', tier:1, req:[], price:32, icon:'🛡️', name:'AI Safety Lab',
    desc:'Проверки безопасности и доверия.', effect:'Репутация +4, качество всех моделей +4'},
  {id:'security', branch:'safety', tier:2, req:['safety'], price:42, icon:'🛡️', name:'Adversarial testing',
    desc:'Проверки на атаки и устойчивость.', effect:'Репутация +4'},
  {id:'autoeval', branch:'safety', tier:3, req:['security'], price:64, icon:'🔬', name:'Automated red teaming',
    desc:'Автоматическое тестирование качества.', effect:'Бенчмарк даёт +2 к качеству, репутация растёт сама'},

  // Мультимодальность
  {id:'vision', branch:'multimodal', tier:1, req:[], price:38, icon:'🎨', name:'Computer Vision',
    desc:'Распознавание объектов и сцен.', effect:'Генераторы изображений +5'},
  {id:'speech', branch:'multimodal', tier:1, req:[], price:34, icon:'🎙️', name:'Speech foundation',
    desc:'Распознавание и синтез речи.', effect:'Голосовые модели +5'},
  {id:'multi', branch:'multimodal', tier:2, req:['vision','speech'], price:45, icon:'✨', name:'Мультимодальное обучение',
    desc:'Связывает текст, изображения и голос.', effect:'Мультимодальная архитектура +4'},
  {id:'robotics', branch:'multimodal', tier:3, req:['multi','agents'], price:72, icon:'🤖', name:'Embodied AI',
    desc:'Модели, которые действуют в реальном мире.', effect:'Открывает 2 продвинутых контракта'},

  // Данные
  {id:'datamix', branch:'data', tier:1, req:[], price:24, icon:'🧪', name:'Data mixture tuning',
    desc:'Подбор пропорций источников данных.', effect:'Качество всех моделей +2'},
  {id:'federated', branch:'data', tier:2, req:['datamix'], price:56, icon:'🌐', name:'Federated learning',
    desc:'Обучение без централизации данных.', effect:'Качество данных +4, все модели +2'},
  {id:'selfplay', branch:'data', tier:3, req:['federated'], price:80, icon:'🧠', name:'Self-improvement loop',
    desc:'Модели генерируют задачи для себя.', effect:'Скорость науки +0.05 RP/сек'},

  // Финал: нужны все технологии 3-го уровня
  {id:'agi', branch:'final', tier:4, req:['agents','compiler','autoeval','robotics','selfplay'], price:220, icon:'🏆', name:'AGI Prototype',
    desc:'Вершина дерева. Твоя компания создала общий ИИ.', effect:'Качество всех моделей +6, доход +15%'}
];

function techById(id){return techTree.find(t=>t.id===id)}
function hasTech(id){return !!(s.tech&&s.tech[id])}
function techMissing(t){return t.req.filter(r=>!hasTech(r))}
// locked — не хватает зависимостей, available — можно изучать, done — изучено
function techStatus(t){return hasTech(t.id)?'done':techMissing(t).length?'locked':'available'}
