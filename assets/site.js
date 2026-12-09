(()=>{const b=document.getElementById('menu'),n=document.getElementById('navlinks');if(!b||!n)return;function close(){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open navigation')}b.addEventListener('click',()=>{if(n.classList.contains('open'))close();else{n.classList.add('open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Close navigation')}});n.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){close();b.focus()}})})();

/* Reference-derived, single continuous vertical scroll controller. No wheel
   mode switching; native touch, zoom, nested scroll and keyboard remain usable. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let paused=reduced.matches,frame=0,target=scrollY,position=scrollY,last=0,expected=scrollY;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),limit=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;target=position=expected=scrollY}
function tick(t){frame=0;if(paused||document.hidden){cancel();return}const dt=last?Math.min(40,t-last):16.667;last=t;target=clamp(target,0,limit());const distance=target-position;position+=distance*(1-Math.exp(-dt/155));if(Math.abs(target-position)<.45)position=target;expected=position;window.scrollTo({top:position,behavior:"instant"});if(position!==target)frame=requestAnimationFrame(tick);else{last=0;position=target=expected=scrollY}}
function go(y){if(paused||reduced.matches){cancel();window.scrollTo({top:y,behavior:"instant"});return}if(!frame){position=scrollY;last=0}target=clamp(y,0,limit());if(!frame)frame=requestAnimationFrame(tick)}
window.steakScrollTo=go;
window.steakScrollTarget=()=>frame?target:scrollY;
function nested(e){let n=e.target instanceof Element?e.target:null;for(;n&&n!==document.body;n=n.parentElement){if(n.matches("input,textarea,select,[contenteditable=true],[data-native-scroll]"))return true;const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+2){if(e.deltaY<0&&n.scrollTop>1||e.deltaY>0&&n.scrollTop+n.clientHeight<n.scrollHeight-1)return true}}return false}
window.addEventListener("wheel",e=>{if(e.defaultPrevented||paused||reduced.matches||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||!e.cancelable||nested(e))return;e.preventDefault();const pixel=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),gain=e.deltaMode!==0||Math.abs(pixel)>=80?1.30:1;go((frame?target:scrollY)+pixel*gain)},{passive:false});
window.addEventListener("scroll",()=>{if(frame&&Math.abs(scrollY-expected)>4)cancel();else if(!frame)target=position=expected=scrollY},{passive:true});
window.addEventListener("touchstart",cancel,{passive:true});window.addEventListener("pointerdown",e=>{if(e.clientX>=document.documentElement.clientWidth-10)cancel()},{passive:true});window.addEventListener("keydown",e=>{if(["Home","End","PageUp","PageDown","ArrowUp","ArrowDown"," "].includes(e.key))cancel()});
document.addEventListener("click",e=>{const a=e.target instanceof Element?e.target.closest('a[href^="#"]'):null;if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const id=a.getAttribute("href").slice(1);if(!id)return;const el=document.getElementById(id);if(!el)return;e.preventDefault();history.pushState(null,"","#"+id);go(scrollY+el.getBoundingClientRect().top)});
window.addEventListener("resize",cancel);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel()});document.addEventListener("steak-motion",e=>{paused=e.detail.paused;if(paused)cancel()});reduced.addEventListener("change",e=>{paused=e.matches;if(paused)cancel()});
})();
 
/* Actual local Gaussian displacement of page content. Filter primitives are
   restricted to one element at a time; no screenshot, full-page shader, or glow.
   The preview ribbon and cow have independent renderers. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer: fine)");
const NS="http://www.w3.org/2000/svg";
function node(name,attrs={},parent){const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(parent)parent.appendChild(el);return el}
const defsRoot=node("svg",{width:0,height:0,"aria-hidden":"true",focusable:"false"});
defsRoot.style.cssText="position:absolute;width:0;height:0;pointer-events:none;overflow:hidden";
const defs=node("defs",{},defsRoot);
const filter=node("filter",{id:"steak-local-distort",x:"-12%",y:"-35%",width:"124%",height:"170%",primitiveUnits:"userSpaceOnUse","color-interpolation-filters":"sRGB"},defs);
const map=document.createElement("canvas");map.width=128;map.height=128;
const m=map.getContext("2d");if(!m)return;
const data=m.createImageData(128,128);
for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=(x-63.5)/64,v=(y-63.5)/64,r2=u*u+v*v;const g=Math.max(0,(Math.exp(-r2*4.8)-Math.exp(-4.8))/(1-Math.exp(-4.8)));const i=(y*128+x)*4;data.data[i]=data.data[i+1]=data.data[i+2]=255;data.data[i+3]=Math.round(255*g)}
m.putImageData(data,0,0);
node("feFlood",{"flood-color":"#808080",result:"neutral"},filter);
const spot=node("feImage",{href:map.toDataURL("image/png"),x:0,y:0,width:200,height:200,preserveAspectRatio:"none",result:"spot"},filter);
node("feComposite",{in:"spot",in2:"neutral",operator:"over",result:"map"},filter);
const transfer=node("feComponentTransfer",{in:"map",result:"field"},filter);
const red=node("feFuncR",{type:"linear",slope:0,intercept:.5},transfer),green=node("feFuncG",{type:"linear",slope:0,intercept:.5},transfer);
node("feFuncB",{type:"linear",slope:0,intercept:.5},transfer);
node("feDisplacementMap",{in:"SourceGraphic",in2:"field",scale:32,xChannelSelector:"R",yChannelSelector:"G",result:"distorted"},filter);
document.body.prepend(defsRoot);
let active=null,oldFilter="",rect=null,frame=0,paused=reduced.matches,pointX=0,pointY=0,previousX=0,previousY=0,hasPoint=false,forceX=0,forceY=0,lastTime=0,hotAt=0,dirty=true;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function unfilter(){if(active){active.style.filter=oldFilter;active=null}rect=null}
function reset(){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;forceX=forceY=0;hasPoint=false;unfilter()}
function eligible(el){if(!el||el.closest(".steak-gallery-viewport,.steak-scene,canvas,video,.intro-film,.film,.steak-scene-toggle"))return null;const candidate=el.closest("h1,h2,h3,h4,p,blockquote,summary,li,a,button,img,figcaption,.brand");if(!candidate||candidate.matches("input,textarea")||candidate.closest("[contenteditable=true]"))return null;return candidate}
function hit(x,y){const el=document.elementFromPoint(x,y),direct=eligible(el);if(direct)return direct;/* A field also reaches nearby visual content, not only the exact hit. */for(const [dx,dy] of [[0,-28],[0,28],[-28,0],[28,0],[0,-58],[0,58]]){const found=eligible(document.elementFromPoint(x+dx,y+dy));if(found)return found}return null}
function select(el){if(el===active)return;unfilter();if(!el)return;const b=el.getBoundingClientRect();if(!b.width||!b.height||b.width*b.height>1600000)return;active=el;rect=b;oldFilter=el.style.filter;dirty=false}
function tick(t){frame=0;if(paused||reduced.matches||!fine.matches||document.hidden){reset();return}const dt=lastTime?Math.min(50,t-lastTime):16.667;lastTime=t;const decay=Math.exp(-dt/155);forceX*=decay;forceY*=decay;if(dirty||!active){select(hit(pointX,pointY));if(active){rect=active.getBoundingClientRect();dirty=false}}
const strength=Math.max(Math.abs(forceX),Math.abs(forceY));if(active&&rect&&strength>.035){const radius=Math.max(80,Math.min(148,innerHeight*.17));const sx=clamp(forceX,-.92,.92),sy=clamp(forceY,-.92,.92);spot.setAttribute("x",pointX-rect.left-radius);spot.setAttribute("y",pointY-rect.top-radius);spot.setAttribute("width",radius*2);spot.setAttribute("height",radius*2);red.setAttribute("slope",sx);red.setAttribute("intercept",.5-.5*sx);green.setAttribute("slope",sy);green.setAttribute("intercept",.5-.5*sy);if(active.style.filter!=="url(\"#steak-local-distort\")"&&active.style.filter!=="url(#steak-local-distort)")active.style.filter="url(#steak-local-distort)"}
else if(active)unfilter();
if(t-hotAt<650&&strength>.025)frame=requestAnimationFrame(tick);else{lastTime=0;unfilter()}}
function wake(){if(!frame)frame=requestAnimationFrame(tick)}
document.addEventListener("pointermove",e=>{if(paused||reduced.matches||!fine.matches||e.pointerType==="touch")return;pointX=e.clientX;pointY=e.clientY;if(hasPoint){const dx=pointX-previousX,dy=pointY-previousY;forceX=clamp(forceX*.55+dx*.065,-.92,.92);forceY=clamp(forceY*.55+dy*.065,-.92,.92)}else hasPoint=true;previousX=pointX;previousY=pointY;hotAt=performance.now();select(hit(pointX,pointY));wake()},{passive:true});
window.addEventListener("scroll",()=>{if(!hasPoint||paused)return;dirty=true;if(active)wake()},{passive:true});
document.documentElement.addEventListener("pointerleave",reset);window.addEventListener("blur",reset);window.addEventListener("resize",reset);document.addEventListener("visibilitychange",()=>{if(document.hidden)reset()});document.addEventListener("steak-motion",e=>{paused=e.detail.paused;if(paused)reset()});reduced.addEventListener("change",e=>{paused=e.matches;reset()});fine.addEventListener("change",reset);
})();
