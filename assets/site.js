(()=>{const b=document.getElementById('menu'),n=document.getElementById('navlinks');if(!b||!n)return;function close(){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open navigation')}b.addEventListener('click',()=>{if(n.classList.contains('open'))close();else{n.classList.add('open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Close navigation')}});n.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){close();b.focus()}})})();

/* Shared site motion: native touch/trackpad and a damped mouse-wheel path.
   Only one scroll animation is active; gallery controls share its target. */
(()=>{
"use strict";
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer: fine)");
let paused=reduce.matches,raf=0,target=scrollY,actual=scrollY,last=0,lastWrite=scrollY;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),maxScroll=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;target=actual=scrollY}
function tick(t){raf=0;if(paused||document.hidden){stop();return}const dt=last?Math.min(40,t-last):16.67;last=t;target=clamp(target,0,maxScroll());actual+=(target-actual)*(1-Math.exp(-dt/72));if(Math.abs(target-actual)<.5)actual=target;lastWrite=actual;window.scrollTo({top:actual,behavior:"instant"});if(Math.abs(target-actual)>.5)raf=requestAnimationFrame(tick);else last=0}
function go(y){if(paused||reduce.matches){stop();window.scrollTo({top:y,behavior:"instant"});return}if(!raf){actual=scrollY;last=0}target=clamp(y,0,maxScroll());if(!raf)raf=requestAnimationFrame(tick)}
window.steakScrollTo=go;
window.addEventListener("wheel",e=>{
 if(e.defaultPrevented||paused||reduce.matches||!fine.matches||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 // Precision trackpads keep native pixel scrolling. Detented wheels are eased.
 const discrete=e.deltaMode!==0||Math.abs(e.deltaY)>=80&&Math.abs(e.deltaY%40)<.01;
 if(!discrete){stop();return}
 let n=e.target instanceof Element?e.target:null;while(n&&n!==document.body){const cs=getComputedStyle(n);if(/auto|scroll/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+2)return;n=n.parentElement}
 if(!e.cancelable)return;e.preventDefault();
 const d=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);go((raf?target:scrollY)+d);
},{passive:false});
window.addEventListener("scroll",()=>{if(raf&&Math.abs(scrollY-lastWrite)>3)stop()},{passive:true});
window.addEventListener("pointerdown",e=>{if(e.clientX>=document.documentElement.clientWidth-12)stop()},{passive:true});
window.addEventListener("keydown",e=>{if(["PageDown","PageUp","Home","End"," ","ArrowDown","ArrowUp"].includes(e.key))stop()});
window.addEventListener("touchstart",stop,{passive:true});window.addEventListener("resize",stop);document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});document.addEventListener("steak-motion",e=>{paused=e.detail.paused;if(paused)stop()});reduce.addEventListener("change",e=>{paused=e.matches;if(paused)stop()});
/* Site-wide pointer field. A tiny composited ambient layer follows the pointer;
   one nearby text/link/image receives a subtle displacement and chromatic echo.
   No full-page capture, blur, or per-frame DOM traversal. The hero canvas and
   preview ribbon retain their independent, purpose-built effects. */
const style=document.createElement("style");style.textContent=
".steak-pointer-field{position:fixed;left:0;top:0;width:144px;height:144px;border-radius:50%;pointer-events:none;z-index:20;opacity:0;background:radial-gradient(ellipse at center,rgba(243,54,44,.075) 0%,rgba(243,54,44,.035) 28%,transparent 69%);transform:translate3d(-200px,-200px,0);will-change:transform,opacity;mix-blend-mode:normal}.steak-pointer-react{translate:var(--steak-dx,0px) var(--steak-dy,0px);text-shadow:var(--steak-cx,0px) 0 rgba(235,53,41,.30),var(--steak-cy,0px) 0 rgba(80,145,190,.17)}.steak-pointer-react:is(img,video,svg){text-shadow:none;filter:drop-shadow(var(--steak-cx,0px) 0 0 rgba(240,66,51,.22))}@media(prefers-reduced-motion:reduce),(pointer:coarse){.steak-pointer-field{display:none!important}.steak-pointer-react{translate:none!important;text-shadow:none!important;filter:none!important}}";
document.head.append(style);
const field=document.createElement("div");field.className="steak-pointer-field";field.setAttribute("aria-hidden","true");document.body.append(field);
let x=-200,y=-200,fx=-200,fy=-200,dx=0,dy=0,frame=0,lastMove=0,hover=null,visible=false,initialized=false;
function clearHover(){if(!hover)return;hover.classList.remove("steak-pointer-react");["--steak-dx","--steak-dy","--steak-cx","--steak-cy"].forEach(k=>hover.style.removeProperty(k));hover=null}
function clear(){if(frame)cancelAnimationFrame(frame);frame=0;field.style.opacity="0";clearHover();visible=false;initialized=false}
function draw(t){frame=0;if(paused||reduce.matches||!fine.matches||document.hidden){clear();return}const age=t-lastMove;fx+=(x-fx)*.35;fy+=(y-fy)*.35;const decay=Math.exp(-age/135);const rx=dx*decay,ry=dy*decay;field.style.transform="translate3d("+(fx-72)+"px,"+(fy-72)+"px,0) scale("+(1+Math.min(.22,Math.hypot(rx,ry)*.012))+")";field.style.opacity=visible?String(Math.min(.7,.23+decay*.4)):"0";
if(hover){hover.style.setProperty("--steak-dx",clamp(rx*.12,-2.4,2.4)+"px");hover.style.setProperty("--steak-dy",clamp(ry*.09,-1.6,1.6)+"px");hover.style.setProperty("--steak-cx",clamp(rx*.20,-3,3)+"px");hover.style.setProperty("--steak-cy",clamp(-rx*.16,-2.4,2.4)+"px")}
if(age<650||Math.abs(x-fx)+Math.abs(y-fy)>1)frame=requestAnimationFrame(draw);else clearHover();
}
document.addEventListener("pointermove",e=>{if(paused||reduce.matches||!fine.matches||e.pointerType==="touch")return;const nx=e.clientX,ny=e.clientY;if(!initialized){x=fx=nx;y=fy=ny;initialized=true}dx=clamp(nx-x,-20,20);dy=clamp(ny-y,-20,20);x=nx;y=ny;lastMove=performance.now();visible=true;
const el=e.target instanceof Element?e.target:null;const next=el&&!el.closest(".steak-gallery-viewport,.steak-scene,canvas,.intro-film,.film")?el.closest("a,button,h1,h2,h3,h4,p,li,summary,blockquote,img,figcaption"):null;
if(next!==hover){clearHover();hover=next;if(hover)hover.classList.add("steak-pointer-react")}
if(!frame)frame=requestAnimationFrame(draw);
},{passive:true});
document.documentElement.addEventListener("pointerleave",clear);document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});document.addEventListener("steak-motion",e=>{if(e.detail.paused)clear()});reduce.addEventListener("change",clear);
})();
