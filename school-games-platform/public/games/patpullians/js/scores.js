'use strict';
/* Penyimpanan ranking. Sekarang pakai localStorage (data tersimpan di browser/komputer yang dipakai pameran).
   Kalau nanti pakai backend, cukup ganti isi read() dan write() di sini; bagian lain tidak perlu diubah.
   Urutan ranking: waktu tercepat dulu; kalau waktunya sama, percobaan paling sedikit; kalau masih sama, yang lebih dulu selesai.
   Reset ranking (buat staf): buka console browser, ketik  Score.clear()  */
const Score=(()=>{
  const KEY='patpullians.ranking.v1',MAX=1000;
  let mem=[];                                   // cadangan kalau localStorage diblokir
  const read=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return mem;}};
  const write=a=>{mem=a;try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}};
  const cmp=(a,b)=>a.ms-b.ms||a.runs-b.runs||a.at-b.at;

  /* e = {name, jur, ms, runs, sq (jumlah side quest selesai, 0-3)}. Mengembalikan entri yang tersimpan (ada id & at). */
  function add(e){
    const r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:String(e.name).slice(0,12),jur:e.jur,
      ms:Math.max(0,Math.round(e.ms)),runs:Math.max(0,e.runs|0),sq:Math.max(0,Math.min(3,e.sq|0)),at:Date.now()};
    write([...read(),r].sort(cmp).slice(0,MAX));return r;
  }
  const list=jur=>read().filter(r=>!jur||r.jur===jur).sort(cmp);
  /* Posisi entri r: keseluruhan dan di jurusannya. */
  function rankOf(r){
    const all=list(),mine=list(r.jur);
    return {all:all.findIndex(x=>x.id===r.id)+1,allN:all.length,jur:mine.findIndex(x=>x.id===r.id)+1,jurN:mine.length};
  }
  /* 83456 -> "01:23.4" ; tenths=false -> "01:23" */
  function fmt(ms,tenths=true){
    const t=Math.floor(ms/100),m=Math.floor(t/600),s=Math.floor(t/10)%60;
    return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+(tenths?'.'+(t%10):'');
  }
  return {add,list,rankOf,fmt,clear:()=>write([])};
})();
