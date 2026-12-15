/* منطق MOKA RUN: جري لا نهائي، ثلاث أرواح، وثلاث درجات صعوبة */
(()=>{"use strict";
const $=id=>document.getElementById(id),canvas=$("gameCanvas"),ctx=canvas.getContext("2d");
const DIFFICULTIES={easy:{speed:300,min:1.55,max:2.15},normal:{speed:390,min:1.2,max:1.75},hard:{speed:480,min:.92,max:1.38}};
const BEST="mokaRunBestV2";let best=+(localStorage.getItem(BEST)||0),state="home",cfg=DIFFICULTIES.normal;
let score=0,stars=0,lives=3,level=1,speed=390,timer=1,prev=0,world=0,muted=false,audio;
const ground=485,p={x:135,y:409,w:52,h:76,vy:0,ground:true,shield:0};let blocks=[],coins=[],dust=[];
function screen(id){document.querySelectorAll(".screen").forEach(e=>e.classList.remove("active"));if(id)$(id).classList.add("active")}
function hud(){$("scoreValue").textContent=Math.floor(score);$("starsValue").textContent=stars;$("livesValue").textContent="❤️".repeat(lives)+"🖤".repeat(3-lives);$("levelValue").textContent="المستوى "+level}
function beep(f=500){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=.06;o.connect(g);g.connect(audio.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.stop(audio.currentTime+.12)}catch(e){}}
function start(){cfg=DIFFICULTIES[$("difficultySelect").value];score=stars=0;lives=3;level=1;speed=cfg.speed;timer=.8;blocks=[];coins=[];dust=[];p.y=ground-p.h;p.vy=0;p.ground=true;p.shield=0;state="playing";$("hud").classList.remove("hidden");$("pauseBtn").classList.remove("hidden");screen(null);prev=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
let raf=0;
function jump(){if(state==="playing"&&p.ground){p.vy=-760;p.ground=false;beep(430)}}
function pause(){if(state==="playing"){state="paused";screen("pauseScreen")}}
function resume(){if(state==="paused"){state="playing";prev=performance.now();screen(null);raf=requestAnimationFrame(loop)}}
function home(){state="home";cancelAnimationFrame(raf);$("hud").classList.add("hidden");$("pauseBtn").classList.add("hidden");$("bestHome").textContent=best;$("bestTop").textContent=best;screen("homeScreen");draw()}
function finish(){state="ended";let total=Math.floor(score+stars*25);best=Math.max(best,total);localStorage.setItem(BEST,String(best));$("finalScore").textContent=total;$("finalStars").textContent=stars;$("finalBest").textContent=best;$("bestTop").textContent=best;$("hud").classList.add("hidden");$("pauseBtn").classList.add("hidden");screen("endScreen")}
function spawn(){let h=42+Math.random()*42;blocks.push({x:canvas.width+25,y:ground-h,w:32+Math.random()*22,h});if(Math.random()<.8)coins.push({x:canvas.width+160,y:ground-125-Math.random()*90,r:15,spin:0});timer=cfg.min+Math.random()*(cfg.max-cfg.min)}
function hit(a,b){return a.x+10<b.x+b.w&&a.x+a.w-10>b.x&&a.y+10<b.y+b.h&&a.y+a.h-5>b.y}
function lose(){if(p.shield>0)return;lives--;p.shield=1.2;beep(130);if(lives<=0)finish()}
function update(dt){world+=dt;score+=dt*(8+level);level=Math.min(3,1+Math.floor(score/220));speed=cfg.speed+(level-1)*105+Math.min(score*.24,150);p.vy+=1900*dt;p.y+=p.vy*dt;if(p.y+p.h>=ground){p.y=ground-p.h;p.vy=0;p.ground=true}p.shield=Math.max(0,p.shield-dt);timer-=dt;if(timer<=0)spawn();
blocks.forEach(b=>{b.x-=speed*dt;if(hit(p,b)){b.x=-1000;lose()}});blocks=blocks.filter(b=>b.x+b.w>-20);
coins.forEach(c=>{c.x-=speed*dt;c.spin+=dt*5;if(Math.hypot(p.x+p.w/2-c.x,p.y+p.h/2-c.y)<c.r+28){c.x=-100;stars++;score+=25;beep(850)}});coins=coins.filter(c=>c.x>-30);hud()}
function rr(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function draw(){let g=ctx.createLinearGradient(0,0,0,600);g.addColorStop(0,"#101d3b");g.addColorStop(1,"#263c62");ctx.fillStyle=g;ctx.fillRect(0,0,900,600);
ctx.fillStyle="#fff";for(let i=0;i<50;i++){ctx.globalAlpha=.25+(i%3)*.13;ctx.fillRect((i*173+31)%900,(i*79+23)%260,3,3)}ctx.globalAlpha=1;
let shift=world*24%150;for(let i=-1;i<8;i++){let x=i*150-shift,h=100+(i*47+500)%115;ctx.fillStyle="#172b4b";ctx.fillRect(x,ground-h,112,h);ctx.fillStyle="#345174";for(let y=ground-h+18;y<ground-15;y+=26)for(let xx=x+15;xx<x+100;xx+=29)ctx.fillRect(xx,y,8,10)}
ctx.fillStyle="#0a1428";ctx.fillRect(0,ground,900,115);ctx.fillStyle="#52e4f2";ctx.fillRect(0,ground,900,5);ctx.strokeStyle="#34547c";ctx.lineWidth=3;for(let x=-(world*speed*.65%100);x<900;x+=100){ctx.beginPath();ctx.moveTo(x,520);ctx.lineTo(x-45,600);ctx.stroke()}
blocks.forEach(b=>{rr(b.x,b.y,b.w,b.h,9,"#ff648d");rr(b.x+5,b.y+7,b.w-10,9,5,"#ffd0dc")});
coins.forEach(c=>{ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.spin);ctx.fillStyle="#ffdb69";ctx.beginPath();for(let i=0;i<10;i++){let r=i%2?7:16,a=-Math.PI/2+i*Math.PI/5,x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();ctx.restore()});
if(!(p.shield>0&&Math.floor(world*14)%2===0)){rr(p.x,p.y+20,p.w,p.h-20,13,"#52dff2");rr(p.x+7,p.y,p.w-14,34,11,"#b4f6ff");ctx.fillStyle="#10213b";ctx.fillRect(p.x+31,p.y+13,6,6);rr(p.x+5,p.y+64,17,14,5,"#fff");rr(p.x+29,p.y+64,17,14,5,"#fff")}
}
function loop(now){if(state!=="playing")return;let dt=Math.min((now-prev)/1000,.033);prev=now;update(dt);draw();if(state==="playing")raf=requestAnimationFrame(loop)}
$("startBtn").onclick=start;$("retryBtn").onclick=start;$("howBtn").onclick=()=>screen("howScreen");$("backHomeBtn").onclick=()=>screen("homeScreen");$("pauseBtn").onclick=pause;$("resumeBtn").onclick=resume;$("quitBtn").onclick=home;$("endHomeBtn").onclick=home;$("soundBtn").onclick=()=>{muted=!muted;$("soundBtn").textContent=muted?"🔇":"🔊"};
canvas.addEventListener("pointerdown",e=>{e.preventDefault();jump()},{passive:false});addEventListener("keydown",e=>{if(["Space","ArrowUp"].includes(e.code)){e.preventDefault();jump()}if(e.code==="Escape"||e.code==="KeyP"){state==="playing"?pause():resume()}});document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});$("bestHome").textContent=best;$("bestTop").textContent=best;draw();
})();