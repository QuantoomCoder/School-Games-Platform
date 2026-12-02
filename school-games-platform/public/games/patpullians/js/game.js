'use strict';
/* Mesin game: render, gerak, dialog, alur misi. */
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const CW=960,IM={},PROC={},SPR={};let cv,g,tw,th;

function newGame(){Object.assign(S,{map:'lapangan',x:9,y:19,px:9,py:19,dir:'up',stage:0,carry:false,side:{stand:null,kantin:null,sampah:null},patch:[],stands:new Set(),litter:new Set(),taken:new Set(),t0:null,ms:0,runs:0,done:false,result:null});}
function show(id){Bgm.play({custom:'menu'}[id]||id);['menu','custom','game','end','rank'].forEach(s=>$(s).hidden=s!==id);}

/* ---------- render ---------- */
function setMap(){const m=curMap();cv.width=CW;cv.height=Math.round(CW*(m.ih?m.ih/m.iw:m.H/m.W));tw=CW/m.W;th=cv.height/m.H;$('hud-map').textContent=m.name;}
function proc(m){const c=document.createElement('canvas');c.width=CW;c.height=Math.round(CW*m.H/m.W);const x=c.getContext('2d'),t=CW/m.W;
  x.fillStyle=m.floor;x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(31,111,229,.13)';
  for(let i=0;i<=m.W;i++){x.beginPath();x.moveTo(i*t,2*t);x.lineTo(i*t,c.height);x.stroke();}
  for(let j=2;j<=m.H;j++){x.beginPath();x.moveTo(0,j*t);x.lineTo(c.width,j*t);x.stroke();}
  x.fillStyle='#1f6fe5';x.fillRect(0,0,c.width,2*t);x.fillStyle='#0f1f4a';x.fillRect(0,2*t-5,c.width,5);
  x.fillStyle='#bcd8ff';m.win.forEach(i=>x.fillRect(i*t,.4*t,2*t,1.1*t));
  m.deco.forEach(([a,b,w,h,col])=>{x.fillStyle=col;x.fillRect(a*t,b*t,w*t,h*t);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(a*t,(b+h)*t-6,w*t,6);});
  x.fillStyle='#1d3f9c';m.warps.forEach(w=>x.fillRect(w.x*t,w.y*t,w.w*t,w.h*t));return c;}
function person(px,py,o){
  const u=tw/12,X=px*tw,B=(py+1)*th,im=SPR[o.id];
  if(im&&im.complete&&im.naturalWidth){g.drawImage(im,X-tw*.1,B-th*1.45,tw*1.2,th*1.45);return;}
  if(o.id==='player'){const c=Avatar.sprite(ME,o.d,o.carry);      // avatar hasil kostumisasi; kalau belum siap, pakai gambar kotak di bawah
    if(c){const k=th*1.35/Avatar.REF,w=Avatar.W*k,h=Avatar.H*k;g.imageSmoothingEnabled=true;g.drawImage(c,X+tw/2-w/2,B-h+4*k,w,h);g.imageSmoothingEnabled=false;return;}}
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(X+2*u,B-1.2*u,8*u,1.4*u);
  g.fillStyle='#22305e';g.fillRect(X+4*u,B-3*u,1.8*u,3*u);g.fillRect(X+6.2*u,B-3*u,1.8*u,3*u);
  g.fillStyle=o.c;g.fillRect(X+3*u,B-8*u,6*u,5*u);
  const ay=o.carry?B-14*u:B-8*u,ah=o.carry?6*u:4*u;g.fillStyle='#f2c8a0';g.fillRect(X+2*u,ay,1.2*u,ah);g.fillRect(X+8.8*u,ay,1.2*u,ah);
  g.fillRect(X+3.5*u,B-13*u,5*u,5*u);g.fillStyle=o.h||'#3b2418';g.fillRect(X+3.2*u,B-13.4*u,5.6*u,2*u);
  if(o.d!=='up'){g.fillStyle='#1a1a1a';const e=o.d==='left'?[3.9,5.7]:o.d==='right'?[6.3,8.1]:[4.6,6.8];e.forEach(v=>g.fillRect(X+v*u,B-10.6*u,.9*u,.9*u));}
  if(o.carry){g.fillStyle='#c98a4b';g.fillRect(X+.5*u,B-17*u,11*u,3*u);g.fillStyle='#8a5a2b';g.fillRect(X+1.5*u,B-14*u,1.2*u,1.6*u);g.fillRect(X+9.3*u,B-14*u,1.2*u,1.6*u);}
  if(o.n){g.font=`${1.9*u}px 'Pixelify Sans',monospace`;g.textAlign='center';const w=g.measureText(o.n).width+2*u;
    g.fillStyle='rgba(15,31,74,.9)';g.fillRect(X+6*u-w/2,B-(o.carry?21:17)*u,w,2.6*u);g.fillStyle='#fff';g.fillText(o.n,X+6*u,B-(o.carry?19:15)*u);}
}
const ink=c=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)>150?'#0f1f4a':'#fff';};  // teks spanduk: gelap di warna terang, putih di warna gelap
function drawObj(o){const X=o.x*tw,Y=o.y*th;
  if(o.npc)return person(o.x,o.y,{...o.npc,id:o.id,d:'down'});
  if(o.k==='tables'){g.strokeStyle=`rgba(255,201,60,${.6+.4*Math.sin(performance.now()/220)})`;g.lineWidth=5;g.setLineDash([12,8]);g.strokeRect(X,Y,o.w*tw,o.h*th);g.setLineDash([]);}
  else if(o.k==='stand'){g.fillStyle=o.c;g.fillRect(X,Y-th*.55,o.w*tw,th*.55);g.fillStyle='#fff';g.fillRect(X,Y-th*.55,o.w*tw,th*.12);
    g.fillStyle='#c98a4b';g.fillRect(X,Y,o.w*tw,th*.8);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X,Y+th*.7,o.w*tw,th*.1);
    g.font=`${th*.34}px 'Pixelify Sans',monospace`;g.textAlign='center';g.fillStyle=ink(o.c);g.fillText(o.n,X+o.w*tw/2,Y-th*.14);}
  else if(o.k==='litter'){g.fillStyle='#fff';g.fillRect(X+tw*.3,Y+th*.45,tw*.4,th*.3);g.fillStyle='#9aa8c7';g.fillRect(X+tw*.36,Y+th*.55,tw*.28,3);}
  else if(o.k==='bin'){g.fillStyle='#2fa860';g.fillRect(X+tw*.15,Y+th*.2,tw*.7,th*.7);g.fillStyle='#1d7a44';g.fillRect(X+tw*.1,Y+th*.12,tw*.8,th*.14);}
}
/* Grid: garis petak + angka jumlah langkah dari posisimu (di baris & kolom yang sama, hanya petak yang bisa diinjak). */
function drawGrid(){const m=curMap();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();
  for(let i=0;i<=m.W;i++){g.moveTo(i*tw+.5,0);g.lineTo(i*tw+.5,cv.height);}
  for(let j=0;j<=m.H;j++){g.moveTo(0,j*th+.5);g.lineTo(cv.width,j*th+.5);}g.stroke();
  g.fillStyle='rgba(255,201,60,.35)';g.fillRect(S.x*tw,S.y*th,tw,th);}
function drawSteps(){const m=curMap();g.font=`700 ${th*.38}px 'Pixelify Sans',monospace`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4;
  const put=(x,y,n)=>{const cx=(x+.5)*tw,cy=(y+.5)*th;g.strokeStyle='#0f1f4a';g.strokeText(n,cx,cy);g.fillStyle='#fff';g.fillText(n,cx,cy);};
  for(let x=0;x<m.W;x++)if(x!==S.x&&walkable(x,S.y))put(x,S.y,Math.abs(x-S.x));
  for(let y=0;y<m.H;y++)if(y!==S.y&&walkable(S.x,y))put(S.x,y,Math.abs(y-S.y));
  g.textBaseline='alphabetic';}
/* Bantuan: kotak kuning berdenyut + tanda seru di tempat tujuan misi. */
function drawHints(){const t=performance.now(),pulse=.5+.5*Math.sin(t/260),bob=Math.sin(t/200)*th*.08;
  hintRects().forEach(r=>{const X=r.x*tw,Y=r.y*th,W=r.w*tw,H=r.h*th;
    g.fillStyle=`rgba(255,201,60,${.18+.22*pulse})`;g.fillRect(X,Y,W,H);
    g.strokeStyle='#ffc93c';g.lineWidth=5;g.strokeRect(X+2,Y+2,W-4,H-4);g.strokeStyle='#0f1f4a';g.lineWidth=1.5;g.strokeRect(X-1,Y-1,W+2,H+2);
    const bx=X+W/2,by=Y-th*(.55+r.up)+bob,s=th*.34;
    g.fillStyle='#ffc93c';g.strokeStyle='#0f1f4a';g.lineWidth=3;g.beginPath();g.moveTo(bx-s,by-s);g.lineTo(bx+s,by-s);g.lineTo(bx+s,by+s);g.lineTo(bx+s*.25,by+s);g.lineTo(bx,by+s*1.5);g.lineTo(bx-s*.25,by+s);g.lineTo(bx-s,by+s);g.closePath();g.fill();g.stroke();
    g.fillStyle='#0f1f4a';g.font=`700 ${th*.55}px 'Pixelify Sans',monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText('!',bx,by+1);g.textBaseline='alphabetic';});}
function draw(){const m=curMap(),b=m.img?IM[m.id]:(PROC[m.id]=PROC[m.id]||proc(m));
  g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);if(b&&b.complete!==false)g.drawImage(b,0,0,cv.width,cv.height);
  if(UI.grid)drawGrid();
  if(S.map==='kelas')S.patch.forEach(o=>{g.fillStyle='#ecd5b0';g.fillRect(o.x*tw-2,o.y*th-2,o.w*tw+4,o.h*th*1.1);});
  const it=objs().filter(o=>o.npc||['tables','stand','litter','bin'].includes(o.k)).map(o=>({y:o.y+(o.k==='stand'&&!o.npc?-.5:o.k==='tables'?-1:0),f:()=>drawObj(o)}));
  it.push({y:S.py,f:()=>person(S.px,S.py,{c:'#eaf2ff',id:'player',d:S.dir,carry:S.carry})});
  it.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
  if(UI.grid)drawSteps();
  if(UI.help)drawHints();
  if(S.stage>=13&&S.map==='lapangan'){g.fillStyle='rgba(255,120,40,.16)';g.fillRect(0,0,cv.width,cv.height);}
}
let hudT='',hudR=-1;
function hud(){const t=Score.fmt(S.t0==null?0:S.done?S.ms:performance.now()-S.t0,false);
  if(t!==hudT){hudT=t;$('hud-time').textContent=t;}if(S.runs!==hudR){hudR=S.runs;$('hud-runs').textContent=S.runs;}}
const frame=()=>{if(!$('game').hidden&&S.map){draw();hud();}requestAnimationFrame(frame);};

/* ---------- UI ---------- */
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2400);}
const sideLabel=q=>{const n=S.stands.size,t=S.litter.size;
  return q.k==='stand'&&S.side.stand!=='done'&&n?`${q.n} (${n}/${STANDS.length})`:q.k==='sampah'&&S.side.sampah!=='done'&&t?`${q.n} (${t}/5)`:q.n;};
function ui(){const o=OBJ[S.stage],ot=typeof o==='function'?o():o;$('hud-obj').textContent=ot;
  const c=QOF[S.stage],sa=SIDE_OF[S.stage],sm=(li,t)=>{const e=document.createElement('small');e.textContent=t;li.append(e);};
  const q=$('quests');q.textContent='';QUESTS.forEach((n,i)=>{if(i>c)return;const li=document.createElement('li');li.textContent=n;
    li.className=i<c?'done':i===c?'now':'';if(i===c&&!sa)sm(li,ot);q.append(li);});
  const sd=$('sides');sd.textContent='';let any=false;
  /* teks tujuan di bawah side quest hanya muncul kalau labelnya belum memuat info yang sama */
  SIDES.forEach(d=>{const v=S.side[d.k];if(!v)return;any=true;const li=document.createElement('li');
    li.textContent=sideLabel(d)+(v==='skip'?' (dilewati)':'');li.className=v==='done'?'done':v==='skip'?'skip':'now';
    if(v==='on'&&sa===d.k&&!ot.toLowerCase().includes(d.n.toLowerCase()))sm(li,ot);sd.append(li);});
  $('side-h').hidden=!any;}
const go=n=>{S.stage=n;ui();};
async function fade(on,t=''){$('fade-t').textContent=t;$('fade').classList.toggle('on',on);await wait(450);}
function say(lines){return new Promise(res=>{let i=0;const b=$('dlg');b.hidden=false;
  const sh=()=>{$('dlg-who').textContent=lines[i][0]===P?(ME.name||P):lines[i][0];$('dlg-txt').textContent=lines[i][1];};
  const nx=()=>{if(++i<lines.length)sh();else{b.hidden=true;$('dlg-next').onclick=null;document.removeEventListener('keydown',kd);res();}};
  const kd=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();nx();}};
  $('dlg-next').onclick=nx;document.addEventListener('keydown',kd);sh();$('dlg-next').focus({preventScroll:true});});}

/* Dialog dengan pilihan (dipakai untuk menawarkan side quest). Mengembalikan indeks pilihan; tombol angka 1/2/3 juga bisa. */
function choose(who,text,opts){return new Promise(res=>{const b=$('dlg'),ch=$('dlg-ch');b.hidden=false;
  $('dlg-who').textContent=who===P?(ME.name||P):who;$('dlg-txt').textContent=text;$('dlg-next').hidden=true;ch.textContent='';
  const done=i=>{ch.textContent='';b.hidden=true;$('dlg-next').hidden=false;document.removeEventListener('keydown',kd);res(i);};
  const kd=e=>{const n=+e.key;if(n>=1&&n<=opts.length){e.preventDefault();done(n-1);}};
  opts.forEach((t,i)=>{const bt=document.createElement('button');bt.className='btn sm'+(i?'':' green');bt.textContent=(i+1)+'. '+t;bt.onclick=()=>done(i);ch.append(bt);});
  document.addEventListener('keydown',kd);});}

/* ---------- gerak & peta ---------- */
function tween(nx,ny){return new Promise(r=>{const sx=S.px,sy=S.py,t0=performance.now(),ms=matchMedia('(prefers-reduced-motion:reduce)').matches?30:230;
  const f=t=>{const k=Math.min(1,(t-t0)/ms);S.px=sx+(nx-sx)*k;S.py=sy+(ny-sy)*k;k<1?requestAnimationFrame(f):r();};requestAnimationFrame(f);});}
async function step(d){S.dir=d;const [dx,dy]=DIR[d],nx=S.x+dx,ny=S.y+dy;
  if(!walkable(nx,ny)){if(!run.until){toast('Ada yang menghalangi jalan!');await wait(200);}return false;}
  await tween(nx,ny);S.x=nx;S.y=ny;const w=curMap().warps.find(r=>inW(r,nx,ny));if(w)await warp(w.to,w.tx,w.ty,w.dir);return true;}
async function warp(to,tx,ty,dir){await fade(true);S.map=to;S.x=S.px=tx;S.y=S.py=ty;S.dir=dir;setMap();ui();await fade(false);await onEnter();}
async function onEnter(){const s=S.stage,m=S.map;
  if(m==='osis'&&s===0){await say(TALK.osis);go(1);}
  else if(m==='lantai2'&&s===1)go(2);
  else if(m==='kelas'&&s===2)go(3);
  else if(m==='resepsionis'&&s===6)go(7);
  else if(m==='kantin'&&s===11)go(12);
  else if(m==='lapangan'&&s===13)await offerSampah();}

/* ---------- side quest: tawaran & cabang cerita ---------- */
async function offerSampah(){await say(TALK.cek);
  const c=await choose(P,'Mau ambil side quest pungut sampah?',['Pungut sampah','Lewati, langsung pamit']);
  if(c===0){S.side.sampah='on';await say(TALK.cekYa);go(14);}else{S.side.sampah='skip';await say(TALK.cekSkip);go(16);}}
async function afterReport(){await say(TALK.istirahat);
  const c=await choose(K,'Mau istirahat ke kantin?',['Ke kantin dulu','Lewati istirahat']);
  if(c===0){S.side.kantin='on';await say(TALK.istirahatYa);go(11);return;}
  S.side.kantin='skip';await say(TALK.istirahatSkip);
  await fade(true,'Acara berlanjut sampai selesai...');go(13);await wait(1400);await fade(false);await offerSampah();}
async function raufal(){const s=S.stage;
  if(s===8){await say(TALK.inspeksi);
    const c=await choose(K,'Mau ambil side quest wawancara stan?',['Gas, aku keliling stan','Lewati dulu']);
    if(c===0){S.side.stand='on';await say(TALK.inspeksiYa);go(9);}else{S.side.stand='skip';await say(TALK.inspeksiSkip);await afterReport();}}
  else if(s===9){const n=S.stands.size;
    const c=await choose(K,`Udah mau lapor? Baru ${n} dari ${STANDS.length} stan.`,['Lapor sekarang','Lanjut keliling']);
    if(c===0){S.side.stand='skip';await say(TALK.laporanSebagian(n));await afterReport();}}
  else if(s===10){await say(TALK.laporan);await afterReport();}
  else if(s===16){await say(talkPulang());go(17);}
  else toast('Kak Raufal sedang sibuk mengatur acara.');}

/* ---------- interaksi ---------- */
async function interact(){const [dx,dy]=DIR[S.dir],o=objAt(S.x+dx,S.y+dy);
  if(!o){toast('Tidak ada apa-apa di depanmu.');await wait(200);return;}await act(o);}
async function act(o){const s=S.stage;
  switch(o.k){
  case 'text':toast(o.t);break;
  case 'door':case 'stairs':await warp(o.to,o.tx,o.ty,o.dir);break;
  case 'desk':if(s===3){S.taken.add(o.id);S.patch.push(o);S.carry=true;toast('Meja diangkat!');go(4);}else toast('Meja kelas.');break;
  case 'tables':await fade(true);S.carry=false;go(5);await wait(500);await fade(false);toast('Meja stan sudah tersusun rapi!');break;
  case 'npc':
    if(S.map==='osis')toast(s<=4?'Tolong ambil meja dari kelas lantai 2, ya!':'Makasih ya!');
    else if(s===5){await say(TALK.meja);go(6);}
    else await raufal();break;
  case 'mic':if(s===7){await say(TALK.mic);go(8);}else toast('Mikrofon pengumuman.');break;
  case 'stand':{const t=STANDS.find(x=>x.id===o.id),v=S.side.stand;
    if(v!=='on'){toast(v==='skip'?'Side quest wawancara stan dilewati.':v==='done'?'Stan '+t.n+' sudah diwawancarai.':'Stan masih disiapkan.');break;}
    if(S.stands.has(o.id)){toast('Stan '+t.n+' sudah diwawancarai.');break;}
    await say(talkStand(t));S.stands.add(o.id);if(S.stands.size===STANDS.length){S.side.stand='done';go(10);}else ui();break;}
  case 'warung':{const w=WARUNG[o.id];
    if(s!==12){toast(w.n+': '+w.menu+'.');break;}
    await say(talkWarung(w));await fade(true,'Beberapa saat kemudian...');await wait(1400);await fade(false);S.side.kantin='done';await say(TALK.kenyang);go(13);break;}
  case 'litter':if(s===14){S.litter.add(o.id);toast('Sampah dipungut!');if(S.litter.size===5)go(15);else ui();}else toast(S.side.sampah==='skip'?'Side quest pungut sampah dilewati.':'Sampah.');break;
  case 'bin':if(s===15){S.side.sampah='done';await say(TALK.bersih);go(16);}else toast('Pungut sampahnya dulu.');break;
  case 'gate':if(s===17)await ending();else toast('Belum waktunya pulang.');break;}}
async function ending(){if(S.done)return;S.done=true;S.ms=S.t0==null?0:performance.now()-S.t0;
  S.result=Score.add({name:ME.name||'Pemain',jur:ME.jur,ms:S.ms,runs:S.runs,sq:sideDone()});
  run.stop=true;cv.classList.add('outro');await wait(3200);await fade(true);fillEnd();show('end');}

/* ---------- jalankan program blok ---------- */
async function exec(list,bud){for(const b of list){if(run.stop||bud.n--<=0)return false;bHl(b);
  if(b.t==='move'){for(let i=0;i<b.n;i++)if(!await step(b.d))return false;}
  else if(b.t==='interact')await interact();
  else if(b.t==='repeat'){for(let i=0;i<b.n;i++)if(await exec(b.body,bud)===false)return false;}
  else{run.until=(run.until||0)+1;for(let i=0;i<200;i++){if(await exec(b.body,bud)===false)break;}run.until--;if(run.stop)return false;}}
  return true;}
async function runProg(){if(run.busy||S.done)return;if(!BL.prog.length)return toast('Tambahkan blok dulu!');if(S.t0==null)return toast('Tunggu intro selesai dulu, ya.');
  S.runs++;run.busy=run.stop=false;run.until=0;$('run').disabled=$('clear').disabled=true;$('stop').disabled=false;$('prog').inert=true;
  try{await exec(BL.prog,{n:1500});}finally{run.busy=false;$('run').disabled=$('clear').disabled=false;$('stop').disabled=true;$('prog').inert=false;bHl(null);}}

/* ---------- start ---------- */
async function start(){newGame();BL.prog.length=0;BL.sel=null;bRender();run.stop=true;await wait(50);run.stop=false;
  $('fade').classList.remove('on');$('dlg').hidden=true;show('game');setMap();ui();
  cv.className='';void cv.offsetWidth;cv.className='intro';await wait(2600);cv.classList.remove('intro');await say(TALK.intro);S.t0=performance.now();}
function init(){cv=$('cv');g=cv.getContext('2d');
  Object.values(MAPS).filter(m=>m.img).forEach(m=>{IM[m.id]=new Image();IM[m.id].src=m.img;});
  Object.entries(SPRITES).forEach(([k,v])=>{SPR[k]=new Image();SPR[k].src=v;});
  [['tog-help','help'],['tog-grid','grid']].forEach(([id,k])=>{$(id).onclick=()=>{UI[k]=!UI[k];$(id).setAttribute('aria-pressed',UI[k]);};});
  $('back').onclick=()=>{run.stop=true;show('menu');};   // tombol menu/main lagi/ranking ada di menu.js
  $('run').onclick=runProg;$('stop').onclick=()=>run.stop=true;$('clear').onclick=()=>{BL.prog.length=0;BL.sel=null;bRender();};
  $('palette').querySelectorAll('.pb').forEach(b=>{b.onclick=()=>bAdd(b.dataset.b);b.ondragstart=e=>e.dataTransfer.setData('text/plain',b.dataset.b);});
  const p=$('prog');p.ondragover=e=>e.preventDefault();p.ondrop=e=>{e.preventDefault();bAdd(e.dataTransfer.getData('text/plain'),BL.prog);};
  requestAnimationFrame(frame);}
document.addEventListener('DOMContentLoaded',init);
