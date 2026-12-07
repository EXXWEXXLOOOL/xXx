'use strict';
// Настройки хранятся отдельно от сохранения, поэтому сброс прогресса их не трогает
const SETTINGS_KEY='myai_empire_settings';
const defaultSettings={sound:true,volume:.6,vibration:true,tapSound:true,tutorial:true};
let settings=loadSettings();
function loadSettings(){try{return Object.assign({},defaultSettings,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'))}catch(e){return Object.assign({},defaultSettings)}}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}}
function setSetting(key,value){if(!(key in defaultSettings))return;settings[key]=value;saveSettings()}
