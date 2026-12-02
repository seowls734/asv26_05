// draw-bosses3-eclipse.js — 개기일식(금빛 갑옷·검은 해 후광·태양철퇴)과 개기월식(은청 갑옷·붉은 달 후광·달 철퇴),
// 진화 전 일식(흑금 갑옷·검은 태양·태양 문양 장검)과 월식(흑은 갑옷·붉은 달·달 문양 도끼) 그리기, 공격 그리기
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

const EC_PAL={
 s3sun:{K:'#1a1006',A:'#e8b84a',D:'#8a5a1a',H:'#fff0a8',C:'#b8321a',CD:'#7a1a10',V:'#ffffff',S:'#6a4a2a',M:'#ffd34d',MG:'#fff6c8'},
 s3moon:{K:'#0a0e1a',A:'#a8c0e0',D:'#4a5a7a',H:'#e8f4ff',C:'#2a3a6a',CD:'#18224a',V:'#8fd6ff',S:'#3a4a6a',M:'#c8d8f4',MG:'#ffffff'},
 s3sunA:{K:'#0a0604',A:'#4a3a2a',D:'#2a1e14',H:'#c8a050',C:'#6a4a10',CD:'#3a2808',V:'#ffd34d',S:'#5a3a1a',M:'#fff0a8',MG:'#ffffff'},
 s3moonA:{K:'#06060e',A:'#5a5e74',D:'#2e3044',H:'#b8bcd0',C:'#5a1018',CD:'#300810',V:'#ff4a3a',S:'#3a2a2a',M:'#d8dcf0',MG:'#ffffff'}};

// 인간형 기사 몸 (32×44, 발끝이 b.y+44). pose: raise·slam·throw·aim·kickUp·kick
function ecDrawKnight(b,camR){
  const {R,E,X,Y}=bdraw(b,camR),F=bfl(b),Q=EC_PAL[b.kind],sun=b.kind==='s3sun'||b.kind==='s3sunA',pre=b.kind==='s3sunA'||b.kind==='s3moonA';
  const c=k=>F?'#ffffff':Q[k];
  const walk=b.state==='walk'?Math.round(Math.sin(b.t*.25)*2):0,pose=b.pose;
  // 후광 (머리 뒤)
  const hx=X+(b.face>0?14:b.w-14),hy=Y+8;
  if(pre&&sun){for(let i=0;i<16;i++){const a=i/16*Math.PI*2+frame*.02,l=11+(i%2)*2;ctx.fillStyle=i%2?'#c8a050':'#ffd34d';for(let k=10;k<l;k++)ctx.fillRect(Math.round(hx+Math.cos(a)*k),Math.round(hy+Math.sin(a)*k),1,1);}
    circ(hx,hy,10,'#8a6a2a');circ(hx,hy,9,'#000000');}
  else if(pre){ctx.globalAlpha=.18;circ(hx,hy,12,'#ff2a1a');ctx.globalAlpha=1;circ(hx,hy,9,'#7a1010');circ(hx,hy,8,'#c8322a');ctx.fillStyle='#5a0a0a';ctx.fillRect(hx-3,hy-1,2,2);ctx.fillRect(hx+2,hy+2,2,2);}
  else if(sun){for(let i=0;i<24;i++){const a=i/24*Math.PI*2+frame*.03,l=12+(i%3)*2+Math.sin(frame*.1+i)*1.5;ctx.fillStyle=i%2?'#ffd34d':'#fff6c8';for(let k=10;k<l;k++)ctx.fillRect(Math.round(hx+Math.cos(a)*k),Math.round(hy+Math.sin(a)*k),1,1);}
    circ(hx,hy,10,'#fff0a8');circ(hx,hy,9,'#0a0402');}
  else{ctx.globalAlpha=.25;circ(hx,hy,13,'#ff4a3a');ctx.globalAlpha=1;circ(hx,hy,10,'#ffd0c0');circ(hx,hy,9,'#b8322a');ctx.fillStyle='#7a1a1a';ctx.fillRect(hx-4,hy-2,3,3);ctx.fillRect(hx+2,hy+3,2,2);ctx.fillRect(hx+1,hy-5,2,1);}
  // 망토
  R(4,16,6,24,c('K'));R(5,17,4,22,c('C'));R(5,36,4,3,c('CD'));
  // 다리
  const kick=pose==='kick';
  R(10,32,6,12-(walk>0?walk:0),c('K'));R(11,33,4,10-(walk>0?walk:0),c('D'));
  if(kick){R(18,30,14,6,c('K'));R(19,31,12,4,c('A'));R(29,30,3,6,c('H'));}
  else{R(18,32,6,12+(walk<0?walk:0),c('K'));R(19,33,4,10+(walk<0?walk:0),c('A'));R(18,42,7,2,c('K'));}
  R(9,42,7,2,c('K'));
  // 몸통 갑옷
  R(8,16,18,17,c('K'));R(9,17,16,15,c('A'));R(9,17,3,15,c('D'));R(14,20,6,6,c('H'));R(16,22,2,2,sun?'#ffd34d':'#b8322a');R(9,30,16,2,c('D'));
  // 어깨
  R(6,15,7,6,c('K'));R(7,16,5,4,c('A'));R(21,15,7,6,c('K'));R(22,16,5,4,c('H'));
  // 투구
  R(10,3,14,13,c('K'));R(11,4,12,11,c('A'));R(11,4,12,2,c('H'));R(16,8,8,3,c('K'));R(17,9,6,1,F?'#ffffff':Q.V);
  R(15,0,4,4,c('K'));R(16,1,2,3,sun?'#ffd34d':'#e8f4ff');
  // 철퇴: 손(24,24)에서 각도에 따라
  let ang=pose==='raise'?-2.3:pose==='slam'?.9:pose==='throw'?-1.1:pose==='aim'?-.1:pose==='kickUp'?-.5:-.7;
  if(b.state==='walk')ang+=Math.sin(b.t*.12)*.1;
  if(b.ecSpin)ang=b.t*.55;
  const hx2=24,hy2=24,ca=Math.cos(ang),sa=Math.sin(ang);
  if(pre){ecDrawWeapon(R,E,c,sun,hx2,hy2,ca,sa);
    if((b.state==='pullUp'||b.state==='chopUp'||b.state==='ringUp')&&frame%6<3){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;E(Math.round(hx2+ca*14),Math.round(hy2+sa*14),7,7,sun?'#ffd34d':'#ff4a3a');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
    R(hx2-1,hy2-1,4,4,c('K'));R(hx2,hy2,2,2,c('A'));return;}
  for(let i=0;i<14;i++)R(Math.round(hx2+ca*i),Math.round(hy2+sa*i),2,2,c('S'));
  const mx=Math.round(hx2+ca*16),my=Math.round(hy2+sa*16);
  E(mx,my,6,6,c('K'));E(mx,my,5,5,c('M'));E(mx-1,my-1,2,2,c('MG'));
  if(sun){for(let i=0;i<8;i++){const a=i/8*Math.PI*2+frame*.05;R(Math.round(mx+Math.cos(a)*7),Math.round(my+Math.sin(a)*7),1,1,'#ffd34d');}}
  else{R(mx-2,my-6,4,2,c('K'));R(mx-6,my-2,2,4,c('K'));R(mx+4,my-2,2,4,c('K'));}
  // 손
  R(hx2-1,hy2-1,4,4,c('K'));R(hx2,hy2,2,2,c('A'));
  // 큰 공격 직전 철퇴가 번쩍인다
  if((b.state==='slamUp'||b.state==='rainUp'||b.state==='shardUp')&&frame%6<3){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;E(mx,my,8,8,sun?'#ffd34d':'#8fd6ff');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
}
// 진화 전 무기: 일식은 태양 문양 장검, 월식은 달 문양 도끼
function ecDrawWeapon(R,E,c,sun,hx,hy,ca,sa){
  const px=-sa,py=ca,at=(i,o=0)=>[Math.round(hx+ca*i+px*o),Math.round(hy+sa*i+py*o)];
  if(sun){
    for(let i=2;i<=24;i++){const [x,y]=at(i);R(x-1,y-1,3,3,c('K'));}
    for(let i=2;i<=24;i++){const [x,y]=at(i);R(x,y,1,1,i>21?c('MG'):c('M'));}
    for(let o=-4;o<=4;o++){const [x,y]=at(4,o);R(x,y,2,2,c('K'));}
    for(let o=-3;o<=3;o++){const [x,y]=at(4,o);R(x,y,1,1,'#ffd34d');}
    const [sx,sy]=at(12);R(sx,sy,1,1,'#ff9a2a');
  }else{
    for(let i=0;i<=18;i++){const [x,y]=at(i);R(x,y,2,2,c('S'));}
    const [cx,cy]=at(16,-4);E(cx,cy,5,6,c('K'));E(cx,cy,4,5,c('M'));
    const [ix,iy]=at(16,-7);E(ix,iy,3,4,c('K'));
    const [gx,gy]=at(16,-2);R(gx,gy,1,1,'#ff4a3a');
  }
}
// 진화 전 보스: 공격 경고(땅의 붉은 띠), 뛰어오를 자리 표시
function ecDrawPre(b,camR){
  const gy=b.gy;
  if(b.ecTel){const x0=Math.round(b.ecTel[0]-camR),x1=Math.round(b.ecTel[1]-camR);ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ff4a3a';ctx.fillRect(x0,gy-2,x1-x0,2);
    ctx.globalAlpha=ecWarnA()*.25;ctx.fillRect(x0,gy-30,x1-x0,28);ctx.globalAlpha=1;}
  if(b.ecMark!=null){const x=Math.round(b.ecMark-camR);ctx.globalAlpha=.5+.3*Math.sin(frame*.4);ctx.fillStyle='#ff4a3a';ctx.fillRect(x-16,gy-2,32,2);ctx.fillRect(x-1,gy-10,2,8);ctx.globalAlpha=1;}
  ecDrawKnight(b,camR);
}
Object.assign(BOSSDRAW,{
 s3sunA(b,camR){ecDrawPre(b,camR);},
 s3moonA(b,camR){ecDrawPre(b,camR);},
 s3sun(b,camR){ecDrawKnight(b,camR);},
 s3moon(b,camR){
  // 달 충돌 표적 (하늘에 있을 때 땅에 그림자)
  if(b.ecMark!=null&&boss){const x=Math.round(b.ecMark-camR),gy=b.gy;ctx.globalAlpha=.5+.3*Math.sin(frame*.4);ctx.fillStyle='#ff4a3a';ctx.fillRect(x-16,gy-2,32,2);ctx.fillRect(x-1,gy-10,2,8);ctx.globalAlpha=1;}
  if(b.y>-60)ecDrawKnight(b,camR);
 }
});

/* ---------- 공격 그리기 ---------- */
function ecWarnA(){return .35+.35*Math.sin(frame*.6);}
function ecDrawLaser(h,camR){const x=Math.round(h.x-camR);
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ffd34d';ctx.fillRect(x+3,0,2,h.h);ctx.globalAlpha=1;return;}
  const k=1-(h.t-h.warn)/h.act;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,k);
  ctx.fillStyle='#ff9a2a';ctx.fillRect(x-2,0,12,h.h);ctx.fillStyle='#ffd34d';ctx.fillRect(x,0,8,h.h);ctx.fillStyle='#ffffff';ctx.fillRect(x+2,0,4,h.h);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
function ecDrawBurst(h,camR){const x=Math.round(h.cx-camR),y=Math.round(h.cy);
  if(h.t<h.warn){const k=h.t/h.warn;ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ff9a2a';
    for(let i=0;i<48;i++){const a=i/48*Math.PI*2;if(i%2)ctx.fillRect(Math.round(x+Math.cos(a)*h.r),Math.round(y+Math.sin(a)*h.r),2,2);}
    ctx.globalAlpha=.25*k;circ(x,y,Math.round(h.r*k),'#ffd34d');ctx.globalAlpha=1;return;}
  const k=1-(h.t-h.warn)/h.act;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,k)*.8;circ(x,y,h.r,'#ff9a2a');circ(x,y,Math.round(h.r*.7),'#ffd34d');circ(x,y,Math.round(h.r*.35),'#ffffff');
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
function ecDrawBomb(h,camR){const x=Math.round(h.x-camR);
  if(!h.boom){const tx=Math.round(h.tx-camR);ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ff4a3a';ctx.fillRect(tx-10,boss.gy-1,20,1);ctx.fillRect(tx-1,boss.gy-5,2,4);ctx.globalAlpha=1;
    circ(x+4,Math.round(h.y+4),5,'#ff9a2a');circ(x+4,Math.round(h.y+4),3,'#ffd34d');ctx.fillStyle='#ffffff';ctx.fillRect(x+3,Math.round(h.y+3),2,2);return;}
  const k=h.boom/16,r=Math.round(8+k*18);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;circ(x+4,boss.gy-8,r,'#ff9a2a');circ(x+4,boss.gy-8,Math.round(r*.6),'#ffd34d');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
function ecDrawBeam(h,camR){const x=Math.round(h.x-camR),y=Math.round(h.y);
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA();ctx.fillStyle=h.high?'#8fd6ff':'#ff4a3a';for(let xx=0;xx<h.w;xx+=6)ctx.fillRect(x+xx,y+Math.floor(h.h/2),3,1);ctx.globalAlpha=1;return;}
  const k=1-(h.t-h.warn)/h.act;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,k);
  ctx.fillStyle=h.moon?'#c8322a':'#ff9a2a';ctx.fillRect(x,y-1,h.w,h.h+2);ctx.fillStyle=h.moon?'#d8dcf0':'#ffd34d';ctx.fillRect(x,y+1,h.w,h.h-2);ctx.fillStyle='#ffffff';ctx.fillRect(x,y+Math.floor(h.h/2)-1,h.w,2);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
function ecDrawPillar(h,camR){const x=Math.round(h.x-camR),gy=boss?boss.gy:160;
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ff6a1a';ctx.fillRect(x,gy-3,12,3);ctx.globalAlpha=1;return;}
  const k=Math.min(1,(h.t-h.warn)/6),fade=h.t>h.warn+h.act-8?(h.warn+h.act-h.t)/8:1,hh=Math.round(h.h*k);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,fade);ctx.fillStyle='#ff6a1a';ctx.fillRect(x,gy-hh,12,hh);ctx.fillStyle='#ffd34d';ctx.fillRect(x+2,gy-hh+4,8,hh-4);ctx.fillStyle='#fff6c8';ctx.fillRect(x+4,gy-hh+10,4,hh-10);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
// 슈퍼노바: 화면이 점점 밝아지고, 보스 머리 위에 태양이 모이며 카운트다운
function ecDrawNova(h,camR){
  if(h.t<h.charge){const k=h.t/h.charge;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=k*.45;ctx.fillStyle='#ffd34d';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    const x=Math.round(h.cx-camR),y=Math.round(h.cy-38),r=Math.round(6+k*16+Math.sin(frame*.5)*2);circ(x,y,r+3,'#ff9a2a');circ(x,y,r,'#fff6c8');circ(x,y,Math.round(r*.6),'#ffffff');
    const n=Math.ceil((h.charge-h.t)/60);ctx.save();ctx.translate(VW/2-6,30);ctx.scale(3,3);txt(String(n),0,0,n<=1?'#ff4a3a':'#ffffff');ctx.restore();return;}
  const k=(h.t-h.charge)/40;ctx.globalAlpha=Math.max(0,1-k);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=Math.max(0,1-k)*.8;circ(Math.round(h.cx-camR),Math.round(h.cy),Math.round(30+k*300),'#ffd34d');ctx.globalAlpha=1;}
function ecDrawFrost(h,camR){if(h.mx==null)return;const x=Math.round(h.mx-camR),y=Math.round(h.my);
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA();ctx.fillStyle='#8fd6ff';for(let i=0;i<100;i+=5){ctx.fillRect(x+h.dir*i,Math.round(y-i*.42-7),1,1);ctx.fillRect(x+h.dir*i,Math.round(y+i*.42+7),1,1);}ctx.globalAlpha=1;return;}
  ctx.globalAlpha=.22;ctx.fillStyle='#e6fbff';for(let i=0;i<100;i+=2){const w=Math.round(i*.42+7);ctx.fillRect(x+h.dir*i,y-w,2,w*2);}ctx.globalAlpha=1;}
function ecDrawCrescent(h,camR){const x=Math.round(h.x-camR),y=Math.round(h.y),d=h.dir;
  if(h.t<h.delay){if(frame%4<2){ctx.fillStyle='#c8d8f4';ctx.fillRect(x+4,y+6,2,2);}return;}
  for(let i=0;i<14;i++){const yy=i-7,o=Math.round(Math.sqrt(49-yy*yy)*.8);ctx.fillStyle=i<2||i>11?'#8fd6ff':'#e8f4ff';ctx.fillRect(x+5+d*o,y+i,2,1);ctx.fillStyle='rgba(143,214,255,.45)';ctx.fillRect(x+5+d*(o-3),y+i,2,1);}}
function ecDrawRollMoon(h,camR){const x=Math.round(h.x-camR)+10,y=Math.round(h.y)+10;
  if(h.t<h.delay){ctx.globalAlpha=.4+.3*Math.sin(frame*.5);}
  circ(x,y,10,'#4a5a7a');circ(x,y,9,'#c8d8f4');
  for(let i=0;i<3;i++){const a=h.rot+i*2.1;circ(Math.round(x+Math.cos(a)*5),Math.round(y+Math.sin(a)*5),2,'#8a9ac8');}
  ctx.globalAlpha=1;}
function ecDrawShard(h,camR){const x=Math.round(h.x-camR);
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA()*.8;ctx.fillStyle='#ff4a3a';ctx.fillRect(x,boss.gy-2,12,2);ctx.globalAlpha=1;return;}
  if(!h.crater){const y=Math.round(h.y);ctx.fillStyle='#4a5a7a';ctx.fillRect(x+2,y,8,12);ctx.fillStyle='#c8d8f4';ctx.fillRect(x+3,y+1,6,10);ctx.fillStyle='#ffffff';ctx.fillRect(x+4,y+2,2,4);
    ctx.globalAlpha=.4;ctx.fillStyle='#e8f4ff';ctx.fillRect(x+5,y-10,2,10);ctx.globalAlpha=1;return;}
  const fade=h.crater>200&&frame%6<3?.4:1;ctx.globalAlpha=fade;const gy=boss.gy;
  ctx.fillStyle='#1a1e3a';ctx.fillRect(x,gy-3,16,3);ctx.fillStyle='#8fd6ff';ctx.fillRect(x+1,gy-3,14,1);ctx.fillStyle='#c8d8f4';ctx.fillRect(x+3,gy-5,2,2);ctx.fillRect(x+11,gy-4,2,1);
  if(frame%8<4){ctx.fillStyle='#e6fbff';ctx.fillRect(x+4+(frame>>3)%8,gy-6,1,1);}ctx.globalAlpha=1;}
function ecDrawMoonWave(h,camR){const x=Math.round(h.x-camR),y=Math.round(h.y),d=h.dir;
  for(let i=0;i<12;i++){const o=Math.round(Math.sqrt(Math.max(0,36-(i-6)*(i-6)))*.8);ctx.fillStyle=i<2?'#8fd6ff':'#e8f4ff';ctx.fillRect(x+5+d*o,y+i,2,1);}
  ctx.fillStyle='#8fd6ff';ctx.fillRect(x+2,y+11,8,1);}
function ecDrawCrater(h,camR){const x=Math.round(h.x-camR),gy=boss?boss.gy:160;ctx.globalAlpha=Math.max(0,1-h.t/90);ctx.fillStyle='#1a1e3a';ctx.fillRect(x,gy-3,28,3);ctx.fillStyle='#4a5a7a';ctx.fillRect(x-2,gy-5,4,2);ctx.fillRect(x+26,gy-5,4,2);ctx.globalAlpha=1;}
// 유성: 땅 표시 → 불덩이 → 폭발
function ecDrawMeteor(h,camR){const x=Math.round(h.cx-camR),gy=boss?boss.gy:160;
  if(h.t<h.warn){ctx.globalAlpha=ecWarnA();ctx.fillStyle='#ff4a3a';ctx.fillRect(x-10,gy-2,20,2);ctx.fillRect(x-1,gy-7,2,4);ctx.globalAlpha=1;return;}
  if(!h.boom){const y=Math.round(h.y);ctx.globalAlpha=.4;ctx.fillStyle='#ff9a2a';ctx.fillRect(x-2,y-14,4,14);ctx.globalAlpha=1;circ(x,y+5,6,'#7a2a0a');circ(x,y+5,5,'#ff9a2a');circ(x,y+4,3,'#ffd34d');ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y+3,2,2);return;}
  const k=h.boom/14,r=Math.round(6+k*16);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;circ(x,gy-8,r,'#ff9a2a');circ(x,gy-8,Math.round(r*.6),'#ffd34d');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
// 월식의 그림자: 붉은 눈의 검은 형체
function ecDrawShade(h,camR){const x=Math.round(h.x-camR),y=Math.round(h.y),d=h.dir;
  if(h.t<h.delay){if(frame%6<3){ctx.globalAlpha=.6;ctx.fillStyle='#ff4a3a';ctx.fillRect(d>0?Math.round(ecL()-camR)+2:Math.round(ecR()-camR)-4,y+8,2,6);ctx.globalAlpha=1;}return;}
  ctx.globalAlpha=.85;ctx.fillStyle='#1a0e24';ctx.fillRect(x+4,y+2,12,16);ctx.fillRect(x+2,y+8,16,10);ctx.fillRect(x+6,y,8,2);
  ctx.fillStyle='#3a1a3a';for(let i=0;i<5;i++)ctx.fillRect(x+(d>0?0:16)+(d>0?-i*2:i*2),y+10+i,3,1);
  ctx.globalAlpha=1;ctx.fillStyle='#ff4a3a';ctx.fillRect(x+(d>0?11:6),y+5,2,1);ctx.fillRect(x+(d>0?14:3),y+5,2,1);}
