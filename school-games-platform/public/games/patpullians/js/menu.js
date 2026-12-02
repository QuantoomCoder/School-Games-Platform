'use strict';
/* Layar di luar permainan: menu, kostumisasi karakter, ranking, dan hasil akhir. */
(()=>{
  const mk=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e;};
  const cleanName=s=>s.replace(/\s+/g,' ').trim().slice(0,12);

  /* ---------- kostumisasi ---------- */
  const prev=$('av').getContext('2d');
  function paintPreview(){
    prev.clearRect(0,0,80,108);prev.imageSmoothingEnabled=false;
    const s=Avatar.sprite(ME,'down',false);if(s)prev.drawImage(s,0,-16);   // -16: buang ruang kosong di atas kepala
  }
  Avatar.onload(()=>{paintPreview();if(!$('end').hidden)paintEnd();});

  const groups={g:$('genders'),s:$('skins'),j:$('jurs'),b:$('bottoms')};
  [['m','Laki-laki'],['f','Perempuan']].forEach(([v,t])=>{
    const b=mk('button','opt',t);b.type='button';b.dataset.v=v;b.onclick=()=>{ME.gender=v;sync();};groups.g.append(b);});
  [['pants','Celana'],['skirt','Rok']].forEach(([v,t])=>{
    const b=mk('button','opt',t);b.type='button';b.dataset.v=v;b.onclick=()=>{ME.bottom=v;sync();};groups.b.append(b);});
  SKINS.forEach((s,i)=>{
    const b=mk('button','sw');b.type='button';b.dataset.v=i;b.title=s.n;b.setAttribute('aria-label','Kulit '+s.n);
    b.style.setProperty('--sc',s.c);b.onclick=()=>{ME.skin=i;sync();};groups.s.append(b);});
  JURUSAN.forEach(j=>{
    const b=mk('button','opt',j.n);b.type='button';b.dataset.v=j.id;b.style.setProperty('--jc',j.col);
    b.onclick=()=>{ME.jur=j.id;sync();};groups.j.append(b);});

  function sync(){
    groups.g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ME.gender));
    groups.s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===ME.skin));
    groups.j.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ME.jur));
    groups.b.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ME.bottom));
    $('f-bottom').hidden=ME.gender!=='f';   // pilihan rok hanya muncul untuk karakter perempuan
    paintPreview();
  }
  const nameIn=$('in-name');
  nameIn.oninput=()=>{$('name-err').hidden=true;};
  nameIn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('go').click();}};

  function openCustom(keepName){
    if(!keepName)ME.name='';
    nameIn.value=ME.name;$('name-err').hidden=true;sync();show('custom');
    if(!ME.name)nameIn.focus({preventScroll:true});
  }
  $('go').onclick=()=>{
    const n=cleanName(nameIn.value);
    if(!n){$('name-err').hidden=false;nameIn.focus();return;}
    ME.name=n;start();
  };
  $('custom-back').onclick=()=>show('menu');

  /* ---------- ranking ---------- */
  const TABS=[{id:'all',s:'Keseluruhan',col:'#0f1f4a'},...JURUSAN.map(j=>({id:j.id,s:j.s,col:j.col}))];
  let tab='all',hl=null;
  const tabsEl=$('rank-tabs'),body=$('rank-body');
  TABS.forEach(t=>{
    const b=mk('button','tab',t.s);b.type='button';b.setAttribute('role','tab');b.style.setProperty('--jc',t.col);
    b.onclick=()=>{tab=t.id;renderRank();};tabsEl.append(b);});

  function renderRank(){
    [...tabsEl.children].forEach((b,i)=>b.setAttribute('aria-selected',TABS[i].id===tab));
    $('rank-tbl').classList.toggle('all',tab==='all');
    const rows=Score.list(tab==='all'?null:tab);
    body.textContent='';
    if(!rows.length){const td=mk('td','empty','Belum ada yang menyelesaikan misi. Jadilah yang pertama!');td.colSpan=6;body.append(mk('tr','',td));return;}
    rows.slice(0,50).forEach((r,i)=>{
      const j=JBY[r.jur],chip=mk('span','chip',j?j.s:'?');if(j)chip.style.setProperty('--jc',j.col);
      body.append(mk('tr',r.id===hl?'me':'',
        mk('td','num pos'+(i<3?' m'+(i+1):''),String(i+1)),mk('td','nm',r.name),mk('td','jc',chip),
        mk('td','num',Score.fmt(r.ms)),mk('td','num',String(r.runs)),mk('td','num',r.sq==null?'-':r.sq+'/3')));
    });
    const me=body.querySelector('.me');if(me)me.scrollIntoView({block:'nearest'});
  }
  function openRank(t='all',highlight=null){tab=t;hl=highlight;renderRank();show('rank');}
  $('rank-back').onclick=()=>show('menu');

  /* ---------- hasil akhir ---------- */
  const endCtx=$('end-av').getContext('2d');
  function paintEnd(){endCtx.clearRect(0,0,80,108);endCtx.imageSmoothingEnabled=false;
    const s=Avatar.sprite(ME,'down',false);if(s)endCtx.drawImage(s,0,-16);}
  function fillEnd(){
    const r=S.result;if(!r)return;const k=Score.rankOf(r),j=JBY[r.jur];
    $('end-name').textContent=r.name;
    const chip=$('end-jur');chip.textContent=j.n;chip.style.setProperty('--jc',j.col);
    $('end-time').textContent=Score.fmt(r.ms);$('end-runs').textContent=r.runs;$('end-side').textContent=(r.sq||0)+'/3';
    const sl=$('end-sidelist');sl.textContent='';sideSummary().forEach(q=>sl.append(mk('li',q.ok?'ok':'no',(q.ok?'✔ ':'✘ ')+q.n+': '+q.t)));$('end-pos').textContent='#'+k.all;
    $('end-rank').textContent=`Peringkat ${k.all} dari ${k.allN} pemain, dan peringkat ${k.jur} dari ${k.jurN} di ${j.s}.`;
    paintEnd();
  }
  window.fillEnd=fillEnd;

  /* ---------- tombol ---------- */
  $('btn-play').onclick=()=>openCustom(false);
  $('btn-help').onclick=()=>$('help').showModal();
  $('btn-rank').onclick=()=>openRank('all');
  $('again').onclick=()=>openCustom(true);
  $('end-rank-btn').onclick=()=>openRank('all',S.result&&S.result.id);
  $('to-menu').onclick=()=>show('menu');
})();
