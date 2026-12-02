// bosses3-kraken.js — 시즌 3 보스: 3-1 크라켄 (난파선의 바다)
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.
// 패턴: 촉수 내려찍기, 촉수 쓸기, 추적 먹물, 물기둥, 거품 감옥, 부리 물기, 새끼 촉수
// 모든 공격은 미리 알림(바닥 경고·떨림)이 있고 대쉬나 점프로 피할 수 있다. 쿨다운은 시즌 2처럼 프레임당 0.85.

Object.assign(BOSSDEF,{s3kraken:{name:'크라켄',w:56,h:44,hp:1260,col:'#c83a5a',weak:{elec:2}}});

// 촉수 내려찍기: 바닥에 붉은 경고 → 위에서 촉수가 내리친다
function krSlam(x,warn){
  const gy=boss?boss.gy:160;
  bossHaz.push({kind:'custom',look:'krSlam',x:x-7,y:0,w:14,h:0,t:0,warn,tip:-20,gy,
    upd(h){
      if(h.t<h.warn)return;
      const k=h.t-h.warn;
      if(k<7){h.tip=-20+(h.gy+20)*(k+1)/7;if(k===6){shake=Math.max(shake,6);sfx('crate');puff(h.x+7,h.gy-2,12,'#8fd6ff',1.6,.1,20);}}
      else if(k>22)h.tip-=12;
      h.y=0;h.h=Math.max(0,h.tip);
      if(k>40||(k>22&&h.tip<-20))h.dead=true;
    },
    hurt(h){return h.t>=h.warn&&h.t-h.warn<=22&&h.tip>0&&overlap({x:h.x+2,y:Math.max(0,h.tip-24),w:h.w-4,h:24},p);},
    drw(h,camR){krDrawSlam(h,camR);}});
}
// 촉수 쓸기: 보스 쪽에서 낮게 가로질러 간다 (점프로 넘는다)
function krSweep(b,spd){
  const dir=b.face,sx=dir>0?b.x+b.w-6:b.x+6;
  bossHaz.push({kind:'custom',look:'krSweep',x:sx,y:b.gy-9,w:0,h:9,t:0,dir,root:sx,spd,len:0,max:330,
    upd(h){
      if(h.ret){h.len-=h.spd*1.6;if(h.len<=0)h.dead=true;}
      else{h.len+=h.spd;if(h.len>=h.max||(boss&&(h.dir>0?h.root+h.len>=boss.maxX+boss.w+40:h.root-h.len<=boss.minX-40)))h.ret=true;}
      h.len=Math.max(0,h.len);h.w=Math.max(1,h.len);h.x=h.dir>0?h.root:h.root-h.len;
      if(frame%3===0)puff(h.dir>0?h.root+h.len:h.root-h.len,h.y+8,2,'#8fd6ff',.8,.1,10);
    },
    hurt(h){const tipX=h.dir>0?h.root+h.len:h.root-h.len;return !h.ret&&overlap({x:Math.min(tipX,h.root),y:h.y+1,w:Math.abs(h.len),h:h.h-1},p);},
    drw(h,camR){krDrawSweep(h,camR);}});
}
// 물기둥: 보스 쪽에서 플레이어 쪽으로 차례로 솟는다
function krGeyser(x,delay){
  const gy=boss?boss.gy:160;if(boss)x=Math.max(boss.minX+4,Math.min(boss.maxX+boss.w-4,x));
  bossHaz.push({kind:'custom',look:'krGeyser',x:x-6,y:gy,w:12,h:0,t:0,warn:30+delay,gy,top:0,
    upd(h){
      if(h.t<h.warn)return;const k=h.t-h.warn;
      if(k===0){sfx('splash');puff(h.x+6,h.gy-2,8,'#ffffff',1.4,.1,16);}
      const hh=k<6?k*8:k<26?48:Math.max(0,48-(k-26)*6);
      h.top=hh;h.y=h.gy-hh;h.h=hh;
      if(k%2===0&&hh>0)particles.push({x:h.x+Math.random()*12,y:h.y,vx:(Math.random()-.5)*1.4,vy:-1-Math.random(),life:14,max:14,c:Math.random()<.5?'#ffffff':'#8fd6ff',g:.12});
      if(k>34)h.dead=true;
    },
    hurt(h){return h.t>=h.warn&&h.h>8&&overlap({x:h.x+2,y:h.y,w:h.w-4,h:h.h},p);},
    drw(h,camR){krDrawGeyser(h,camR);}});
}
// 거품 감옥: 느리게 따라오는 거품. 닿으면 약 1초 동안 거품 속에 갇힌다
let krTrapped=0,krTrapX=0,krTrapY=0;
function krBubble(x,y,spd){
  bossHaz.push({kind:'custom',look:'krBubble',x:x-6,y:y-6,w:12,h:12,t:0,vx:0,vy:0,spd,life:330,trap:0,
    upd(h){
      if(h.trap>0){
        h.trap--;h.x=p.x+p.w/2-h.w/2-2;h.y=p.y+p.h/2-h.h/2-2;
        if(krTrapped>0){p.x=krTrapX;p.y=krTrapY;p.vx=0;p.vy=0;p.dashT=0;krTrapped--;}
        if(h.trap<=0){h.dead=true;krTrapped=0;sfx('splash');puff(PX(),PY(),14,'#e6fbff',1.6,.04,18);}
        return;
      }
      h.life--;if(h.life<=0){h.dead=true;puff(h.x+6,h.y+6,8,'#e6fbff',1,0,14);return;}
      const a=Math.atan2(PY()-(h.y+6),PX()-(h.x+6));h.vx+=(Math.cos(a)*h.spd-h.vx)*.04;h.vy+=(Math.sin(a)*h.spd-h.vy)*.04;
      h.x+=h.vx;h.y+=h.vy+Math.sin(h.t*.1)*.3;
      if(state==='play'&&p.inv<=0&&!(p.shadow>0)&&p.dashT<=0&&!krTrapped&&overlap(h,p)){
        hurtPlayer(h.x+6);if(state!=='play'){h.dead=true;return;}
        h.trap=62;krTrapped=62;krTrapX=p.x;krTrapY=Math.min(p.y,(boss?boss.gy:160)-p.h);p.y=krTrapY;h.w=h.h=18;sfx('freeze');
        if(!krBubbleHint){krBubbleHint=true;toast('거품에 갇혔다! 잠시 뒤 풀려나요',1600,true);}
      }
    },
    hurt(){return false;},
    drw(h,camR){krDrawBubble(h,camR);}});
}
let krBubbleHint=false;

Object.assign(BOSSAI,{
 // 3-1 크라켄: 물에 반쯤 잠겨 느릿느릿 따라오며 촉수·먹물·물기둥·거품으로 공격
 s3kraken(b){
  const P2=b.phase===2,bc=b.x+b.w/2;
  b.krBob=(b.krBob||0)+1;
  // 분노하는 순간 바로 부리 물기
  if(P2&&!b.krRage&&(b.state==='walk'||b.state==='recover')){b.krRage=true;bossGo(b,'biteUp');}
  if(krTrapped&&!bossHaz.some(h=>h.trap>0))krTrapped=0;   // 거품이 사라졌으면 풀어 준다
  if(b.state==='walk'){
    faceP(b);if(Math.abs(PX()-bc)>40)b.x+=b.face*(P2?.55:.35);clampB(b);
    if((b.cool-=COOL2)<=0){
      const far=Math.abs(PX()-bc)>90,r=Math.random();
      const pick=far?(r<.22?'slamUp':r<.4?'inkUp':r<.58?'geyserUp':r<.76?'bubbleUp':r<.9?'biteUp':'callUp')
                    :(r<.25?'slamUp':r<.45?'sweepUp':r<.6?'biteUp':r<.75?'geyserUp':r<.9?'inkUp':'bubbleUp');
      bossGo(b,pick);
    }
  }
  // 1) 촉수 내려찍기
  else if(b.state==='slamUp'){
    if(b.t===1){sfx('grow');const xs=P2?[0,-48,48]:[0,-56];b.krSl=xs.map(o=>PX()+o);}
    if(b.t===14){b.krSl.forEach((x,i)=>krSlam(x,(P2?30:40)+i*10));}
    if(b.t>=(P2?50:66))bossGo(b,'recover');
  }
  // 2) 촉수 쓸기 (낮게, 점프로)
  else if(b.state==='sweepUp'){
    if(b.t===1)faceP(b);
    if(b.t<28&&frame%3===0)puff(b.face>0?b.x+b.w:b.x,b.gy-6,3,'#8fd6ff',1,.1,12);
    if(b.t===28){krSweep(b,P2?5.2:4.2);sfx('dash');shake=Math.max(shake,3);}
    if(P2&&b.t===80){faceP(b);krSweep(b,5.6);sfx('dash');}
    if(b.t>=(P2?120:84))bossGo(b,'recover');
  }
  // 3) 추적 먹물
  else if(b.state==='inkUp'){
    if(b.t>=22){const n=P2?4:3;for(let i=0;i<n;i++)shotAt(bc,b.y+20,1.5,(i-(n-1)/2)*.6,{look:'ink',w:8,h:8,home:.028,life:220});sfx('seal');bossGo(b,'recover');}
  }
  // 4) 물기둥: 보스에서 플레이어 쪽으로 차례로
  else if(b.state==='geyserUp'){
    if(b.t===1)faceP(b);
    if(b.t===18){const n=P2?8:6,step=30,x0=bc+b.face*(b.w/2+10);for(let i=0;i<n;i++)krGeyser(x0+b.face*i*step,i*(P2?7:9));sfx('splash');}
    if(b.t>=(P2?60:72))bossGo(b,'recover');
  }
  // 5) 거품 감옥
  else if(b.state==='bubbleUp'){
    if(b.t===24||(P2&&b.t===48)){krBubble(bc+b.face*12,b.y+16,P2?1.05:.9);sfx('splash');}
    if(b.t>=(P2?66:44))bossGo(b,'recover');
  }
  // 6) 부리 물기: 뒤로 움츠렸다가 앞으로 몸을 날린다
  else if(b.state==='biteUp'){
    if(b.t===1){faceP(b);sfx('roar');}
    b.krShake=b.t%4<2?1:-1;
    if(b.t>=(P2?20:28)){b.krShake=0;bossGo(b,'bite');}
  }
  else if(b.state==='bite'){
    b.krBite=1;b.x+=b.face*(P2?6.5:5.5);
    if(hitWall(b)||b.t>=18){clampB(b);b.krBite=0;shake=Math.max(shake,4);puff(b.face>0?b.x+b.w:b.x,b.y+26,10,'#8fd6ff',1.6,.1,18);bossGo(b,'recover');}
    clampB(b);
  }
  // 7) 새끼 촉수(게) 부르기
  else if(b.state==='callUp'){
    if(b.t===20){spawnMinion('slime',bc+(Math.random()<.5?-60:60),b.gy-16);sfx('grow');}
    if(b.t>=36)bossGo(b,'recover');
  }
  else if(b.state==='recover'){b.krBite=0;b.krShake=0;if(b.t>=(P2?14:24)){bossGo(b,'walk');b.cool=P2?14:26;}}
 }
});
