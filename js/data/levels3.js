// levels3.js — 시즌 3 스테이지 3개 (3-1 난파선의 바다 → 3-2 태양의 제단 → 3-3 달의 제단)
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.
// 시즌 3은 독수리 비행 연출 뒤 이어진다. 화살 10개·활 차징·대검 차징을 모두 가진 채 싸운다.

Object.assign(HINT,{
  s3_1:()=>'난파선의 바다. 부러진 돛대 아래에서 거대한 촉수가 꿈틀거린다',
  s3_1b:()=>'크라켄은 전기에 약해! 전기 화살로 지져 버리자',
  s3_2:()=>'태양의 제단. 해가 검게 가려지고 있다… 개기일식이다',
  s3_2b:()=>'개기일식은 불을 먹고 회복해! 물 화살이 약점이다',
  s3_3:()=>'달의 제단. 붉게 물든 달 아래, 마지막 적이 기다린다',
  s3_3b:()=>'개기월식은 냉기를 다룬다. 불 화살이 약점이다!'
});
const S3_START=22;
LEVELS.push(
 {code:'3-1',season:3,mobs:{S:['rivercrab','crab'],V:['hawk','vulture2']},name:'난파선의 바다',bg:'sea',boss:'s3kraken',
  pal:{seed:301,base:'#5a4632',d1:'#46361f',d2:'#6d5440',stone:'#7a6a5a',top1:'#8a6a42',top2:'#b8925a',hi:'#e8cf8e'},
  segs:[
   {w:22,hints:[[1,'s3_1']],build(L){ground(L,22);L.fill(0,0,0,11,'#');L.set(2,9,'P');[5,6,7].forEach(x=>L.set(x,8,'C'));L.set(10,9,'S');L.fill(13,16,10,11,'w');L.fill(14,15,7,7,'=');L.set(18,9,'S');L.set(12,4,'V');}},
   {w:20,build(L){ground(L,20);L.fill(2,6,10,11,'w');L.fill(3,5,7,7,'=');L.set(9,9,'S');L.fill(11,13,6,6,'=');[11,12,13].forEach(x=>L.set(x,5,'C'));L.set(15,4,'V');L.fill(15,18,10,11,'w');L.fill(16,17,7,7,'=');}},
   {w:16,hints:[[1,'s3_1b']],build(L){ground(L,16);L.set(4,9,'H');L.set(7,9,'S');L.set(10,4,'V');[11,12,13].forEach(x=>L.set(x,8,'C'));}},
   arenaSeg({ceil:false})
  ]},
 {code:'3-2',season:3,mobs:{S:['fireslime','magmagolem'],V:['fireimp','harpy']},name:'태양의 제단',bg:'solar',boss:'s3sunA',
  pal:{seed:302,base:'#8a6a3a',d1:'#6e5228',d2:'#a8844a',stone:'#c8a868',top1:'#e8b84a',top2:'#ffe08a',hi:'#fff6c8'},
  segs:[
   {w:22,hints:[[1,'s3_2']],build(L){ground(L,22);L.fill(0,0,0,11,'#');L.set(2,9,'P');[5,6,7].forEach(x=>L.set(x,8,'C'));L.set(10,9,'S');lavaP(L,13,15);L.set(17,9,'S');L.set(14,4,'V');}},
   {w:20,build(L){ground(L,20);L.fill(3,5,7,7,'=');L.set(4,6,'C');L.set(8,9,'S');lavaP(L,10,12);L.fill(14,16,6,6,'=');L.set(15,5,'H');L.set(17,4,'V');}},
   {w:16,hints:[[1,'s3_2b']],build(L){ground(L,16);L.set(4,9,'H');L.set(7,9,'S');L.set(10,4,'V');[11,12,13].forEach(x=>L.set(x,8,'C'));}},
   arenaSeg({ceil:false})
  ]},
 {code:'3-3',season:3,mobs:{S:['iceslime','skelwarrior'],V:['icebat','wraith']},name:'달의 제단',bg:'lunar',boss:'s3moonA',
  pal:{seed:303,base:'#3a3a5a',d1:'#2a2a46',d2:'#4a4a6e',stone:'#6a6a8e',top1:'#8a9ac8',top2:'#c8d8f4',hi:'#ffffff'},
  segs:[
   {w:22,hints:[[1,'s3_3']],build(L){ground(L,22);L.fill(0,0,0,11,'#');L.set(2,9,'P');[5,6,7].forEach(x=>L.set(x,8,'C'));L.set(10,9,'S');L.fill(13,16,10,11,'w');L.fill(14,15,7,7,'=');L.set(18,9,'S');L.set(12,4,'V');}},
   {w:20,build(L){ground(L,20);pitS(L,4,6);L.set(9,9,'S');L.fill(11,13,6,6,'=');[11,12,13].forEach(x=>L.set(x,5,'C'));L.set(15,4,'V');L.set(17,9,'S');}},
   {w:16,hints:[[1,'s3_3b']],build(L){ground(L,16);L.set(4,9,'H');L.set(8,9,'H');L.set(7,9,'S');L.set(10,4,'V');[11,12,13].forEach(x=>L.set(x,8,'C'));}},
   arenaSeg({ceil:false})
  ]}
);
