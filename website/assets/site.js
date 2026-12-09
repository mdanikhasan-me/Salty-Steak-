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
 



/* System default until the first explicit override. One button, no menu. */
(()=>{
const body=document.body;if(!body.matches(".steak-home,.steak-article"))return;
const media=matchMedia("(prefers-color-scheme: dark)"),key="steak-appearance-v2",button=document.querySelector("[data-theme-toggle]");
let mode=body.dataset.steakPreference||"auto";
function apply(next,save=false){if(!["auto","light","dark"].includes(next))next="auto";mode=next;const value=next==="auto"?(media.matches?"dark":"light"):next,changed=body.dataset.steakTheme!==value;body.dataset.steakPreference=next;body.dataset.steakTheme=value;document.documentElement.style.colorScheme=value;
if(button){button.setAttribute("aria-label",value==="dark"?"Switch to light mode":"Switch to dark mode");button.title=button.getAttribute("aria-label");button.setAttribute("aria-pressed",String(value==="dark"))}
document.querySelector('meta[name="theme-color"]')?.setAttribute("content",value==="dark"?"#0b0a0a":"#f5f0eb");if(save)try{localStorage.setItem(key,next)}catch{}if(changed)document.dispatchEvent(new CustomEvent("steak-theme-change",{detail:{dark:value==="dark"}}))}
button?.addEventListener("click",()=>apply(body.dataset.steakTheme==="dark"?"light":"dark",true));
media.addEventListener("change",()=>{if(mode==="auto")apply("auto")});window.addEventListener("storage",e=>{if(e.key===key)apply(e.newValue||"auto")});apply(mode)
})();
/* Cached raster displacement. A smooth mask blends the warped patch back into
   the unchanged art, with no circular clipping or brightness rings. */
window.steakSoftWarp=(()=>{
 let patch=null,pc=null,mask=null,mc=null,cachedRadius=0,cachedDpr=0;
 return function(ctx,source,W,H,dpr,x,y,r,dx,dy,amount,offsetY=0){
 if(amount<.015||x<0||y<0||Math.abs(dx)+Math.abs(dy)<.04)return;
 const size=Math.ceil(r*2),resolution=Math.ceil(size*dpr);
 if(!patch){patch=document.createElement("canvas");pc=patch.getContext("2d");mask=document.createElement("canvas");mc=mask.getContext("2d")}
 if(!pc||!mc)return;
 if(cachedRadius!==size||cachedDpr!==dpr){cachedRadius=size;cachedDpr=dpr;patch.width=mask.width=resolution;patch.height=mask.height=resolution;mc.setTransform(dpr,0,0,dpr,0,0);const gr=mc.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.25,"rgba(255,255,255,.88)");gr.addColorStop(.5,"rgba(255,255,255,.51)");gr.addColorStop(.75,"rgba(255,255,255,.13)");gr.addColorStop(1,"rgba(255,255,255,0)");mc.fillStyle=gr;mc.fillRect(0,0,size,size)}
 const left=x-size/2,top=y-size/2;pc.setTransform(dpr,0,0,dpr,0,0);pc.globalCompositeOperation="source-over";pc.clearRect(0,0,size,size);
 for(let yy=0;yy<size;yy+=5){const hh=Math.min(5,size-yy),v=(yy-size/2)/r,f=Math.exp(-3*v*v)*amount;let sx=left-dx*f,sy=top+yy-dy*f-offsetY;let tx=0,ty=yy,sw=size,sh=hh+1;
 if(sx<0){tx=-sx;sw+=sx;sx=0}if(sy<0){ty-=sy;sh+=sy;sy=0}sw=Math.min(sw,W-sx);sh=Math.min(sh,H-sy);if(sw>0&&sh>0)pc.drawImage(source,sx*dpr,sy*dpr,sw*dpr,sh*dpr,tx,ty,sw,sh)}
 pc.globalCompositeOperation="destination-in";pc.drawImage(mask,0,0,size,size);pc.globalCompositeOperation="source-over";
 ctx.save();ctx.globalCompositeOperation="destination-out";ctx.drawImage(mask,left,top,size,size);ctx.globalCompositeOperation="lighter";ctx.drawImage(patch,left,top,size,size);ctx.restore()
 }
})();
/* Measure the font's actual glyph coverage instead of assuming a fixed ramp.
   Directional glyphs preserve important edges; the selected glyphs are baked
   once, not drawn again for each animation frame. */
/* Shape-aware ASCII: actual font ink coverage in a 2 by 3 subcell grid.
   A quantized nearest-neighbour cache avoids a per-pixel glyph search. */
window.steakGlyphs=(()=>{
 const probe=document.createElement("canvas");probe.width=24;probe.height=36;
 const g=probe.getContext("2d",{willReadFrequently:true}),glyphs=[];
 const chars=" .,:;!iIl/\\|_-+=*xXoOaezs%#&@MWHN";
 if(g){g.font="32px ui-monospace,Consolas,monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";
 for(const ch of chars){g.clearRect(0,0,24,36);g.fillText(ch,12,18);const p=g.getImageData(0,0,24,36).data,vec=new Float32Array(6);for(let y=0;y<36;y++)for(let x=0;x<24;x++)vec[Math.floor(y/12)*2+Math.floor(x/12)]+=p[(y*24+x)*4+3]/(255*144);glyphs.push({ch,vec,avg:vec.reduce((a,b)=>a+b,0)/6})}}
 const ramp=glyphs.filter(z=>z.ch!==" ").sort((a,b)=>a.avg-b.avg);
 const max=ramp.at(-1)?.avg||.4,min=ramp[0]?.avg||.02;
 // Density lookup constructed once; equally spaced ink values, not equally
 // spaced character indices. Avoids the previous saturation into one glyph.
 const table=Array.from({length:256},(_,i)=>{let best=Infinity,ch=".";const a=min+(max-min)*i/255;for(const z of ramp){const d=Math.abs(z.avg-a);if(d<best){best=d;ch=z.ch}}return ch});
 function pick(t){return table[Math.round(Math.max(0,Math.min(1,t))*255)]}
 const cache=new Map();
 function match(v,t){let key=Math.round(t*7),mean=0;for(let i=0;i<6;i++){mean+=v[i]/6;key=key*4+Math.round(Math.max(0,Math.min(1,v[i]))*3)}if(cache.has(key))return cache.get(key);
 const desired=min+(max-min)*t;let best=Infinity,ch=pick(t);
 for(const z of ramp){let cost=8*(z.avg-desired)**2;for(let k=0;k<6;k++){const wanted=desired+(v[k]-mean)*max*.65;cost+=(z.vec[k]-wanted)**2}if(cost<best){best=cost;ch=z.ch}}if(cache.size>4096)cache.clear();cache.set(key,ch);return ch}
 return {pick,match,max,min}
})();
window.steakBakeAscii=function({source,out,cols,rows,cell,row,dark,material}){
 const q=document.createElement("canvas");q.width=cols*2;q.height=rows*3;const s=q.getContext("2d",{willReadFrequently:true});if(!s)return;
 s.imageSmoothingEnabled=true;s.imageSmoothingQuality="high";s.drawImage(source,0,0,q.width,q.height);const data=s.getImageData(0,0,q.width,q.height).data;
 out.font=(row*.98)+"px ui-monospace,Consolas,monospace";out.textAlign="center";out.textBaseline="middle";
 const groups=new Map(),v=new Float32Array(6),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const lum=new Float32Array(cols*rows),alpha=new Float32Array(cols*rows),rgb=new Float32Array(cols*rows*3),counts=new Uint32Array(256);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const k=y*cols+x;let a=0,r=0,g=0,b=0;
 for(let i=0;i<6;i++){const j=((y*3+Math.floor(i/2))*q.width+x*2+i%2)*4,f=data[j+3]/255;a+=f;r+=data[j]*f;g+=data[j+1]*f;b+=data[j+2]*f}
 if(a<.42)continue;alpha[k]=a/6;rgb[k*3]=r/=a;rgb[k*3+1]=g/=a;rgb[k*3+2]=b/=a;lum[k]=(r*.2126+g*.7152+b*.0722)/255;if(a>4)counts[Math.round(lum[k]*255)]++}
 let n=counts.reduce((a,b)=>a+b,0),lo=0,hi=255,acc=0;for(let i=0;i<256;i++){acc+=counts[i];if(acc>=n*.035){lo=i;break}}acc=0;for(let i=255;i>=0;i--){acc+=counts[i];if(acc>=n*.035){hi=i;break}}lo=Math.min(lo,78)/255;hi=Math.max(hi,180)/255;
 const lightAt=(x,y,k)=>x>=0&&y>=0&&x<cols&&y<rows&&alpha[y*cols+x]>.25?lum[y*cols+x]:lum[k];
 const used=new Set();
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const k=y*cols+x,a=alpha[k];if(a<.07)continue;const l=lum[k],r=rgb[k*3],g=rgb[k*3+1],b=rgb[k*3+2],max=Math.max(r,g,b),min=Math.min(r,g,b),sat=(max-min)/Math.max(1,max);
 const smooth=(lightAt(x-1,y,k)+lightAt(x+1,y,k)+lightAt(x,y-1,k)+lightAt(x,y+1,k))/4;
 const tone=clamp((l-lo)/Math.max(.34,hi-lo)+(l-smooth)*.58,0,1);
 // Dark paper uses luminous highlights; light paper uses dark ink in shadows
 // and a visible sparse outline in highlights, not a washed-out pastel.
 const density=clamp((dark?(.14+.78*Math.pow(tone,.76)):(.17+.77*Math.pow(1-tone,.72)))*Math.sqrt(a),.05,.98);
 let col;
 if(sat<.12){let z=dark?148+107*tone:30+48*tone;col=dark?[z,z*.96,z*.94]:[z*.94,z*.91,z]}
 else if(dark){const peak=175+80*tone;col=[r,g,b].map(z=>clamp(z/Math.max(1,max)*peak+10,24,255))}
 else{const peak=97+35*tone;col=[r,g,b].map(z=>clamp(z/Math.max(1,max)*peak,12,135))}
 let ch;
 if(a<.89){for(let i=0;i<6;i++){const j=((y*3+Math.floor(i/2))*q.width+x*2+i%2)*4;v[i]=data[j+3]/255}ch=window.steakGlyphs.match(v,density)}
 else ch=window.steakGlyphs.pick(density);
 used.add(ch);const key=col.map(z=>clamp(Math.round(z/10)*10,0,255)).join(",");if(!groups.has(key))groups.set(key,[]);groups.get(key).push([x*cell+cell/2,y*row+row/2,ch]);
 }
 for(const [key,items] of groups){out.fillStyle="rgb("+key+")";for(const [x,y,ch] of items)out.fillText(ch,x,y)}
 window.steakArtStats={material,glyphs:used.size,inkRange:[window.steakGlyphs.min,window.steakGlyphs.max],cells:groups.size?Array.from(groups.values()).reduce((n,x)=>n+x.length,0):0};
};
/* Shared theme for subpages and original ASCII artwork, rendered as a cached
   raster. The home cow has its own renderer. No image downloads or third-party
   assets are required. */
(()=>{
"use strict";
const body=document.body;if(!body.classList.contains("steak-article"))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),host=document.querySelector(".article-art"),canvas=host?.querySelector("canvas");let dark=body.dataset.steakTheme!=="light";
function theme(){dark=body.dataset.steakTheme!=="light";spriteCache=null;if(canvas)draw()}
if(!canvas)return
const c=canvas.getContext("2d"),sample=document.createElement("canvas"),g=sample.getContext("2d",{willReadFrequently:true}),cache=document.createElement("canvas"),cc=cache.getContext("2d");let W=0,H=0,dpr=1,cell=5,row=7.5,visible=true,frame=0,x=-999,y=-999,dx=0,dy=0,hot=0;if(!c||!g||!cc)return
function P(d,fill){g.fillStyle=fill;g.fill(new Path2D(d))}
function L(d,color,w=2){g.strokeStyle=color;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.stroke(new Path2D(d))}
function grad(x,y,x2,y2,colors){let a=g.createLinearGradient(x,y,x2,y2);colors.forEach(([p,v])=>a.addColorStop(p,v));return a}
function ellipse(x,y,rx,ry,fill){g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
let seed=1;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}

function steak(){
g.save();g.rotate(-.16);
const top="M-173 -42 C-184 -81 -151 -116 -103 -124 C-61 -135 -32 -110 3 -117 C49 -135 109 -124 146 -94 C176 -70 187 -24 163 13 C138 44 102 64 60 72 C19 81 -10 66 -50 79 C-97 92 -139 66 -159 37 C-182 7 -184 -13 -173 -42Z";
const side="M-173 -42 C-189 -9 -175 44 -149 68 C-112 105 -66 119 -26 112 C14 106 40 117 79 103 C130 87 165 58 178 17 L178 -22 C154 18 115 44 60 72 C19 81 -10 66 -50 79 C-97 92 -139 66 -159 37Z";
P(side,grad(0,-25,0,117,[[0,"#a55744"],[.22,"#efc4a2"],[.54,"#76362e"],[.8,"#a04839"],[1,"#572b26"]]));
g.save();g.clip(new Path2D(side));seed=624;for(let i=0;i<115;i++){let x=rand()*360-180,y=rand()*120+5;L("M"+x+" "+y+" l"+(rand()*8-4)+" "+(6+rand()*20),rand()>.75?"#dc9c78":"#873d34",.9+rand()*1.3)}g.restore();
P(top,"#e7c8ab");g.save();g.clip(new Path2D(top));
const meat="M-157 -38 C-166 -77 -136 -99 -100 -107 C-58 -119 -32 -94 4 -102 C49 -116 102 -110 133 -82 C158 -61 168 -24 148 7 C127 32 98 52 56 58 C13 68 -12 52 -50 65 C-90 77 -125 51 -145 25 C-162 1 -168 -17 -157 -38Z";
P(meat,grad(-130,-110,120,65,[[0,"#ac2835"],[.18,"#e86e61"],[.43,"#b63c45"],[.72,"#d95a59"],[1,"#7b2935"]]));g.save();g.clip(new Path2D(meat));
P("M-160 -56 Q-117 -102 -63 -92 C-45 -81 -67 -47 -44 -27 Q-10 3 -35 45 Q-85 76 -119 46 Q-156 20 -160 -56Z","#bd4e49");
P("M-35 -84 C-8 -108 62 -107 91 -86 C118 -64 104 -30 73 -19 C45 -8 5 -25 -15 -48Z","#d36c60");
P("M-14 -10 C20 -27 58 -8 78 11 C93 35 58 54 24 54 Q-20 48 -14 -10Z","#c75c54");
P("M110 -78 Q159 -53 157 -19 Q147 15 105 35 Q90 9 101 -20Z","#a84040");
seed=43;for(let i=0;i<1350;i++){let x=rand()*330-165,y=rand()*175-108,r=.45+rand()*2.2;ellipse(x,y,r,r*.34,rand()>.52?"#df8577":"#a54640")}
const veins=["M-154 -56 C-114 -73 -98 -28 -61 -33 S-29 12 -47 50","M-104 -104 Q-75 -79 -61 -66 T-35 -39","M-45 -99 Q-18 -71 16 -67 T72 -85","M-18 -64 C-2 -44 36 -40 62 -30 S89 4 99 36","M19 -23 Q43 7 26 31 T31 64","M115 -87 C87 -60 103 -38 129 -24 T148 5","M-114 28 Q-83 2 -62 12 T-46 46"];
veins.forEach((v,i)=>{L(v,"#cf998c",i===0||i===3?3.8:2.2);L(v,"#ffe1bd",i===0||i===3?1.9:1.1)});
seed=814;for(let i=0;i<150;i++){const x=rand()*296-148,y=rand()*166-104,dir=rand()*Math.PI*2,len=5+rand()*19;let xx=x,yy=y,path="M"+x+" "+y;for(let k=0;k<4;k++){const ang=dir+(rand()-.5)*1.35;xx+=Math.cos(ang)*len/4;yy+=Math.sin(ang)*len/4;path+=" L"+xx+" "+yy}L(path,i%5?"#efb7a5":"#f7d6b6",.45+rand()*1.3);if(i%3===0)L("M"+xx+" "+yy+" l"+(Math.sin(dir)*7)+" "+(-Math.cos(dir)*5),"#eac1a4",.7)} 
seed=921;for(let i=0;i<220;i++){const x=rand()*314-157,y=rand()*172-108;L("M"+x+" "+y+" l"+(2+rand()*8)+" "+(rand()*3-1.5),i%3?"#a83e46":"#ee9280",.5)}
g.restore();g.restore();L(top,"#c98b77",1.2);g.restore()
}
function wheel(x,y,r){ellipse(x,y,r,r,"#b8b8b8");ellipse(x,y,r-5,r-5,"#454545");for(let i=0;i<8;i++){const t=i*Math.PI/4;L("M"+x+" "+y+" L"+(x+Math.cos(t)*(r-5))+" "+(y+Math.sin(t)*(r-5)),"#bbb",3)}ellipse(x,y,5,5,"#ddd")}
function smoker(){
L("M-115 53 L-137 139 M62 55 L78 139 M131 59 L148 137 M-129 114 H143","#6c717b",8);
L("M-114 53 L-134 136 M64 55 L80 136 M-124 110 H140","#b4b7ba",2);
wheel(-128,139,23);wheel(78,139,24);
const barrel="M-150 -40 Q-150 -77 -122 -83 H69 Q106 -80 115 -47 L115 33 Q105 66 76 68 H-119 Q-149 61 -150 28Z";
P(barrel,grad(0,-85,0,70,[[0,"#9c9ca6"],[.12,"#595d67"],[.32,"#282d35"],[.51,"#111820"],[.72,"#424650"],[.87,"#777984"],[1,"#20252d"]]));
ellipse(81,-7,35,74,"#252932");L("M82 -79 Q115 -60 115 -7 Q115 46 81 67","#a8a9af",2.4);
P("M-145 -43 Q-145 -90 -117 -119 L49 -130 Q80 -125 91 -87 L69 -57 -112 -48Z",grad(0,-132,0,-42,[[0,"#d0c8d2"],[.20,"#686a77"],[.56,"#353a45"],[.8,"#4f475a"],[1,"#181b22"]]));
L("M-138 -49 Q-68 -60 68 -60 M-124 -112 L49 -124","#c0bdc9",2.2);L("M-78 -119 L-78 -134 -35 -137 -35 -125","#bbbfc6",4);
P("M-142 -34 Q-136 -50 -116 -53 H67 Q88 -35 87 -7 Q84 19 64 24 H-119 Q-140 18 -142 -34Z","#10141a");
P("M-134 -28 H78 L64 19 H-120Z",grad(0,-28,0,19,[[0,"#27232b"],[.55,"#5c392d"],[1,"#171c22"]]));
g.save();g.clip(new Path2D("M-134 -28 H78 L64 19 H-120Z"));for(let y=-26;y<20;y+=7)L("M-135 "+y+" H81","#9a999e",1.6);for(let x=-127;x<85;x+=13)L("M"+x+" -30 l-8 51","#656773",1.2);g.restore();
for(const [x,y] of [[-75,-11],[6,-9]]){g.save();g.translate(x,y);P("M-29 -7 Q-20 -20 6 -17 Q30 -15 31 0 Q18 17 -12 15 Q-32 12 -29 -7Z",grad(0,-20,0,15,[[0,"#d08b53"],[.35,"#9a4a32"],[1,"#4e2a24"]]));for(let a=-21;a<22;a+=9)L("M"+a+" -14 l14 29","#3b2721",2.4);g.restore()}
P("M-133 -78 V-159 H-111 V-75Z",grad(-134,-100,-110,-100,[[0,"#242932"],[.37,"#a5a5b0"],[.65,"#505260"],[1,"#22262e"]]));P("M-140 -158 H-104 V-165 H-140Z","#b8b9bf");
P("M105 0 H151 Q180 2 180 30 V59 Q179 77 151 79 H104Z",grad(0,0,0,79,[[0,"#a4a4ae"],[.18,"#515563"],[.5,"#20252d"],[.87,"#55535e"],[1,"#292d35"]]));
ellipse(151,38,27,38,"#333842");ellipse(151,38,20,31,"#181e25");L("M151 12 V63 M133 38 H168","#838994",2);ellipse(151,38,4,4,"#d6a36d");L("M105 2 Q140 -6 154 2 M127 26 H154","#a6a9b3",2.5);
L("M-139 33 Q-140 57 -119 61 H75 M-132 39 H-94 M-95 39 V47 H-131","#b7b4be",2);
ellipse(-11,-97,11,11,"#d2c8c6");ellipse(-11,-97,8,8,"#252a31");L("M-11 -97 l4 -5","#edab70",1.7);
for(const x of [-118,-84,35,68])for(const y of [-61,36])ellipse(x,y,2,2,"#d5c8c0");
for(let x=-122;x<133;x+=16)L("M"+x+" 105 l11 8","#848894",1.5)
}
function grill(){
L("M-94 68 L-125 161 M84 69 L119 161 M0 98 L0 162","#b0b0b0",8);wheel(117,157,13);ellipse(0,135,74,13,"#8d8d8d");
g.save();g.translate(52,-67);g.rotate(-.48);ellipse(0,0,101,63,"#9898a3");ellipse(0,3,94,56,grad(0,-55,0,58,[[0,"#252b35"],[.23,"#53596a"],[.53,"#8c8393"],[.81,"#393e4d"],[1,"#1c202a"]]));L("M-27 -65 V-79 H28 V-65","#d8d8d8",6);g.restore();
P("M-144 12 Q-122 113 0 115 Q120 113 144 12 Q102 63 0 66 Q-102 63 -144 12Z",grad(0,0,0,116,[[0,"#b6adb0"],[.19,"#626977"],[.45,"#303640"],[.74,"#151b23"],[1,"#56505e"]]));
ellipse(0,13,145,62,"#e4c3c8");ellipse(0,13,136,55,"#151920");
g.save();g.beginPath();g.ellipse(0,13,135,53,0,0,Math.PI*2);g.clip();seed=642;for(let i=0;i<95;i++){let x=rand()*270-135,y=rand()*104-39;ellipse(x,y,4+rand()*7,3+rand()*5,i%4?"#61342a":"#ff9145")}for(let i=-130;i<=130;i+=12)L("M"+i+" -52 l-12 120","#a0a6ac",1.7);g.restore();
for(const [x,y] of [[-56,-3],[34,23]]){g.save();g.translate(x,y);g.rotate(-.25);P("M-40 -12 Q-26 -27 5 -23 Q39 -23 43 -3 Q43 20 15 24 Q-20 27 -41 10Z","#ac784d");P("M-33 -10 Q-13 -23 13 -18 Q37 -12 35 2 Q29 17 6 18 Q-22 20 -33 6Z",grad(-30,-23,30,20,[[0,"#d58b50"],[.4,"#b35435"],[1,"#713631"]]));for(let i=-28;i<26;i+=9)L("M"+i+" -15 l14 30","#4b4b4b",2);g.restore()}
L("M-132 40 Q-104 91 0 98 Q85 99 131 42","#a68fae",2);for(let i=0;i<7;i++)ellipse(-42+i*14,90,3,3,"#c5a9ba");ellipse(0,76,14,7,"#b8a2b8");ellipse(0,76,9,4,"#4a374e");L("M-144 11 H-166 V29 H-143 M144 11 H166 V29 H144","#bdbdbd",5);
}
function knife(){
g.save();g.rotate(-.08);
// Slightly elliptical, dark stoneware. A restrained rim keeps the eye on the food.
ellipse(0,28,184,111,"#201e24");
ellipse(0,17,184,112,grad(-150,-82,120,126,[[0,"#87808b"],[.25,"#5a5763"],[.52,"#44424d"],[.79,"#78727e"],[1,"#2c2933"]]));
ellipse(0,14,174,102,"#4b4852");
ellipse(0,12,158,87,grad(0,-76,0,104,[[0,"#28272e"],[.30,"#45424b"],[.70,"#58515b"],[1,"#3a3741"]]));
L("M-169 -12 Q-142 -91 -24 -96 Q110 -109 168 -18","#aaa3ab",2.2);
L("M-164 52 Q-91 135 54 113 Q132 102 168 48","#827983",1.8);
// Each piece shares the same broad cross-section: browned perimeter, a narrow
// grey-brown transition band, warm rose centre and irregular muscle grain.
// Slices are turned onto the broad cut surface, not stacked into a log.
function strip(x,y,angle,length,width,n){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(length/112,width/42);
 const shape="M-54 -14 C-48 -23 -31 -22 -17 -19 Q-7 -18 5 -21 C24 -26 44 -20 53 -12 Q59 -6 54 6 C49 18 35 22 14 19 Q-5 15 -21 21 C-36 24 -49 17 -55 8 Q-60 -3 -54 -14Z";
 const lean="M-49 -11 C-42 -19 -30 -17 -18 -15 Q-4 -13 7 -17 C23 -21 43 -16 49 -9 Q53 -4 49 5 C44 14 32 17 14 15 Q-4 12 -21 17 C-34 19 -44 13 -50 5 Q-54 -3 -49 -11Z";
 const pink="M-44 -8 C-36 -14 -27 -12 -15 -11 Q-3 -9 8 -13 C23 -17 38 -12 44 -6 Q47 0 42 6 C34 12 24 12 13 11 Q-3 8 -20 13 C-31 15 -40 9 -44 3 Q-48 -2 -44 -8Z";
 // Contact shadow and thick seared side wall.
 ellipse(1,8,60,27,"#211c22");
 g.save();g.translate(0,7);P(shape,grad(-48,-20,50,24,[[0,"#6c3826"],[.25,"#37231d"],[.62,"#82472c"],[1,"#39251f"]]));g.restore();
 P(shape,grad(-45,-18,50,20,[[0,"#c48a52"],[.2,"#70412b"],[.46,"#39251e"],[.76,"#9a5834"],[1,"#5a2e22"]]));
 P(lean,grad(-42,-14,44,16,[[0,"#b17c69"],[.33,"#a56659"],[.75,"#c28a76"],[1,"#976054"]]));
 P(pink,grad(-42,-10,42,12,[[0,"#c96068"],[.22,"#ef9a93"],[.48,"#d9757e"],[.72,"#f1a5a0"],[1,"#bc5363"]]));
 g.save();g.clip(new Path2D(pink));seed=881+n*19;
 for(let i=0;i<115;i++){const xx=rand()*100-50,yy=rand()*36-18;L("M"+xx+" "+yy+" q"+(2+rand()*3)+" "+(rand()*2-1)+" "+(5+rand()*6)+" "+(rand()*3-1.5),i%5?"#9e45534a":"#ffcfb9",.4+rand()*.65)}
 L("M-40 -6 Q-24 -1 -9 -5 T18 -7 Q30 -7 40 -3","#f5b2a1",1.1);
 g.restore();
 // Irregular fat seam, char speckles and a few highlights rather than repeated grill stripes.
 L("M-52 -10 C-42 -20 -31 -18 -16 -16 Q-7 -14 5 -18 C22 -24 37 -18 46 -13","#e2b184",1.7);
 g.save();g.clip(new Path2D(shape));seed=617+n*43;
 for(let i=0;i<90;i++){const xx=rand()*114-57,yy=rand()*44-22;if(Math.abs(yy)>13||Math.abs(xx)>47)ellipse(xx,yy,.45+rand()*.9,.45+rand()*.5,i%4?"#40271f":"#e9ad69")}
 g.restore();g.restore()
}
// A compact fan with actual gaps between slices, broad faces unobscured.
// All five pieces fit within the plate, with modest differences in cut width.
strip(49,-48,-.46,147,39,0);
strip(28,-23,-.39,161,43,1);
strip(5,3,-.30,166,45,2);
strip(-20,30,-.20,158,43,3);
strip(-50,56,-.08,131,35,4);
g.restore()
}
function embers(){seed=552;for(let i=0;i<140;i++){const x=rand()*340-170,y=rand()*100+10,r=rand()*10+1;ellipse(x,y,r,r*(.3+rand()*.6),["#333","#777","#aaa","#ddd"][Math.floor(rand()*4)])}}
function resize(){const b=canvas.getBoundingClientRect(),nw=Math.max(1,Math.round(b.width)),nh=Math.max(1,Math.round(b.height));if(nw===W&&nh===H)return;W=nw;H=nh;dpr=Math.min(devicePixelRatio||1,1.5);cell=W<760?3.5:4;row=cell*1.42;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);cache.width=canvas.width;cache.height=canvas.height;cc.setTransform(dpr,0,0,dpr,0,0);sample.width=Math.ceil(W/cell)*2;sample.height=Math.ceil(H/row)*2;draw()}
function draw(){if(!W||!H)return;const C=sample.width/2,R=sample.height/2,mobile=matchMedia("(max-width:900px)").matches;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,C,R);g.save();g.translate(C*(mobile?.51:.74),R*(mobile?.49:.53));const motif=body.dataset.art,scale=Math.min(C*(mobile?.94:.50)/390,R*(mobile?.83:.86)/(motif==="smoker"?375:350)*row/cell);g.scale(scale,scale*cell/row);({smoker,steak,grill,knife,embers}[motif]||steak)();g.restore();cc.clearRect(0,0,W,H);window.steakBakeAscii({source:sample,out:cc,cols:C,rows:R,cell,row,dark,material:motif});lastPaint=0;paint(performance.now())}


let spriteCache=null;
function makeSprites(){
const smoke=[],fire=[];
function sprite(w,h,draw){const s=document.createElement("canvas");s.width=w;s.height=h;const t=s.getContext("2d");t.textAlign="center";t.textBaseline="middle";t.font="6px ui-monospace,monospace";draw(t,w,h);return s}
for(let variant=0;variant<4;variant++)smoke.push(sprite(108,84,(t,w,h)=>{for(let yy=3;yy<h;yy+=5)for(let xx=3;xx<w;xx+=4){const u=(xx-w/2)/(w*.48),v=(yy-h/2)/(h*.46);let a=Math.exp(-3.2*(u*u+v*v))*(.65+.35*Math.sin(xx*.19+yy*.13+variant*1.8)**2);a*=Math.max(0,1-Math.pow(Math.hypot(u,v),3));if(a<.06)continue;t.globalAlpha=Math.min(.88,a*1.15);t.fillStyle="#d1b4a1";t.fillText(".:;+*x%"[Math.min(6,Math.floor(a*7))],xx,yy)}}));
for(let variant=0;variant<8;variant++)fire.push(sprite(76,92,(t,w,h)=>{const phase=variant/8*Math.PI*2;for(let yy=4;yy<h;yy+=5)for(let xx=3;xx<w;xx+=4){const z=1-yy/h,cx=w/2+Math.sin(z*7+phase)*z*10,width=(1-z)**.85*28+2,dist=Math.abs(xx-cx)/width;if(dist>1||z>.94)continue;const a=(1-dist*dist)*Math.sin(Math.PI*Math.min(.98,(1-z)*.95+.02))**.45;t.globalAlpha=Math.min(.94,a);t.fillStyle=z>.58?"#f55d32":z>.27?"#fba047":"#f6d28b";t.fillText(z>.62?"+":z>.28?"*":"#",xx,yy)}}));
const ember=sprite(12,16,(t)=>{t.fillStyle="#ffa34f";t.font="10px monospace";t.fillText("*",6,8)});
return {smoke,fire,ember}
}

let lastPaint=0,mouseX=-999,mouseY=-999,px=-999,py=-999,strength=0,previousPaint=0;
function wake(){if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint)}
function paint(t){frame=0;if(!W||!H)return;if(lastPaint&&t-lastPaint<(strength>.015?15:32)){wake();return}const dt=previousPaint?Math.min(50,t-previousPaint):16.7;previousPaint=t;lastPaint=t;
const motif=body.dataset.art,mobile=matchMedia("(max-width:900px)").matches,ax=W*(mobile?.51:.74),ay=H*(mobile?.49:.53),u=Math.min(W*(mobile?.94:.50)/390,H*(mobile?.83:.86)/(motif==="smoker"?375:350));
const motion=reduced.matches?0:Math.sin(t*.0011),float=motif==="steak"?motion*5:motif==="knife"?motion*2:0;
c.clearRect(0,0,W,H);c.drawImage(cache,0,float,W,H);
const ease=1-Math.exp(-dt/48);if(mouseX>=0){px+=(mouseX-px)*ease;py+=(mouseY-py)*ease}strength*=Math.exp(-dt/145);
if(!reduced.matches&&strength>.015)window.steakSoftWarp(c,cache,W,H,dpr,px,py,Math.min(120,W*.13),dx,dy,strength,float);
if(!reduced.matches&&["smoker","grill","embers"].includes(motif)){
 if(!spriteCache)spriteCache=makeSprites();
 const {smoke,fire,ember}=spriteCache;
 if(motif==="smoker"||motif==="grill"){
  const origins=motif==="smoker"?[[-122,-163]]:[[-50,-27],[35,-23]];
  for(let k=0;k<origins.length;k++){const [ox,oy]=origins[k],height=Math.min(H*.28,Math.max(60,ay+oy*u-10));for(let i=0;i<9;i++){const f=(i/9+t*.000095+k*.32)%1;const spread=(.40+f*1.05)*u,sx=ax+ox*u+Math.sin(f*5.6-t*.0008+k)*f*27+f*30,sy=ay+oy*u-f*height;const fade=Math.sin(Math.PI*f)**.85;c.globalAlpha=fade*(motif==="smoker"?.76:.31);c.drawImage(smoke[(i+k)%4],sx-54*spread,sy-42*spread,108*spread,84*spread)}}
  if(motif==="grill"){for(let i=0;i<5;i++){const phase=(t*.005+i*1.83)%8,a=Math.floor(phase),b=(a+1)%8,blend=phase-a,sx=ax+(-91+i*45)*u,sy=ay+16*u,fw=(25+5*Math.sin(i*3))*u,fh=(38+7*Math.sin(t*.003+i*2))*u;c.globalAlpha=.88*(1-blend);c.drawImage(fire[a],sx-fw/2,sy-fh,fw,fh);c.globalAlpha=.88*blend;c.drawImage(fire[b],sx-fw/2,sy-fh,fw,fh)}}
 }
 if(motif==="embers"){for(let i=0;i<36;i++){const f=(i/36+t*.00019)%1;c.globalAlpha=(1-f)*.75;c.drawImage(ember,ax+Math.sin(i*17)*135*u+Math.sin(f*9)*15,ay+65*u-f*H*.35,8*u,11*u)}}
 c.globalAlpha=1
}
if(!reduced.matches)wake()
}
host.parentElement.addEventListener("pointermove",e=>{if(reduced.matches||e.pointerType==="touch")return;const b=host.getBoundingClientRect(),nx=e.clientX-b.left,ny=e.clientY-b.top;if(mouseX<0){px=nx;py=ny;dx=dy=0}else{dx=Math.max(-20,Math.min(20,(nx-mouseX)*.65));dy=Math.max(-15,Math.min(15,(ny-mouseY)*.5))}mouseX=nx;mouseY=ny;strength=1;wake()},{passive:true});
host.parentElement.addEventListener("pointerleave",()=>{mouseX=mouseY=-999});new ResizeObserver(resize).observe(host);new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else if(frame){cancelAnimationFrame(frame);frame=0}}).observe(host);document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else wake()});reduced.addEventListener("change",()=>{if(frame){cancelAnimationFrame(frame);frame=0}draw()});
const movie=document.querySelector(".watch-film video");if(movie){const sync=()=>{if(reduced.matches||document.hidden)movie.pause()};new IntersectionObserver(([e])=>{if(e.isIntersecting&&!reduced.matches&&!document.hidden)movie.play().catch(()=>{});else movie.pause()},{threshold:.18}).observe(movie);document.addEventListener("visibilitychange",sync)}
const links=[...document.querySelectorAll(".toc a[href^='#']")];if(links.length){const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){links.forEach(a=>a.removeAttribute("aria-current"));links.find(a=>a.hash==="#"+entry.target.id)?.setAttribute("aria-current","true")}}},{rootMargin:"-15% 0px -65% 0px"});links.forEach(a=>{const el=document.getElementById(a.hash.slice(1));if(el)obs.observe(el)})}
document.addEventListener("steak-theme-change",theme);requestAnimationFrame(resize);
})();

/* Perspective grid: continuous fade, original geometry, cached line paths. */
(()=>{
"use strict";
const body=document.body;if(!body.matches(".steak-home,.steak-article"))return;
const reduced=matchMedia("(prefers-reduced-motion: reduce)"),hero=document.querySelector(".steak-home .hero-top,.steak-article .articlehead,.steak-article .watch-hero");if(!hero)return;
const layer=document.createElement("canvas");layer.className="steak-perspective-grid";layer.setAttribute("aria-hidden","true");body.prepend(layer);const ctx=layer.getContext("2d");if(!ctx)return;
let W=0,H=0,dpr=1,lines=[],base=null,baseGradient=null,frame=0,last=0,active=false,dirty=true,mx=-999,my=-999,px=-999,py=-999,amp=0,target=0,lastMove=0;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);layer.width=Math.round(W*dpr);layer.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);lines=[];base=new Path2D();const cx=W*.53,cy=H*.48,outer=2.15;
function proj(x,y,z){const f=1/(1+z*1.7);return [cx+x*W*f,cy+y*H*f]}
function line(fn,n=40){const xy=new Float32Array((n+1)*2),p=new Path2D();let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;for(let i=0;i<=n;i++){const [x,y]=fn(i/n);xy[i*2]=x;xy[i*2+1]=y;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);if(i)p.lineTo(x,y);else p.moveTo(x,y)}lines.push({xy,p,l,r,t,b});base.addPath(p)}
for(const side of [-1,1]){for(let i=-12;i<=12;i++){const x=i/12*outer;line(t=>proj(x,side*.82,t*7),54)}for(let j=0;j<19;j++){const z=j*.36;line(t=>proj((t*2-1)*outer,side*.82,z),55)}for(let i=-6;i<=6;i++){const y=i/6*.82;line(t=>proj(side*outer,y,t*7),45)}for(let j=0;j<19;j++){const z=j*.36;line(t=>proj(side*outer,(t*2-1)*.82,z),24)}}
baseGradient=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(W,H)*.55);const color=body.dataset.steakTheme==="light"?"96,72,83":"180,153,143";baseGradient.addColorStop(0,"rgba("+color+",0)");baseGradient.addColorStop(.28,"rgba("+color+",.065)");baseGradient.addColorStop(.65,"rgba("+color+",.145)");baseGradient.addColorStop(1,"rgba("+color+",.17)");dirty=true;check();wake()}
function check(){const next=hero.getBoundingClientRect().bottom<H*.15;if(next===active)return;layer.style.opacity=next?"1":"0";active=next;if(!active&&frame){cancelAnimationFrame(frame);frame=0;last=0}if(active){dirty=true;wake()}}
function wake(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
function draw(t){frame=0;if(!active||document.hidden||!base)return;const dt=last?Math.min(50,t-last):16.7;last=t;const k=1-Math.exp(-dt/85);if(mx>=0){px+=(mx-px)*k;py+=(my-py)*k}if(t-lastMove>160)target=0;amp+=(target-amp)*k;const radius=Math.min(230,Math.max(115,W*.16));const live=!reduced.matches&&amp>.006&&px>=0;let path=base;
if(live){path=new Path2D();const extent=radius*1.65,limit=extent*extent;for(const ln of lines){if(ln.r<px-extent||ln.l>px+extent||ln.b<py-extent||ln.t>py+extent){path.addPath(ln.p);continue}const xy=ln.xy;for(let i=0;i<xy.length;i+=2){let x=xy[i],y=xy[i+1],dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2<limit){const f=Math.exp(-d2/(radius*radius)*2.5)*amp;x-=dx*f*.22;y+=-dy*f*.22+f*38}if(i)path.lineTo(x,y);else path.moveTo(x,y)}}}
ctx.clearRect(0,0,W,H);ctx.lineWidth=.75;ctx.strokeStyle=baseGradient;ctx.stroke(path);
if(live){const glow=ctx.createRadialGradient(px,py,0,px,py,radius*1.45);const rgb=body.dataset.steakTheme==="light"?"184,47,43":"255,99,76";for(const [p,a] of [[0,.47],[.2,.41],[.4,.27],[.65,.105],[.82,.027],[1,0]])glow.addColorStop(p,"rgba("+rgb+","+(a*amp)+")");ctx.lineWidth=1.05;ctx.strokeStyle=glow;ctx.stroke(path)}
dirty=false;if(target>.006||amp>.006||mx>=0&&Math.abs(px-mx)+Math.abs(py-my)>1)wake();else{last=0;if(amp>0){amp=0;ctx.clearRect(0,0,W,H);ctx.lineWidth=.75;ctx.strokeStyle=baseGradient;ctx.stroke(base)}}}
document.addEventListener("pointermove",e=>{if(!active||reduced.matches||e.pointerType==="touch")return;if(mx<0){px=e.clientX;py=e.clientY}mx=e.clientX;my=e.clientY;target=1;lastMove=performance.now();wake()},{passive:true});document.documentElement.addEventListener("pointerleave",()=>{target=0;wake()});window.addEventListener("scroll",check,{passive:true});window.addEventListener("resize",resize);document.addEventListener("steak-theme-change",resize);document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;last=0}else if(active)wake();else check()});reduced.addEventListener("change",()=>{target=amp=0;wake()});resize()

})();
