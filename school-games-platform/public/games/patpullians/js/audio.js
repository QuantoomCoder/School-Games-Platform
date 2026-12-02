'use strict';
/* Backsound. Ganti lagu / pasangan lagunya cukup di TRACKS ini. Satu scene boleh berisi beberapa lagu (diputar bergantian, lalu mengulang).
   Browser baru mengizinkan suara setelah pemain menyentuh layar, jadi lagu mulai dari klik / tekan tombol pertama. Tombol speaker = mute (diingat). */
const TRACKS={
 menu:['assets/audio/backsound1.mp3'],                                                          // menu & buat karakter
 game:['assets/audio/backsound2.mp3','assets/audio/backsound3.mp3','assets/audio/backsound4.mp3'], // selama bermain, bergantian
 end:['assets/audio/backsound5.mp3'],                                                           // layar tamat
 rank:['assets/audio/rahasia.mp3']};                                                            // leaderboard / ranking
const START='menu';
const Bgm=(()=>{
  const el=new Audio(),VOL=.45,KEY='bgm.muted';
  let list=[],idx=0,cur='',loaded='',muted=false,tm=null,btn=null;
  try{muted=localStorage.getItem(KEY)==='1';}catch(e){}
  const fade=(to,ms,done)=>{clearInterval(tm);const from=el.volume,t0=performance.now();
    tm=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);el.volume=from+(to-from)*k;if(k>=1){clearInterval(tm);if(done)done();}},40);};
  const tryPlay=()=>{if(muted||!list.length)return;if(loaded!==list[idx])load();const p=el.play();if(p&&p.catch)p.catch(()=>{});};
  const load=()=>{el.src=loaded=list[idx];};
  el.onended=()=>{idx=(idx+1)%list.length;load();tryPlay();};
  function play(key){
    if(key===cur||!TRACKS[key])return;cur=key;list=TRACKS[key];idx=0;
    const go=()=>{load();el.volume=0;tryPlay();if(!muted)fade(VOL,900);};
    if(!el.paused)fade(0,400,go);else go();
  }
  function unlock(){if(!muted&&el.paused&&list.length){if(!el.src)load();el.volume=Math.min(el.volume,VOL);tryPlay();fade(VOL,900);}}
  function paint(){if(!btn)return;btn.textContent=muted?'\u{1F507}':'\u{1F50A}';btn.setAttribute('aria-pressed',muted);btn.title=btn.ariaLabel=muted?'Nyalakan musik':'Matikan musik';}
  function toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?'1':'0');}catch(e){}
    if(muted)fade(0,250,()=>el.pause());else{if(!el.src)load();tryPlay();fade(VOL,600);}paint();}
  addEventListener('DOMContentLoaded',()=>{btn=document.createElement('button');btn.type='button';btn.id='mute';btn.className='mute btn sm';btn.onclick=toggle;document.body.append(btn);paint();play(START);});
  ['pointerdown','keydown'].forEach(ev=>addEventListener(ev,unlock,true));
  return {play,toggle,state:()=>({cur,src:el.src,paused:el.paused,muted,vol:el.volume})};
})();
