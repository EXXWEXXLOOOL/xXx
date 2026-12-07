'use strict';
// Звуки (синтез через Web Audio, без файлов) и вибрация

let audioCtx=null;
function audio(){
 if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;audioCtx=new AC()}
 if(audioCtx.state==='suspended')audioCtx.resume();
 return audioCtx;
}
// Каждый звук — список нот: [частота Гц, задержка сек, длительность сек, форма волны, громкость]
const sounds={
 tap:[[880,0,.035,'sine',.18]],
 success:[[523,0,.12,'triangle',.5],[659,.09,.12,'triangle',.5],[784,.18,.2,'triangle',.55]],
 coin:[[988,0,.07,'square',.22],[1319,.07,.16,'square',.22]],
 level:[[523,0,.1,'triangle',.5],[659,.1,.1,'triangle',.5],[784,.2,.1,'triangle',.5],[1047,.3,.35,'triangle',.6]],
 achievement:[[784,0,.1,'sine',.5],[1175,.1,.12,'sine',.5],[1568,.22,.3,'sine',.45],[2093,.34,.25,'sine',.25]],
 tech:[[440,0,.12,'sawtooth',.18],[660,.1,.12,'sawtooth',.18],[880,.2,.25,'sine',.4]],
 error:[[196,0,.12,'square',.25],[147,.1,.18,'square',.25]],
 train:[[330,0,.08,'triangle',.4],[494,.08,.14,'triangle',.4]]
};
function playSound(name){
 if(!settings.sound||!sounds[name])return;
 if(name==='tap'&&!settings.tapSound)return;
 const ctx=audio();if(!ctx)return;
 const t0=ctx.currentTime,master=settings.volume*.35;
 sounds[name].forEach(([f,delay,dur,wave,vol])=>{
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=wave;o.frequency.value=f;
  g.gain.setValueAtTime(0,t0+delay);
  g.gain.linearRampToValueAtTime(vol*master,t0+delay+.01);
  g.gain.exponentialRampToValueAtTime(.0001,t0+delay+dur);
  o.connect(g).connect(ctx.destination);o.start(t0+delay);o.stop(t0+delay+dur+.02);
 });
}
const vibrations={tap:[10],success:[30],coin:[20],level:[60,40,60,40,120],achievement:[40,60,40,60,80],tech:[25,40,25],error:[90],train:[20]};
function vibrate(name){
 if(!settings.vibration)return;
 const p=vibrations[name]||[20];
 try{
  if(window.AndroidBridge&&AndroidBridge.vibrate)AndroidBridge.vibrate(p.join(','));
  else if(navigator.vibrate)navigator.vibrate(p);
 }catch(e){}
}
function feedback(name){playSound(name);vibrate(name)}
