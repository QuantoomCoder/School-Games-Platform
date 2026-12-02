/* Flappy Face: leaderboard, kamera/foto wajah, dan game. Perlu index.html (id elemen dipakai di sini). */
// Urutan = urutan tombol. id disimpan di leaderboard (jangan diganti kalau data lama mau tetap terbaca). col = warna jurusan.
const JURUSAN=[
 {id:"RPL", s:"RPL",  n:"Rekayasa Perangkat Lunak",   col:"#7c3aed"},
 {id:"MP",  s:"MP",   n:"Manajemen Perkantoran",      col:"#0f766e"},
 {id:"DKV1",s:"DKV 1",n:"Desain Komunikasi Visual 1", col:"#be185d"},
 {id:"DKV2",s:"DKV 2",n:"Desain Komunikasi Visual 2", col:"#c2610c"},
 {id:"BR",  s:"BR",   n:"Bisnis Ritel",               col:"#b91c1c"},
 {id:"AKL", s:"AKL",  n:"Akuntansi",                  col:"#15803d"}];
const JBY=Object.fromEntries(JURUSAN.map(j=>[j.id,j]));
const KEY="flappyface_lb_v1",MAX=300;
const $=id=>document.getElementById(id);
const mk=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
let stream=null,face=null,thumb=null,name="",jur="",lastT=0;

/* ---------- Leaderboard ---------- */
function load(){try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
const cmp=(x,y)=>y.s-x.s||x.t-y.t;                       // skor tertinggi dulu; kalau sama, yang lebih dulu main
function esc(t){return String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
/* Satu sesi pemain = satu baris di leaderboard. Main berkali-kali di sesi yang sama hanya menyimpan skor tertingginya;
   baris baru baru dibuat setelah "Pemain baru". lastT = penanda baris sesi ini (0 = belum ada). Mengembalikan posisi skornya. */
function addScore(s){
  let a=load();
  const cur=lastT&&a.find(x=>x.t===lastT);
  if(cur){if(s>cur.s)cur.s=s}
  else{const e={n:name,j:jur,s:s,p:thumb,t:Date.now()};lastT=e.t;a.push(e)}
  a=a.sort(cmp).slice(0,MAX);save(a);
  const mine=a.filter(x=>x.j===jur);
  renderLB();
  return {all:a.findIndex(x=>x.t===lastT)+1,allN:a.length,jr:mine.findIndex(x=>x.t===lastT)+1,jrN:mine.length};
}
/* Baris tombol warna-warni (dipakai pilihan jurusan di form dan filter di leaderboard). */
function chipRow(box,list,pick,cur){
  box.textContent="";
  list.forEach(j=>{
    const b=mk("button","chip",j.s);b.type="button";b.dataset.id=j.id;b.title=j.n||j.s;b.style.setProperty("--jc",j.col||"var(--bt)");
    if(j.jt)b.style.setProperty("--jt",j.jt);
    b.onclick=()=>{pick(j.id);[...box.children].forEach(c=>c.setAttribute("aria-pressed",c.dataset.id===cur()))};
    b.setAttribute("aria-pressed",j.id===cur());box.append(b);});
}
let tab=1,filt="all";
chipRow($("jfilter"),[{id:"all",s:"Semua",jt:"var(--btx)"},...JURUSAN],id=>{filt=id;renderLB()},()=>filt);
function avatar(e){
  const j=JBY[e.j],w=mk("span","av");if(j)w.style.setProperty("--jc",j.col);
  if(e.p){const i=new Image();i.src=e.p;i.alt="";w.append(i)}else w.append("?");
  return w;
}
function jchip(id){const j=JBY[id],c=mk("span","chip mini",j?j.s:id);if(j)c.style.setProperty("--jc",j.col);return c}
function row(i,e){
  return mk("li","r"+(e.t===lastT?" me":""),mk("span","rk"+(i<=3?" m"+i:""),String(i)),avatar(e),
    mk("span","nm",mk("span","nmt",e.n),jchip(e.j)),mk("b","sc",String(e.s)));
}
function renderLB(){
  const a=load(),el=$("lb");el.textContent="";
  [["t1",1],["t2",2]].forEach(([id,n])=>{$(id).classList.toggle("on",tab===n);$(id).setAttribute("aria-selected",tab===n)});
  $("jfilter").hidden=tab!==1;
  [...$("jfilter").children].forEach(c=>c.setAttribute("aria-pressed",c.dataset.id===filt));
  $("lb-note").textContent=tab===1?(filt==="all"?"10 skor tertinggi dari semua jurusan.":"10 skor tertinggi di "+JBY[filt].n+"."):"Jurusan diurutkan dari skor terbaik pemainnya.";
  if(tab===1){
    const rows=a.filter(e=>filt==="all"||e.j===filt).slice(0,10);
    rows.forEach((e,i)=>el.append(row(i+1,e)));
    if(!rows.length)el.append(mk("li","empty",filt==="all"?"Belum ada skor. Jadilah yang pertama!":"Belum ada pemain "+JBY[filt].s+". Jadilah yang pertama!"));
  }else{
    // a sudah terurut, jadi entri pertama tiap jurusan = skor terbaiknya
    const best={},cnt={};a.forEach(e=>{cnt[e.j]=(cnt[e.j]||0)+1;if(!best[e.j])best[e.j]=e});
    const arr=JURUSAN.map(j=>({j,b:best[j.id],n:cnt[j.id]||0})).sort((x,y)=>(y.b?y.b.s:-1)-(x.b?x.b.s:-1)||y.n-x.n);
    const top=Math.max(1,...arr.map(x=>x.b?x.b.s:0));let pos=0;
    arr.forEach(x=>{
      const on=!!x.b,i=on?++pos:0,j=x.j;
      const av=on?avatar(x.b):mk("span","av",""),bar=mk("span","jb",mk("i"));
      if(!on)av.style.setProperty("--jc",j.col);
      bar.firstChild.style.width=(on?Math.max(4,x.b.s/top*100):0)+"%";
      const li=mk("li","r jr"+(on?"":" off")+(lastT&&j.id===jur?" me":""),mk("span","rk"+(i&&i<=3?" m"+i:""),on?String(i):"-"),av,
        mk("span","nm",mk("span","nmt",j.s+" "),mk("small","sub",on?x.b.n+" · "+x.n+" pemain":"Belum ada pemain"),bar),mk("b","sc",on?String(x.b.s):"-"));
      li.style.setProperty("--jc",j.col);el.append(li);});
  }
}
$("t1").onclick=()=>{tab=1;renderLB()};
$("t2").onclick=()=>{tab=2;renderLB()};
$("reset").onclick=()=>{if(confirm("Hapus semua skor di perangkat ini?")){save([]);lastT=0;renderLB()}};

/* ---------- Setup & kamera ---------- */
chipRow($("jr"),JURUSAN,id=>{jur=id;check();},()=>jur);
async function startCam(){
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:640,height:640},audio:false});
    $("vid").srcObject=stream;$("cmsg").textContent="Posisikan wajah di tengah lingkaran, lalu ambil foto.";
  }catch(e){
    $("cmsg").textContent="Kamera langsung diblokir di halaman ini. Pakai tombol Selfie / Pilih Foto di bawah.";
    $("snap").disabled=true;check();
  }
}
function check(){$("go").disabled=!($("nm").value.trim()&&jur&&(face||$("snap").disabled))}
$("nm").oninput=check;
$("snap").onclick=()=>{
  const v=$("vid");if(!v.videoWidth)return;
  const s=Math.min(v.videoWidth,v.videoHeight),sx=(v.videoWidth-s)/2,sy=(v.videoHeight-s)/2;
  const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");
  x.save();x.beginPath();x.arc(64,64,64,0,7);x.clip();
  x.translate(128,0);x.scale(-1,1);x.drawImage(v,sx,sy,s,s,0,0,128,128);x.restore();
  face=c;
  const t=document.createElement("canvas");t.width=t.height=24;
  t.getContext("2d").drawImage(c,0,0,24,24);thumb=t.toDataURL("image/png");
  const sh=$("shot");sh.getContext("2d").clearRect(0,0,160,160);sh.getContext("2d").drawImage(c,0,0,160,160);
  sh.classList.remove("hide");$("vid").classList.add("hide");
  $("snap").classList.add("hide");$("retake").classList.remove("hide");
  $("cmsg").textContent="Foto siap! Wajahmu akan jadi burungnya.";check();
};
$("up").onclick=()=>$("file").click();
$("file").onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const im=new Image();
  im.onload=()=>{
    const s=Math.min(im.width,im.height),sx=(im.width-s)/2,sy=(im.height-s)/2;
    const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");
    x.beginPath();x.arc(64,64,64,0,7);x.clip();x.drawImage(im,sx,sy,s,s,0,0,128,128);
    face=c;
    const t=document.createElement("canvas");t.width=t.height=24;
    t.getContext("2d").drawImage(c,0,0,24,24);thumb=t.toDataURL("image/png");
    const sh=$("shot"),sx2=sh.getContext("2d");sx2.clearRect(0,0,160,160);sx2.drawImage(c,0,0,160,160);
    sh.classList.remove("hide");$("vid").classList.add("hide");
    $("snap").classList.add("hide");$("up").classList.add("hide");$("retake").classList.remove("hide");
    $("cmsg").textContent="Foto siap! Wajahmu akan jadi burungnya.";check();
    URL.revokeObjectURL(im.src);
  };
  im.src=URL.createObjectURL(f);e.target.value="";
};
$("retake").onclick=()=>{
  $("up").classList.remove("hide");
  face=null;thumb=null;$("shot").classList.add("hide");$("vid").classList.remove("hide");
  $("snap").classList.remove("hide");$("retake").classList.add("hide");check();
};
$("go").onclick=()=>{
  name=$("nm").value.trim();
  if(stream)stream.getTracks().forEach(t=>t.stop());
  $("setup").classList.add("hide");$("play").classList.remove("hide");
  showOverlay(`Siap, ${esc(name)}?`,"Ketuk / Spasi untuk terbang","Mulai");
};

/* ---------- Game ---------- */
const cv=$("g"),ctx=cv.getContext("2d"),W=360,H=560,GROUND=60;
const G=0.42,FLAP=-7.2,SPEED=2.5,GAP=155,PW=56,BS=40;
let bird,pipes,score,frame,state="idle",best=0;
function reset(){bird={x:90,y:H/2-GROUND/2,v:0,r:0};pipes=[];score=0;frame=0}
function flap(){
  if(state==="idle"){return}
  if(state==="play")bird.v=FLAP;
}
function showOverlay(t,sub,btn,second){
  const o=$("ov");o.classList.remove("hide");o.textContent="";
  const d=mk("div","ovsub");d.innerHTML=sub;
  const b=mk("button",null,btn);b.id="ob";b.onclick=e=>{e.stopPropagation();start()};
  o.append(mk("h2",null),d,b);o.firstChild.innerHTML=t;
  if(second){const s=mk("button","sec",second);s.onclick=e=>{e.stopPropagation();newPlayer()};o.append(s)}
}
/* Kembali ke form supaya pemain berikutnya bisa daftar tanpa reload halaman. */
function newPlayer(){
  state="idle";Bgm.play('lb');face=null;thumb=null;pf=null;name="";jur="";best=0;lastT=0;
  $("nm").value="";chipRow($("jr"),JURUSAN,id=>{jur=id;check()},()=>jur);
  $("shot").classList.add("hide");$("vid").classList.remove("hide");$("snap").classList.remove("hide");$("snap").disabled=false;
  $("up").classList.remove("hide");$("retake").classList.add("hide");$("go").disabled=true;
  $("play").classList.add("hide");$("setup").classList.remove("hide");renderLB();startCam();scrollTo(0,0);
}
function start(){Bgm.play('play');reset();state="play";$("ov").classList.add("hide");bird.v=FLAP}
function over(){
  state="over";Bgm.play('lb');if(score>best)best=score;
  const r=addScore(score);
  showOverlay("Game Over",`Skor: <b>${score}</b> · Terbaik: ${best}<br><small>${r.all?`Peringkat #${r.all} dari ${r.allN} · `:""}#${r.jr} di ${JBY[jur].s}</small>`,"Main Lagi","Pemain baru");
}
["pointerdown"].forEach(ev=>cv.addEventListener(ev,e=>{e.preventDefault();flap()}));
addEventListener("keydown",e=>{
  if(e.code==="Space"||e.code==="ArrowUp"){
    if($("play").classList.contains("hide"))return;
    e.preventDefault();state==="play"?flap():start();
  }
});
function update(){
  frame++;bird.v+=G;bird.y+=bird.v;bird.r=Math.max(-.5,Math.min(1.1,bird.v/10));
  const last=pipes[pipes.length-1];
  if((!last&&frame>45)||(last&&last.x<W-last.d)){
    const g=140+Math.random()*35,d=190+Math.random()*110;
    const lo=50,hi=H-GROUND-g-50;
    let top=lo+Math.random()*(hi-lo);
    if(last){const m=last.d*0.5;top=Math.max(lo,Math.min(hi,last.top+(Math.random()*2-1)*m))}
    pipes.push({x:W,top,g,d,p:false});
  }
  pipes.forEach(p=>p.x-=SPEED);
  pipes=pipes.filter(p=>p.x>-PW);
  const hr=BS/2-5;
  for(const p of pipes){
    if(!p.p&&p.x+PW<bird.x){p.p=true;score++}
    const inX=bird.x+hr>p.x&&bird.x-hr<p.x+PW;
    if(inX&&(bird.y-hr<p.top||bird.y+hr>p.top+p.g))return over();
  }
  if(bird.y+hr>H-GROUND||bird.y-hr<0)over();
}
function snap4(v){return Math.round(v/4)*4}
function pipe(x,y,h,top){
  x=snap4(x);y=snap4(y);h=snap4(h);
  const o="#1b3a1f",d="#2e7d32",m="#66bb6a",l="#b2f0a8";
  ctx.fillStyle=o;ctx.fillRect(x,y,PW,h);
  ctx.fillStyle=m;ctx.fillRect(x+4,y,PW-8,h);
  ctx.fillStyle=l;ctx.fillRect(x+8,y,8,h);
  ctx.fillStyle=d;ctx.fillRect(x+PW-20,y,12,h);
  const cy=top?y+h-28:y;
  ctx.fillStyle=o;ctx.fillRect(x-8,cy,PW+16,28);
  ctx.fillStyle=m;ctx.fillRect(x-4,cy+4,PW+8,20);
  ctx.fillStyle=l;ctx.fillRect(x,cy+4,8,20);
  ctx.fillStyle=d;ctx.fillRect(x+PW-12,cy+4,12,20);
}
let pf=null;
const SKY=["#4ec0ca","#5cc8d0","#6fd0d6","#82d8dc","#96e0e2","#aae8e6"];
const HILL=[3,5,4,7,6,4,3,5,8,6,4,5,7,5,3];
function draw(){
  ctx.imageSmoothingEnabled=false;
  const bh=Math.ceil((H-GROUND)/SKY.length);
  SKY.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(0,i*bh,W,bh)});
  ctx.fillStyle="#fff";
  [[40,100],[220,150],[120,260]].forEach(([x,y])=>{
    const o=snap4(((x-frame*.4)%(W+120)+W+120)%(W+120)-60);
    ctx.fillRect(o,y,64,16);ctx.fillRect(o+12,y-12,36,12);ctx.fillRect(o+20,y+16,32,8);
  });
  ctx.fillStyle="#8fd19e";
  HILL.forEach((h,i)=>ctx.fillRect(i*24,H-GROUND-h*8,24,h*8));
  pipes.forEach(p=>{pipe(p.x,0,p.top,true);pipe(p.x,p.top+p.g,H-GROUND-p.top-p.g,false)});
  const off=snap4((frame*SPEED)%32);
  ctx.fillStyle="#1b3a1f";ctx.fillRect(0,H-GROUND,W,4);
  ctx.fillStyle="#7ccf4a";ctx.fillRect(0,H-GROUND+4,W,12);
  ctx.fillStyle="#5aa832";
  for(let x=-32;x<W+32;x+=32)ctx.fillRect(x-off,H-GROUND+4,16,12);
  ctx.fillStyle="#ded895";ctx.fillRect(0,H-GROUND+16,W,GROUND-16);
  ctx.fillStyle="#c9b56a";
  for(let x=-32;x<W+32;x+=32){ctx.fillRect(x-off+8,H-GROUND+28,8,8);ctx.fillRect(x-off+24,H-GROUND+44,8,8)}
  // pemain
  const bx=snap4(bird.x),by=snap4(bird.y);
  if(!face)pf=null;
  else if(!pf){pf=document.createElement("canvas");pf.width=pf.height=20;pf.getContext("2d").drawImage(face,0,0,20,20)}
  if(pf){
    const s=BS,h=s/2;
    ctx.fillStyle="#000";
    ctx.fillRect(bx-h-4,by-h+4,s+8,s-8);ctx.fillRect(bx-h+4,by-h-4,s-8,s+8);ctx.fillRect(bx-h,by-h,s,s);
    ctx.fillStyle="#fff";
    ctx.fillRect(bx-h,by-h+4,s,s-8);ctx.fillRect(bx-h+4,by-h,s-8,s);
    ctx.drawImage(pf,bx-h,by-h,s,s);
  }else{
    const f=Math.floor(frame/6)%2;
    ctx.fillStyle="#000";ctx.fillRect(bx-20,by-16,40,32);ctx.fillRect(bx+16,by-4,16,16);
    ctx.fillStyle="#fcc419";ctx.fillRect(bx-16,by-12,32,24);
    ctx.fillStyle="#f76707";ctx.fillRect(bx+16,by,12,8);
    ctx.fillStyle="#fff";ctx.fillRect(bx+4,by-12,12,12);
    ctx.fillStyle="#000";ctx.fillRect(bx+12,by-8,4,8);
    ctx.fillStyle="#f08c00";ctx.fillRect(bx-12,by+(f?0:-4),12,8);
  }
  ctx.textAlign="center";ctx.font='24px "Press Start 2P","Courier New",monospace';
  ctx.lineWidth=6;ctx.strokeStyle="#000";ctx.strokeText(score,W/2,70);
  ctx.fillStyle="#fff";ctx.fillText(score,W/2,70);
}

function loop(){
  if(state==="play")update();
  if(bird)draw();
  requestAnimationFrame(loop);
}
reset();renderLB();startCam();loop();
