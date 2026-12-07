'use strict';
// Экран «Настройки»
function toggle(key,label,hint){
 return '<label class="setting"><div><b>'+label+'</b><small>'+hint+'</small></div><input type="checkbox" class="switch" data-setting="'+key+'" '+(settings[key]?'checked':'')+'></label>';
}
function settingsScreen(){
 return head('Настройки','Звук, вибрация, обучение и сохранения')+
  card('🔊 Звук',toggle('sound','Звуковые эффекты','Звуки при релизе, достижениях и уровнях')+toggle('tapSound','Звук нажатий','Короткий щелчок на каждую кнопку')+
   '<label class="setting"><div><b>Громкость</b><small id="volval">'+Math.round(settings.volume*100)+'%</small></div><input type="range" min="0" max="1" step="0.05" value="'+settings.volume+'" data-setting="volume"></label>'+
   '<button class="btn small" data-action="testsound">Проверить звук</button>')+
  card('📳 Вибрация',toggle('vibration','Вибрация','Отклик на важные события')+'<button class="btn small" data-action="testvibe">Проверить вибрацию</button>')+
  card('🎓 Обучение',toggle('tutorial','Подсказки для новичков','Показывать шаги обучения')+'<button class="btn small" data-action="tutrestart">Пройти обучение заново</button>')+
  card('💾 Сохранение','<p class="tiny">Скопируй код, чтобы перенести прогресс на другое устройство или не потерять его при переустановке.</p>'+
   '<button class="btn small" data-action="export">Скопировать код сохранения</button><textarea id="savecode" class="savecode" placeholder="Сюда можно вставить код сохранения"></textarea>'+
   '<button class="btn small" data-action="import">Загрузить из кода</button>')+
  card('⚠️ Опасная зона','<p class="tiny">Сброс удалит весь прогресс. Настройки останутся.</p><button class="btn small danger" data-action="reset">'+(settingsScreen.confirm?'Точно сбросить? Нажми ещё раз':'Сбросить прогресс')+'</button>')+
  '<div class="tiny" style="text-align:center;margin:14px 0">My AI Empire · версия сохранения '+s.saveVersion+'</div>';
}
function exportSave(){
 save();
 let bundle={format:'my-ai-empire-save',version:2,game:s,settings:settings};let code=btoa(unescape(encodeURIComponent(JSON.stringify(bundle))));
 let el=$('savecode');if(el)el.value=code;
 let done=()=>toast('Код сохранения скопирован');
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(done,()=>{if(el)el.select();toast('Выдели код и скопируй вручную')});
 else{if(el){el.select();document.execCommand('copy')}done()}
}
function importSave(){
 let code=($('savecode')||{}).value||'';
 try{
  let payload=JSON.parse(decodeURIComponent(escape(atob(code.trim()))));let v=payload&&payload.format==='my-ai-empire-save'?payload.game:payload;
  if(!v||typeof v!=='object'||!Number.isFinite(v.money)||!Array.isArray(v.models))throw 0;
  localStorage.setItem(SAVE_KEY,JSON.stringify(v));if(payload&&payload.settings&&typeof payload.settings==='object'){settings=Object.assign({},defaultSettings,payload.settings);saveSettings()}s=load();s.tab='home';save();render();feedback('success');toast('Сохранение загружено');
 }catch(e){feedback('error');toast('Неверный код сохранения')}
}
function resetProgress(){
 if(!settingsScreen.confirm){settingsScreen.confirm=true;render();setTimeout(()=>{settingsScreen.confirm=false;if(s.tab==='settings')render()},4000);return}
 settingsScreen.confirm=false;s=newGame();save();tab('home');toast('Прогресс сброшен');
}
