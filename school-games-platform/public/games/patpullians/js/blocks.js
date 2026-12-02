'use strict';
/* Editor blok kode (ala Scratch). */
const BL={prog:[],sel:null,els:new Map()};
const BLBL={move:'Jalan',repeat:'Ulangi',until:'Ulangi sampai terhalang',interact:'Interaksi'};
const bmk=t=>t==='move'?{t,d:'right',n:1}:t==='repeat'?{t,n:2,body:[]}:t==='until'?{t,body:[]}:{t};
function bAdd(t,arr){if(run.busy||!BLBL[t])return;(arr||BL.sel||BL.prog).push(bmk(t));bRender();}
function bEl(tag,cls,...kids){const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e;}
function bRender(){
  const root=document.getElementById('prog');root.textContent='';BL.els=new Map();const known=new Set([BL.prog]);
  (function walk(list,box){list.forEach((b,i)=>{
    const row=bEl('div','row',BLBL[b.t]);
    if(b.t==='move'){const s=bEl('select','');[['up','Atas'],['down','Bawah'],['left','Kiri'],['right','Kanan']].forEach(([v,t])=>s.append(new Option(t,v)));s.value=b.d;s.onchange=()=>b.d=s.value;row.append(s,bNum(b,30),' langkah');}
    if(b.t==='repeat')row.append(bNum(b,20),'kali');
    const ib=(t,l,f)=>{const e=bEl('button','ib',t);e.type='button';e.title=l;e.setAttribute('aria-label',l);e.onclick=f;return e;};
    const mv=d=>()=>{const j=i+d;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];bRender();};
    row.append(bEl('span','sp'),ib('↑','Naik',mv(-1)),ib('↓','Turun',mv(1)),ib('✕','Hapus',()=>{list.splice(i,1);bRender();}));
    const el=bEl('div','blk '+b.t,row);
    if(b.body){known.add(b.body);const s=bEl('div','slot'+(BL.sel===b.body?' sel':''));
      s.onclick=e=>{if(e.target===s){BL.sel=BL.sel===b.body?null:b.body;bRender();}};bDrop(s,b.body);walk(b.body,s);el.append(s);}
    BL.els.set(b,el);box.append(el);});})(BL.prog,root);
  if(BL.sel&&!known.has(BL.sel))BL.sel=null;
}
function bNum(b,max){const i=bEl('input','');i.type='number';i.min=1;i.max=max;i.value=b.n;i.setAttribute('aria-label','Jumlah');
  i.oninput=()=>{b.n=Math.max(1,Math.min(max,parseInt(i.value)||1));};i.onchange=()=>i.value=b.n;return i;}
function bDrop(el,arr){el.ondragover=e=>e.preventDefault();el.ondrop=e=>{e.preventDefault();e.stopPropagation();bAdd(e.dataTransfer.getData('text/plain'),arr);};}
function bHl(b){BL.els.forEach(e=>e.classList.remove('on'));if(b&&BL.els.get(b))BL.els.get(b).classList.add('on');}
