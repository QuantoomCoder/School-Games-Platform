'use strict';
/* Fitur Bantuan: menentukan petak tujuan untuk misi yang sedang berjalan.
   Kalau tujuannya ada di peta lain, yang ditunjuk adalah pintu/tangga menuju peta itu. Tidak menyentuh DOM. */
const UI={grid:false,help:false};      // pengaturan tampilan; tetap dipakai antar permainan

/* Tujuan tiap stage: map = peta tujuan; rects(S) = petak yang ditandai di peta itu (kosong = cukup masuk ke peta). */
const GOAL=(()=>{
  const near=(list)=>{const d=o=>Math.abs(o.x-S.x)+Math.abs(o.y-S.y);return list.length?[list.slice().sort((a,b)=>d(a)-d(b))[0]]:[];};
  const raufal=()=>objs().filter(o=>o.k==='npc');
  return [
  /*0*/ {map:'osis'},
  /*1*/ {map:'lantai2'},
  /*2*/ {map:'kelas'},
  /*3*/ {map:'kelas',rects:()=>near(objs().filter(o=>o.k==='desk'))},
  /*4*/ {map:'lapangan',rects:()=>objs().filter(o=>o.k==='tables')},
  /*5*/ {map:'lapangan',rects:raufal},
  /*6*/ {map:'resepsionis'},
  /*7*/ {map:'resepsionis',rects:()=>objs().filter(o=>o.k==='mic')},
  /*8*/ {map:'lapangan',rects:raufal},
  /*9*/ {map:'lapangan',rects:()=>near(objs().filter(o=>o.k==='stand'&&o.npc&&!S.stands.has(o.id)))},
  /*10*/{map:'lapangan',rects:raufal},
  /*11*/{map:'kantin'},
  /*12*/{map:'kantin',rects:()=>objs().filter(o=>o.k==='warung')},
  /*13*/{map:'lapangan'},
  /*14*/{map:'lapangan',rects:()=>near(objs().filter(o=>o.k==='litter'))},
  /*15*/{map:'lapangan',rects:()=>objs().filter(o=>o.k==='bin')},
  /*16*/{map:'lapangan',rects:raufal},
  /*17*/{map:'lapangan',rects:()=>objs().filter(o=>o.k==='gate')}];
})();

/* Pintu/tangga/warp di peta m yang menuju peta lain: [{to,x,y,w,h}] */
function exitsOf(m){
  const map=MAPS[m],out=[];
  map.objs(S).forEach(o=>{if((o.k==='door'||o.k==='stairs')&&o.to)out.push({to:o.to,x:o.x,y:o.y,w:o.w,h:o.h});});
  map.warps.forEach(w=>out.push({to:w.to,x:w.x,y:w.y,w:w.w,h:w.h}));
  return out;
}
/* Peta pertama yang harus dimasuki dari `from` supaya sampai ke `goal` (BFS antar peta). */
function exitToward(from,goal){
  const prev={[from]:null},q=[from];
  while(q.length){const m=q.shift();if(m===goal)break;
    for(const e of exitsOf(m)){if(!(e.to in prev)){prev[e.to]={from:m,e};q.push(e.to);}}}
  if(!(goal in prev))return null;
  let cur=goal,edge=null;while(prev[cur]){edge=prev[cur].e;cur=prev[cur].from;}
  return edge;
}
/* Petak yang harus ditandai sekarang: [{x,y,w,h,up}] (up = tinggi tambahan buat tanda seru di atas karakter) */
function hintRects(){
  const g=GOAL[S.stage];if(!g||!S.map)return [];
  if(S.map!==g.map){const e=exitToward(S.map,g.map);return e?[{x:e.x,y:e.y,w:e.w,h:e.h,up:0}]:[];}
  return (g.rects?g.rects():[]).map(o=>({x:o.x,y:o.y,w:o.w,h:o.h,up:o.npc?.55:0}));
}
