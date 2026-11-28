// draw-bosses3-kraken.js — 크라켄과 그 공격(내려찍는 촉수·쓸기 촉수·물기둥·거품 감옥) 그리기
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

// 도트 마디 촉수: (x0,y0)에서 시작해 점 n개를 이어 그린다. pts는 [x,y] 배열
function krTentacle(pts,dark,mid,sucker){
  for(let i=0;i<pts.length;i++){const [x,y]=pts[i],r=Math.max(1,Math.round(3.2-i*2.6/pts.length));
    ctx.fillStyle=dark;ctx.fillRect(Math.round(x-r-1),Math.round(y-r-1),r*2+2,r*2+2);
    ctx.fillStyle=mid;ctx.fillRect(Math.round(x-r),Math.round(y-r),r*2,r*2);
    if(sucker&&i%3===1&&r>1){ctx.fillStyle=sucker;ctx.fillRect(Math.round(x-1),Math.round(y+r-1),2,1);}}
}
const KR_COL={k:'#1a0612',body:'#8a1f3e',mid:'#b8325a',hi:'#e8607e',spot:'#5a0f28',suck:'#f4b8c4'};

Object.assign(BOSSDRAW,{
 s3kraken(b,camR){
  const F=bfl(b),C=KR_COL,P2=b.phase===2;
  const sh=(b.krShake||0),bob=Math.round(Math.sin((b.krBob||0)*.06)*1.5);
  const X=Math.round(b.x-camR)+sh,Y=Math.round(b.y)+bob,cx=X+28,gy=Math.round(b.gy);
  const body=F?'#ffffff':C.body,mid=F?'#ffffff':C.mid,hi=F?'#ffffff':C.hi;
  // 뒤쪽 촉수: 바닥을 따라 양옆으로 뻗어 꿈틀거린다
  for(let k=0;k<6;k++){
    const side=k%2?1:-1,n=k>>1,len=26+n*10,ph=frame*.07+k*1.3;
    const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push([cx+side*(8+n*4+u*len),gy-6-n*2+Math.sin(ph+u*5)*3*u-Math.sin(u*Math.PI)*(4+n*3)]);}
    krTentacle(pts,C.k,k<2?mid:body,F?null:C.suck);
  }
  // 외투막 (둥근 머리)
  const lean=b.krBite?b.face*3:0;
  const E=(ox,oy,rx,ry,c)=>{ctx.fillStyle=c;for(let yy=-ry;yy<=ry;yy++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-yy*yy/(ry*ry))));if(w>0)ctx.fillRect(cx+ox-w+Math.round(lean*(1-(yy+ry)/(2*ry))),Y+oy+yy,w*2,1);}};
  E(0,18,23,18,C.k);E(0,18,22,17,body);E(-2,14,18,12,mid);E(-5,8,9,5,hi);
  if(!F){ctx.fillStyle=C.spot;for(const [sx,sy,w] of [[-14,12,3],[10,8,2],[-6,4,2],[14,18,3],[-17,22,2],[4,15,2]])ctx.fillRect(cx+sx+lean,Y+sy,w,w);}
  // 눈: 플레이어를 따라 움직인다 (분노하면 주황·빨강, 가끔 깜빡)
  const blink=(frame+((b.x|0)*3))%200<6;
  const ex=Math.max(-1,Math.min(1,Math.round((PX()-(b.x+b.w/2))/40))),ey=Math.max(-1,Math.min(1,Math.round((PY()-(b.y+24))/40)));
  const eyeC=P2?(b.hp<b.maxHp/4?'#ff3a2a':'#ff9a2a'):'#ffe14d';
  for(const o of [-9,9]){const x=cx+o+lean,y=Y+25;
    ctx.fillStyle=C.k;ctx.fillRect(x-4,y-3,8,7);
    if(blink){ctx.fillStyle=body;ctx.fillRect(x-3,y-2,6,5);ctx.fillStyle=C.k;ctx.fillRect(x-3,y,6,1);}
    else{ctx.fillStyle=F?'#ffffff':eyeC;ctx.fillRect(x-3,y-2,6,5);ctx.fillStyle=C.k;ctx.fillRect(x-1+ex,y-1+ey,2,3);ctx.fillStyle='#ffffff';ctx.fillRect(x-3,y-2,1,1);}
    if(P2&&!blink){ctx.fillStyle=C.k;ctx.fillRect(x+(o<0?-4:1),y-5,4,1);ctx.fillRect(x+(o<0?-1:-3),y-4,4,1);}}   // 화난 눈썹
  // 부리 (물기 때는 벌어진다)
  const bx=cx+lean+(b.krBite?b.face*4:0),by=Y+33,open=b.krBite||b.state==='biteUp'?2:0;
  ctx.fillStyle=C.k;ctx.fillRect(bx-4,by-1,8,6+open);
  ctx.fillStyle='#e8d8a0';ctx.fillRect(bx-3,by,6,2);ctx.fillRect(bx-2,by+2,4,1);
  ctx.fillStyle='#c8b070';ctx.fillRect(bx-2,by+3+open,4,1);ctx.fillRect(bx-1,by+4+open,2,1);
  // 앞쪽 촉수 두 개 (몸 앞에서 말려 있다)
  for(const side of [-1,1]){const ph=frame*.09+side;const pts=[];for(let i=0;i<=9;i++){const u=i/9;pts.push([cx+side*(12+u*10)+Math.sin(ph+u*4)*2,Y+34+u*8-Math.sin(u*Math.PI*1.4)*4]);}krTentacle(pts,C.k,mid,F?null:C.suck);}
  // 물에 반쯤 잠김: 아래쪽 물결
  ctx.globalAlpha=.55;ctx.fillStyle='#2a6ab0';ctx.fillRect(X-18,gy-9,b.w+36,9);ctx.globalAlpha=1;
  ctx.fillStyle='#8fd6ff';for(let i=0;i<b.w+36;i+=2){const yy=gy-9+Math.round(Math.sin(i*.3+frame*.15)*1.2);ctx.fillRect(X-18+i,yy,2,1);}
  ctx.fillStyle='#ffffff';for(let i=0;i<6;i++){const xx=X-14+((i*17+frame)%(b.w+28));ctx.fillRect(xx,gy-9+Math.round(Math.sin(xx*.3+frame*.15)),2,1);}
  // 부리 물기 준비: 물보라
  if(b.state==='biteUp'&&frame%3===0)puff(cx-b.face*20,gy-6,2,'#e6fbff',.8,.1,10);
 }
});

// 내려찍는 촉수: 경고(바닥 붉은 띠·화살표) → 위에서 내려오는 마디 촉수
function krDrawSlam(h,camR){
  const x=Math.round(h.x-camR),cx=x+7,gy=Math.round(h.gy);
  if(h.t<h.warn){const k=h.t/h.warn;ctx.globalAlpha=.3+.4*(frame%8<4?1:0);ctx.fillStyle='#ff3a4a';ctx.fillRect(x,gy-2,14,2);ctx.globalAlpha=.15+.2*k;ctx.fillRect(x+2,0,10,gy);ctx.globalAlpha=1;
    ctx.fillStyle='#ffd0d6';ctx.fillRect(cx-1,gy-10-Math.round(Math.sin(frame*.3)*2),2,4);ctx.fillRect(cx-3,gy-7-Math.round(Math.sin(frame*.3)*2),6,1);return;}
  const tip=Math.round(h.tip);if(tip<=-10)return;
  const pts=[];for(let y=-12;y<=tip;y+=4)pts.push([cx+Math.sin(y*.12+h.t*.2)*2,y]);
  for(let i=0;i<pts.length;i++){const r=i>pts.length-4?2:3,[px,py]=pts[i];ctx.fillStyle=KR_COL.k;ctx.fillRect(Math.round(px-r-1),py-3,r*2+2,5);ctx.fillStyle=i%2?KR_COL.mid:KR_COL.body;ctx.fillRect(Math.round(px-r),py-2,r*2,4);if(i%2===0){ctx.fillStyle=KR_COL.suck;ctx.fillRect(Math.round(px+r-1),py-1,1,2);}}
}
// 쓸기 촉수: 바닥 바로 위를 가로지르는 긴 촉수
function krDrawSweep(h,camR){
  const y=Math.round(h.y),len=Math.round(h.len),dir=h.dir,root=Math.round(h.root-camR);
  for(let i=0;i<=len;i+=3){const x=root+dir*i,r=i>len-9?2:3,wy=y+4+Math.round(Math.sin(i*.12+h.t*.3)*1.5);
    ctx.fillStyle=KR_COL.k;ctx.fillRect(x-r-1,wy-r-1,r*2+2,r*2+2);ctx.fillStyle=(i/3)%2?KR_COL.mid:KR_COL.body;ctx.fillRect(x-r,wy-r,r*2,r*2);
    if((i/3)%3===0){ctx.fillStyle=KR_COL.suck;ctx.fillRect(x-1,wy+r-1,2,1);}}
}
// 물기둥: 경고 거품 → 솟는 물줄기
function krDrawGeyser(h,camR){
  const x=Math.round(h.x-camR),gy=Math.round(h.gy);
  if(h.t<h.warn){if(h.t>h.warn-26){ctx.fillStyle=frame%6<3?'#ffffff':'#8fd6ff';for(let i=0;i<3;i++)ctx.fillRect(x+2+i*4,gy-2-((frame+i*3)%6),2,2);ctx.globalAlpha=.4;ctx.fillStyle='#4aa8ff';ctx.fillRect(x,gy-2,12,2);ctx.globalAlpha=1;}return;}
  const top=Math.round(h.y);if(h.h<=0)return;
  ctx.fillStyle='#1a5aa0';ctx.fillRect(x,top,12,gy-top);ctx.fillStyle='#4aa8ff';ctx.fillRect(x+1,top,10,gy-top);
  ctx.fillStyle='#8fd6ff';for(let y=top;y<gy;y+=3)ctx.fillRect(x+3+Math.round(Math.sin(y*.4+frame*.4)*2),y,2,2);
  ctx.fillStyle='#ffffff';ctx.fillRect(x-1,top-2,14,3);ctx.fillRect(x+2,top-4,3,2);ctx.fillRect(x+8,top-5,3,3);
}
// 거품 감옥: 떠다니는 거품 / 갇히면 플레이어를 감싼 큰 거품
function krDrawBubble(h,camR){
  const r=Math.round(h.w/2),cx=Math.round(h.x-camR)+r,cy=Math.round(h.y)+r;
  ctx.globalAlpha=h.trap>0?.35:.25;circ(cx,cy,r,'#8fd6ff');ctx.globalAlpha=1;
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2,w=h.trap>0?Math.sin(frame*.3)*.6:0;ctx.fillStyle=i%6===0?'#ffffff':'#bfeeff';ctx.fillRect(Math.round(cx+Math.cos(a)*(r+w)),Math.round(cy+Math.sin(a)*(r-w)),1,1);}
  ctx.fillStyle='#ffffff';ctx.fillRect(cx-Math.round(r*.5),cy-Math.round(r*.5),2,2);ctx.fillRect(cx-Math.round(r*.5)+3,cy-Math.round(r*.5)+1,1,1);
  if(h.trap>0){ctx.fillStyle='#120f1c';ctx.fillRect(cx-8,cy-r-5,16,3);ctx.fillStyle='#8fd6ff';ctx.fillRect(cx-7,cy-r-4,Math.round(14*h.trap/62),1);}
}
