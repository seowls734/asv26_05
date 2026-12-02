// input.js — 키보드·마우스·터치 입력, 속성 전환, 조준
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

/* ================= input ================= */
const K={},P={};
// 방향키·스페이스도 같은 동작 (e.code 기준이라 한글 입력 상태에서도 작동)
const MAP={KeyA:'a',KeyD:'d',KeyW:'w',KeyQ:'q',KeyE:'e',ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',Space:'w'};
const mouse={x:240,y:96};
const isRot=()=>document.documentElement.classList.contains('rot');
// 숫자 키 → 속성 칸 번호 (1~9, 0은 10번째)
function digitSlot(code){const m=/^Digit([0-9])$/.exec(code);return m?(+m[1]||10):0;}
function setElem(i){elem=((i%unlocked)+unlocked)%unlocked;const e=ELEM[elem];$('badge').textContent=e.name+' 화살';$('badge').style.color=e.col;$('bElem').style.color=e.col;$('bElem').textContent=e.name;
  if(p.bowCharging)p.bowChargeT=Math.min(p.bowChargeT,BOWFULL-1);}
addEventListener('keydown',e=>{
  const k=MAP[e.code];
  if(k||e.code==='KeyF'||e.code==='ArrowDown')e.preventDefault();
  if(e.code==='KeyM'&&!e.repeat){muted=!muted;toast(muted?'소리 끔':'소리 켬',1200,true);return;}
  if(state==='title'){if(!e.repeat){if(e.code==='Digit2'&&s2Unlocked())startSeason2();else if(e.code==='Digit3'&&s3Unlocked())startSeason3();else startGame();}return;}
  if(state==='ending')return; // 엔딩 연출 중에는 키 입력을 받지 않는다
  // 시즌 3 나무 위: 속성 바꾸기만 받는다 (R·이동은 무시, 활·검은 마우스/버튼)
  if(state==='s3'){if(e.code==='KeyF'&&!e.repeat){setElem(elem+1);sfx('swap');}else{const n3=digitSlot(e.code);if(n3&&n3<=unlocked){setElem(n3-1);sfx('swap');}}return;}
  if(e.code==='KeyR'&&!e.repeat){restart();return;}
  if(e.code==='KeyF'&&!e.repeat){setElem(elem+1);sfx('swap');return;}
  const dg=digitSlot(e.code);if(dg){if(dg<=unlocked){setElem(dg-1);sfx('swap');}return;}
  if(k){if(!K[k]&&!e.repeat)P[k]=true;K[k]=true;}
});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)K[k]=false;});
function releaseAll(){for(const k in K)K[k]=false;moveFingers.clear();tapAim.id=null;document.querySelectorAll('#touch button.on').forEach(b=>b.classList.remove('on'));aim.active=false;}
addEventListener('blur',releaseAll);
// 탭을 바꾸거나 전화가 와서 화면이 가려지면 누르고 있던 키를 모두 뗀다 (돌아왔을 때 혼자 걸어가지 않게)
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll();});
// iOS 사파리는 손을 뗄 때(touchend)만 소리를 허용하는 경우가 있어 여기서도 깨운다
addEventListener('touchend',()=>audioInit(),{passive:true}); // audio.js는 이 파일보다 뒤에 로드되므로 쓰는 순간에 찾는다
const screenEl=$('screen');
function toGame(e){const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*VW;mouse.y=(e.clientY-r.top)/r.height*VH;}
screenEl.addEventListener('contextmenu',e=>e.preventDefault());
// 터치 조준: 버튼이 아닌 게임 화면을 누르면 그 곳을 향해 활을 당기고, 떼면 쏜다 (2초 누르면 차지). 누른 채 끌면 조준이 따라온다
const tapAim={id:null,x:0,y:0};
function touchToGame(e){const r=cv.getBoundingClientRect();
  // 세로로 들어 90° 돌렸을 때(html.rot)는 화면 아래쪽이 게임의 오른쪽, 화면 왼쪽이 게임의 아래쪽
  if(isRot()){tapAim.x=(e.clientY-r.top)/r.height*VW;tapAim.y=(r.right-e.clientX)/r.width*VH;}
  else{tapAim.x=(e.clientX-r.left)/r.width*VW;tapAim.y=(e.clientY-r.top)/r.height*VH;}}
screenEl.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  e.preventDefault();TOUCH=true;lastTouchTime=performance.now();audioInit();
  if(state==='title')startGame();else if(state==='over'||state==='win')restart();
  else if(state==='play'&&tapAim.id===null&&!e.target.closest('button,.pad')){
    tapAim.id=e.pointerId;touchToGame(e);try{screenEl.setPointerCapture(e.pointerId);}catch(_){}
    P.bowDown=true;K.bow=true;p.bowSrc='tap';}
});
screenEl.addEventListener('pointermove',e=>{if(e.pointerId===tapAim.id){e.preventDefault();touchToGame(e);}});
{const tapUp=e=>{if(e.pointerId!==tapAim.id)return;tapAim.id=null;if(p.bowSrc==='tap')K.bow=false;};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])screenEl.addEventListener(ev,tapUp);}
screenEl.addEventListener('mousedown',e=>{
  if(performance.now()-lastTouchTime<800)return;
  e.preventDefault();screenEl.focus();audioInit();TOUCH=false;
  if(state==='title'){startGame();return;}
  if(state==='over'||state==='win'){restart();return;}
  toGame(e);
  if(e.button===0){P.atk=true;K.atk=true;}
  else if(e.button===2){P.bowDown=true;K.bow=true;p.bowSrc='mouse';}
});
screenEl.addEventListener('mousemove',toGame);
addEventListener('mousemove',e=>{if(e.buttons)toGame(e);});
addEventListener('mouseup',e=>{if(e.button===0)K.atk=false;if(e.button===2)K.bow=false;});

const aim={active:false,dragged:false,ang:0,sx:0,sy:0};
document.querySelectorAll('#touch button').forEach(b=>{
  const k=b.dataset.k;
  if(k==='a'||k==='d')return; // ◀ ▶ 는 아래 이동 패드에서 한꺼번에 처리
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();TOUCH=true;lastTouchTime=performance.now();audioInit();
    if(state==='title'){startGame();return;}
    if(state==='over'||state==='win'){restart();return;}
    b.classList.add('on');
    if(k==='f'){setElem(elem+1);sfx('swap');return;}
    if(k==='bow'){try{b.setPointerCapture(e.pointerId);}catch(_){}aim.active=true;aim.dragged=false;aim.sx=e.clientX;aim.sy=e.clientY;P.bowDown=true;K.bow=true;p.bowSrc='touch';return;}
    if(!K[k])P[k]=true;K[k]=true;
  });
  b.addEventListener('pointermove',e=>{
    if(k!=='bow'||!aim.active)return;const dx=e.clientX-aim.sx,dy=e.clientY-aim.sy;
    // 세로로 들어 게임을 90° 돌렸을 때(html.rot)는 화면 아래쪽이 게임의 오른쪽
    if(Math.hypot(dx,dy)>14){aim.dragged=true;aim.ang=isRot()?Math.atan2(-dx,dy):Math.atan2(dy,dx);}
  });
  const up=()=>{
    b.classList.remove('on');
    if(k==='bow'){aim.active=false;K.bow=false;return;}
    if(k!=='f')K[k]=false;
  };
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  if(k!=='bow')b.addEventListener('pointerleave',up);
});
// ── 이동 패드: 손가락을 떼지 않고 ◀ ▶ 사이를 미끄러뜨려도 방향이 바뀐다 ──
const moveFingers=new Map(); // pointerId → 'a' | 'd'
(function initMovePad(){
  const pad=document.querySelector('#touch .pad.move');if(!pad)return;
  const L=pad.querySelector('[data-k=a]'),R=pad.querySelector('[data-k=d]');if(!L||!R)return;
  pad.style.touchAction='none';
  // 두 버튼 사이 가운데선 왼쪽이면 ◀, 오른쪽이면 ▶
  const dirAt=(x,y)=>{const l=L.getBoundingClientRect(),r=R.getBoundingClientRect();return isRot()?(y<(l.bottom+r.top)/2?'a':'d'):(x<(l.right+r.left)/2?'a':'d');};
  const sync=()=>{const v=[...moveFingers.values()];
    for(const k of ['a','d']){const on=v.includes(k);if(on&&!K[k])P[k]=true;K[k]=on;}
    L.classList.toggle('on',v.includes('a'));R.classList.toggle('on',v.includes('d'));};
  pad.addEventListener('contextmenu',e=>e.preventDefault());
  pad.addEventListener('pointerdown',e=>{
    e.preventDefault();TOUCH=true;lastTouchTime=performance.now();audioInit();
    if(state==='title'){startGame();return;}
    if(state==='over'||state==='win'){restart();return;}
    try{pad.setPointerCapture(e.pointerId);}catch(_){}
    moveFingers.set(e.pointerId,dirAt(e.clientX,e.clientY));sync();
  });
  pad.addEventListener('pointermove',e=>{if(!moveFingers.has(e.pointerId))return;e.preventDefault();moveFingers.set(e.pointerId,dirAt(e.clientX,e.clientY));sync();});
  const up=e=>{if(moveFingers.delete(e.pointerId))sync();};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);pad.addEventListener('lostpointercapture',up);
})();
const CT=()=>TOUCH?{atk:'검 버튼',bow:'화면 누르기(누른 곳으로 조준)',el:'속성 버튼',bowHold:'활 버튼을'}:{atk:'좌클릭',bow:'우클릭(마우스 조준)',el:'F 키',bowHold:'우클릭을'};
function currentAim(){
  const cx=p.x+p.w/2,cy=p.y+6;
  if(p.bowSrc==='touch')return aim.dragged?aim.ang:(p.face>0?0:Math.PI);
  if(p.bowSrc==='tap')return Math.atan2(tapAim.y-cy,tapAim.x+cam-cx);
  return Math.atan2(mouse.y-cy,mouse.x+cam-cx);
}
