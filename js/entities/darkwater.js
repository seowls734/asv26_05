// darkwater.js — 시즌 2 새 화살: 어둠(그림자 변신·블랙홀)과 물(슬로우·쓰나미 물 감옥)
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

/* ================= 어둠 화살 ================= */
const SHADOW_T=180,BH_HOLD=300,BH_COLLAPSE=30,BH_R=96,BH_BOOM_R=64;
let shadowHint=false,bhHint=false,waveHint=false;
// 일반 어둠 화살이 땅·벽에 꽂히면 3초 동안 그림자가 된다 (무적, 빠름)
function becomeShadow(x,y){
  const fresh=!(p.shadow>0);p.shadow=SHADOW_T;if(fresh)p.shadowSafe={x:p.x,y:p.y};
  sfx('fizz');puff(x,y,10,'#a070ff',1.4,0,20);puff(p.x+p.w/2,p.y+p.h/2,16,'#2a1840',1.6,-.02,24);
  if(fresh&&!shadowHint){shadowHint=true;toast('그림자가 되었다! 3초 동안 무적, 빠르게 움직이고 벽도 통과해요',2400,true);}
}
function updateShadow(){
  if(!(p.shadow>0))return;
  if(!bodyInSolid(p))p.shadowSafe={x:p.x,y:p.y};
  p.shadow--;
  // 그림자가 풀릴 때 벽 속이면 마지막으로 비어 있던 자리로 빠져나온다
  if(p.shadow===0&&bodyInSolid(p)&&p.shadowSafe){p.x=p.shadowSafe.x;p.y=p.shadowSafe.y;p.vx=0;}
  if(frame%2===0)particles.push({x:p.x+Math.random()*p.w,y:p.y+p.h-Math.random()*p.h,vx:-p.vx*.2,vy:-.3-Math.random()*.4,life:16,max:16,c:Math.random()<.5?'#2a1840':'#6a4aa8',g:-.01});
  if(p.shadow===0){puff(p.x+p.w/2,p.y+p.h/2,12,'#a070ff',1.4,0,18);sfx('swap');}
}
// 차지 어둠 화살: 블랙홀 (멈춘 자리에서 5초 동안 빨아들이고 1초마다 2, 끝나면 모였다가 펑)
function spawnBlackHole(x,y){
  summons.push({type:'bh',x,y:Math.max(14,Math.min(VH-14,y)),t:0});
  sfx('boom');shake=Math.max(shake,5);flash=Math.max(flash,3);
  if(!bhHint){bhHint=true;toast('블랙홀! 적을 빨아들인다',1600,true);}
}
function bhDist(e,s){const ex=Math.max(e.x,Math.min(s.x,e.x+e.w)),ey=Math.max(e.y,Math.min(s.y,e.y+e.h));return Math.hypot(ex-s.x,ey-s.y);}
function updateBlackHole(s){
  const hold=s.t<=BH_HOLD,col=s.t>BH_HOLD;
  const R=hold?BH_R:BH_R*1.2,pull=col?2.6:1.6;
  // 잡몹을 가운데로 끌어당긴다 (보스는 끌려가지 않고 피해만)
  for(const e of enemies){
    if(e.dead||e.type==='boss'||e.hidden)continue;
    const cx=e.x+e.w/2,cy=e.y+e.h/2,dx=s.x-cx,dy=s.y-cy,d=Math.hypot(dx,dy);
    if(d>R)continue;
    e.bh=3;if(d<2)continue;
    const st=Math.min(pull,d*.08+.4),ux=dx/d*st,uy=dy/d*st;
    if(e.type==='slime'){moveBody(e,ux,uy);e.vy=0;}else{e.x+=ux;e.y+=uy;}
  }
  // 적 투사체도 삼킨다
  for(const h of bossHaz){if(h.kind!=='proj'||h.dead)continue;const dx=s.x-(h.x+h.w/2),dy=s.y-(h.y+h.h/2),d=Math.hypot(dx,dy);
    if(d<R){if(d<8){h.dead=true;puff(s.x,s.y,4,'#6a4aa8',.8,0,10);}else{h.vx+=dx/d*.5;h.vy+=dy/d*.5;h.x+=dx/d*1.2;h.y+=dy/d*1.2;}}}
  // 빨려 드는 빛 알갱이
  for(let i=0;i<2;i++){const a=Math.random()*6.28,r=R*(.5+Math.random()*.5);
    particles.push({x:s.x+Math.cos(a)*r,y:s.y+Math.sin(a)*r,vx:(-Math.cos(a)*1.4-Math.sin(a)*1.6)*(r/R),vy:(-Math.sin(a)*1.4+Math.cos(a)*1.6)*(r/R),life:24,max:24,c:Math.random()<.4?'#ffffff':Math.random()<.5?'#a070ff':'#ff9ad8',g:0});}
  if(hold&&s.t%60===0){
    hitElem='dark';
    for(const e of enemies){if(e.dead||e.hidden)continue;if(bhDist(e,s)<BH_R)dmgEnemy(e,2,0);}
    hitElem=null;shake=Math.max(shake,2);sfx('fizz');
  }
  if(s.t===BH_HOLD+BH_COLLAPSE){
    hitElem='dark';
    for(const e of enemies){if(e.dead||e.hidden)continue;if(bhDist(e,s)<BH_BOOM_R)dmgEnemy(e,4,Math.sign(e.x+e.w/2-s.x||1)*3);}
    hitElem=null;
    for(let i=0;i<40;i++){const a=i/40*Math.PI*2,v=2+Math.random()*2.4;particles.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:22,max:22,c:i%3?'#a070ff':'#ffffff',g:0});}
    summons.push({type:'bhburst',x:s.x,y:s.y,life:26});
    flash=8;shake=Math.max(shake,11);freeze=Math.max(freeze,5);sfx('boom');
  }
  if(s.t>=BH_HOLD+BH_COLLAPSE)s.dead=true;
}

/* ================= 물 화살 ================= */
const DROWN_T=300;
// 차지 물 화살: 쓰나미가 기사 뒤에서 앞으로 화면을 휩쓸며 화면 안의 적을 모두 물 감옥에 가둔다
function startTsunami(){
  const dir=p.face||1;
  summons.push({type:'tsunami',dir,x:dir>0?cam-30:cam+VW+30,t:0,got:new Set()});
  sfx('splash');sfx('roar');shake=Math.max(shake,6);
  if(!waveHint){waveHint=true;toast('쓰나미! 갇힌 적은 1초마다 대미지가 두 배 (1→2→4→8→16)',2600,true);}
  else toast('쓰나미!',1000,true);
}
function trapDrown(e){
  if(e.dead||e.hidden||e.drown>0)return;
  if(e.type==='boss'){if(e.state==='sleep'||e.state==='dying'||e.state==='dead'||e.drownImm>0)return;}
  e.drown=DROWN_T;e.frozen=0;puff(e.x+e.w/2,e.y+e.h/2,14,'#8fd6ff',1.6,.04,22);
}
function updateTsunami(s){
  s.x+=s.dir*7;
  const front=s.x;
  for(const e of enemies){if(e.dead||s.got.has(e))continue;const ex=e.x+e.w/2;if(ex<cam-10||ex>cam+VW+10)continue;
    if(s.dir>0?ex<=front:ex>=front){s.got.add(e);trapDrown(e);}}
  if(frame%2===0)for(let i=0;i<3;i++)particles.push({x:front+(Math.random()-.5)*8,y:20+Math.random()*(VH-30),vx:s.dir*(1+Math.random()*2),vy:-1-Math.random()*1.5,life:20,max:20,c:Math.random()<.4?'#ffffff':'#8fd6ff',g:.1});
  if(s.t%10===0)shake=Math.max(shake,3);
  if(s.dir>0?front>cam+VW+40:front<cam-40)s.dead=true;
}
// 물 감옥: 5초 동안 움직이지 못하고, 1초마다 1→2→4→8→16
function drownTick(e){
  e.drown--;const k=DROWN_T-e.drown;
  if(frame%4===0)particles.push({x:e.x+Math.random()*e.w,y:e.y+e.h,vx:(Math.random()-.5)*.3,vy:-.6-Math.random()*.5,life:20,max:20,c:'#e6fbff',g:-.01});
  if(k%60===0){const n=2**(k/60-1);hitElem='water';dmgEnemy(e,n,0);hitElem=null;
    puff(e.x+e.w/2,e.y+e.h/2,6+n,'#4aa8ff',1+n*.08,.04,20);sfx('splash');if(n>=8)shake=Math.max(shake,n/3);}
}
