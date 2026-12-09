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

function steak(){
g.save();g.rotate(-.16);
const top="M-173 -42 C-184 -81 -151 -116 -103 -124 C-61 -135 -32 -110 3 -117 C49 -135 109 -124 146 -94 C176 -70 187 -24 163 13 C138 44 102 64 60 72 C19 81 -10 66 -50 79 C-97 92 -139 66 -159 37 C-182 7 -184 -13 -173 -42Z";
const side="M-173 -42 C-189 -9 -175 44 -149 68 C-112 105 -66 119 -26 112 C14 106 40 117 79 103 C130 87 165 58 178 17 L178 -22 C154 18 115 44 60 72 C19 81 -10 66 -50 79 C-97 92 -139 66 -159 37Z";
P(side,grad(0,-25,0,117,[[0,"#aaa"],[.22,"#ddd"],[.54,"#626262"],[.8,"#929292"],[1,"#343434"]]));
g.save();g.clip(new Path2D(side));seed=624;for(let i=0;i<115;i++){let x=rand()*360-180,y=rand()*120+5;L("M"+x+" "+y+" l"+(rand()*8-4)+" "+(6+rand()*20),rand()>.75?"#d9d9d9":"#6b6b6b",.9+rand()*1.3)}g.restore();
P(top,"#dedede");g.save();g.clip(new Path2D(top));
const meat="M-157 -38 C-166 -77 -136 -99 -100 -107 C-58 -119 -32 -94 4 -102 C49 -116 102 -110 133 -82 C158 -61 168 -24 148 7 C127 32 98 52 56 58 C13 68 -12 52 -50 65 C-90 77 -125 51 -145 25 C-162 1 -168 -17 -157 -38Z";
P(meat,grad(-130,-110,120,65,[[0,"#8a8a8a"],[.25,"#d0d0d0"],[.52,"#939393"],[.8,"#b9b9b9"],[1,"#707070"]]));g.save();g.clip(new Path2D(meat));
P("M-160 -56 Q-117 -102 -63 -92 C-45 -81 -67 -47 -44 -27 Q-10 3 -35 45 Q-85 76 -119 46 Q-156 20 -160 -56Z","#999");
P("M-35 -84 C-8 -108 62 -107 91 -86 C118 -64 104 -30 73 -19 C45 -8 5 -25 -15 -48Z","#bcbcbc");
P("M-14 -10 C20 -27 58 -8 78 11 C93 35 58 54 24 54 Q-20 48 -14 -10Z","#a6a6a6");
P("M110 -78 Q159 -53 157 -19 Q147 15 105 35 Q90 9 101 -20Z","#8a8a8a");
seed=43;for(let i=0;i<1350;i++){let x=rand()*330-165,y=rand()*175-108,r=.45+rand()*2.2;ellipse(x,y,r,r*.34,rand()>.52?"#d1d1d1":"#777")}
const veins=["M-154 -56 C-114 -73 -98 -28 -61 -33 S-29 12 -47 50","M-104 -104 Q-75 -79 -61 -66 T-35 -39","M-45 -99 Q-18 -71 16 -67 T72 -85","M-18 -64 C-2 -44 36 -40 62 -30 S89 4 99 36","M19 -23 Q43 7 26 31 T31 64","M115 -87 C87 -60 103 -38 129 -24 T148 5","M-114 28 Q-83 2 -62 12 T-46 46"];
veins.forEach((v,i)=>{L(v,"#e4e4e4",i===0||i===3?6:3.1);L(v,"#eeeeee",1.5)});
seed=814;for(let i=0;i<55;i++){let x=rand()*270-135,y=rand()*135-90;L("M"+x+" "+y+" q"+(rand()*24-12)+" "+(rand()*16-8)+" "+(rand()*38-19)+" "+(rand()*30-15),"#dedede",.7+rand()*1.3)}
g.restore();g.restore();L(top,"#a6a6a6",2);g.restore()
}
function wheel(x,y,r){ellipse(x,y,r,r,"#b8b8b8");ellipse(x,y,r-5,r-5,"#454545");for(let i=0;i<8;i++){const t=i*Math.PI/4;L("M"+x+" "+y+" L"+(x+Math.cos(t)*(r-5))+" "+(y+Math.sin(t)*(r-5)),"#bbb",3)}ellipse(x,y,5,5,"#ddd")}
function smoker(){
L("M-110 49 L-134 139 M53 54 L63 137 M116 60 L132 138 M-126 110 H128","#b6b6b6",8);
wheel(-120,137,22);wheel(80,137,24);
P("M-149 -42 Q-151 -69 -124 -77 H73 Q115 -72 115 -31 V25 Q110 57 81 62 H-118 Q-150 57 -149 25Z",grad(0,-80,0,64,[[0,"#cfcfcf"],[.24,"#909090"],[.48,"#444"],[.8,"#999"],[1,"#4a4a4a"]]));
ellipse(81,-7,35,69,"#777");ellipse(81,-7,29,63,"#444");L("M81 -70 Q115 -54 115 -7 Q112 45 81 56","#ccc",3);
P("M-143 -35 Q-151 -76 -126 -109 Q-109 -132 -65 -136 L50 -120 Q84 -110 92 -76 L64 -59 H-110Z",grad(0,-139,0,-37,[[0,"#ddd"],[.35,"#8b8b8b"],[1,"#555"]]));
L("M-143 -35 Q-80 -54 64 -59 M-104 -119 H-57","#d9d9d9",5);
P("M-145 -27 Q-130 -45 -109 -47 H63 Q86 -38 84 -7 Q80 16 60 21 H-111 Q-143 19 -145 -27Z","#333");
for(let y=-30;y<18;y+=8)L("M-130 "+y+" H75","#a7a7a7",2);
for(let x=-120;x<65;x+=15)L("M"+x+" -39 l-10 53","#737373",1);
ellipse(-79,-15,25,12,"#c8c8c8");ellipse(1,-12,29,13,"#b3b3b3");for(let i=0;i<5;i++){L("M"+(-97+i*8)+" -23 l12 16","#555",2);L("M"+(-23+i*9)+" -21 l13 17","#555",2)}
P("M-132 -78 V-158 H-111 V-75Z","#a7a7a7");P("M-138 -158 H-105 V-165 H-138Z","#ddd");
P("M109 -4 H150 Q180 0 180 31 V58 Q177 76 151 78 H105Z",grad(0,-5,0,80,[[0,"#b4b4b4"],[.48,"#535353"],[1,"#929292"]]));ellipse(151,37,28,39,"#707070");L("M125 27 H151 M-130 39 H-82 M-132 62 H82","#ddd",3);for(let x=-120;x<90;x+=18)L("M"+x+" 99 l15 20","#929292",2);
}
function grill(){
L("M-94 68 L-125 161 M84 69 L119 161 M0 98 L0 162","#b0b0b0",8);wheel(117,157,13);ellipse(0,135,74,13,"#8d8d8d");
g.save();g.translate(52,-67);g.rotate(-.48);ellipse(0,0,101,63,"#bbb");ellipse(0,3,94,56,grad(0,-55,0,58,[[0,"#555"],[.45,"#999"],[1,"#393939"]]));L("M-27 -65 V-79 H28 V-65","#d8d8d8",6);g.restore();
P("M-144 12 Q-122 113 0 115 Q120 113 144 12 Q102 63 0 66 Q-102 63 -144 12Z",grad(0,0,0,116,[[0,"#b8b8b8"],[.35,"#777"],[.8,"#4a4a4a"],[1,"#999"]]));
ellipse(0,13,145,62,"#ddd");ellipse(0,13,136,55,"#383838");
g.save();g.beginPath();g.ellipse(0,13,135,53,0,0,Math.PI*2);g.clip();seed=642;for(let i=0;i<95;i++){let x=rand()*270-135,y=rand()*104-39;ellipse(x,y,4+rand()*7,3+rand()*5,i%4?"#888":"#eee")}for(let i=-130;i<=130;i+=12)L("M"+i+" -52 l-12 120","#c8c8c8",2.3);g.restore();
for(const [x,y] of [[-56,-3],[34,23]]){g.save();g.translate(x,y);g.rotate(-.25);P("M-40 -12 Q-26 -27 5 -23 Q39 -23 43 -3 Q43 20 15 24 Q-20 27 -41 10Z","#d4d4d4");P("M-33 -10 Q-13 -23 13 -18 Q37 -12 35 2 Q29 17 6 18 Q-22 20 -33 6Z","#999");for(let i=-28;i<26;i+=9)L("M"+i+" -15 l14 30","#4b4b4b",2);g.restore()}
for(let i=0;i<7;i++)ellipse(-42+i*14,90,3,3,"#aaa");L("M-144 11 H-166 V29 H-143 M144 11 H166 V29 H144","#bdbdbd",5);
}
function knife(){g.save();g.translate(8,48);g.scale(.78,.78);steak();g.restore();P("M-190 112 L132 98 188 134 -160 153Z","#a7a7a7");L("M-160 143 L179 128","#ddd",3);
P("M-92 -116 Q-82 -155 -52 -156 Q-23 -185 4 -153 Q45 -167 61 -136 Q87 -124 69 -94 L61 -65 H-68Z","#ddd");L("M-62 -91 H61 M-30 -147 V-96 M14 -148 V-96","#777",2.5);
ellipse(-5,-47,49,56,"#b3b3b3");P("M-51 -60 Q-36 -9 -5 7 Q34 -2 45 -43 L38 -10 Q25 15 -4 14 Q-37 7 -51 -60Z","#777");L("M-32 -51 l15 2 M6 -49 l14 -4 M-9 -39 l-6 12 8 3","#555",2.5);
P("M-41 1 Q-106 8 -123 49 L-111 95 H106 L116 44 Q96 11 34 0 L-5 29Z","#c8c8c8");P("M-32 24 H40 L63 99 H-63Z","#666");L("M-47 11 L-30 30 M49 11 L32 30","#888",5);for(let y=39;y<87;y+=17)ellipse(5,y,3,3,"#ddd");
P("M-120 41 Q-139 54 -114 74 L-58 89 Q-32 91 -32 76 L-71 55Z","#b6b6b6");P("M112 42 Q132 57 103 77 L63 92 Q42 92 39 77 L68 56Z","#b6b6b6");g.save();g.translate(-44,79);g.rotate(.22);P("M-40 -10 H3 V10 H-40Z","#565656");P("M3 -10 H110 Q136 -7 148 11 H3Z","#e6e6e6");L("M6 7 H140","#888",2);g.restore()}
function embers(){seed=552;for(let i=0;i<140;i++){const x=rand()*340-170,y=rand()*100+10,r=rand()*10+1;ellipse(x,y,r,r*(.3+rand()*.6),["#333","#777","#aaa","#ddd"][Math.floor(rand()*4)])}}
function resize(){const b=canvas.getBoundingClientRect();W=Math.max(1,Math.round(b.width));H=Math.max(1,Math.round(b.height));dpr=Math.min(devicePixelRatio||1,1.5);cell=W<760?3.5:4;row=cell*1.42;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);cache.width=canvas.width;cache.height=canvas.height;cc.setTransform(dpr,0,0,dpr,0,0);sample.width=Math.ceil(W/cell);sample.height=Math.ceil(H/row);draw()}
function draw(){if(!W||!H)return;const C=sample.width,R=sample.height,mobile=W<760;g.clearRect(0,0,C,R);g.save();g.translate(C*(mobile?.51:.74),R*(mobile?.49:.53));const motif=body.dataset.art,scale=Math.min(C*(mobile?.94:.50)/390,R*(mobile?.62:.86)/(motif==="smoker"?375:350)*row/cell);g.scale(scale,scale*cell/row);({smoker,steak,grill,knife,embers}[motif]||steak)();g.restore();const px=g.getImageData(0,0,C,R).data;cc.clearRect(0,0,W,H);cc.textAlign="center";cc.textBaseline="middle";cc.font=row*.88+"px ui-monospace,Consolas,monospace";const glyphs=".:;i+*x%#@";
for(let i=0;i<px.length;i+=4){if(px[i+3]<35)continue;const k=i/4,l=px[i]/255;cc.fillStyle=dark?"rgb("+Math.round(130+125*l)+","+Math.round(28+105*l)+","+Math.round(20+90*l)+")":"rgb("+Math.round(142+57*l)+","+Math.round(15+38*l)+","+Math.round(12+30*l)+")";cc.fillText(glyphs[Math.min(9,Math.max(1,Math.floor((dark?l:1-l)*8+1)))],(k%C)*cell+cell/2,Math.floor(k/C)*row+row/2)}
paint(performance.now())}

let lastPaint=0,mouseX=-999,mouseY=-999,px=-999,py=-999,strength=0;
function wake(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint)}
function paint(t){frame=0;if(!W||!H)return;if(t-lastPaint<29&&!reduced.matches){wake();return}lastPaint=t;
const motif=body.dataset.art,mobile=W<760,ax=W*(mobile?.51:.74),ay=H*(mobile?.49:.53),u=Math.min(W*(mobile?.94:.50)/390,H*(mobile?.62:.86)/(motif==="smoker"?375:350));
const motion=reduced.matches?0:Math.sin(t*.0011),float=motif==="steak"?motion*4:0;
c.clearRect(0,0,W,H);c.drawImage(cache,0,float,W,H);
px+=(mouseX-px)*.20;py+=(mouseY-py)*.20;strength*=.91;
if(px>=0&&py>=0&&strength>.02){const r=Math.min(110,W*.12);c.save();c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.clip();const l=Math.max(0,Math.floor(px-r)),rr=Math.min(W,Math.ceil(px+r)),top=Math.max(0,Math.floor(py-r)),bt=Math.min(H,Math.ceil(py+r));c.clearRect(l,top,rr-l,bt-top);for(let j=top;j<bt;j+=5){const hh=Math.min(5,bt-j),f=Math.exp(-4*((j-py)/r)**2),shift=dx*strength*f,sy=Math.max(0,Math.min(H-hh,j-dy*strength*f-float));c.drawImage(cache,0,sy*dpr,cache.width,hh*dpr,shift,j,W,hh)}c.restore()}
if(!reduced.matches){c.textAlign="center";c.textBaseline="middle";c.font=Math.max(5,row*.85)+"px monospace";
if(motif==="smoker"||motif==="grill"){const origins=motif==="smoker"?[[-122,-163]]:[[-60,-18],[28,-15]];for(let k=0;k<origins.length;k++){const [ox,oy]=origins[k];for(let i=0;i<95;i++){const f=((i/95+t*.00016+k*.22)%1),y=ay+oy*u-f*H*.22,x=ax+ox*u+Math.sin(f*7+t*.0012+k)*f*38+f*48+Math.sin(i*2.39)*f*19;c.globalAlpha=(1-f)*(.23+.25*Math.sin(i*4.17)**2);c.fillStyle=dark?"#f5a28d":"#a73429";c.fillText(".:;i+"[i%5],x,y)}}
if(motif==="grill"){for(let i=0;i<28;i++){const f=(i/28+t*.00042)%1;c.globalAlpha=(1-f)*.8;c.fillStyle=dark?"#ffb14d":"#c33a1f";c.fillText("+" ,ax+(Math.sin(i*8.7)*99)*u,ay+(12-f*53)*u)}}}
if(motif==="embers"){for(let i=0;i<60;i++){let f=(i/60+t*.0002)%1;c.globalAlpha=(1-f)*.8;c.fillStyle=dark?"#ff914c":"#bb3124";c.fillText("*",ax+Math.sin(i*17)*135*u+Math.sin(f*9)*15,ay+65*u-f*H*.35)}}
if(motif==="knife"){for(let i=0;i<15;i++){const f=(i/15+t*.00028)%1;c.globalAlpha=(1-f)*.35;c.fillStyle=dark?"#f3a286":"#a73429";c.fillText(".",ax+(50+f*40)*u+Math.sin(i*12)*15,ay+(96-f*18)*u)}}
c.globalAlpha=1;}wake()
}
host.parentElement.addEventListener("pointermove",e=>{if(reduced.matches||e.pointerType==="touch")return;const b=host.getBoundingClientRect(),nx=e.clientX-b.left,ny=e.clientY-b.top;if(mouseX<0){px=nx;py=ny;dx=dy=0}else{dx=Math.max(-20,Math.min(20,(nx-mouseX)*.65));dy=Math.max(-15,Math.min(15,(ny-mouseY)*.5))}mouseX=nx;mouseY=ny;strength=1;wake()},{passive:true});
host.parentElement.addEventListener("pointerleave",()=>{mouseX=mouseY=-999;strength=0});new ResizeObserver(resize).observe(host);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else if(frame){cancelAnimationFrame(frame);frame=0}}).observe(host);document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else wake()});reduced.addEventListener("change",()=>{if(frame){cancelAnimationFrame(frame);frame=0}draw()});
const movie=document.querySelector(".watch-film video");if(movie){const sync=()=>{if(reduced.matches||document.hidden)movie.pause()};new IntersectionObserver(([e])=>{if(e.isIntersecting&&!reduced.matches&&!document.hidden)movie.play().catch(()=>{});else movie.pause()},{threshold:.18}).observe(movie);document.addEventListener("visibilitychange",sync)}
const links=[...document.querySelectorAll(".toc a[href^='#']")];if(links.length){const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){links.forEach(a=>a.removeAttribute("aria-current"));links.find(a=>a.hash==="#"+entry.target.id)?.setAttribute("aria-current","true")}}},{rootMargin:"-15% 0px -65% 0px"});links.forEach(a=>{const el=document.getElementById(a.hash.slice(1));if(el)obs.observe(el)})}
theme();resize();
})();

/* Perspective wireframe behind content, never on text. A cached mesh is warped
   by a local Gaussian depression. No rendering when hidden or stationary. */
(()=>{
"use strict";
const body=document.body;if(!body.matches(".steak-home,.steak-article"))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),hero=document.querySelector(".steak-home .hero-top,.steak-article .articlehead,.steak-article .watch-hero");
if(!hero)return;
const layer=document.createElement("canvas");layer.className="steak-perspective-grid";layer.setAttribute("aria-hidden","true");body.prepend(layer);
const ctx=layer.getContext("2d");if(!ctx)return;
let W=0,H=0,dpr=1,lines=[],frame=0,last=0,active=false,dirty=true,mx=-999,my=-999,px=-999,py=-999,amp=0,target=0,lastMove=0,scrollY0=0;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);layer.width=Math.round(W*dpr);layer.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);lines=[];const cx=W*.53,cy=H*.48,far=.15,outer=2.15;
function proj(x,y,z){const f=1/(1+z*1.7);return [cx+x*W*f,cy+y*H*f]}
function line(fn,n=40){const ar=[];for(let i=0;i<=n;i++)ar.push(fn(i/n));lines.push(ar)}
for(const side of [-1,1]){for(let i=-12;i<=12;i++){const x=i/12*outer;line(t=>proj(x,side*.82,t*7),54)}for(let j=0;j<19;j++){const z=j*.36;line(t=>proj((t*2-1)*outer,side*.82,z),55)}
for(let i=-6;i<=6;i++){const y=i/6*.82;line(t=>proj(side*outer,y,t*7),45)}for(let j=0;j<19;j++){const z=j*.36;line(t=>proj(side*outer,(t*2-1)*.82,z),24)}}
dirty=true;check();wake()}
function check(){const next=hero.getBoundingClientRect().bottom<H*.15;layer.style.opacity=next?"1":"0";active=next;if(!active&&frame){cancelAnimationFrame(frame);frame=0}if(active){dirty=true;wake()}}
function wake(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
function draw(t){frame=0;if(!active||document.hidden)return;const dt=last?Math.min(50,t-last):16.7;last=t;const k=1-Math.exp(-dt/85);if(mx>=0){px+=(mx-px)*k;py+=(my-py)*k}if(t-lastMove>160)target=0;amp+=(target-amp)*k;const light=body.dataset.steakTheme==="light",radius=Math.min(230,Math.max(115,W*.16));ctx.clearRect(0,0,W,H);
const cx=W*.53,cy=H*.48;
function warp(x,y){if(amp<.002||px<0)return[x,y,0];const dx=x-px,dy=y-py,d2=(dx*dx+dy*dy)/(radius*radius);if(d2>5)return[x,y,0];const f=Math.exp(-d2*2.5)*amp;return[x-dx*f*.22,y-dy*f*.22+f*38,f]}
for(const ar of lines){let prev=null;for(const [x,y] of ar){const p=warp(x,y);if(prev){const fade=Math.min(1,Math.hypot((x-cx)/W,(y-cy)/H)*2.5),hot=Math.max(prev[2],p[2]);const alpha=(light?.13:.17)*fade;ctx.strokeStyle=hot>.035?(light?"rgba(176,42,33,"+(alpha+hot*.40)+")":"rgba(255,87,65,"+(alpha+hot*.48)+")"):(light?"rgba(95,72,64,"+alpha+")":"rgba(180,153,143,"+alpha+")");ctx.lineWidth=hot>.1?1.15:.75;ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke()}prev=p}}
dirty=false;if(amp>.008||target>.008||Math.abs(px-mx)+Math.abs(py-my)>1&&mx>=0)wake();else last=0;
}
document.addEventListener("pointermove",e=>{if(!active||reduced.matches||e.pointerType==="touch")return;if(mx<0){px=e.clientX;py=e.clientY}mx=e.clientX;my=e.clientY;target=1;lastMove=performance.now();wake()},{passive:true});document.documentElement.addEventListener("pointerleave",()=>{target=0;wake()});window.addEventListener("scroll",check,{passive:true});window.addEventListener("resize",resize);new MutationObserver(()=>{dirty=true;wake()}).observe(body,{attributes:true,attributeFilter:["data-steak-theme"]});document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else check()});reduced.addEventListener("change",()=>{target=amp=0;wake()});resize()
})();
