'use strict';
// Общие утилиты: DOM, форматирование, экранирование, иконки
const $=id=>document.getElementById(id);
const fmt=n=>(n<0?'-$':'$')+Math.floor(Math.abs(n)).toLocaleString('en-US');
const compact=n=>n>=1000000?(n/1000000).toFixed(1)+'M':n>=1000?(n/1000).toFixed(1)+'K':Math.floor(n).toLocaleString('en-US');
function escapeHtml(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function iconize(markup){
 const paths={
 building:'<path d="M4 20V5l8-3 8 3v15"/><path d="M2 20h20M8 8h1m6 0h1M8 12h1m6 0h1M10 20v-4h4v4"/>',
 brain:'<path d="M12 4a3 3 0 0 0-5.8 1.1A3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 2 6.1A3 3 0 0 0 12 19z"/><path d="M12 4a3 3 0 0 1 5.8 1.1A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-2 6.1A3 3 0 0 1 12 19M12 4v15M8 9l2 2m6-2-2 2m-6 4 2-1m6 1-2-1"/>',
 zap:'<path d="m13 2-3 8h7l-6 12 2-9H6z"/>',
 users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 flask:'<path d="M9 3h6m-5 0v6l-5.5 9.2A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.8L14 9V3"/><path d="M8 15h8"/>',
 chart:'<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-7"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
 bot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M8 12h.01M16 12h.01M9 16h6"/>',
 code:'<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14"/>',
 rocket:'<path d="M5 15c-2 1-3 4-3 6 2 0 5-1 6-3"/><path d="M9 17 7 14l-3-2 4-5c3-4 8-5 12-5 0 4-1 9-5 12l-5 4-1-3z"/><circle cx="15" cy="8" r="2"/>',
 handshake:'<path d="m3 12 4-4 4 2 3-2 7 4-7 7-4-3-3 2-4-6z"/><path d="m7 8 3-3 4 2 3-1 4 4M10 10l5 5"/>',
 book:'<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 4v18m4-15h8m-8 4h8"/>',
 shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
 snow:'<path d="M12 2v20M4 6l16 12M20 6 4 18M8 3l4 3 4-3M8 21l4-3 4 3"/>',
 wrench:'<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 12l-3-3z"/>',
 spark:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17m10-10 2.1-2.1"/>',
 volume:'<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M3 8v8M21 8v8M11 18h2"/>',
 save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/>',
 alert:'<path d="M12 3 2 21h20z"/><path d="M12 10v5m0 3h.01"/>',
 grad:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>'
 };
 const re=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*\uFE0F?/gu;
 return markup.replace(re,em=>{
  let n='spark';em=em.replace(/\uFE0F/g,'');
  if(/[🏆]/u.test(em))n='trophy';
  else if(/[⚙]/u.test(em))n='gear';
  else if(/[🔊🔈]/u.test(em))n='volume';
  else if(/[📳📱]/u.test(em))n='phone';
  else if(/[💾]/u.test(em))n='save';
  else if(/[🗺]/u.test(em))n='map';
  else if(/[⚠]/u.test(em))n='alert';
  else if(/[🎓]/u.test(em))n='grad';
  else if(/[🏢🏬🏭]/u.test(em))n='building';
  else if(/[🧠]/u.test(em))n='brain';
  else if(/[⚡🔌]/u.test(em))n='zap';
  else if(/[👥🧑]/u.test(em))n='users';
  else if(/[🌐🌍🌎🌏]/u.test(em))n='globe';
  else if(/[🔬🧪]/u.test(em))n='flask';
  else if(/[📈📊]/u.test(em))n='chart';
  else if(/[🎨🖼️]/u.test(em))n='image';
  else if(/[🎙️🎤]/u.test(em))n='mic';
  else if(/[🤖]/u.test(em))n='bot';
  else if(/[⌘💻]/u.test(em))n='code';
  else if(/[🚀]/u.test(em))n='rocket';
  else if(/[🤝]/u.test(em))n='handshake';
  else if(/[📚📖]/u.test(em))n='book';
  else if(/[🛡️]/u.test(em))n='shield';
  else if(/[🧊❄️]/u.test(em))n='snow';
  else if(/[🛠️🔧]/u.test(em))n='wrench';
  else if(/[🧮]/u.test(em))n='chart';
  else if(/[🌙⭐🏆✨💡]/u.test(em))n='spark';
  return '<span class="ui-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+paths[n]+'</svg></span>';
 });
}
window.addEventListener('error',e=>{let p=$('page');if(p&&!p.innerHTML.includes('Ошибка интерфейса'))p.insertAdjacentHTML('afterbegin','<div class="notice red">Ошибка интерфейса. Перезагрузи игру. Прогресс сохранён, если сохранение было доступно.</div>')});
