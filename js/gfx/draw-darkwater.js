// draw-darkwater.js — 어둠·물 화살 그리기: 사건의 지평선, 블랙홀, 쓰나미, 물 감옥, 슬로우
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

// 어둠 차지 중 기사 둘레의 사건의 지평선 (검은 고리 + 빛나는 테두리 + 휘어 도는 빛)
function drawEventHorizon(x,y){
  x=Math.round(x);y=Math.round(y);
  const r=13+Math.sin(frame*.15);
  ctx.globalAlpha=.55;circ(x,y,Math.round(r+4),'#1a0e2e');ctx.globalAlpha=1;
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2+frame*.05,rr=r+Math.sin(a*3+frame*.2)*1;
    ctx.fillStyle=i%5===0?'#ffffff':i%2?'#a070ff':'#ff9ad8';ctx.fillRect(Math.round(x+Math.cos(a)*rr),Math.round(y+Math.sin(a)*rr*.9),1,1);}
  // 빛이 휘어 도는 원반
  ctx.globalAlpha=.7;for(let i=0;i<24;i++){const a=i/24*Math.PI*2-frame*.12;ctx.fillStyle=i%3?'#6a4aa8':'#d8c8ff';ctx.fillRect(Math.round(x+Math.cos(a)*(r+7)),Math.round(y+Math.sin(a)*3),1,1);}
  ctx.globalAlpha=1;
}
function drawDarkWater(camR){
  for(const s of summons){
    if(s.type==='bh'){
      const x=Math.round(s.x-camR),y=Math.round(s.y);
      const k=s.t>BH_HOLD?1-(s.t-BH_HOLD)/BH_COLLAPSE:Math.min(1,s.t/12);   // 모일 때 작아진다
      const r=Math.max(1,Math.round(10*k+Math.sin(frame*.2)));
      // 바깥 끌림 테두리
      ctx.globalAlpha=.25;circ(x,y,Math.round(BH_R*.45*k),'#2a1840');ctx.globalAlpha=1;
      // 강착 원반 (기울어진 고리)
      for(let i=0;i<56;i++){const a=i/56*Math.PI*2+frame*.09,rr=r+6+Math.sin(i*1.7)*2;
        ctx.fillStyle=i%7===0?'#ffffff':i%2?'#a070ff':'#ff9ad8';ctx.fillRect(Math.round(x+Math.cos(a)*rr*1.5),Math.round(y+Math.sin(a)*rr*.45),i%4?1:2,1);}
      circ(x,y,r+2,'#a070ff');circ(x,y,r+1,'#2a1840');circ(x,y,r,'#000000');
      // 앞쪽 고리 (구멍 앞을 지나감)
      ctx.fillStyle='#ff9ad8';for(let i=-r-5;i<=r+5;i++)ctx.fillRect(x+Math.round(i*1.5),y+Math.round(Math.sin(i*.3+frame*.1)),1,1);
      if(s.t>BH_HOLD&&frame%2===0){ctx.fillStyle='#ffffff';ctx.fillRect(x-1,y-1,2,2);}
    }else if(s.type==='bhburst'){
      const k=1-s.life/26,r=Math.round(4+k*BH_BOOM_R);
      ctx.globalAlpha=1-k;
      for(let i=0;i<60;i++){const a=i/60*Math.PI*2;ctx.fillStyle=i%2?'#a070ff':'#ffffff';ctx.fillRect(Math.round(s.x-camR+Math.cos(a)*r),Math.round(s.y+Math.sin(a)*r),2,2);}
      ctx.globalAlpha=(1-k)*.6;circ(Math.round(s.x-camR),Math.round(s.y),Math.round(r*.5),'#d8c8ff');
      ctx.globalAlpha=1;
    }else if(s.type==='tsunami'){
      const fx=Math.round(s.x-camR),d=s.dir,top=26;
      // 뒤따르는 물 몸통
      for(let i=0;i<90;i+=2){const xx=fx-d*i,h=Math.round((VH-top)*(1-i/110)),yy=VH-h+Math.round(Math.sin(i*.2+frame*.3)*2);
        ctx.fillStyle=i<6?'#8fd6ff':i%8<4?'#2a78c8':'#3a8ae0';ctx.globalAlpha=Math.max(0,.85-i/110);ctx.fillRect(xx-(d>0?1:0),yy,2,VH-yy);}
      ctx.globalAlpha=1;
      // 앞쪽 물마루 (말려 오는 파도)
      for(let j=0;j<12;j++){const a=j/12*Math.PI;ctx.fillStyle=j%3?'#e6fbff':'#ffffff';ctx.fillRect(Math.round(fx+d*Math.sin(a)*8),Math.round(top+8-Math.cos(a)*8),2,2);}
      ctx.fillStyle='#ffffff';for(let y=top+8;y<VH;y+=3)ctx.fillRect(fx+Math.round(Math.sin(y*.3+frame*.5)*1.5),y,1,2);
    }
  }
  // 물 감옥·슬로우
  for(const e of enemies){
    if(e.dead||e.hidden)continue;
    const x=Math.round(e.x-camR),y=Math.round(e.y),cx=x+Math.round(e.w/2),cy=y+Math.round(e.h/2);
    if(e.drown>0){
      const r=Math.round(Math.max(e.w,e.h)/2+4),wob=Math.sin(frame*.15);
      ctx.globalAlpha=.35;ctx.fillStyle='#4aa8ff';for(let yy=-r;yy<=r;yy++){const w=Math.round(Math.sqrt(Math.max(0,r*r-yy*yy))*(1+wob*.04));ctx.fillRect(cx-w,cy+yy,w*2+1,1);}
      ctx.globalAlpha=.9;for(let i=0;i<32;i++){const a=i/32*Math.PI*2;ctx.fillStyle=i%4===0?'#ffffff':'#8fd6ff';ctx.fillRect(Math.round(cx+Math.cos(a)*r*(1+wob*.04)),Math.round(cy+Math.sin(a)*r),1,1);}
      ctx.fillStyle='#ffffff';ctx.fillRect(cx-Math.round(r*.5),cy-Math.round(r*.6),2,1);
      // 남은 감옥 시간
      ctx.globalAlpha=1;ctx.fillStyle='#120f1c';ctx.fillRect(cx-8,cy-r-5,16,3);ctx.fillStyle='#4aa8ff';ctx.fillRect(cx-7,cy-r-4,Math.round(14*e.drown/DROWN_T),1);
    }else if(e.slow>0&&frame%10<5){ctx.fillStyle='#8fd6ff';ctx.fillRect(x+((frame>>2)%Math.max(1,e.w)),y-2,1,2);ctx.fillRect(x+e.w-1-((frame>>3)%Math.max(1,e.w)),y-1,1,2);}
    if(e.bh>0&&frame%3===0){ctx.fillStyle='#a070ff';ctx.fillRect(cx+(Math.random()*6-3|0),cy+(Math.random()*6-3|0),1,1);}
  }
  ctx.globalAlpha=1;
}
