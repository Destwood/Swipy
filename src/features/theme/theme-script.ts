export const THEME_SWITCH_ENABLED = true;

export const THEME_STORAGE_KEY = "swipy.theme";

export const THEME_INIT_SCRIPT = `(function(){try{var t=${THEME_SWITCH_ENABLED}?localStorage.getItem("${THEME_STORAGE_KEY}"):null;document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}})()`;
