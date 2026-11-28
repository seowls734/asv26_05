// elements.js — 화살 속성 10종 정의 (그냥·얼음·불·전기·풀·빛·땅·바람 + 시즌 2의 어둠·물)
// 모든 파일은 index.html의 <script> 순서대로 같은 전역 범위에서 실행됩니다.

/* ================= elements ================= */
const ELEM=[
 {id:'normal',name:'그냥',col:'#e8e2d0'},
 {id:'ice',name:'얼음',col:'#8fe3ff'},
 {id:'fire',name:'불',col:'#ff7a2a'},
 {id:'elec',name:'전기',col:'#ffe14d'},
 {id:'grass',name:'풀',col:'#6fdc5a'},
 {id:'light',name:'빛',col:'#fff6c8'},
 {id:'earth',name:'땅',col:'#c9925a'},
 {id:'wind',name:'바람',col:'#b6f05a'},
 {id:'dark',name:'어둠',col:'#a070ff'},
 {id:'water',name:'물',col:'#4aa8ff'}];
let elem=0,unlocked=6;
