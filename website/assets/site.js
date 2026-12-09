(()=>{const b=document.getElementById('menu'),n=document.getElementById('navlinks');if(!b||!n)return;function close(){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open navigation')}b.addEventListener('click',()=>{if(n.classList.contains('open'))close();else{n.classList.add('open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Close navigation')}});n.addEventListener('click',e=>{if(e.target.closest('a'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){close();b.focus()}})})();

/* Reference-derived, single continuous vertical scroll controller. No wheel
   mode switching; native touch, zoom, nested scroll and keyboard remain usable. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let paused=reduced.matches,frame=0,target=scrollY,position=scrollY,last=0,expected=scrollY;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),limit=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
function cancel(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;target=position=expected=scrollY}
function tick(t){frame=0;if(paused||document.hidden){cancel();return}const dt=last?Math.min(40,t-last):16.667;last=t;target=clamp(target,0,limit());const distance=target-position;position+=distance*(1-Math.exp(-dt/105));if(Math.abs(target-position)<.45)position=target;expected=position;window.scrollTo({top:position,behavior:"instant"});if(position!==target)frame=requestAnimationFrame(tick);else{last=0;position=target=expected=scrollY}}
function go(y){if(paused||reduced.matches){cancel();window.scrollTo({top:y,behavior:"instant"});return}if(!frame){position=scrollY;last=0}target=clamp(y,0,limit());if(!frame)frame=requestAnimationFrame(tick)}
window.steakScrollTo=go;
window.steakScrollTarget=()=>frame?target:scrollY;
function nested(e){let n=e.target instanceof Element?e.target:null;for(;n&&n!==document.body;n=n.parentElement){if(n.matches("input,textarea,select,[contenteditable=true],[data-native-scroll]"))return true;const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowY)&&n.scrollHeight>n.clientHeight+2){if(e.deltaY<0&&n.scrollTop>1||e.deltaY>0&&n.scrollTop+n.clientHeight<n.scrollHeight-1)return true}}return false}
window.addEventListener("wheel",e=>{if(e.defaultPrevented||paused||reduced.matches||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||!e.cancelable||nested(e))return;e.preventDefault();const pixel=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),gain=1.12;go((frame?target:scrollY)+pixel*gain)},{passive:false});
window.addEventListener("scroll",()=>{if(frame&&Math.abs(scrollY-expected)>4)cancel();else if(!frame)target=position=expected=scrollY},{passive:true});
window.addEventListener("touchstart",cancel,{passive:true});window.addEventListener("pointerdown",e=>{if(e.clientX>=document.documentElement.clientWidth-10)cancel()},{passive:true});window.addEventListener("keydown",e=>{if(["Home","End","PageUp","PageDown","ArrowUp","ArrowDown"," "].includes(e.key))cancel()});
document.addEventListener("click",e=>{const a=e.target instanceof Element?e.target.closest('a[href^="#"]'):null;if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const id=a.getAttribute("href").slice(1);if(!id)return;const el=document.getElementById(id);if(!el)return;e.preventDefault();history.pushState(null,"","#"+id);go(scrollY+el.getBoundingClientRect().top)});
window.addEventListener("resize",cancel);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel()});document.addEventListener("steak-motion",e=>{paused=e.detail.paused;if(paused)cancel()});reduced.addEventListener("change",e=>{paused=e.matches;if(paused)cancel()});
})();
 

/* Local displacement field. Independent filter slots avoid snapping from one
   text element to another. Input is sampled once per animation frame. */
(()=>{
"use strict";
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(pointer: fine)");
if(!fine.matches)return;
const NS="http://www.w3.org/2000/svg",clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function node(name,attrs,parent){const el=document.createElementNS(NS,name);Object.entries(attrs||{}).forEach(([k,v])=>el.setAttribute(k,String(v)));if(parent)parent.append(el);return el}
const root=node("svg",{width:0,height:0,"aria-hidden":"true",focusable:"false"});root.style.cssText="position:absolute;left:0;top:0;overflow:hidden;pointer-events:none";
const defs=node("defs",{},root),map=document.createElement("canvas");map.width=96;map.height=96;const ctx=map.getContext("2d");if(!ctx)return;
const data=ctx.createImageData(96,96);
for(let y=0;y<96;y++)for(let x=0;x<96;x++){const u=(x-47.5)/48,v=(y-47.5)/48,r=u*u+v*v;const g=Math.max(0,(Math.exp(-r*5)-Math.exp(-5))/(1-Math.exp(-5))),i=(y*96+x)*4;data.data[i]=data.data[i+1]=data.data[i+2]=255;data.data[i+3]=Math.round(g*255)}
ctx.putImageData(data,0,0);const uri=map.toDataURL("image/png");
const slots=Array.from({length:3},(_,i)=>{
 const id="steak-warp-"+i,f=node("filter",{id,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:-20,y:-20,width:400,height:200,"color-interpolation-filters":"sRGB"},defs);
 node("feFlood",{"flood-color":"rgb(128,128,128)",result:"neutral"},f);
 const spot=node("feImage",{href:uri,x:0,y:0,width:180,height:180,preserveAspectRatio:"none",result:"spot"},f);
 node("feComposite",{in:"spot",in2:"neutral",operator:"over",result:"map"},f);
 const trans=node("feComponentTransfer",{in:"map",result:"field"},f),r=node("feFuncR",{type:"linear",slope:0,intercept:.5},trans),g=node("feFuncG",{type:"linear",slope:0,intercept:.5},trans);
 node("feFuncB",{type:"linear",slope:0,intercept:.5},trans);
 const warp=node("feDisplacementMap",{in:"SourceGraphic",in2:"field",scale:24,xChannelSelector:"R",yChannelSelector:"G"},f);
 return {id,f,spot,r,g,warp,el:null,prior:"",vx:0,vy:0,x:0,y:0,rect:null,hot:false}
});
document.body.prepend(root);
let frame=0,last=0,paused=reduced.matches,point=null,previous=null,hot=0,dirty=false,vx=0,vy=0;
const selector="h1 .steak-title,h1 em,h1,h2,h3,h4,p,blockquote,summary,li,a,button,img,figcaption,td,th";
function candidate(el){if(!el||el.closest(".steak-gallery-viewport,.steak-scene,.article-art,.intro-film,.film,canvas,video,input,textarea,select,[contenteditable=true]"))return null;const item=el.closest(selector);if(!item||item.classList.contains("skip"))return null;return item}
function clear(s){if(s.el){s.el.style.filter=s.prior;s.el=null}s.rect=null;s.vx=s.vy=0;s.hot=false}
function reset(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;point=previous=null;vx=vy=0;slots.forEach(clear)}
function rectFor(el){const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&b.width*b.height<1800000?b:null}
function bind(el){let s=slots.find(z=>z.el===el);if(s)return s;s=slots.find(z=>!z.el);if(!s)return null;const b=rectFor(el);if(!b)return null;s.el=el;s.rect=b;s.prior=el.style.filter;s.vx=s.vy=0;return s}
function pick(x,y){const results=[];for(const [dx,dy] of [[0,0],[0,-30],[0,30],[-32,0],[32,0]]){const e=candidate(document.elementFromPoint(x+dx,y+dy));if(e&&!results.some(p=>p===e||p.contains(e)||e.contains(p)))results.push(e);if(results.length===2)break}return results}
function paint(s){const b=s.rect;if(!b)return;const big=b.height>75||s.el.matches("h1,h2,h3,.steak-title");const radius=big?Math.min(145,Math.max(85,innerHeight*.15)):Math.min(100,Math.max(48,b.height*1.4));const scale=big?26:14;
s.f.setAttribute("x",-18);s.f.setAttribute("y",-18);s.f.setAttribute("width",b.width+36);s.f.setAttribute("height",b.height+36);
s.spot.setAttribute("x",s.x-b.left-radius);s.spot.setAttribute("y",s.y-b.top-radius);s.spot.setAttribute("width",radius*2);s.spot.setAttribute("height",radius*2);
const x=clamp(s.vx,-.85,.85),y=clamp(s.vy,-.85,.85);s.r.setAttribute("slope",x);s.r.setAttribute("intercept",.5-.5*x);s.g.setAttribute("slope",y);s.g.setAttribute("intercept",.5-.5*y);s.warp.setAttribute("scale",scale);
if(!s.el.style.filter.includes(s.id))s.el.style.filter="url(#"+s.id+")";
}
function tick(t){frame=0;if(paused||reduced.matches||document.hidden){reset();return}const dt=last?Math.min(40,t-last):16.67;last=t;const decay=Math.exp(-dt/145),follow=1-Math.exp(-dt/45);
if(point&&dirty){dirty=false;const dx=previous?point.x-previous.x:0,dy=previous?point.y-previous.y:0;previous={...point};vx=clamp(vx*.44+dx*.045,-.8,.8);vy=clamp(vy*.44+dy*.045,-.8,.8);const selected=pick(point.x,point.y);slots.forEach(s=>s.hot=selected.includes(s.el));for(const el of selected){let s=bind(el);if(s){s.hot=true;if(!s.x&&!s.y){s.x=point.x;s.y=point.y}}}}
vx*=decay;vy*=decay;let alive=false;
for(const s of slots){if(!s.el)continue;if(!s.el.isConnected){clear(s);continue}if(s.hot&&point){s.x+=(point.x-s.x)*follow;s.y+=(point.y-s.y)*follow;s.vx+=(vx-s.vx)*follow;s.vy+=(vy-s.vy)*follow}else{s.vx*=decay;s.vy*=decay}const mag=Math.hypot(s.vx,s.vy);if(mag<.012&&t-hot>90){clear(s);continue}if(mag>.012){paint(s);alive=true}}
if(dirty||alive||t-hot<180)frame=requestAnimationFrame(tick);else{last=0;slots.forEach(clear)}
}
function wake(){if(!frame)frame=requestAnimationFrame(tick)}
document.addEventListener("pointermove",e=>{if(paused||reduced.matches||!fine.matches||e.pointerType==="touch")return;point={x:e.clientX,y:e.clientY};if(!previous)previous={...point};dirty=true;hot=performance.now();wake()},{passive:true});
window.addEventListener("scroll",()=>{for(const s of slots)if(s.el)s.rect=rectFor(s.el);if(point&&slots.some(s=>s.el)){dirty=true;wake()}},{passive:true});
document.documentElement.addEventListener("pointerleave",reset);window.addEventListener("blur",reset);window.addEventListener("resize",reset);document.addEventListener("visibilitychange",()=>{if(document.hidden)reset()});document.addEventListener("steak-motion",e=>{paused=e.detail.paused;if(paused)reset()});reduced.addEventListener("change",e=>{paused=e.matches;reset()});fine.addEventListener("change",reset);
})();
/* Shared theme for subpages and original ASCII artwork, rendered as a cached
   raster. The home cow has its own renderer. No image downloads or third-party
   assets are required. */
(()=>{
"use strict";
const body=document.body;if(!body.classList.contains("steak-article"))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),button=document.querySelector(".theme-switch"),host=document.querySelector(".article-art"),canvas=host?.querySelector("canvas");let dark=true;
try{dark=localStorage.getItem("steak-theme")!=="light"}catch{}
function theme(){body.dataset.steakTheme=dark?"dark":"light";if(button){button.textContent=dark?"Light mode":"Dark mode";button.setAttribute("aria-label",button.textContent)}try{localStorage.setItem("steak-theme",dark?"dark":"light")}catch{}if(canvas)draw()}
button?.addEventListener("click",()=>{dark=!dark;theme()});
if(!canvas){theme();return}
const c=canvas.getContext("2d"),sample=document.createElement("canvas"),g=sample.getContext("2d",{willReadFrequently:true}),cache=document.createElement("canvas"),cc=cache.getContext("2d");let W=0,H=0,dpr=1,cell=5,row=7.5,visible=true,frame=0,x=-999,y=-999,dx=0,dy=0,hot=0;
function P(d,fill){g.fillStyle=fill;g.fill(new Path2D(d))}
function L(d,color,w=2){g.strokeStyle=color;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.stroke(new Path2D(d))}
function grad(x,y,x2,y2,colors){let a=g.createLinearGradient(x,y,x2,y2);colors.forEach(([p,v])=>a.addColorStop(p,v));return a}
function ellipse(x,y,rx,ry,fill){g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
let seed=1;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function steak(){const shape="M-164 -58 C-168 -96 -128 -127 -76 -129 C-28 -136 5 -110 47 -109 C87 -112 132 -94 157 -64 C176 -39 170 -6 151 26 C137 54 108 75 66 90 C12 106 -13 90 -48 91 C-87 96 -112 75 -130 48 C-150 20 -177 -16 -164 -58Z";
P(shape,grad(-160,-110,130,90,[[0,"#cfcfcf"],[.17,"#f3f3f3"],[.38,"#909090"],[.75,"#b8b8b8"],[1,"#656565"]]));g.save();g.clip(new Path2D(shape));
const meat="M-143 -59 C-147 -88 -109 -107 -72 -105 C-25 -114 1 -87 48 -91 C85 -96 123 -76 143 -51 C157 -31 148 1 131 25 C107 54 64 77 30 79 C-2 81 -19 65 -47 70 C-79 74 -105 52 -118 27 C-136 0 -152 -28 -143 -59Z";
P(meat,grad(-125,-100,95,80,[[0,"#757575"],[.3,"#b0b0b0"],[.6,"#777"],[1,"#4a4a4a"]]));g.save();g.clip(new Path2D(meat));seed=43;
for(let i=0;i<270;i++){const x=rand()*310-155,y=rand()*205-110,r=rand()*3.7+.45;ellipse(x,y,r,r*.38,rand()>.44?"#bcbcbc":"#535353")}
for(let i=0;i<24;i++){let x=rand()*220-112,y=rand()*156-79;L("M"+x+" "+y+" q"+(rand()*42-21)+" "+(rand()*32-16)+" "+(rand()*65-32)+" "+(rand()*46-23),i%3?"#a9a9a9":"#e0e0e0",i%4?1.8:3.4)}
L("M-132 -66 C-92 -50 -109 -8 -66 5 S-16 45 12 58 M-37 -93 Q-15 -52 22 -40 T105 24 M-2 -7 Q38 -20 69 -5 T131 3","#d6d6d6",4.5);g.restore();g.restore();
L(shape,"#ababab",1.6);
}
function smoker(){// offset barrel smoker, lid, stack, firebox and wheels
g.save();g.rotate(-.025);
P("M-138 -55 Q-140 -77 -112 -83 H75 Q107 -77 111 -45 V25 Q108 54 78 58 H-110 Q-138 50 -138 26Z",grad(0,-85,0,58,[[0,"#dadada"],[.2,"#777"],[.48,"#353535"],[.74,"#8d8d8d"],[1,"#353535"]]));
ellipse(78,-12,35,70,grad(40,-70,112,58,[[0,"#a5a5a5"],[.45,"#4b4b4b"],[1,"#282828"]]));
L("M-133 -21 H76 M-126 -67 Q-75 -78 43 -70 M-103 -88 V-98 H-50 V-88","#c4c4c4",4);
P("M-121 -83 V-147 H-97 V-83Z","#8d8d8d");P("M-129 -147 H-89 V-154 H-129Z","#c7c7c7");
P("M91 1 H148 Q173 2 173 26 V61 Q173 75 151 77 H89Z",grad(93,0,170,76,[[0,"#989898"],[.5,"#4a4a4a"],[1,"#222"]]));
L("M-115 54 L-128 123 M60 54 L76 125 M116 76 L124 125 M-127 104 H124","#929292",8);
ellipse(-123,119,19,19,"#a7a7a7");ellipse(-123,119,10,10,"#3b3b3b");ellipse(77,119,17,17,"#aaa");ellipse(77,119,8,8,"#333");
L("M-112 -165 C-151 -186 -75 -200 -102 -222 M-101 -169 C-66 -190 -139 -209 -81 -227","#888",8);L("M-103 -171 C-128 -198 -65 -210 -79 -238","#4d4d4d",13);
ellipse(-9,-46,11,11,"#c5c5c5");ellipse(-9,-46,7,7,"#454545");L("M-9 -46 L-5 -51","#eee",1.6);g.restore()}
function grill(){ellipse(0,10,142,73,grad(-110,-70,100,75,[[0,"#e0e0e0"],[.35,"#696969"],[1,"#363636"]]));P("M-143 9 Q-129 101 0 105 Q128 101 143 9 Q122 78 0 80 Q-120 75 -143 9Z","#797979");g.save();g.beginPath();g.ellipse(0,10,128,59,0,0,Math.PI*2);g.clip();g.fillStyle="#444";g.fillRect(-150,-80,300,180);for(let a=-135;a<150;a+=14)L("M"+a+" -70 L"+(a-18)+" 90","#c1c1c1",3.8);for(let i=0;i<13;i++){const x=-105+i*17,y=12+Math.sin(i*2)*20;L("M"+x+" "+y+" q-12 -35 0 -66 q18 30 9 43","#b1b1b1",3)}g.restore();L("M-92 86 L-119 161 M84 86 L112 161 M0 105 L-1 168","#a7a7a7",9)}
function knife(){g.save();g.rotate(-.37);steak();g.restore();g.save();g.translate(54,92);g.rotate(-.23);P("M-150 -23 H80 Q135 -19 168 22 L-150 26Z",grad(0,-23,0,26,[[0,"#e9e9e9"],[.52,"#909090"],[1,"#ddd"]]));P("M-209 -23 Q-221 -10 -219 13 L-210 27 H-149 V-23Z","#5e5e5e");ellipse(-189,2,4,4,"#d2d2d2");ellipse(-164,2,4,4,"#d2d2d2");g.restore()}
function embers(){seed=552;for(let i=0;i<85;i++){const x=rand()*340-170,y=rand()*240-120,r=rand()*10+1;ellipse(x,y,r,r*(.3+rand()*.6),["#333","#777","#aaa","#ddd"][Math.floor(rand()*4)])}L("M-150 70 Q-60 40 40 72 T166 72","#888",8)}
function resize(){const b=canvas.getBoundingClientRect();W=Math.max(1,Math.round(b.width));H=Math.max(1,Math.round(b.height));dpr=Math.min(devicePixelRatio||1,1.5);cell=W<760?4:5;row=cell*1.5;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);cache.width=canvas.width;cache.height=canvas.height;cc.setTransform(dpr,0,0,dpr,0,0);sample.width=Math.ceil(W/cell);sample.height=Math.ceil(H/row);draw()}
function draw(){if(!W||!H)return;const C=sample.width,R=sample.height,mobile=W<760;g.clearRect(0,0,C,R);g.save();g.translate(C*(mobile?.51:.74),R*(mobile?.49:.51));const motif=body.dataset.art,scale=Math.min(C*(mobile?.91:.49)/455,R*(mobile?.55:.84)/(motif==="smoker"?420:350)*row/cell);g.scale(scale,scale*cell/row);({smoker,steak,grill,knife,embers}[motif]||steak)();g.restore();const px=g.getImageData(0,0,C,R).data;cc.clearRect(0,0,W,H);cc.textAlign="center";cc.textBaseline="middle";cc.font=row*.88+"px ui-monospace,Consolas,monospace";const glyphs=" .,:;i+*x%#@";
for(let i=0;i<px.length;i+=4){if(px[i+3]<35)continue;const k=i/4,l=px[i]/255;cc.fillStyle=dark?"rgb("+Math.round(58+195*l)+","+Math.round(16+112*l)+","+Math.round(15+78*l)+")":"rgb("+Math.round(93+116*l)+","+Math.round(15+55*l)+","+Math.round(12+38*l)+")";cc.fillText(glyphs[Math.max(2,Math.floor(l*11))],(k%C)*cell+cell/2,Math.floor(k/C)*row+row/2)}
paint(performance.now())}
function paint(t){frame=0;c.clearRect(0,0,W,H);c.drawImage(cache,0,0,W,H);if(reduced.matches||!visible||x<0||t-hot>500)return;const r=Math.min(105,W*.1),p=Math.exp(-(t-hot)/140),left=Math.max(0,Math.floor(x-r)),right=Math.min(W,Math.ceil(x+r)),top=Math.max(0,Math.floor(y-r)),bottom=Math.min(H,Math.ceil(y+r));if(right<=left||bottom<=top)return;c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.clearRect(left,top,right-left,bottom-top);for(let j=top;j<bottom;j+=8){const hh=Math.min(8,bottom-j),f=Math.exp(-3*Math.pow((j-y)/r,2)),sx=Math.max(0,left-dx*p*f-16),sy=Math.max(0,j-dy*p*f),sw=Math.min(W-sx,right-left+32),sh=Math.min(H-sy,hh+1);if(sw>0&&sh>0)c.drawImage(cache,sx*dpr,sy*dpr,sw*dpr,sh*dpr,left-16,j,sw,hh+1)}c.restore();frame=requestAnimationFrame(paint)}
host.parentElement.addEventListener("pointermove",e=>{if(reduced.matches||e.pointerType==="touch")return;const b=host.getBoundingClientRect(),nx=e.clientX-b.left,ny=e.clientY-b.top;dx=Math.max(-16,Math.min(16,(nx-x)*.6));dy=Math.max(-12,Math.min(12,(ny-y)*.45));x=nx;y=ny;hot=performance.now();if(!frame&&visible)frame=requestAnimationFrame(paint)},{passive:true});
host.parentElement.addEventListener("pointerleave",()=>{x=-999;if(frame)cancelAnimationFrame(frame);paint(performance.now())});new ResizeObserver(resize).observe(host);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible&&frame){cancelAnimationFrame(frame);frame=0}}).observe(host);
const movie=document.querySelector(".watch-film video");if(movie){const sync=()=>{if(reduced.matches||document.hidden)movie.pause()};new IntersectionObserver(([e])=>{if(e.isIntersecting&&!reduced.matches&&!document.hidden)movie.play().catch(()=>{});else movie.pause()},{threshold:.18}).observe(movie);document.addEventListener("visibilitychange",sync)}
const links=[...document.querySelectorAll(".toc a[href^='#']")];if(links.length){const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){links.forEach(a=>a.removeAttribute("aria-current"));links.find(a=>a.hash==="#"+entry.target.id)?.setAttribute("aria-current","true")}}},{rootMargin:"-15% 0px -65% 0px"});links.forEach(a=>{const el=document.getElementById(a.hash.slice(1));if(el)obs.observe(el)})}
theme();resize();
})();
