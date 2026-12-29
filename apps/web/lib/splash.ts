/** The opening screen runs without React, so it is there from the first paint and never waits for the app. All its state is on <html>. */
export const KEY = "splash"
const LEAST = 1150 // long enough to read the name
const MOST = 2900 // nobody waits longer than this

/** Before the first paint: show it once per visit, never to people who asked for less motion. `?splash` plays it again. */
export const splashFlag = `(function(){try{var again=/[?&]splash\\b/.test(location.search);if((again||!sessionStorage.getItem("${KEY}"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.splash="";sessionStorage.setItem("${KEY}","seen")}}catch(e){}})()`

/**
 * While the name is up, it leafs through the page underneath, twice: once so the parts further down load, once so the
 * graphics card has drawn them. That work used to land on your first scroll. Then it goes back to where you were,
 * and opens as soon as frames arrive evenly. Any key, press or scroll opens it at once.
 */
export const splashRun = `(function(){
var r=document.documentElement;if(!("splash" in r.dataset))return;
var t0=performance.now(),ready=0,last=0,even=0,done=0,round=0,at=-1,home=0,pause=0,names=["pointerdown","keydown","wheel","touchmove"];
function open(){if(done)return;done=1;if(at>=0)scrollTo(0,home);r.dataset.splash="open";dispatchEvent(new Event("entered"));names.forEach(function(n){removeEventListener(n,open)});setTimeout(function(){delete r.dataset.splash},1150)}
names.forEach(function(n){addEventListener(n,open,{passive:true})});
Promise.all([document.fonts?document.fonts.ready:0,new Promise(function(ok){document.readyState==="complete"?ok():addEventListener("load",ok)})]).then(function(){ready=1});
(function tick(now){
  if(done)return;
  var t=performance.now()-t0,step=innerHeight*0.9,far=Math.min(r.scrollHeight-innerHeight,step*(innerWidth<768?7:18));
  even=last&&now-last<26?even+1:0;last=now;
  if(t>${MOST})return open();
  if(ready&&t>800&&round<2&&far>50&&t<${MOST}-500){
    if(at<0){home=scrollY;at=0}
    if(pause>0)pause--;
    else if(at>far){at=0;round++;pause=round<2?12:0;even=0;scrollTo(0,home)}
    else{scrollTo(0,at);at+=step;pause=round}
  }else if(ready&&t>${LEAST}&&even>8)return open();
  else if(round<2&&t>=${MOST}-500&&at>=0){round=2;scrollTo(0,home)}
  requestAnimationFrame(tick)
})(0)})()`

/** Runs at once, or when the opening screen starts to lift. */
export function whenEntered(call: () => void): () => void {
  if (document.documentElement.dataset.splash !== "") {
    call()
    return () => undefined
  }
  addEventListener("entered", call, { once: true })
  return () => removeEventListener("entered", call)
}
