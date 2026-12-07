'use strict';
// Обучение, выпуск и дообучение моделей
function lossBars(history){let a=(history||[]).slice(-28);if(!a.length)a=[1];let max=Math.max(...a,1);return '<div class="loss-bars">'+a.map(v=>'<i style="height:'+Math.max(8,Math.round((v/(max||1))*100))+'%"></i>').join('')+'</div>'}
function trainingHint(t){if(t.overfit>24)return '⚠️ Переобучение: модель запоминает тренировочные данные. Попробуй снизить learning rate.';if(t.lr===0.01)return '⚡ Высокий learning rate ускоряет обучение, но может сделать его нестабильным.';if(t.optimizer==='Adam')return '✓ Adam адаптирует шаг обучения и обычно даёт стабильный результат.';if(t.optimizer==='SGD')return 'SGD прост, но сходится медленнее. Экспериментируй с настройками.';return 'Параметры применяются на лету. Следи за разницей train loss и validation loss.'}
function advanceTraining(now){let t=s.training;if(!t)return;let effectiveNow=Math.min(now,t.end||now),dt=Math.max(0,(effectiveNow-(t.lastStep||t.start||effectiveNow))/1000);t.lastStep=effectiveNow;if(dt<=0)return;let opt={SGD:.72,Momentum:.9,RMSProp:1.02,Adam:1.15}[t.optimizer||'Adam'],lr=t.lr||.001,rate=opt*(lr===.0001?.52:lr===.01?1.38:1),progress=Math.min(1,(now-t.start)/t.duration),target=.13+(t.dataset==='premium'?.04:t.dataset==='curated'?.08:.13),decay=Math.exp(-rate*dt*(.55+progress*.9));t.steps+=Math.max(1,Math.round(dt*(t.size==='large'?95:t.size==='medium'?145:210)*rate));t.loss=Math.max(target,t.loss*decay+target*(1-decay));let noise=lr===.01?Math.abs(Math.sin(t.steps/17))*.055:Math.abs(Math.sin(t.steps/29))*.009;t.loss=Math.max(target,t.loss+noise*.08);t.overfit=Math.max(0,(progress-.58)*100*(t.dataset==='basic'?1.25:t.dataset==='curated'?.75:.38));t.valLoss=t.loss+(.025+t.overfit*.002)+(lr===.01?.035:0);t.accuracy=Math.min(98,Math.max(5,100-(t.valLoss*54)+Math.min(5,t.steps/1500)));if(!t.history)t.history=[];if(t.history.length===0||now-(t.historyAt||0)>2500){t.history.push(t.loss);if(t.history.length>36)t.history.shift();t.historyAt=now}}
function trainingPercent(){if(!s.training)return 0;return Math.min(99,Math.max(0,100-(s.training.end-Date.now())/s.training.duration*100))}
function buyLab(id){let x=labUpgrades.find(z=>z.id===id);if(!x||s.lab[id]||s.money<x.cost||s.research<x.rp)return;s.money-=x.cost;s.research-=x.rp;s.lab[id]=true;if(id==='alignment')s.rep=Math.min(100,s.rep+5);addNews('🔬','Открыта лабораторная технология: '+x.name+'.');save();render();toast('Лабораторная технология открыта');}
function buyDataset(id){let x={clean:{cost:2600,rp:4},domain:{cost:5200,rp:8},synthetic:{cost:7400,rp:12}}[id];if(!x||s.money<x.cost||s.research<x.rp)return;s.money-=x.cost;s.research-=x.rp;s.datasets[id]=(s.datasets[id]||0)+1;s.dataQuality=Math.min(100,s.dataQuality+(id==='clean'?2:id==='domain'?3:2));addNews('▤','Корпус данных улучшен: '+id+'.');save();render();toast('Качество данных улучшено');}
function runBenchmark(id){let m=s.models.find(x=>x.id===Number(id));let free=s.capacity-s.models.filter(x=>x.live).reduce((a,x)=>a+modelDemand(x),0);if(!m||s.money<850||s.research<1){toast('Нужно $850 и 1 RP для тестового прогона');return;}if(free<Math.max(10,Math.round((m.compute||70)*.12))){toast('Не хватает свободных CU для benchmark');return;}s.money-=850;s.research-=1;m.benchmarks=(m.benchmarks||0)+1;emit('benchmark');let gain=Math.max(0,Math.min(2,Math.floor((100-m.quality)/22)))+(hasTech('autoeval')?2:0);m.quality=Math.min(99,m.quality+gain);s.xp+=180;addNews('✓','Benchmark завершён для '+m.name+': качество '+m.quality+'/100.');checkLevel();save();render();toast('Тесты завершены · +'+gain+' к качеству');}
function fineTune(id){let m=s.models.find(x=>x.id===Number(id));let free=s.capacity-s.models.filter(x=>x.live).reduce((a,x)=>a+modelDemand(x),0);if(!m)return;let cost=Math.round(2200+m.quality*55);if(s.money<cost||s.research<5){toast('Дообучение требует денег и 5 RP');return;}if(free<Math.max(20,Math.round((m.compute||70)*.3))){toast('Не хватает свободных CU для дообучения');return;}s.money-=cost;s.research-=5;m.quality=Math.min(99,m.quality+Math.max(1,Math.round((100-m.quality)*.12)+(s.lab.alignment?2:0)));m.version=(m.version||1)+1;emit('finetune');m.compute=Math.min(Math.round((m.baseCompute||(m.baseCompute=m.compute))*1.6),Math.round(m.compute*1.08));if(m.live)m.price=Math.round(m.price*1.04);s.xp+=450;addNews('↗','Выпущена новая версия '+m.name+' v'+m.version+'.');checkLevel();save();render();toast('Модель дообучена · версия '+m.version);}
function trainingOptionLockReason(key,value){
 if(key==='architecture'){if(value==='moe'&&!s.lab.moe)return 'нужна Sparse expert routing';if(value==='retrieval'&&!hasTech('rag'))return 'нужна технология RAG';if(value==='multimodal'&&!hasTech('multi'))return 'нужна технология мультимодального обучения';if(value==='diffusion'&&!hasTech('vision'))return 'нужна Computer Vision'}
 if(key==='dataprep'&&value==='synthetic'&&!s.lab.synthetic)return 'нужна Synthetic data factory';
 if(key==='objective'&&value==='preference'&&!s.lab.alignment)return 'нужна Human feedback lab';
 return '';
}
function trainingQuote(o){
 let costs={small:1800,medium:4200,large:9800},times={small:45000,medium:85000,large:140000},compute={small:70,medium:130,large:240};
 let dataCost={basic:0,curated:1200,premium:3800},prepCost={raw:0,dedup:650,balanced:1100,synthetic:1800},archCost={transformer:0,recurrent:450,diffusion:1800,moe:2600,retrieval:950,multimodal:3200},objectiveCost={pretrain:0,instruction:900,preference:1600,efficient:700};
 let archNeed={transformer:1,recurrent:.85,diffusion:1.35,moe:1.5,retrieval:1.08,multimodal:1.65};
 let reason=trainingOptionLockReason('architecture',o.architecture)||trainingOptionLockReason('dataprep',o.dataprep)||trainingOptionLockReason('objective',o.objective);
 let need=Math.round(compute[o.size]*archNeed[o.architecture]*(o.objective==='efficient'?.78:1)*(hasTech('dist')?.8:1));
 let cost=Math.round((costs[o.size]+dataCost[o.dataset]+prepCost[o.dataprep]+archCost[o.architecture]+objectiveCost[o.objective])*(hasTech('quant')?.96:1)*(s.lab.distill?.96:1));
 let duration=Math.max(12000,Math.round(times[o.size]*(o.architecture==='moe'?1.18:o.architecture==='diffusion'?1.25:1)*(o.objective==='efficient'?.72:o.objective==='preference'?1.15:1)*(1-(s.prestige?.upgrades?.training||0)*.05)*(1-(s.frontier?.foundation||0)*.025)));
 return {cost,need,duration,reason};
}
function updateTrainingEstimate(){
 let el=$('trainestimate');if(!el)return;
 let o={size:$('modelsize')?.value||'small',dataset:$('dataset')?.value||'basic',architecture:$('architecture')?.value||'transformer',objective:$('objective')?.value||'pretrain',dataprep:$('dataprep')?.value||'raw'};
 let q=trainingQuote(o),free=s.capacity-s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0);
 el.textContent='Точная оценка: '+fmt(q.cost)+' · '+Math.round(q.duration/1000)+' сек. · '+q.need+' CU · свободно '+Math.floor(free)+' CU'+(q.reason?' · Заблокировано: '+q.reason:free<q.need?' · Не хватает '+(q.need-free)+' CU':'');
}
function startTraining(){
 if(s.training){toast('Дождись завершения текущего обучения');return}
 let name=($('modelname').value||'Nova Model '+s.modelSeq).trim().slice(0,28);
 let type=document.querySelector('input[name="modeltype"]:checked').value;
 let size=$('modelsize').value,dataset=$('dataset').value,architecture=$('architecture').value,objective=$('objective').value,dataprep=$('dataprep').value;
 let quote=trainingQuote({size,dataset,architecture,objective,dataprep});
 if(quote.reason){toast('Эта опция заблокирована: '+quote.reason);return}
 let costs={small:1800,medium:4200,large:9800},times={small:45000,medium:85000,large:140000},compute={small:70,medium:130,large:240};
 let dataCost={basic:0,curated:1200,premium:3800},quality={basic:55,curated:72,premium:88};
 let need=quote.need,cost=quote.cost,duration=quote.duration;
 if(s.money<cost){toast('Не хватает денег на обучение: нужно '+fmt(cost));return}
 if(s.capacity-s.models.filter(m=>m.live).reduce((a,m)=>a+modelDemand(m),0)<need){toast('Не хватает свободных вычислительных мощностей. Улучши серверы.');tab('compute');return}
 let duration=Math.max(12000,Math.round(times[size]*(architecture==='moe'?1.18:architecture==='diffusion'?1.25:1)*(objective==='efficient'?.72:objective==='preference'?1.15:1)*(1-(s.prestige?.upgrades?.training||0)*.05)*(1-(s.frontier?.foundation||0)*.025)));
 s.money-=cost;s.training={name,type,size,dataset,architecture,objective,dataprep,cost,need,quality:quality[dataset]+Math.round((s.dataQuality-58)*.12)+(s.datasets.clean||0)*.7+(s.datasets.domain||0)*1.2+(s.datasets.synthetic||0)*.8+(dataprep==='dedup'?3:dataprep==='balanced'?4:dataprep==='synthetic'?5:0),duration,start:Date.now(),end:Date.now()+duration,lr:0.001,optimizer:'Adam',steps:0,loss:1.25,valLoss:1.32,accuracy:8,history:[1.25],overfit:0,lastStep:Date.now()};addNews('🧠','Началось обучение модели '+name+'. Подбери параметры прямо в Training Lab.');save();render();toast('Обучение запущено');
 emit('train_start');
}
function finishTraining(){
 if(!s.training)return;
 let t=s.training,bonus=qualityBonus()+techTypeBonus(t.type,t.architecture)+(s.lab.eval?1:0),optBonus={SGD:0,Momentum:2,RMSProp:3,Adam:5}[t.optimizer||'SGD'],lrPenalty=t.lr===0.01?Math.max(0,7-(t.steps||0)/120):t.lr===0.0001?2:0,overfitPenalty=Math.min(14,(t.overfit||0)*.22),score=Math.max(25,Math.min(99,Math.round((t.quality||55)+bonus+(t.size==='medium'?5:t.size==='large'?9:0)+(t.architecture==='moe'?4:t.architecture==='multimodal'?5:t.architecture==='retrieval'?4:0)+(t.objective==='instruction'?3:t.objective==='preference'?5:t.objective==='efficient'?2:0)+optBonus+Math.min(8,(t.accuracy||0)/13)-lrPenalty-overfitPenalty)));
 let typeCost={chat:.42,image:.58,voice:.5,agent:.72,code:.6};
 s.models.push({id:s.modelSeq++,name:t.name,type:t.type,size:t.size,architecture:t.architecture||'transformer',objective:t.objective||'pretrain',version:1,benchmarks:0,quality:score,overfit:Math.round(t.overfit||0),users:0,price:Math.round((1.1+score/65)*types[t.type].base*100),compute:t.need,live:false,typeCost:typeCost[t.type]});
 s.training=null;s.rep=Math.min(100,s.rep+2);s.research+=8;s.xp+=1100;
 emit('trained',{quality:score});addNews('🎓','Модель '+t.name+' обучена. Качество: '+score+'/100.');checkLevel();save();render();toast('Модель готова! Проверь результаты и выпусти её.');
}
function release(id){
 let m=s.models.find(x=>x.id===Number(id));if(!m||m.live||m.archived||m.openSource)return;
 m.live=true;m.openSource=false;m.pricing=m.pricing||'standard';m.price=priceForStrategy(m,m.pricing);emit('released');m.users=120+Math.round(m.quality*3.2);s.rep=Math.min(100,s.rep+4);s.research+=5;s.xp+=900;checkLevel();addNews('🚀','Модель '+m.name+' опубликована и вышла на рынок.');save();render();toast('Релиз состоялся! Первые пользователи уже здесь.');
}
function priceForStrategy(m,strategy){let base=Math.round((1.1+(m.quality||50)/65)*types[m.type].base*100);return Math.round(base*({dump:.62,standard:1,premium:1.55}[strategy]||1))}
function setModelPricing(id,strategy){let m=s.models.find(x=>x.id===Number(id));if(!m||!m.live||!['dump','standard','premium'].includes(strategy))return;m.pricing=strategy;m.price=priceForStrategy(m,strategy);save();render();toast('Тариф обновлён')}
function retireModel(id,openSource){let m=s.models.find(x=>x.id===Number(id));if(!m||!m.live)return;m.live=false;m.users=0;m.archived=!openSource;m.openSource=!!openSource;if(openSource){m.price=0;s.rep=Math.min(100,s.rep+Math.max(2,Math.round(m.quality/18)));s.xp+=Math.round(250+m.quality*8);checkLevel();addNews('🌐','Модель '+m.name+' опубликована как Open Source. CU освобождены, репутация выросла.')}else addNews('⏸️','Модель '+m.name+' снята с продакшена. CU освобождены.');save();render();toast(openSource?'Модель открыта для сообщества':'Модель снята с продакшена')}
function playground(id){let m=s.models.find(x=>x.id===Number(id));if(!m)return;let input=$('play-'+id),out=$('playout-'+id);if(!input||!out)return;let q=input.value.trim();if(!q){toast('Введи тестовый запрос');return}let quality=m.quality-(m.overfit||0)*.18,templates=quality>=82?['Понял задачу. Предлагаю следующий план: ','Вот структурированный ответ: ','Я проверил основные условия. Рекомендация: ']:quality>=60?['Вероятный вариант решения: ','Можно попробовать такой подход: ','По имеющимся данным похоже, что ']:['Возможно, это так, хотя данных недостаточно: ','Предположительный ответ (нужна проверка): ','Не уверен в деталях, но вероятно: '];let tail=m.overfit>20?' [артефакт переобучения: модель чрезмерно уверена в частных деталях]':quality<55?' [низкая уверенность: возможна галлюцинация]':'';out.textContent=templates[Math.abs(hashText(q))%templates.length]+q.slice(0,120)+'.'+tail;out.dataset.quality=quality.toFixed(0)}
function hashText(v){let h=0;for(let i=0;i<v.length;i++)h=(h*31+v.charCodeAt(i))|0;return Math.abs(h)}
