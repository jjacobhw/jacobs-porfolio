export const THEME_KEY = "theme";

// Runs in <head> before the first paint, so the page never flashes the wrong
// theme. A saved choice wins over the system setting.
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`;
