import {chromium} from "playwright";
import fs from "node:fs";
const profile=process.env.PROFILE||"desktop";
const configs={"low-mobile":[360,800,6,true],"mid-mobile":[390,844,4,true],"tablet":[768,1024,2,true],"desktop":[1440,900,1,false],"large-desktop":[1920,1080,1,false]};
const [width,height,cpu,mobile]=configs[profile],browser=await chromium.launch({channel:"chrome",headless:true,args:["--no-sandbox","--enable-unsafe-swiftshader"]});
const base="https://mdanikhasan-me.github.io/Salty-Steak-/";
fs.mkdirSync("browser-reports",{recursive:true});let failed=0;const all=[];
for(const slug of ["","engineering/","roadmap/","computer-use/","ai-harness/","watch/","benchmarks/"]){
const name=slug.replace("/","")||"home",ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,colorScheme:"dark"}),page=await ctx.newPage(),errors=[],r={name,profile,width,height,cpu,errors};page.on("pageerror",e=>errors.push(String(e)));
try{
const session=await ctx.newCDPSession(page);await session.send("Emulation.setCPUThrottlingRate",{rate:cpu});
await page.addInitScript(()=>{window.longTasks=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.longTasks.push(e.duration)}).observe({type:"longtask",buffered:true})}catch{}});
const resp=await page.goto(base+slug,{waitUntil:"domcontentloaded",timeout:40000});if(!resp?.ok())throw Error("HTTP");
await page.waitForFunction(()=>{const c=document.querySelector(".article-art canvas,#steak-cows");if(!c||!c.width||!c.height)return false;const p=document.createElement("canvas");p.width=p.height=24;const g=p.getContext("2d");g.drawImage(c,0,0,24,24);return g.getImageData(0,0,24,24).data.some((n,i)=>i%4===3&&n>8)},null,{timeout:25000});
r.layout=await page.evaluate(()=>{const a=document.querySelector(".article-art,.steak-scene"),h=document.querySelector("h1"),box=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom,right:b.right}};return {heading:h.innerText,headingBox:box(h),art:box(a),scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,canonical:document.querySelector('link[rel=canonical]')?.href,author:!!document.querySelector('a[rel=author]'),theme:document.body.dataset.steakTheme,controls:document.querySelectorAll("[data-theme-toggle]").length,menus:document.querySelectorAll("[data-appearance-choice]").length}});
if(!r.layout.heading||r.layout.controls!==1||r.layout.menus||r.layout.theme!=="dark"||!r.layout.author||r.layout.canonical!==base+slug)throw Error("page contract");
if(r.layout.scrollWidth>r.layout.viewport+2)throw Error("horizontal overflow");
if(mobile&&r.layout.headingBox.bottom>r.layout.art.y+2)throw Error("mobile art overlap");
await page.screenshot({path:"browser-reports/"+name+"-dark.png"});
r.motion=await page.evaluate(()=>new Promise(resolve=>{const times=[],start=performance.now();let last=start;function tick(t){times.push(t-last);last=t;if(t-start<1800)requestAnimationFrame(tick);else{times.sort((a,b)=>a-b);resolve({samples:times.length,medianFrameMs:times[Math.floor(times.length*.5)],p95FrameMs:times[Math.floor(times.length*.95)],longTasks:window.longTasks,estimatedRafFps:1000/(times.reduce((a,b)=>a+b,0)/times.length)})}}requestAnimationFrame(tick)}));
// Observe actual interaction phases. The idle callback rate is not renderer FPS.
await session.send("Performance.enable");
await page.evaluate(()=>{window.activePerf={frames:[],longFrames:[],events:[],longTasks:[],shifts:[],resources:[]};const p=window.activePerf;
for(const [type,key] of [["long-animation-frame","longFrames"],["event","events"],["longtask","longTasks"],["layout-shift","shifts"],["resource","resources"]]){try{new PerformanceObserver(list=>{for(const e of list.getEntries()){if(key==="shifts"&&e.hadRecentInput)continue;p[key].push({name:key==="resources"?new URL(e.name,location.href).pathname:e.name,duration:e.duration,startTime:e.startTime,delay:e.processingStart?e.processingStart-e.startTime:undefined,value:e.value,bytes:e.transferSize,interactionId:e.interactionId,blockingDuration:e.blockingDuration})}}).observe({type,buffered:false,...(type==="event"?{durationThreshold:16}:{})})}catch{}}
window.beginFrameSample=()=>{p.frames=[];window.sampling=true;let last=performance.now();function sample(t){if(!window.sampling)return;p.frames.push(t-last);last=t;requestAnimationFrame(sample)}requestAnimationFrame(sample)};
window.endFrameSample=()=>{window.sampling=false;const f=p.frames.slice(1).sort((a,b)=>a-b);return {count:f.length,p50:f[Math.floor(f.length*.5)]??null,p95:f[Math.floor(f.length*.95)]??null,p99:f[Math.floor(f.length*.99)]??null,over33ms:f.filter(x=>x>33.4).length,over50ms:f.filter(x=>x>50).length}};
});
const metricSnapshot=async()=>Object.fromEntries((await session.send("Performance.getMetrics")).metrics.map(x=>[x.name,x.value]));
const before=await metricSnapshot();
await page.evaluate(()=>window.beginFrameSample());
if(!mobile){const art=await page.locator(".article-art,.steak-scene").first().boundingBox();for(let i=0;i<30;i++){const x=Math.max(4,Math.min(width-4,art.x+art.width*(.55+.26*Math.sin(i*.31)))),y=Math.max(4,Math.min(height-4,art.y+art.height*(.5+.24*Math.cos(i*.31))));await page.mouse.move(x,y);await page.waitForTimeout(16)}}
else {await page.waitForTimeout(500)}
r.hoverFrames=await page.evaluate(()=>window.endFrameSample());
await page.evaluate(()=>window.beginFrameSample());
if(mobile){await session.send("Input.synthesizeScrollGesture",{x:Math.round(width*.5),y:Math.round(height*.75),yDistance:-Math.min(height*2,1400),speed:700,gestureSourceType:"touch"}).catch(async()=>page.evaluate(()=>window.scrollBy({top:innerHeight*1.5,behavior:"smooth"})))}
else {for(let i=0;i<12;i++){await page.mouse.wheel(0,110);await page.waitForTimeout(55)}}
await page.waitForTimeout(450);r.scrollFrames=await page.evaluate(()=>window.endFrameSample());
await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));await page.waitForTimeout(250);
const after=await metricSnapshot();r.renderCosts={taskMs:(after.TaskDuration-before.TaskDuration)*1000,scriptMs:(after.ScriptDuration-before.ScriptDuration)*1000,layoutMs:(after.LayoutDuration-before.LayoutDuration)*1000,layoutCount:after.LayoutCount-before.LayoutCount,heapBytes:after.JSHeapUsedSize,domNodes:after.Nodes};
await page.locator("[data-theme-toggle]").click();await page.waitForFunction(()=>document.body.dataset.steakTheme==="light");await page.waitForTimeout(350);r.interactionEvidence=await page.evaluate(()=>window.activePerf);await page.screenshot({path:"browser-reports/"+name+"-light.png"});await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>document.body.dataset.steakTheme==="light");r.themePersistence=true; r.artStats=await page.evaluate(()=>window.steakArtStats||null); if(name==="home"){await page.locator(".steak-gallery-viewport").scrollIntoViewIfNeeded(); await page.waitForFunction(()=>document.querySelector(".steak-gallery-viewport")?.dataset.mesh==="true",null,{timeout:20000});r.galleryMesh=true;await page.evaluate(()=>window.scrollBy({top:150,behavior:"smooth"}));await page.waitForTimeout(200);r.galleryArtVisible=await page.locator(".steak-gallery-webgl").isVisible();}
if(errors.length)throw Error("JavaScript exception");
r.pass=true;
}catch(e){r.pass=false;r.failure=String(e);failed++;try{await page.screenshot({path:"browser-reports/"+name+"-failure.png"})}catch{}}
finally{console.log("BROWSER",JSON.stringify(r));all.push(r);await ctx.close()}}
await browser.close();fs.writeFileSync("browser-reports/results.json",JSON.stringify(all,null,2));if(failed)process.exitCode=1;
