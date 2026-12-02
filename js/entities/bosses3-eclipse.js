// bosses3-eclipse.js — 시즌 3 보스: 3-2 개기일식(태양철퇴), 3-3 개기월식(달 철퇴)
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.
// 새 공격은 bossHaz {kind:'custom'} (bosses.js의 updateBossHaz가 upd/hurt, draw-bosses.js가 drw를 부른다).
// 그리는 함수(ecDraw…)는 draw-bosses3-eclipse.js에 있다 — 그리는 순간에만 부르므로 로드 순서와 상관없다.

Object.assign(BOSSDEF,{
 s3sun:{name:'개기일식',w:32,h:44,hp:1350,col:'#ffb43a',weak:{water:2},absorb:{fire:1}},
 s3moon:{name:'개기월식',w:32,h:44,hp:1440,col:'#8ab8ff',weak:{fire:2}}});

const EC_NOVA_EVERY=1320,EC_NOVA_CHARGE=240;   // 슈퍼노바: 약 22초마다, 4초 모은다
function ecHaz(o){bossHaz.push(Object.assign({kind:'custom',t:0,x:0,y:0,w:0,h:0,own:boss},o));}
const ecL=()=>boss?boss.minX:0, ecR=()=>boss?boss.maxX+boss.w:VW;
const ecIn=(h,a,b)=>h.t>a&&h.t<=b;
// 큰 넉백 발차기 (앞 20px)
function ecKick(b){
  const bc=b.x+b.w/2,hb={x:b.face>0?b.x+b.w-6:b.x-14,y:b.y+20,w:20,h:20};
  puff(bc+b.face*18,b.y+30,6,'#ffffff',1.4,0,12);sfx('slash');
  if(overlap(hb,p)&&p.inv<=0&&!(p.shadow>0)&&p.dashT<=0){hurtPlayer(bc);if(state==='play'){p.vx=b.face*6.2;p.vy=-4.2;p.knockT=22;}}
}
// 슈퍼노바·큰 공격 2칸 피해 (대쉬 무적·그림자일 때만 피한다)
function ecHurt2(srcX){
  if(state!=='play')return;
  p.inv=0;hurtPlayer(srcX);if(state==='play'){p.inv=0;hurtPlayer(srcX);}
}

/* ---------- 개기일식 공격 ---------- */
// 1) 레이저 비: 하늘에서 내리꽂히는 빛줄기
function ecSunLaser(x,warn){
  ecHaz({x:x-4,y:0,w:8,h:boss.gy,warn,act:12,col:'sun',
    upd(h){if(h.t===h.warn){sfx('zap');shake=Math.max(shake,3);puff(h.x+4,boss.gy-2,8,'#ffd34d',1.6,-.02,18);}if(h.t>h.warn+h.act)h.dead=true;},
    hurt(h){return ecIn(h,h.warn,h.warn+h.act)&&overlap(h,p);},drw:(h,c)=>ecDrawLaser(h,c)});
}
// 2) 태양 폭발: 보스 둘레 큰 원
function ecSunBurst(b,r){
  const cx=b.x+b.w/2,cy=b.y+b.h/2;
  ecHaz({cx,cy,r,warn:54,act:10,x:cx-r,y:cy-r,w:r*2,h:r*2,
    upd(h){if(h.t===h.warn){sfx('boom');shake=Math.max(shake,8);flash=Math.max(flash,4);for(let i=0;i<30;i++){const a=i/30*Math.PI*2;particles.push({x:h.cx,y:h.cy,vx:Math.cos(a)*3,vy:Math.sin(a)*3,life:18,max:18,c:i%2?'#ffd34d':'#ffffff',g:0});}}
      if(h.t>h.warn+h.act)h.dead=true;},
    hurt(h){return ecIn(h,h.warn,h.warn+h.act)&&Math.hypot(PX()-h.cx,PY()-h.cy)<h.r;},drw:(h,c)=>ecDrawBurst(h,c)});
}
// 3) 플라즈마 폭탄: 포물선 → 땅에서 폭발
function ecPlasmaBomb(x0,y0,tx,T){
  const g=.2,vx=(tx-x0)/T,vy=((boss.gy-6)-y0)/T-.5*g*T;
  ecHaz({x:x0-4,y:y0-4,w:8,h:8,vx,vy,g,tx,boom:0,
    upd(h){
      if(!h.boom){h.vy+=h.g;h.x+=h.vx;h.y+=h.vy;if(frame%2===0)particles.push({x:h.x+4,y:h.y+4,vx:0,vy:0,life:10,max:10,c:'#ff9a2a',g:0});
        if(h.y+h.h>=boss.gy||h.t>200){h.y=boss.gy-h.h;h.boom=1;sfx('boom');shake=Math.max(shake,4);puff(h.x+4,boss.gy-4,16,'#ffd34d',2,-.02,22);}}
      else if(++h.boom>16)h.dead=true;},
    hurt(h){if(!h.boom)return overlap(h,p);return h.boom<12&&Math.abs(PX()-(h.x+4))<24&&p.y+p.h>boss.gy-30;},drw:(h,c)=>ecDrawBomb(h,c)});
}
// 4) 플라즈마 레이저: 가로 빔 (low: 점프로, high: 가만히 서서 피한다)
function ecSunBeam(b,high,delay){
  const gy=b.gy,y=high?gy-34:gy-11,hh=high?10:7;
  ecHaz({x:ecL(),y,w:ecR()-ecL(),h:hh,high,warn:30+delay,act:14,
    upd(h){if(h.t===h.warn){sfx('zap');shake=Math.max(shake,4);}if(h.t>h.warn+h.act)h.dead=true;},
    hurt(h){return ecIn(h,h.warn,h.warn+h.act)&&overlap(h,p);},drw:(h,c)=>ecDrawBeam(h,c)});
}
// 5) 불기둥
function ecFirePillar(x,delay){
  if(x<ecL()+6||x>ecR()-6)return;
  ecHaz({x:x-6,y:boss.gy-64,w:12,h:64,warn:24+delay,act:28,
    upd(h){if(h.t===h.warn){sfx('fire');shake=Math.max(shake,3);}if(ecIn(h,h.warn,h.warn+h.act)&&frame%2===0)particles.push({kind:'flame',x:h.x+6+(Math.random()-.5)*8,y:boss.gy-4,vx:(Math.random()-.5)*.4,vy:-3-Math.random()*2,life:22,max:30,size:2,grow:.15,g:0});
      if(h.t>h.warn+h.act)h.dead=true;},
    hurt(h){return ecIn(h,h.warn+4,h.warn+h.act)&&overlap(h,p);},drw:(h,c)=>ecDrawPillar(h,c)});
}
// 7) 슈퍼노바 (화면 전체)
function ecNova(b){
  ecHaz({nodmg:true,cx:b.x+b.w/2,cy:b.y+b.h/2,charge:EC_NOVA_CHARGE,
    upd(h){const bb=h.own;if(!bb||bb.dead||bb.state==='dying'){h.dead=true;return;}h.cx=bb.x+bb.w/2;h.cy=bb.y+bb.h/2;
      if(h.t<h.charge){if(h.t%60===0)sfx('charged');if(h.t>h.charge-60&&h.t%6===0)shake=Math.max(shake,2);
        const a=Math.random()*6.28,r=60+Math.random()*60;particles.push({x:h.cx+Math.cos(a)*r,y:h.cy+Math.sin(a)*r,vx:-Math.cos(a)*3,vy:-Math.sin(a)*3,life:20,max:20,c:Math.random()<.5?'#ffffff':'#ffd34d',g:0});}
      if(h.t===h.charge){flash=12;shake=14;freeze=Math.max(freeze,4);sfx('boom');sfx('roar');
        if(p.dashT>0||p.shadow>0){toast('슈퍼노바를 피했다!',1400,true);}else ecHurt2(h.cx);}
      if(h.t>h.charge+40)h.dead=true;},drw:(h,c)=>ecDrawNova(h,c)});
}

/* ---------- 개기월식 공격 ---------- */
// 1) 냉기 뿜기 (앞쪽 부채꼴, 닿는 동안 느려지고 피해)
function ecFrost(b){
  ecHaz({nodmg:false,warn:18,dur:72,
    upd(h){const bb=h.own;h.dir=bb.face;h.mx=bb.x+bb.w/2+bb.face*14;h.my=bb.y+16;
      if(h.t>h.warn){if(h.t%8===0)sfx('freeze');for(let i=0;i<3;i++){const a=(Math.random()-.5)*.8,v=2.4+Math.random()*1.6;particles.push({x:h.mx,y:h.my,vx:Math.cos(a)*v*h.dir,vy:Math.sin(a)*v+.3,life:30,max:30,c:Math.random()<.5?'#e6fbff':'#8fd6ff',g:.02});}}
      if(h.t>h.warn+h.dur)h.dead=true;},
    hurt(h){if(!ecIn(h,h.warn,h.warn+h.dur))return false;const dx=(PX()-h.mx)*h.dir,dy=PY()-h.my;
      const inside=dx>0&&dx<100&&Math.abs(dy)<dx*.42+7;if(inside){p.vx*=.7;if(frame%6===0)puff(PX(),PY(),2,'#e6fbff',.6,0,10);}return inside;},
    drw:(h,c)=>ecDrawFrost(h,c)});
}
// 2) 초승달 날리기 (low: 점프로, high: 서서)
function ecCrescent(b,high,delay){
  const dir=b.face,y=high?b.gy-40:b.gy-16;
  ecHaz({x:b.x+b.w/2-5,y,w:10,h:14,vx:dir*3.2,dir,delay,
    upd(h){const bb=h.own;if(h.t<h.delay){h.x=bb.x+bb.w/2-5+bb.face*16;return;}if(h.t===h.delay)sfx('slash');h.x+=h.vx;if(h.x<ecL()-20||h.x>ecR()+20)h.dead=true;},
    hurt(h){return h.t>=h.delay&&overlap(h,p);},drw:(h,c)=>ecDrawCrescent(h,c)});
}
// 4) 굴러오는 달
function ecRollMoon(b,delay){
  const dir=b.face;
  ecHaz({x:b.x+b.w/2-10,y:b.gy-20,w:20,h:20,vx:dir*2.6,delay,bounce:0,rot:0,
    upd(h){const bb=h.own;if(h.t<h.delay){h.x=bb.x+bb.w/2-10+bb.face*20;h.vx=bb.face*2.6;return;}
      if(h.t===h.delay)sfx('rumble');h.x+=h.vx;h.rot+=h.vx*.1;if(frame%3===0)puff(h.x+10,boss.gy-1,2,'#c8d8f4',.8,.05,12);
      if(h.x<ecL()||h.x+h.w>ecR()){h.bounce++;h.vx=-h.vx;h.x=Math.max(ecL(),Math.min(ecR()-h.w,h.x));shake=Math.max(shake,4);sfx('crate');if(h.bounce>=2){h.dead=true;puff(h.x+10,h.y+10,16,'#c8d8f4',1.6,.05,20);}}},
    hurt(h){return h.t>=h.delay&&overlap({x:h.x+3,y:h.y+3,w:14,h:17},p);},drw:(h,c)=>ecDrawRollMoon(h,c)});
}
// 5) 달 조각 낙하 → 4초 크레이터 (밟으면 피해)
function ecShard(x,delay){
  x=Math.max(ecL()+8,Math.min(ecR()-8,x));
  ecHaz({x:x-6,y:-14,w:12,h:12,vy:0,warn:40+delay,crater:0,
    upd(h){if(h.t<h.warn)return;
      if(!h.crater){h.vy+=.4;h.y+=h.vy;if(h.y+h.h>=boss.gy){h.y=boss.gy-4;h.crater=1;h.x-=2;h.w=16;h.h=4;sfx('crate');shake=Math.max(shake,3);puff(h.x+8,boss.gy-2,10,'#c8d8f4',1.4,.08,18);}}
      else if(++h.crater>240)h.dead=true;},
    hurt(h){if(h.t<h.warn)return false;if(!h.crater)return overlap(h,p);return p.onGround&&p.y+p.h>=boss.gy-2&&p.x+p.w>h.x+2&&p.x<h.x+h.w-2;},drw:(h,c)=>ecDrawShard(h,c)});
}
// 6) 바닥을 따라 퍼지는 초승달 파동 (점프로 피한다)
function ecMoonWave(x,dir,spd){
  ecHaz({x:x-5,y:boss.gy-12,w:10,h:12,dir,vx:spd,
    upd(h){h.x+=h.dir*h.vx;if(frame%2===0)particles.push({x:h.x+5,y:h.y+12,vx:-h.dir*.5,vy:-.8,life:12,max:12,c:'#c8d8f4',g:.05});if(h.x<ecL()-10||h.x>ecR()+10||h.t>160)h.dead=true;},
    drw:(h,c)=>ecDrawMoonWave(h,c)});
}
// 3) 달 충돌의 크레이터 (모양만, 충격파가 피해)
function ecCrater(x){ecHaz({nodmg:true,x:x-14,y:boss.gy-3,w:28,h:3,upd(h){if(h.t>90)h.dead=true;},drw:(h,c)=>ecDrawCrater(h,c)});}

/* ---------- AI ---------- */
Object.assign(BOSSAI,{
 // 3-2 개기일식: 레이저 비, 태양 폭발, 플라즈마 폭탄, 플라즈마 레이저, 태양철퇴, 발차기, 슈퍼노바
 s3sun(b){
  const P2=b.phase===2,bc=b.x+b.w/2,d=Math.abs(PX()-bc);
  b.ecNova=(b.ecNova||0)+1;
  if(b.state==='walk'){faceP(b);if(d>40)b.x+=b.face*(P2?.9:.6);clampB(b);
    if(b.ecNova>=EC_NOVA_EVERY){b.ecNova=0;bossGo(b,'novaUp');toast('개기일식이 떠오른다… 슈퍼노바! 터지는 순간 '+(TOUCH?'대쉬 버튼':'대쉬(Q)')+'로 피하자',3000,true);sfx('roar');return;}
    if((b.cool-=COOL2)<=0){const r=Math.random();
      bossGo(b,d<34&&r<.35?'kickUp':r<.18?'rainUp':r<.34?'burstUp':r<.52?'bombUp':r<.72?'beamUp':'slamUp');}}
  else if(b.state==='rainUp'){b.pose='raise';if(b.t===1)sfx('charged');if(b.t>=24){const n=P2?9:6,L=ecL(),R=ecR(),gap=(R-L)/n;
      const off=Math.random()*gap;for(let i=0;i<n;i++)ecSunLaser(L+off+i*gap,30+i*(P2?5:7));ecSunLaser(PX(),40);bossGo(b,'recover');}}
  else if(b.state==='burstUp'){b.pose='raise';if(b.t===1){ecSunBurst(b,P2?64:54);sfx('charged');}if(b.t>=64)bossGo(b,'recover');}
  else if(b.state==='bombUp'){b.pose='throw';faceP(b);if(b.t===18||(P2&&b.t===40)){const n=P2?4:3;for(let i=0;i<n;i++)ecPlasmaBomb(bc+b.face*10,b.y+8,PX()+(i-(n-1)/2)*34,40+i*4);sfx('fire');}
    if(b.t>=(P2?56:34))bossGo(b,'recover');}
  else if(b.state==='beamUp'){b.pose='aim';faceP(b);if(b.t===1){ecSunBeam(b,false,0);ecSunBeam(b,true,P2?40:52);ecSunBeam(b,false,P2?80:104);sfx('charged');toast('낮은 빛은 점프, 높은 빛은 그대로!',1400,true);}
    if(b.t>=(P2?130:156))bossGo(b,'recover');}
  else if(b.state==='slamUp'){b.pose='raise';if(b.t===1)faceP(b);if(b.t%4===0)puff(bc+b.face*4,b.y-10,2,'#ffd34d',1,-.02,10);
    if(b.t>=(P2?24:32)){bossGo(b,'slam');b.pose='slam';shake=10;sfx('boom');puff(bc+b.face*22,b.gy-2,18,'#ffd34d',2,.06,22);
      bossHaz.push({kind:'wave',x:bc+b.face*22-5,y:b.gy-10,w:10,h:10,dir:b.face,vx:P2?3.8:3.2,t:0});
      for(let i=0;i<3;i++)ecFirePillar(bc+b.face*(44+i*34),i*10);}}
  else if(b.state==='slam'){if(b.t>=(P2?30:42))bossGo(b,'recover');}
  else if(b.state==='kickUp'){b.pose='kickUp';if(b.t===1)faceP(b);if(b.t>=14){b.pose='kick';ecKick(b);bossGo(b,'kick');}}
  else if(b.state==='kick'){if(b.t>=20)bossGo(b,'recover');}
  else if(b.state==='novaUp'){b.pose='raise';b.y+=((b.gy-b.h-70)-b.y)*.08;if(b.t>=40){bossGo(b,'nova');ecNova(b);}}
  else if(b.state==='nova'){b.pose='raise';b.y=b.gy-b.h-70+Math.sin(b.t*.1)*2;if(b.t>=EC_NOVA_CHARGE+30){bossGo(b,'novaDown');}}
  else if(b.state==='novaDown'){b.pose=null;b.y+=3;if(b.y>=b.gy-b.h){b.y=b.gy-b.h;shake=6;sfx('boom');bossGo(b,'recover');}}
  else if(b.state==='recover'){b.pose=null;if(b.y<b.gy-b.h)b.y=Math.min(b.gy-b.h,b.y+3);if(b.t>=(P2?14:22)){bossGo(b,'walk');b.cool=P2?14:26;}}
 },
 // 3-3 개기월식: 냉기 뿜기, 초승달, 달 충돌, 달 던지기, 달 조각 낙하, 달 철퇴, 발차기
 s3moon(b){
  const P2=b.phase===2,bc=b.x+b.w/2,d=Math.abs(PX()-bc);
  if(b.state==='walk'){faceP(b);if(d>36)b.x+=b.face*(P2?.95:.65);clampB(b);
    if((b.cool-=COOL2)<=0){const r=Math.random();
      bossGo(b,d<34&&r<.35?'kickUp':r<.17?'frostUp':r<.33?'crescUp':r<.5?'crashUp':r<.66?'throwUp':r<.82?'shardUp':'slamUp');}}
  else if(b.state==='frostUp'){b.pose='aim';if(b.t===1){faceP(b);ecFrost(b);sfx('freeze');}if(b.t>=94)bossGo(b,'recover');}
  else if(b.state==='crescUp'){b.pose='throw';faceP(b);
    if(b.t===1){const seq=P2?[false,true,false]:[false,false];seq.forEach((hi,i)=>ecCrescent(b,hi,22+i*26));}
    if(b.t>=(P2?96:72))bossGo(b,'recover');}
  else if(b.state==='crashUp'){b.pose='raise';if(b.t===10){sfx('jump');}if(b.t>10)b.y-=7;if(b.y<-70){b.ecTx=PX();bossGo(b,'crashAim');b.hidden=false;}}
  else if(b.state==='crashAim'){b.y=-70;if(b.t<26)b.ecTx+=(PX()-b.ecTx)*.2;b.x=Math.max(b.minX,Math.min(b.maxX,b.ecTx-b.w/2));
    b.ecMark=b.ecTx;if(b.t>=(P2?34:44)){bossGo(b,'crashDown');b.vy=4;}}
  else if(b.state==='crashDown'){b.vy+=.8;b.y+=b.vy;if(b.y>=b.gy-b.h){b.y=b.gy-b.h;b.vy=0;b.ecMark=null;shake=12;sfx('boom');flash=Math.max(flash,3);
      ecCrater(bc);ecMoonWave(bc,-1,P2?3.4:2.8);ecMoonWave(bc,1,P2?3.4:2.8);puff(bc,b.gy-2,24,'#c8d8f4',2.2,.08,24);bossGo(b,'recover');}}
  else if(b.state==='throwUp'){b.pose='throw';if(b.t===1)faceP(b);if(b.t===1){ecRollMoon(b,24);if(P2)ecRollMoon(b,70);}
    if(b.t>=(P2?84:40))bossGo(b,'recover');}
  else if(b.state==='shardUp'){b.pose='raise';if(b.t===1){sfx('charged');const L=ecL(),R=ecR(),n=9,gap=(R-L)/n,pi=Math.floor((PX()-L)/gap);
      for(let i=0;i<n;i++){const x=i===pi?PX():L+gap*(i+.5)+(Math.random()-.5)*gap*.4;ecShard(x,i*(P2?5:7));}}
    if(b.t>=50)bossGo(b,'recover');}
  else if(b.state==='slamUp'){b.pose='raise';if(b.t===1)faceP(b);if(b.t%4===0)puff(bc,b.y-10,2,'#c8d8f4',1,-.02,10);
    if(b.t>=(P2?24:32)){bossGo(b,'slam');b.pose='slam';shake=10;sfx('boom');puff(bc+b.face*22,b.gy-2,18,'#c8d8f4',2,.06,22);
      ecMoonWave(bc,-1,P2?3.6:3);ecMoonWave(bc,1,P2?3.6:3);if(P2){ecMoonWave(bc,-1,2);ecMoonWave(bc,1,2);}}}
  else if(b.state==='slam'){if(b.t>=(P2?30:42))bossGo(b,'recover');}
  else if(b.state==='kickUp'){b.pose='kickUp';if(b.t===1)faceP(b);if(b.t>=14){b.pose='kick';ecKick(b);bossGo(b,'kick');}}
  else if(b.state==='kick'){if(b.t>=20)bossGo(b,'recover');}
  else if(b.state==='recover'){b.pose=null;b.ecMark=null;if(b.y<b.gy-b.h)b.y=Math.min(b.gy-b.h,b.y+6);if(b.t>=(P2?14:22)){bossGo(b,'walk');b.cool=P2?14:26;}}
 }
});
