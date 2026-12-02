// bosses3-twins.js — 시즌 3 보스: 「거석상 아르리스」의 일식(태양 문양 장검)과 월식(달 문양 도끼)
// 3-2에서 일식을 쓰러뜨리면 개기일식으로, 3-3에서 월식을 쓰러뜨리면 개기월식으로 진화한다.
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.
// 그리는 함수(ecDraw…)는 draw-bosses3-eclipse.js에 있다 — 그리는 순간에만 부르므로 로드 순서와 상관없다.

Object.assign(BOSSDEF,{
 s3sunA:{name:'일식',w:32,h:44,hp:600,col:'#e8b84a',weak:{water:2},evolve:'s3sun'},
 s3moonA:{name:'월식',w:32,h:44,hp:640,col:'#c8322a',weak:{fire:2},evolve:'s3moon'}});

// 쓰러지면 개기식으로 진화 (bosses.js의 dying 끝에서 부른다)
function ecEvolve(b){
  const to=BOSSDEF[b.kind].evolve;
  b.state='dead';b.dead=true;bossHaz=[];
  const nb=mkBoss(to,b.x+b.w/2,b.gy-16);
  for(const k of ['gx','minX','exitCol','chestCol','pools'])nb[k]=b[k];
  nb.maxX=b.maxX+b.w-nb.w;nb.face=b.face;bossGo(nb,'wake');
  boss=nb;enemies.push(nb);$('bname').textContent=nb.name;
  flash=12;shake=14;freeze=Math.max(freeze,6);sfx('roar');sfx('boom');
  puff(nb.x+nb.w/2,nb.y+nb.h/2,40,to==='s3sun'?'#ffd34d':'#ff4a3a',2.8,0,40);
  toast(b.name+'이(가) '+nb.name+'(으)로 진화했다!',2800,true);
}

// 쌍둥이 중 하나가 쓰러짐: 남은 쪽이 계속 싸운다. 둘 다 쓰러지면 진화하거나(일식·월식) 출구가 열린다(개기식)
function ecTwinDown(b){
  b.state='dead';b.dead=true;bossHaz=bossHaz.filter(h=>h.own!==b);
  puff(b.x+b.w/2,b.y+b.h/2,40,b.col,2.6,0,40);flash=8;sfx('boom');
  const live=twins.filter(t=>!t.dead);
  if(live.length){toast(b.name+'이(가) 쓰러졌다! 남은 건 '+live[0].name,2200,true);return;}
  if(BOSSDEF[b.kind].evolve){
    bossHaz=[];const old=twins;twins=old.map(o=>{const nb=mkBoss(BOSSDEF[o.kind].evolve,o.x+o.w/2,o.gy-16);
      for(const k of ['gx','minX','exitCol','chestCol','pools'])nb[k]=o[k];nb.maxX=o.maxX+o.w-nb.w;nb.face=o.face;nb.coolOff=o.coolOff;bossGo(nb,'wake');enemies.push(nb);
      puff(nb.x+nb.w/2,nb.y+nb.h/2,40,nb.kind==='s3sun'?'#ffd34d':'#ff4a3a',2.8,0,40);return nb;});
    boss=twins[0];flash=14;shake=14;freeze=Math.max(freeze,6);sfx('roar');
    toast('일식과 월식이 개기식으로 진화했다!',3000,true);return;}
  // 개기일식·개기월식 둘 다 쓰러짐 → 시즌 3 클리어 출구
  sfx('solve');flash=10;bossHaz=[];screenEl.classList.remove('bossfight');$('bossbar').hidden=true;
  for(const e of enemies)if(!e.dead&&e.type!=='boss'){e.dead=true;puff(e.x+e.w/2,e.y+e.h/2,8,'#ffffff',1.2);}
  grid[8][b.exitCol]='X';grid[9][b.exitCol]='X';setTimeout(()=>toast('개기일식과 개기월식을 쓰러뜨렸다! 빛나는 출구로 가자',3000,true),400);
}
// 앞쪽 무기 판정 (reach: 몸 앞 길이). big이면 하트 2칸
function ecSwing(b,reach,big){
  const bc=b.x+b.w/2,hb={x:b.face>0?b.x+b.w-6:b.x+6-reach,y:b.y+2,w:reach,h:b.h-2};
  if(!overlap(hb,p))return;
  if(big){if(p.inv<=0&&!(p.shadow>0)&&p.dashT<=0)ecHurt2(bc);}else hurtPlayer(bc);
}
function ecTelFront(b,reach){b.ecTel=b.face>0?[b.x+b.w-6,b.x+b.w-6+reach]:[b.x+6-reach,b.x+6];}

/* ---------- 공격 ---------- */
// 유성 낙하: 땅에 표시 → 떨어져 폭발
function ecMeteor(x,delay){
  x=Math.max(ecL()+8,Math.min(ecR()-8,x));
  ecHaz({x:x-5,y:-16,w:10,h:10,cx:x,warn:36+delay,boom:0,
    upd(h){if(h.t<h.warn)return;
      if(!h.boom){h.y+=6;if(frame%2===0)particles.push({x:h.cx,y:h.y,vx:0,vy:-.5,life:12,max:12,c:Math.random()<.5?'#ff9a2a':'#ffd34d',g:0});
        if(h.y+h.h>=boss.gy){h.y=boss.gy-h.h;h.boom=1;sfx('boom');shake=Math.max(shake,4);puff(h.cx,boss.gy-4,14,'#ffb066',2,-.02,22);}}
      else if(++h.boom>14)h.dead=true;},
    hurt(h){if(h.t<h.warn)return false;if(!h.boom)return overlap(h,p);return h.boom<10&&Math.abs(PX()-h.cx)<20&&p.y+p.h>boss.gy-24;},
    drw:(h,c)=>ecDrawMeteor(h,c)});
}
// 월식의 그림자: 아레나 끝에서 바닥을 쓸고 지나간다 (점프로 피한다)
function ecShade(dir,delay,spd){
  ecHaz({x:dir>0?ecL()-20:ecR(),y:boss.gy-18,w:20,h:18,dir,spd,delay,
    upd(h){if(h.t<h.delay)return;if(h.t===h.delay)sfx('seal');h.x+=h.dir*h.spd;
      if(frame%2===0)particles.push({x:h.x+10,y:h.y+4+Math.random()*12,vx:-h.dir*.6,vy:-.3,life:14,max:14,c:Math.random()<.5?'#2a1840':'#6a2a4a',g:0});
      if(h.x<ecL()-30||h.x>ecR()+30)h.dead=true;},
    hurt(h){return h.t>=h.delay&&overlap({x:h.x+3,y:h.y+3,w:14,h:15},p);},drw:(h,c)=>ecDrawShade(h,c)});
}
// 초승달 부메랑: 날아갔다가 돌아온다 (low: 점프로, high: 서서)
function ecBoomer(b,high,delay){
  const dir=b.face,y=high?b.gy-40:b.gy-16;
  ecHaz({x:b.x+b.w/2-5,y,w:10,h:14,dir,out:0,go:0,delay,
    upd(h){const bb=h.own;if(h.t<h.delay){h.x=bb.x+bb.w/2-5+bb.face*16;h.dir=bb.face;return;}
      if(h.t===h.delay){sfx('slash');h.sx=h.x;}
      if(!h.out){h.x+=h.dir*3.8;if(Math.abs(h.x-h.sx)>170||h.x<ecL()-10||h.x>ecR()+10){h.out=1;h.dir=-h.dir;}}
      else{h.x+=h.dir*3.8;const bc=bb.x+bb.w/2;if((bc-(h.x+5))*h.dir<=0||h.t>400)h.dead=true;}},
    hurt(h){return h.t>=h.delay&&overlap(h,p);},drw:(h,c)=>ecDrawCrescent(h,c)});
}
// 월광 광선: 바라보는 쪽 한 방향 (low: 점프로, high: 서서)
function ecMoonBeam(b,high,delay){
  const gy=b.gy,y=high?gy-34:gy-11,hh=high?10:7,bc=b.x+b.w/2,x0=b.face>0?bc:ecL(),x1=b.face>0?ecR():bc;
  ecHaz({x:x0,y,w:x1-x0,h:hh,high,moon:true,warn:30+delay,act:14,
    upd(h){if(h.t===h.warn){sfx('zap');shake=Math.max(shake,4);}if(h.t>h.warn+h.act)h.dead=true;},
    hurt(h){return ecIn(h,h.warn,h.warn+h.act)&&overlap(h,p);},drw:(h,c)=>ecDrawBeam(h,c)});
}
// 땅을 따라 퍼지는 충격파 (양쪽)
function ecRing(b,moon,spd){
  const bc=b.x+b.w/2;
  if(moon){ecMoonWave(bc,-1,spd);ecMoonWave(bc,1,spd);}
  else for(const dir of [-1,1])bossHaz.push({kind:'wave',x:bc+dir*10-5,y:b.gy-10,w:10,h:10,dir,vx:spd,t:0});
  sfx('boom');shake=Math.max(shake,8);puff(bc,b.gy-2,18,moon?'#ff9a8a':'#ffe08a',2,.06,22);
}

/* ---------- AI ---------- */
// 두 보스가 함께 쓰는 공격: 내려찍기 충격파, 뛰어올라 내려찍기, 인력 + 큰 베기
function ecShared(b,P2,bc,moon){
  if(b.state==='ringUp'){b.pose='raise';if(b.t===1)sfx('charged');
    if(b.t===30){b.pose='slam';ecRing(b,moon,P2?3.6:3);}
    if(P2&&b.t===40)b.pose='raise';if(P2&&b.t===60){b.pose='slam';ecRing(b,moon,4);}
    if(b.t>=(P2?80:50))bossGo(b,'recover');return true;}
  if(b.state==='riseUp'){
    if(b.t===1){b.ecSx=b.x;b.ecTx=Math.max(b.minX,Math.min(b.maxX,PX()-b.w/2));faceP(b);sfx('jump');}
    const u=Math.min(1,b.t/44),e=u*u*(3-2*u);b.x=b.ecSx+(b.ecTx-b.ecSx)*e;b.y=b.gy-b.h-Math.sin(u*Math.PI)*64;b.pose='raise';
    b.ecMark=b.ecTx+b.w/2;
    if(u>=1){b.y=b.gy-b.h;b.ecMark=null;b.pose='slam';ecRing(b,moon,3.4);shake=12;
      const c2=b.x+b.w/2;if(Math.abs(PX()-c2)<34&&p.y+p.h>b.gy-24)hurtPlayer(c2);bossGo(b,'recover');}
    return true;}
  if(b.state==='pullUp'){b.pose='aim';
    if(b.t===1){sfx('charged');toast((moon?'월식':'일식')+'의 인력! '+(TOUCH?'대쉬 버튼':'대쉬(Q)')+'로 버티자',1600,true);}
    if(b.t>10&&b.t<100){faceP(b);if(p.dashT<=0&&!p.riding&&state==='play')moveBody(p,Math.sign(bc-PX())*1.15,0,p.shadow>0);
      if(frame%2===0){const a=Math.random()*6.28,r=50+Math.random()*30;particles.push({x:bc+Math.cos(a)*r,y:b.y+20+Math.sin(a)*r,vx:-Math.cos(a)*2.4,vy:-Math.sin(a)*2.4,life:20,max:20,c:moon?'#ff6a5a':'#ffd34d',g:0});}}
    if(b.t>=86&&b.t<112){b.pose='raise';ecTelFront(b,72);}
    if(b.t===112){b.pose='slam';b.ecTel=null;sfx('slash');shake=Math.max(shake,8);puff(bc+b.face*40,b.y+28,20,moon?'#ff9a8a':'#ffe08a',2,0,20);ecSwing(b,72,true);}
    if(b.t>=136)bossGo(b,'recover');return true;}
  return false;
}
function ecRecover(b,P2){b.pose=null;b.ecTel=null;b.ecMark=null;b.ecSpin=0;if(b.y<b.gy-b.h)b.y=Math.min(b.gy-b.h,b.y+6);if(b.t>=(P2?14:22)){bossGo(b,'walk');b.cool=P2?14:26;}}
Object.assign(BOSSAI,{
 // 3-2 일식: 돌진 베기, 연속 베기, 태양 기둥, 유성 낙하, 충격파 / 분노: 뛰어올라 내려찍기, 일식의 인력
 s3sunA(b){
  const P2=b.phase===2,bc=b.x+b.w/2,d=Math.abs(PX()-bc);
  if(b.state==='walk'){faceP(b);if(d>40)b.x+=b.face*(P2?1:.7);clampB(b);
    if((b.cool-=COOL2)<=0){const L=['slashUp','comboUp','flareUp','fallUp','ringUp'];if(P2)L.push('riseUp','pullUp','riseUp');
      const o=L.filter(s=>s!==b.ecLast),s=o[Math.floor(Math.random()*o.length)];b.ecLast=s;b.ecK=0;bossGo(b,s);}}
  else if(ecShared(b,P2,bc,false)){}
  // 돌진 베기: 앞쪽 경고 → 빠르게 돌진 (분노하면 두 번)
  else if(b.state==='slashUp'){b.pose='aim';if(b.t===1)faceP(b);b.ecTel=b.face>0?[bc,bc+150]:[bc-150,bc];
    if(b.t>=(P2?28:38)){b.ecTel=null;sfx('dash');bossGo(b,'slash');}}
  else if(b.state==='slash'){b.pose='aim';b.x+=b.face*6;clampB(b);if(frame%2===0)puff(bc-b.face*12,b.gy-6,3,'#ffe08a',1,0,12);ecSwing(b,18);
    if(b.t>=22||hitWall(b)){if(P2&&!b.ecK){b.ecK=1;bossGo(b,'slashUp');}else bossGo(b,'recover');}}
  // 연속 베기: 짧은 경고마다 한 걸음 내디디며 벤다
  else if(b.state==='comboUp'){const n=P2?3:2,gap=P2?22:28,k=Math.floor(b.t/gap),tt=b.t%gap;
    if(k>=n){b.ecTel=null;bossGo(b,'recover');}
    else{if(tt===0)faceP(b);if(tt<gap-8){b.pose=k%2?'slam':'raise';ecTelFront(b,40);}
      if(tt===gap-8){b.pose=k%2?'raise':'slam';b.ecTel=null;b.x+=b.face*8;clampB(b);sfx('slash');puff(b.x+b.w/2+b.face*26,b.y+24,10,'#ffe08a',1.6,0,14);ecSwing(b,40);}}}
  // 태양 기둥: 기사 둘레에 빛기둥
  else if(b.state==='flareUp'){b.pose='raise';if(b.t===1){sfx('charged');const n=P2?6:4;for(let i=0;i<n;i++)ecSunLaser(PX()+(i-(n-1)/2)*44+(Math.random()-.5)*10,36+i*8);}
    if(b.t>=60)bossGo(b,'recover');}
  // 유성 낙하
  else if(b.state==='fallUp'){b.pose='raise';if(b.t===1){sfx('charged');const n=P2?9:7;for(let i=0;i<n;i++)ecMeteor(PX()+(Math.random()-.5)*200,i*10);}
    if(b.t>=50)bossGo(b,'recover');}
  else if(b.state==='recover')ecRecover(b,P2);
 },
 // 3-3 월식: 도끼 내려찍기, 달빛 선풍, 초승달 부메랑, 그림자, 월광 광선 / 분노: 월식의 인력, 충격파
 s3moonA(b){
  const P2=b.phase===2,bc=b.x+b.w/2,d=Math.abs(PX()-bc);
  if(b.state==='walk'){faceP(b);if(d>36)b.x+=b.face*(P2?.95:.65);clampB(b);
    if((b.cool-=COOL2)<=0){const L=['chopUp','spinUp','crescUp','shadeUp','beamUp'];if(P2)L.push('pullUp','ringUp','pullUp');
      const o=L.filter(s=>s!==b.ecLast),s=o[Math.floor(Math.random()*o.length)];b.ecLast=s;b.ecK=0;bossGo(b,s);}}
  else if(ecShared(b,P2,bc,true)){}
  // 도끼 내려찍기: 긴 경고 → 내려찍고 그 자리에서 충격파 (분노하면 두 번)
  else if(b.state==='chopUp'){b.pose='raise';if(b.t===1)faceP(b);ecTelFront(b,44);
    if(b.t>=(P2?32:44)){b.pose='slam';b.ecTel=null;shake=10;sfx('boom');const ix=bc+b.face*32;puff(ix,b.gy-2,18,'#b8c8ff',2,.06,22);
      ecMoonWave(ix,-1,P2?3.4:2.8);ecMoonWave(ix,1,P2?3.4:2.8);ecSwing(b,44);bossGo(b,'chop');}}
  else if(b.state==='chop'){if(b.t>=24){if(P2&&!b.ecK){b.ecK=1;bossGo(b,'chopUp');}else bossGo(b,'recover');}}
  // 달빛 선풍: 도끼를 돌리며 다가온다
  else if(b.state==='spinUp'){b.pose='raise';if(b.t===1){sfx('charged');toast('달빛 선풍!',1000,true);}b.ecTel=[bc-30,bc+30];if(b.t>=24){b.ecTel=null;bossGo(b,'spin');}}
  else if(b.state==='spin'){b.ecSpin=1;b.x+=Math.sign(PX()-bc)*(P2?1.6:1.2);clampB(b);
    if(b.t%20===0){sfx('slash');if(Math.abs(PX()-bc)<30&&p.y+p.h>b.y+6)hurtPlayer(bc);}
    if(frame%2===0){const a=b.t*.5;particles.push({x:bc+Math.cos(a)*24,y:b.y+24+Math.sin(a)*8,vx:0,vy:-.3,life:10,max:10,c:'#b8c8ff',g:0});}
    if(b.t>=(P2?140:110)){b.ecSpin=0;bossGo(b,'recover');}}
  // 초승달 부메랑
  else if(b.state==='crescUp'){b.pose='throw';if(b.t===1){faceP(b);const seq=P2?[false,true,false]:[false,true];seq.forEach((hi,i)=>ecBoomer(b,hi,20+i*30));}
    if(b.t>=(P2?120:96))bossGo(b,'recover');}
  // 그림자: 양쪽 끝에서 번갈아 바닥을 쓸고 온다
  else if(b.state==='shadeUp'){b.pose='raise';if(b.t===1){sfx('seal');const n=P2?4:3;for(let i=0;i<n;i++)ecShade(i%2?-1:1,20+i*36,P2?3.6:3);}
    if(b.t>=(P2?150:120))bossGo(b,'recover');}
  // 월광 광선: 낮게 → 높게 (분노하면 → 낮게)
  else if(b.state==='beamUp'){b.pose='aim';if(b.t===1){faceP(b);ecMoonBeam(b,false,0);ecMoonBeam(b,true,P2?40:52);if(P2)ecMoonBeam(b,false,80);sfx('charged');toast('낮은 빛은 점프, 높은 빛은 그대로!',1400,true);}
    if(b.t>=(P2?130:104))bossGo(b,'recover');}
  else if(b.state==='recover')ecRecover(b,P2);
 }
});
