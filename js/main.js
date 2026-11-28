// main.js — 게임 한 프레임(step), 시작, 고정 60fps 루프, 디버그 훅
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

function step(){
  frame++;
  if(ending){updateEnding();return;}
  if(state==='trans'){fade+=.05;if(fade>=1){fade=1;if(lvlIndex===S2_START-1)startEnding();
    else if(lvlIndex===S3_START-1)startEnding2();
    else if(lvlIndex+1<LEVELS.length){loadLevel(lvlIndex+1);state='play';}
    else startEnding3();}return;}
  if(fade>0)fade=Math.max(0,fade-.05);
  if(state!=='play'){updateParticles();if(shake>0)shake*=.85;return;}
  if(freeze>0){freeze--;return;}
  updateCart();updatePlayer();updateArrows();updateEnemies();updateBoss();updateBossHaz();updateGolem();updateSummons();updateBlocks();updatePuzzles();updateCoins();updateWorld();updateParticles();
  const target=p.x+p.w/2-VW/2+p.face*24;cam+=(target-cam)*.1;cam=Math.max(0,Math.min(W*TS-VW,cam));
  if(shake>0){shake*=.85;if(shake<.3)shake=0;}
}

/* ================= loop ================= */
setElem(0);loadLevel(0);$('toast').style.opacity=0;clearTimeout(toastTimer);toastTimer=null;
window.__dbg={hitBoss(n){if(boss)dmgEnemy(boss,n,0,false,true);},get lvl(){return lvlIndex},get hasUp(){return hasUp},get canCh(){return canCh},get gotCount(){return gotCount},setGot(n){gotCount=n;applyAbilities();},get boss(){return boss},get bossHaz(){return bossHaz},get unlocked(){return unlocked},loadLevel:i=>{loadLevel(i);state='play';$('overlay').hidden=true;},p,get grid(){return grid},get links(){return links},get blocks(){return blocks},get enemies(){return enemies},get summons(){return summons},get golem(){return golem},
  setElem,shoot:(ang,ch)=>{p.shootCD=0;return shoot(ang,ch);},K,P,warp:(col,row)=>{p.x=col*TS+3;p.y=(row??9)*TS+2;p.vx=p.vy=0;cam=Math.max(0,Math.min(W*TS-VW,p.x-VW/2));},cell:(x,y)=>cell(x,y),get state(){return state}};
// 검수용: index.html?level=3 처럼 붙이면 그 스테이지에서 바로 시작 (능력은 그 스테이지에 처음 들어갈 때와 같음)
{const n=parseInt(new URLSearchParams(location.search).get("level"),10);
 if(n>=1&&n<=LEVELS.length){loadLevel(n-1);state="play";$("overlay").hidden=true;}
 // 검수용: index.html?ending 을 붙이면 엔딩 연출만 바로 본다
 {const q=new URLSearchParams(location.search);if(q.has("ending")){startEnding();ending.t=parseInt(q.get("ending"),10)||0;}
  // 검수용: index.html?ending2 를 붙이면 시즌 2 엔딩만 바로 본다
  if(q.has("ending2")){startEnding2();ending.t=parseInt(q.get("ending2"),10)||0;}
  // 검수용: index.html?season3 은 시즌 3 나무 장면, ?s3fly(=프레임) 은 비행 연출부터
  if(q.has("season3"))startSeason3();
  if(q.has("s3fly"))startSeason3(parseInt(q.get("s3fly"),10)||true);}}
for(const [id,ok,go] of [['s2btn',s2Unlocked,startSeason2],['s3btn',s3Unlocked,()=>startSeason3()]]){const b=$(id);b.hidden=!ok()||state!=='title';
 for(const ev of ['pointerdown','mousedown','touchstart'])b.addEventListener(ev,e=>{e.stopPropagation();},{passive:true});
 b.addEventListener('click',e=>{e.stopPropagation();if(state==='title')go();});}
let acc=0,last=performance.now(),lastErr="";
// 한 프레임에서 에러가 나도 루프가 멈추지 않게 하고, 같은 에러는 한 번만 화면에 보여준다
function reportError(err){console.error(err);const m=(err&&err.message)||String(err);if(m!==lastErr){lastErr=m;if(typeof showFatal==="function")showFatal(m);}}
function loop(now){
  acc+=Math.min(100,now-last);last=now;
  while(acc>=1000/60){try{step();}catch(err){reportError(err);}for(const k in P)P[k]=false;acc-=1000/60;}
  try{draw();}catch(err){reportError(err);}
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ================= 모바일·앱 ================= */
// 터치 기기는 html.land(꽉 찬 가로 화면 + 반투명 버튼), 세로로 들면 html.rot(게임 전체를 90° 돌려 가로로)
function mobileLayout(){
  const h=document.documentElement,touch=matchMedia('(pointer:coarse)').matches||TOUCH;
  h.classList.toggle('land',touch);
  h.classList.toggle('rot',touch&&innerHeight>innerWidth);
}
mobileLayout();addEventListener('resize',mobileLayout);addEventListener('orientationchange',()=>setTimeout(mobileLayout,120));
// 플레이 중에는 화면이 꺼지지 않게 (지원하는 브라우저만)
let wakeLock=null;
function keepAwake(){if(wakeLock||!navigator.wakeLock||document.hidden)return;navigator.wakeLock.request('screen').then(l=>{wakeLock=l;l.addEventListener('release',()=>{wakeLock=null;});}).catch(()=>{});}
addEventListener('pointerdown',keepAwake,{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state==='play')keepAwake();});
// 처음 터치하면 전체 화면 + 가로 고정 (안드로이드 앱 안에서는 이미 전체 화면이라 건너뜀)
addEventListener('pointerdown',function fsOnce(e){if(e.pointerType!=='touch')return;removeEventListener('pointerdown',fsOnce,true);const d=document.documentElement;
  if(!document.fullscreenElement&&d.requestFullscreen&&!/PKApp/.test(navigator.userAgent))d.requestFullscreen({navigationUI:'hide'}).then(()=>{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}).catch(()=>{});},true);
// 웹에서 열었을 때만 오프라인 캐시 (설치형 앱)
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
