'use strict';
/* Avatar pemain. Kepala, rambut, wajah, celana/rok digambar dari kotak piksel; bajunya diambil dari assets/baju/*.png.
   Satu sumber untuk pratinjau kostumisasi, peta game, dan layar hasil. Tidak menyentuh DOM selain canvas. */
const ME={name:'',gender:'m',skin:0,jur:'rpl',bottom:'pants'};   // pilihan pemain (gender: 'm' | 'f'; bottom: 'pants' | 'skirt', rok hanya untuk 'f')

const Avatar=(()=>{
  const W=80,H=124,OFF=20,REF=90;                   // OFF = ruang kosong di atas kepala (buat meja yang diangkat); REF = tinggi acuan buat skala di peta
  const OUT='#1b1b2b',EYE='#1a1a24',CUFF='#808082',SHOE='#262633',SOLE='#eceef5';
  const PANTS=['#6f778a','#59607a'],SKIRT=['#4b5a8a','#38456b'];     // [warna, bayangan]
  const HAIR={m:['#3b2b22','#5e4739'],f:['#2a1b17','#4c352c']};      // [warna, kilau]
  const IMG={},cache=new Map(),subs=[];

  Object.entries(SHIRTS).forEach(([k,s])=>{
    const i=new Image();i.onload=()=>{cache.clear();subs.forEach(f=>f());};i.src=s.src;IMG[k]=i;});
  const ready=k=>{const i=IMG[k];return !!(i&&i.complete&&i.naturalWidth>0);};
  const mix=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');

  function build(o,dir,carry){
    const sid=JBY[o.jur].shirt,im=IMG[sid],main=SHIRTS[sid].c,skin=SKINS[o.skin].c,fem=o.gender==='f',back=dir==='up',skirt=fem&&o.bottom==='skirt';
    const [hc,hl]=HAIR[fem?'f':'m'],c=document.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;
    const R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b+OFF,w,h);};   // koordinat b dihitung dari "atas kepala"
    const G=(col,a,b,w,h)=>R(col,22+a*2,6+b*2,w*2,h*2);                  // kotak piksel kepala: 1 kotak = 2 px, kepala 18 x 18 kotak
    const rr=(col,a,b,w,h)=>{G(col,a+1,b,w-2,h);G(col,a,b+1,w,h-2);};    // persegi sudut dipotong

    R('rgba(0,0,0,.25)',20,100,40,4);                                    // bayangan

    /* kaki: celana atau rok */
    if(skirt){
      for(let i=0;i<10;i++){const w=34+i;R(OUT,40-(w+4)/2,85+i,w+4,1);}                       // rok mengembang (garis tepi)
      for(let i=0;i<10;i++){const w=34+i;R(SKIRT[0],40-w/2,85+i,w,1);}
      [-14,-7,0,7,14].forEach(d=>R(SKIRT[1],40+d,86,2,9));R(OUT,17,94,46,1);                  // lipatan rok
      [30,43].forEach(a=>{R(OUT,a-1,94,9,7);R(skin,a,95,7,3);R('#f4f4f8',a,98,7,2);});      // kaki + kaus kaki putih
      [28,42].forEach(a=>{R(OUT,a,98,12,6);R(SHOE,a+1,98,10,4);R(SOLE,a+1,101,10,2);});
    }else{
      [27,41].forEach(a=>{R(OUT,a,86,12,12);R(PANTS[0],a+2,86,8,10);R(PANTS[1],a+7,86,3,10);
        R(OUT,a-1,96,14,7);R(SHOE,a,96,12,5);R(SOLE,a,100,12,2);});
    }

    if(carry){                                                           // pose angkat meja pakai kedua tangan
      R(OUT,2,-20,76,16);R('#c98a4b',4,-18,72,8);R('#8a5a2b',4,-10,72,4);
      [9,59].forEach(a=>{
        R(main,a+2,10,8,50);R(OUT,a,10,2,50);R(OUT,a+10,10,2,50);R(OUT,a,58,12,2);
        R(OUT,a,-6,12,12);R(skin,a+2,-4,8,8);R(CUFF,a+2,6,8,4);});
    }

    /* kepala */
    const dx=dir==='left'?-1:dir==='right'?1:0,sh=mix(skin,.86);
    if(back){
      if(fem){rr(OUT,-1,0,20,21);rr(hc,0,1,18,19);G(hl,5,3,8,1);G(hl,4,4,2,1);}
      else{rr(OUT,0,0,18,18);rr(hc,1,1,16,15);G(skin,4,16,10,1);G(hl,4,3,7,1);G(hl,3,4,2,1);}
    }else{
      if(fem){
        rr(OUT,-1,0,20,21);rr(hc,0,1,18,19);                              // rambut sebahu (lapisan belakang)
        rr(OUT,2,5,14,13);rr(skin,3,6,12,11);G(sh,4,16,10,1);              // wajah
        G(hc,3,6,12,2);G(hc,3,8,3,1);G(hc,8,8,2,1);G(hc,12,8,3,1);         // poni
        G(hl,5,2,7,1);G(hl,4,3,2,1);
      }else{
        rr(OUT,0,1,18,17);rr(skin,1,2,16,15);G(sh,2,16,14,1);              // kepala
        rr(OUT,0,0,18,8);rr(hc,1,1,16,6);G(hc,1,7,2,4);G(hc,15,7,2,4);     // rambut + cambang
        G(hc,3,7,3,2);G(hc,6,7,3,1);G(hc,11,7,4,1);G(hl,4,2,6,1);G(hl,3,3,2,1);
      }
      const e1=5+dx,e2=11+dx;                                              // mata
      G(EYE,e1,10,2,3);G(EYE,e2,10,2,3);G('#fff',e1,10,1,1);G('#fff',e2,10,1,1);
      if(fem){G(EYE,e1-1,10,1,1);G(EYE,e2+2,10,1,1);}                      // bulu mata
      x.globalAlpha=.5;G('#ff7a86',fem?4:3,13,2,1);G('#ff7a86',fem?12:13,13,2,1);x.globalAlpha=1;   // pipi merona
      G(fem?'#c4565a':'#9b4a45',8+dx,14,2,1);                              // mulut
    }

    if(carry)x.drawImage(im,24,1,42,47,19,40+OFF,42,47);                 // badan baju tanpa lengan
    else x.drawImage(im,15,1,60,47,10,40+OFF,60,47);
    if(back)R(main,22,53,36,32);                                         // punggung polos: tutup saku & kancing
    if(back&&fem){R(OUT,20,40,40,10);R(hc,21,40,38,8);}                  // rambut jatuh di bahu (tampak belakang)
    return c;
  }

  /* Mengembalikan kanvas W x H, atau null kalau sprite baju belum selesai dimuat. */
  function sprite(o=ME,dir='down',carry=false){
    const sid=JBY[o.jur].shirt;if(!ready(sid))return null;
    const key=[o.gender,o.skin,sid,dir,carry?1:0,o.gender==='f'?o.bottom:'p'].join();
    let c=cache.get(key);if(!c){c=build(o,dir,carry);cache.set(key,c);}
    return c;
  }
  return {W,H,OFF,REF,sprite,onload:f=>subs.push(f)};
})();
