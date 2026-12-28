/** Runs before the first paint. */
export const lookScript = `(function(){var r=document.documentElement,l={};try{l=JSON.parse(localStorage.getItem("look")||"{}")}catch(e){}if(l.chosen&&typeof l.round==="number"){r.style.setProperty("--rond",l.round);r.dataset.chosen=""}r.dataset.theme=l.theme==="dark"||(l.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"})()`
