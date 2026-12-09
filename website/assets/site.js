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
const c=canvas.getContext("2d"),sample=document.createElement("canvas"),g=sample.getContext("2d",{willReadFrequently:true}),cache=document.createElement("canvas"),cc=cache.getContext("2d");let W=0,H=0,dpr=1,cell=5,row=7.5,visible=true,frame=0,x=-999,y=-999,dx=0,dy=0,hot=0;if(!c||!g||!cc){theme();return}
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
function knife(){// Plated medium rare steak, seen at a three quarter angle.
g.save();g.rotate(-.09);
// Ceramic plate with a broad raised rim, shallow interior and cast shadow.
ellipse(0,43,183,111,"#35303f");ellipse(0,24,181,108,grad(0,-85,0,145,[[0,"#d8d1ed"],[.28,"#8a819e"],[.58,"#4c455d"],[.9,"#b4aacb"],[1,"#51485d"]]));
ellipse(0,20,172,99,"#b6abc9");ellipse(0,18,151,81,grad(-120,-58,100,102,[[0,"#5b516c"],[.46,"#332e40"],[1,"#6c6079"]]));
ellipse(0,22,147,76,"#42394f");g.save();g.beginPath();g.ellipse(0,18,148,80,0,0,Math.PI*2);g.clip();seed=493;for(let i=0;i<320;i++){let x=rand()*302-151,y=rand()*166-65;ellipse(x,y,.45+rand()*1.1,.45+rand()*.7,i%4?"#665b76":"#aa99bc")}g.restore();
// Thick slices fan forward from the larger unsliced steak. Brown crust and
// rosy cut faces are separate color channels, with the fat edge kept pale.
function slice(x,y,w,h,angle){g.save();g.translate(x,y);g.rotate(angle);g.scale(w/65,h/49);
const outline="M-64 -6 Q-67 -36 -42 -48 Q-11 -60 29 -47 Q60 -38 65 -13 Q70 15 45 35 Q12 50 -24 41 Q-51 36 -64 14Z";
P("M-64 -6 Q-65 20 -53 35 Q-26 58 12 56 Q47 51 64 27 L65 -13 L45 35 Q12 50 -24 41 Q-51 36 -64 14Z","#553020");
P(outline,grad(-60,-45,50,40,[[0,"#573420"],[.24,"#b77c49"],[.5,"#603827"],[.76,"#c78a52"],[1,"#5a3021"]]));
const face="M-53 -9 Q-56 -30 -34 -39 Q-6 -49 27 -36 Q51 -29 53 -10 Q58 11 36 26 Q8 38 -24 31 Q-45 26 -53 10Z";
P(face,grad(-48,-34,45,35,[[0,"#a83c44"],[.28,"#df777a"],[.58,"#ee9790"],[.82,"#c6535a"],[1,"#8d343c"]]));
g.save();g.clip(new Path2D(face));seed=190+Math.round(x*19+y*7);for(let i=0;i<230;i++){let xx=rand()*112-56,yy=rand()*80-44;L("M"+xx+" "+yy+" l"+(2+rand()*8)+" "+(-2+rand()*4),i%3?"#bc5960":"#f1a99b",.55+rand()*.8)}L("M-45 -21 Q-16 -12 -19 14 T22 29 M0 -41 Q8 -21 40 -19","#edb8a3",2);g.restore();
g.save();g.clip(new Path2D(outline));seed=971+Math.round(x*9);for(let i=0;i<110;i++){let xx=rand()*130-65,yy=rand()*96-48;if((xx/54)**2+((yy+2)/36)**2>1)ellipse(xx,yy,.7+rand(),.5+rand()*.8,i%5?"#4c2920":"#e7bb85")}g.restore();g.restore()}
g.save();g.translate(60,-23);g.rotate(-.18);
P("M-53 -43 Q-12 -66 49 -48 Q81 -30 78 1 L75 32 Q50 57 -9 49 Q-44 43 -63 21 L-65 -13Z",grad(0,-60,0,52,[[0,"#c08247"],[.3,"#6e3927"],[.65,"#4a281d"],[1,"#b77445"]]));
P("M-53 -43 Q-12 -66 49 -48 Q81 -30 78 1 Q50 17 2 5 Q-45 4 -65 -13Z","#855234");
g.save();g.clip(new Path2D("M-53 -43 Q-12 -66 49 -48 Q81 -30 78 1 Q50 17 2 5 Q-45 4 -65 -13Z"));for(let i=-70;i<90;i+=15){L("M"+i+" -70 l55 91","#3b241c",5);L("M"+i+" -70 l-39 92","#4b2b20",3)}seed=902;for(let i=0;i<100;i++)ellipse(rand()*140-65,rand()*65-58,1+rand(),.8,i%7?"#c68e59":"#f4d6ab");g.restore();g.restore();
slice(31,15,49,42,.24);slice(0,29,49,42,.24);slice(-33,43,49,42,.24);slice(-66,53,46,39,.24);slice(-99,54,36,32,.24);
// Roasted garlic, cherry tomatoes and rosemary garnish.
for(const [x,y,r] of [[-110,-36,15],[-84,-47,12],[-123,-14,11]]){ellipse(x,y,r,r*.85,grad(x-r,y-r,x+r,y+r,[[0,"#ef8d54"],[.4,"#b23b2a"],[1,"#732328"]]));L("M"+(x-5)+" "+(y-8)+" l8 -7 l2 8 l8 -4","#657448",2)}
ellipse(109,39,23,17,"#c5a47a");for(let i=0;i<7;i++){const a=i*Math.PI*2/7;ellipse(109+Math.cos(a)*11,39+Math.sin(a)*8,6,4,"#e8c994")}
for(let j=0;j<3;j++){const xx=70+j*17,yy=-58+j*5;L("M"+xx+" "+yy+" l42 -20","#71844a",2);for(let i=0;i<8;i++){let x=xx+i*5,y=yy-i*2.4;L("M"+x+" "+y+" l-8 -9 M"+x+" "+y+" l10 3","#a5a968",1.6)}}
// Resting knife along the front rim rather than a person-shaped composition.
g.save();g.translate(29,93);g.rotate(-.13);P("M-113 -9 L35 -14 48 5 L-88 14 Q-104 13 -113 -9Z",grad(0,-14,0,15,[[0,"#e4d9f5"],[.5,"#8b83a1"],[1,"#d3c8e6"]]));L("M-100 10 L39 4","#eee2ff",2);P("M42 -14 H111 Q122 -12 120 4 Q119 12 111 12 H42Z","#754b3f");[59,82,105].forEach(x=>ellipse(x,-1,2.4,2.4,"#d9c8b2"));g.restore();g.restore()}
function embers(){seed=552;for(let i=0;i<140;i++){const x=rand()*340-170,y=rand()*100+10,r=rand()*10+1;ellipse(x,y,r,r*(.3+rand()*.6),["#333","#777","#aaa","#ddd"][Math.floor(rand()*4)])}}
function resize(){const b=canvas.getBoundingClientRect();W=Math.max(1,Math.round(b.width));H=Math.max(1,Math.round(b.height));dpr=Math.min(devicePixelRatio||1,1.5);cell=W<760?3.5:4;row=cell*1.42;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);cache.width=canvas.width;cache.height=canvas.height;cc.setTransform(dpr,0,0,dpr,0,0);sample.width=Math.ceil(W/cell);sample.height=Math.ceil(H/row);draw()}
function draw(){if(!W||!H)return;const C=sample.width,R=sample.height,mobile=W<760;g.clearRect(0,0,C,R);g.save();g.translate(C*(mobile?.51:.74),R*(mobile?.49:.53));const motif=body.dataset.art,scale=Math.min(C*(mobile?.94:.50)/390,R*(mobile?.62:.86)/(motif==="smoker"?375:350)*row/cell);g.scale(scale,scale*cell/row);({smoker,steak,grill,knife,embers}[motif]||steak)();g.restore();const px=g.getImageData(0,0,C,R).data;cc.clearRect(0,0,W,H);cc.textAlign="center";cc.textBaseline="middle";cc.font=row*.88+"px ui-monospace,Consolas,monospace";const glyphs=".:;i+*x%#@";
for(let i=0;i<px.length;i+=4){if(px[i+3]<35)continue;const k=i/4,r=px[i],gr=px[i+1],b=px[i+2],l=(r*.299+gr*.587+b*.114)/255;const colored=Math.max(r,gr,b)-Math.min(r,gr,b)>22;
let col;if(colored){col=dark?[Math.min(255,r*1.18+22),Math.min(255,gr*1.12+12),Math.min(255,b*1.16+16)]:[r*.66+22,gr*.65+8,b*.69+12]}else{col=dark?[128+125*l,43+141*l,44+142*l]:[95+40*l,27+34*l,65+35*l]}
cc.fillStyle="rgb("+col.map(Math.round).join(",")+")";cc.fillText(glyphs[Math.min(9,Math.max(2,Math.floor((dark?l:1-l)*7+2)))],(k%C)*cell+cell/2,Math.floor(k/C)*row+row/2)}
paint(performance.now())}

let lastPaint=0,mouseX=-999,mouseY=-999,px=-999,py=-999,strength=0;
function wake(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint)}
function paint(t){frame=0;if(!W||!H)return;if(t-lastPaint<29&&!reduced.matches){wake();return}lastPaint=t;
const motif=body.dataset.art,mobile=W<760,ax=W*(mobile?.51:.74),ay=H*(mobile?.49:.53),u=Math.min(W*(mobile?.94:.50)/390,H*(mobile?.62:.86)/(motif==="smoker"?375:350));
const motion=reduced.matches?0:Math.sin(t*.0011),float=motif==="steak"?motion*5:motif==="knife"?motion*2:0;
c.clearRect(0,0,W,H);c.drawImage(cache,0,float,W,H);
px+=(mouseX-px)*.20;py+=(mouseY-py)*.20;strength*=.91;
if(px>=0&&py>=0&&strength>.02){const r=Math.min(110,W*.12);c.save();c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.clip();const l=Math.max(0,Math.floor(px-r)),rr=Math.min(W,Math.ceil(px+r)),top=Math.max(0,Math.floor(py-r)),bt=Math.min(H,Math.ceil(py+r));c.clearRect(l,top,rr-l,bt-top);for(let j=top;j<bt;j+=5){const hh=Math.min(5,bt-j),f=Math.exp(-4*((j-py)/r)**2),shift=dx*strength*f,sy=Math.max(0,Math.min(H-hh,j-dy*strength*f-float));c.drawImage(cache,0,sy*dpr,cache.width,hh*dpr,shift,j,W,hh)}c.restore()}
if(!reduced.matches){c.textAlign="center";c.textBaseline="middle";c.font=Math.max(5,row*.85)+"px monospace";
if(motif==="smoker"||motif==="grill"){
const origins=motif==="smoker"?[[-122,-163]]:[[-60,-18],[28,-15]];
// Continuous dense glyph clouds, with coherent curl, envelope and depth.
for(let k=0;k<origins.length;k++){const [ox,oy]=origins[k],height=Math.min(H*.27,Math.max(60,ay+oy*u-8));for(let i=0;i<420;i++){const f=((Math.floor(i/14)/30+t*.000105+k*.18)%1),j=i%14,spread=(5+f*32)*u,offset=(j-6.5)/6.5;const curl=Math.sin(f*7-t*.0012+k)*f*28+Math.sin(f*13-t*.0007)*f*9;const x=ax+ox*u+curl+f*44+offset*spread,y=ay+oy*u-f*height+Math.sin(j*3.17+i*.12)*spread*.27;const density=Math.exp(-offset*offset*2.5)*Math.sin(Math.PI*f)**.7;c.globalAlpha=density*(dark?.65:.59);c.fillStyle=dark?(j%3?"#e7b2a5":"#a591d5"):(j%3?"#8c3941":"#604c91");c.fillText(".:;i+*"[Math.floor(density*5)],x,y)}}
if(motif==="grill"){for(let i=0;i<150;i++){const j=i%9,f=(Math.floor(i/9)/17+t*.00036+j*.12)%1;const x=ax+(-94+j*23+Math.sin(f*8+j+t*.004)*11*(1-f))*u,y=ay+(18-f*(37+17*Math.sin(j*5+t*.005)**2))*u;c.globalAlpha=(1-f)*.86;c.fillStyle=dark?(f<.36?"#ffd08a":f<.7?"#ff8043":"#ed483b"):(f<.36?"#a9421c":"#bf3322");c.fillText(f<.5?"*":"+",x,y)}}
}
if(motif==="embers"){for(let i=0;i<60;i++){let f=(i/60+t*.0002)%1;c.globalAlpha=(1-f)*.8;c.fillStyle=dark?"#ff914c":"#bb3124";c.fillText("*",ax+Math.sin(i*17)*135*u+Math.sin(f*9)*15,ay+65*u-f*H*.35)}}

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
function check(){const next=hero.getBoundingClientRect().bottom<H*.15;if(next===active)return;layer.style.opacity=next?"1":"0";active=next;if(!active&&frame){cancelAnimationFrame(frame);frame=0}if(active){dirty=true;wake()}}
function wake(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
function draw(t){frame=0;if(!active||document.hidden)return;const dt=last?Math.min(50,t-last):16.7;last=t;const k=1-Math.exp(-dt/85);if(mx>=0){px+=(mx-px)*k;py+=(my-py)*k}if(t-lastMove>160)target=0;amp+=(target-amp)*k;const light=body.dataset.steakTheme==="light",radius=Math.min(230,Math.max(115,W*.16));ctx.clearRect(0,0,W,H);
const cx=W*.53,cy=H*.48;
function warp(x,y){if(amp<.002||px<0)return[x,y,0];const dx=x-px,dy=y-py,d2=(dx*dx+dy*dy)/(radius*radius);if(d2>5)return[x,y,0];const f=Math.exp(-d2*2.5)*amp;return[x-dx*f*.22,y-dy*f*.22+f*38,f]}
const buckets=Array.from({length:7},()=>new Path2D());for(const ar of lines){let prev=null;for(const [x,y] of ar){const p=warp(x,y);if(prev){const fade=Math.min(1,Math.hypot((x-cx)/W,(y-cy)/H)*2.5),hot=Math.max(prev[2],p[2]),bin=hot>.035?4+Math.min(2,Math.floor(hot*3)):Math.min(3,Math.floor(fade*4));const path=buckets[bin];path.moveTo(prev[0],prev[1]);path.lineTo(p[0],p[1])}prev=p}}
for(let i=0;i<7;i++){ctx.lineWidth=i>=4?1.1:.75;ctx.strokeStyle=i<4?(light?"rgba(78,55,112,"+(.035+i*.035)+")":"rgba(158,139,199,"+(.035+i*.04)+")"):(light?"rgba(121,62,160,"+(.19+(i-4)*.12)+")":"rgba(186,124,255,"+(.26+(i-4)*.15)+")");ctx.stroke(buckets[i])}
dirty=false;if(amp>.008||target>.008||Math.abs(px-mx)+Math.abs(py-my)>1&&mx>=0)wake();else last=0;
}
document.addEventListener("pointermove",e=>{if(!active||reduced.matches||e.pointerType==="touch")return;if(mx<0){px=e.clientX;py=e.clientY}mx=e.clientX;my=e.clientY;target=1;lastMove=performance.now();wake()},{passive:true});document.documentElement.addEventListener("pointerleave",()=>{target=0;wake()});window.addEventListener("scroll",check,{passive:true});window.addEventListener("resize",resize);new MutationObserver(()=>{dirty=true;wake()}).observe(body,{attributes:true,attributeFilter:["data-steak-theme"]});document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else check()});reduced.addEventListener("change",()=>{target=amp=0;wake()});resize()
})();
