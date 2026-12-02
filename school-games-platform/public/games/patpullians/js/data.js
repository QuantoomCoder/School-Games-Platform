'use strict';
/* Data game: peta, dialog, misi. Tidak menyentuh DOM. */
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const R=(x,y,w,h)=>[x,y,w,h];
const P='Kamu',K='Kak Raufal';
const L=(who,...t)=>t.map(x=>[who,x]);
const S={};            // state permainan (diisi newGame di game.js)
const run={busy:false,stop:false};
// Sprite karakter: isi path gambar kalau asetnya sudah ada, contoh {player:'assets/player.png',raufal:'assets/raufal.png'}
const SPRITES={};

// Jurusan: urutan = urutan tombol kostumisasi & tab ranking. DKV 1 dan DKV 2 memakai baju yang sama (shirt:'dkv').
// col = warna tombol/tab (cukup gelap supaya teks putih terbaca). id sama dengan id STANDS di bawah.
const JURUSAN=[
 {id:'rpl', n:'Rekayasa Perangkat Lunak',   s:'RPL',   col:'#7c3aed', shirt:'rpl'},
 {id:'mp',  n:'Manajemen Perkantoran',      s:'MP',    col:'#0f766e', shirt:'mp'},
 {id:'dkv1',n:'Desain Komunikasi Visual 1', s:'DKV 1', col:'#be185d', shirt:'dkv'},
 {id:'dkv2',n:'Desain Komunikasi Visual 2', s:'DKV 2', col:'#c2610c', shirt:'dkv'},
 {id:'br',  n:'Bisnis Ritel',               s:'BR',    col:'#b91c1c', shirt:'br'},
 {id:'akl', n:'Akuntansi',                  s:'AKL',   col:'#15803d', shirt:'ak'}];
const JBY=Object.fromEntries(JURUSAN.map(j=>[j.id,j]));
// Sprite baju (100x100, isi di kotak 15,1 ukuran 60x47). c = warna utama baju, dipakai buat pose punggung, pose angkat meja, dan warna stan.
const SHIRTS={
 rpl:{src:'assets/baju/rpl.png',c:'#464646'},
 mp: {src:'assets/baju/mp.png', c:'#ff0fd7'},
 dkv:{src:'assets/baju/dkv.png',c:'#2f3699'},
 br: {src:'assets/baju/br.png', c:'#ffc20e'},
 ak: {src:'assets/baju/ak.png', c:'#006e86'}};
const SKINS=[{n:'Terang',c:'#f1c27d'},{n:'Sawo matang',c:'#c68642'},{n:'Gelap',c:'#8d5524'}];

const sc=id=>SHIRTS[JBY[id].shirt].c;   // warna stan & penjaga = warna baju jurusannya
const STANDS=[
 {id:'rpl', n:'RPL',  who:'Putri Ketang',    c:sc('rpl')},
 {id:'mp',  n:'MP',   who:'Aira Saqina',c:sc('mp')},   // PLACEHOLDER: dialog MP belum ada di naskah
 {id:'dkv1',n:'DKV 1',who:'Falcoan',  c:sc('dkv1')},
 {id:'dkv2',n:'DKV 2',who:'Habib Rizieq', c:sc('dkv2')},
 {id:'br',  n:'BR',   who:'Alivinno', c:sc('br')},
 {id:'akl', n:'AKL',  who:'Adnand', c:sc('akl')}];
// Tata letak stan di lapangan: dua barisan lurus ("I I") menghadap lorong tengah.
// [x,y] = ujung kiri meja stan; penjaga berdiri tepat di atas meja (x,y-1). Meja lebar 2 petak.
const STAND_POS={rpl:[4,6],mp:[4,9],dkv1:[4,12],dkv2:[13,6],br:[13,9],akl:[13,12]};
const STALK={
 rpl:[['Halo, Putri!','Wah, rame nih kayanya.','Stan RPL bawa karya apa buat Pentas Karya kali ini?'],['Halo!','Jelas dong, anak RPL bikin game edukasi berbasis pixel art buatan sendiri.','Pengunjung bisa merasakan rasanya belajar algoritma sembari menyelesaikan misi cerita.'],['Keren banget!','Sukses terus ya buat stan RPL.']],
 dkv1:[['Hai, Falcoan!','Wangi banget dari tadi, stan DKV 1 jualan kuliner, ya?'],['Iya dong!','Kita buka stand makanan dan minuman kekinian, ada rice bowl sama mocktail warna-warni.','Kemasan cup-nya juga kita desain ilustrasi khusus sendiri!'],['Mantap, kreatif banget kemasannya.','Laris manis, ya!']],
 dkv2:[['Permisi, Habib.','Kalau DKV 2 buka stan apa nih?','Kok ada banyak properti kamera?'],['Kita buka jasa photobooth kilat sama jasa gambar sketsa wajah instan!','Jadi pengunjung bisa langsung bawa pulang kenang-kenangan estetik dari acara ini.'],['Wah, ide bagus tuh.','Semangat ya jaganya!']],
 br:[['Halo, Alivinno!','Meja stan BR penuh banget barangnya, lagi jualan produk apa aja?'],['Kita jual paket merchandise eksklusif sekolah, ada tote bag, gantungan kunci akrilik, sama stiker pack.','Sistem kasirnya juga udah pakai barcode scanner biar rapi!'],['Niatan banget persiapannya!','Oke, lanjut sukses ya.']],
 mp:[['Halo, Aira!','Stan MP lagi ngapain nih, kok rapi banget meja dan berkasnya?'],['Hai!','Kita buka layanan administrasi mini, ada jasa ketik cepat, bikin surat, sama kuis tata kelola arsip.','Pengunjung juga bisa belajar sikap pelayanan tamu ala resepsionis beneran.'],['Keren, kantor mini ya!','Semangat, MP!']],
 akl:[['Hai, Adnand!','Stan Akuntansi konsepnya gimana nih buat acara hari ini?'],['Kita buka pojok konsultasi keuangan remaja sekaligus mini-games kuis literasi finansial.','Yang berhasil jawab tantangan ngatur anggaran bakal dapet voucher jajan di acara ini!'],['Edukasi tapi tetep seru, ya.','Makasih infonya, Adnand!']]};
const talkStand=s=>{const t=STALK[s.id];return [...L(P,...t[0]),...L(s.who,...t[1]),...L(P,...t[2])];};

const TALK={
 intro:L(P,'Hmm, hari ini hari Pentas Karya, ya.','Coba tanya Ketua OSIS, ah, tugasku hari ini apa saja.'),
 osis:[...L(K,'Eh, pas banget kamu datang.','Mau bantuin bentar, gak?'),...L(P,'Boleh, bantu apa?'),...L(K,'Tolong ambil meja dari ruang kelas, dong.','Sekalian bantu susun di lapangan, hehe.'),...L(P,'Hmm, oke deh.'),...L(K,'Hehe, makasih.')],
 meja:[...L(P,'Meja-mejanya udah beres disusun, Kak.'),...L(K,'Mantap, gercep banget!','Nah, sekarang tolong ke ruang resepsionis, ya.','Umumkan lewat pengeras suara kalau meja stan udah siap.','Minta para peserta segera turun ke lapangan.'),...L(P,'Siap, otw ke resepsionis.')],
 mic:L(P,'Perhatian kepada seluruh peserta Pentas Karya.','Meja stan di lapangan sudah siap digunakan.','Dimohon untuk segera turun dan mempersiapkan stan masing-masing.','Terima kasih.'),
 inspeksi:[...L(K,'Pas banget kamu balik.','Peserta udah pada turun semua, nih.','Makasih ya udah bantu umumin tadi.'),...L(K,'Eh, ada satu tugas lagi, tapi ini side quest, jadi sifatnya opsional.','Keliling inspeksi sekaligus wawancara singkat ke 6 stan yang ada. Pastikan semuanya aman dan catat konsep mereka.','Kalau mau ngejar waktu, boleh dilewati kok.')],
 inspeksiYa:[...L(P,'Oke, beres!','Aku mulai keliling sekarang.'),...L(K,'Mantap. Kalau udah, langsung lapor ke aku ya.')],
 inspeksiSkip:[...L(P,'Hmm, kayanya aku skip dulu deh, Kak.'),...L(K,'Oke, nggak masalah, namanya juga side quest.','Berarti stannya aku cek sendiri nanti. Semoga aman-aman aja.'),...L(P,'Kalau gitu aku lapor yang utama aja ya, Kak.','Meja udah tersusun dan pengumuman udah aku umumin.'),...L(K,'Siap, laporan diterima. Kerja bagus!')],
 laporan:[...L(P,'Kak, semua stan udah aku cek dan wawancara.','Dari RPL, MP, DKV 1, DKV 2, BR, sampai Akuntansi semuanya aman dan siap.','Konsep mereka juga keren-keren.'),...L(K,'Wah, makasih banyak bantuannya!','Laporan selengkap ini jarang banget, lho. Kerja bagus!')],
 laporanSebagian:n=>[...L(P,n?`Kak, aku baru sempat cek ${n} dari 6 stan.`:'Kak, aku belum sempat cek stan sama sekali.','Maaf ya, aku mau lanjut ke tugas lain.'),...L(K,'Nggak apa-apa, namanya juga side quest.',n?'Yang udah dicek aman, itu udah cukup membantu.':'Stannya biar aku yang keliling nanti.')],
 istirahat:L(K,'Sekarang acara udah jalan lancar, kamu istirahat dulu sana, isi tenaga.','Di kantin lagi rame, banyak jajanan enak. Ini side quest juga, jadi boleh dilewati.'),
 istirahatYa:L(P,'Oke, makasih ya, Kak!','Lumayan capek juga keliling dari tadi...','Perut udah keroncongan, mending ke kantin dulu beli makan.'),
 istirahatSkip:[...L(P,'Nggak usah deh, Kak. Aku lanjut aja biar cepet.'),...L(K,'Hah, beneran? Kamu kok keliatan lemes banget.','Belum makan dari pagi, ya?'),...L(P,'Hehe... iya, Kak. Tadi belum sempat sarapan.','(Perutmu berbunyi pelan: kruyuuk...)'),...L(K,'Yaampun... Ya udah, tahan dulu ya.','Habis ini jangan lupa makan.'),...L(P,'Siap, Kak!')],
 kenyang:L(P,'Alhamdulillah, kenyang juga.','Acara di lapangan kayanya udah mulai selesai, coba cek kondisi lapangan lagi, ah.'),
 cek:[...L(P,'Wah, acaranya udah bubar, tapi lumayan banyak sampah berserakan.','Mau aku pungutin dulu, atau langsung pamit aja ya?'),...L('Side quest','Pungut 5 sampah di lapangan lalu buang ke tempat sampah. Opsional, boleh dilewati.')],
 cekYa:L(P,'Yuk beresin dulu biar lapangannya bersih lagi.'),
 cekSkip:L(P,'Udah sore juga, mending langsung pamit ke Kak Raufal.'),
 bersih:L(P,'Nah, udah bersih lagi lapangannya.','Pamit ke Kak Raufal dulu deh sebelum pulang.'),
 };
// Percakapan terakhir dengan Kak Raufal berbeda-beda sesuai side quest yang dimainkan.
const talkPulang=()=>{const q=S.side,bersih=q.sampah==='done';
  return [...(bersih?[...L(P,'Kak, lapangan udah aku cek dan sampah-sampahnya juga udah aku bersihin.','Ada tugas lagi gak?'),...L(K,'Udah beres semua kok, sampai kinclong gini, aku jadi nggak enak.')]
   :[...L(P,'Kak, tugasku udah beres. Aku pamit pulang ya.'),...L(K,'Eh, bentar. Itu lapangannya masih ada sampah berserakan, lho.'),...L(P,'Hehe... maaf, Kak. Aku lagi ngejar waktu.'),...L(K,'Ya udah, nggak apa-apa. Sisanya biar aku sama tim kebersihan yang beresin.')]),
   ...(q.stand==='done'?L(K,'Oh iya, hasil wawancara stan dari kamu lengkap banget, nanti aku pakai buat dokumentasi acara.'):[]),
   ...(q.kantin==='skip'?L(K,'Langsung pulang terus makan ya. Tadi kamu lemes banget, lho.'):q.kantin==='done'?L(K,'Semoga kenyang ya, tadi udah jajan di kantin.'):[]),
   ...L(K,'Makasih banyak ya udah bantuin dari pagi sampai sore ini!','Hati-hati di jalan pulang.'),...L(P,'Sama-sama, Kak.','Duluan, ya!')];};

// 5 quest utama; wawancara stan, kantin, dan pungut sampah adalah side quest (opsional, ditawarkan lewat dialog pilihan).
const QUESTS=['Datang','Susun meja','Umumkan lewat resepsionis','Laporan tugas','Pulang'];
const QOF=[0,1,1,1,1,2,2,2,3,3,3,4,4,4,4,4,4,4];
const SIDES=[{k:'stand',n:'Wawancara stan'},{k:'kantin',n:'Istirahat di kantin'},{k:'sampah',n:'Pungut sampah'}];
const SIDE_OF={9:'stand',11:'kantin',12:'kantin',13:'kantin',14:'sampah',15:'sampah'};   // stage -> side quest yang sedang aktif
const sideDone=()=>SIDES.filter(q=>S.side[q.k]==='done').length;
const sideSummary=()=>{const n=S.stands.size,t=S.litter.size;return [
  {n:'Wawancara stan',ok:S.side.stand==='done',t:S.side.stand==='done'?'6/6 stan':n?n+'/6 stan':'dilewati'},
  {n:'Istirahat di kantin',ok:S.side.kantin==='done',t:S.side.kantin==='done'?'selesai':'dilewati'},
  {n:'Pungut sampah',ok:S.side.sampah==='done',t:S.side.sampah==='done'?'5/5 sampah':t?t+'/5 sampah':'dilewati'}];};
const OBJ=['Pergi ke ruang OSIS','Pergi ke tangga','Masuk ke ruang kelas','Ambil salah satu meja','Kembali ke lantai bawah dan susun mejanya','Temui Kak Raufal di lorong kanan lapangan','Pergi ke ruang resepsionis','Interaksi dengan mikrofon pengumuman','Kembali ke lapangan dan temui Kak Raufal',
 ()=>`Side quest: wawancara stan (${S.stands.size}/${STANDS.length}), atau lapor ke Kak Raufal`,'Laporkan hasil inspeksi kepada Kak Raufal','Side quest: pergi ke kantin','Side quest: beli makanan di kantin','Kembali ke lapangan',
 ()=>`Side quest: pungut sampah di lapangan (${S.litter.size}/5)`,'Side quest: buang sampah ke tempat sampah','Temui Kak Raufal untuk pamit','Keluar lewat gerbang sekolah untuk pulang'];

// Warung di kantin (urut kiri -> kanan sesuai gambar). x,w = petak yang bisa diajak interaksi dari lorong di bawahnya.
const WARUNG=[
 {n:'Warung Gorengan',x:2, w:2,menu:'gorengan, tahu isi, dan es teh manis',pesan:'gorengan sama es teh manis'},
 {n:'Kedai Boba',     x:5, w:3,menu:'boba brown sugar dan es lemon tea',    pesan:'boba brown sugar'},
 {n:'Kedai Mie Bakso',x:8, w:3,menu:'mie ayam dan bakso kuah',               pesan:'semangkuk bakso'},
 {n:'Burger Corner',  x:11,w:3,menu:'burger keju dan kentang goreng',        pesan:'burger keju'},
 {n:'Es Krim',        x:15,w:3,menu:'es krim cokelat, stroberi, dan vanila', pesan:'es krim stroberi'}];
const talkWarung=w=>[...L('Penjual','Selamat datang di '+w.n+'!','Mau pesan apa?'),...L(P,'Aku pesan '+w.pesan+', ya.'),...L('Penjual','Siap! Ini pesananmu, selamat makan.')];

const NPC_R={c:'#d8312f',n:K,h:'#1a1a1a'};
const LITTER=[[7,8],[11,7],[8,12],[12,11],[7,15]];   // semua di lorong tengah, tidak menimpa stan
const txt=(t,x,y,w=1,h=1)=>({k:'text',t,x,y,w,h});

const MAPS={
 lapangan:{name:'Lapangan',img:'assets/lapangan.jpeg',iw:986,ih:1024,W:20,H:21,
  walk:[R(2,2,16,15),R(7,17,5,4)],
  block:[R(9,4,2,2),R(9,15,2,2),R(2,15,1,2),R(14,2,2,1)], // tiang kecil di pinggir lapangan hanya dekorasi, bisa dilewati
  warps:[],
  objs:S=>{
   const o=[txt('UKS sedang tutup.',3,1),txt('Pintu ini terkunci.',18,3),
    {k:'door',to:'osis',tx:5,ty:14,dir:'up',x:9,y:1,w:3,h:1},
    {k:'door',to:'resepsionis',tx:9,ty:12,dir:'up',x:14,y:1,w:2,h:2},
    {k:'door',to:'kantin',tx:1,ty:7,dir:'right',x:18,y:15,w:1,h:2},
    {k:'stairs',to:'lantai2',tx:16,ty:3,dir:'down',x:17,y:1,w:2,h:1},
    {k:'gate',x:7,y:20,w:5,h:1}];
   const s=S.stage;
   const rp=s<=4?null:s<=7?[17,9]:s<=10?[9,10]:s>=13?[9,18]:null;
   if(rp)o.push({k:'npc',id:'raufal',npc:NPC_R,x:rp[0],y:rp[1],w:1,h:1});
   if(s===4)o.push({k:'tables',x:4,y:5,w:2,h:2});
   if(s>=5)STANDS.forEach(t=>{const [sx,sy]=STAND_POS[t.id];o.push({k:'stand',id:t.id,c:t.c,n:t.n,x:sx,y:sy,w:2,h:1});
     if(s>=8)o.push({k:'stand',id:t.id,npc:{c:t.c,n:t.who},x:sx,y:sy-1,w:1,h:1});});
   if(s>=14){LITTER.forEach((p,i)=>{if(!S.litter.has(i))o.push({k:'litter',id:i,x:p[0],y:p[1],w:1,h:1});});o.push({k:'bin',x:15,y:16,w:1,h:1});}
   return o;}},
 osis:{name:'Ruang OSIS',img:'assets/osis.jpeg',iw:1333,ih:1180,W:20,H:18,
  walk:[R(2,5,16,10)],
  block:[R(2,5,1,1),R(3,5,1,2),R(2,7,3,6),R(7,7,6,6),R(15,7,3,5),R(15,13,3,2),R(14,14,1,1),R(2,13,1,2),R(7,13,1,2)],
  warps:[{x:4,y:15,w:2,h:1,to:'lapangan',tx:10,ty:2,dir:'down'}],
  objs:S=>[{k:'npc',id:'raufal',npc:NPC_R,x:4,y:9,w:1,h:1}]},
 lantai2:{name:'Lantai 2',img:'assets/lantai2.jpeg',iw:1024,ih:683,W:25,H:17,
  walk:[R(1,2,23,2),R(15,4,2,12)],block:[],warps:[],
  objs:S=>[{k:'stairs',to:'lapangan',tx:17,ty:2,dir:'down',x:15,y:1,w:3,h:1},
   {k:'door',to:'kelas',tx:17,ty:7,dir:'left',x:10,y:1,w:1,h:1},
   txt('Ini bukan kelas tujuanmu.',1,1),txt('Ini bukan kelas tujuanmu.',6,1),
   ...[5,7,9,11,13].map(y=>txt('Ruang kelas lain, pintunya tertutup.',17,y))]},
 kelas:{name:'Ruang Kelas',img:'assets/kelas.jpeg',iw:1402,ih:1122,W:20,H:16,
  walk:[R(2,5,16,10)],block:[R(3,5,3,1),R(2,5,1,1),R(1,13,1,2)],
  warps:[{x:18,y:6,w:1,h:3,to:'lantai2',tx:10,ty:2,dir:'down'}],
  objs:S=>{const o=[];[6,8,10,12].forEach(r=>[4,7,11,14].forEach(c=>{const id=c+'-'+r;if(!S.taken.has(id))o.push({k:'desk',id,x:c,y:r,w:2,h:2});}));return o;}},
 resepsionis:{name:'Ruang Resepsionis',img:'assets/resepsionis.jpeg',iw:538,ih:424,W:20,H:16,
  walk:[R(2,3,16,10)],
  block:[R(2,3,3,1),R(2,7,4,6)],                       // rak buku di tembok & set sofa kiri (sofa, kursi, meja kecil)
  warps:[{x:9,y:13,w:2,h:2,to:'lapangan',tx:14,ty:3,dir:'down'}],
  objs:S=>[{k:'mic',x:7,y:5,w:6,h:2}]},                 // meja resepsionis
 kantin:{name:'Kantin',img:'assets/kantin.jpeg',iw:1200,ih:705,W:20,H:12,
  walk:[R(1,5,18,6)],
  block:[R(1,5,2,2),R(1,9,2,1),R(18,5,1,2)],         // mesin minuman, tong sampah, papan kebersihan
  warps:[{x:0,y:7,w:1,h:2,to:'lapangan',tx:17,ty:15,dir:'left'}],
  // 5 warung, dari kiri ke kanan seperti di gambar. Dekati dari bawah lalu Interaksi.
  objs:S=>WARUNG.map((w,i)=>({k:'warung',id:i,x:w.x,y:3,w:w.w,h:2}))}
};
Object.entries(MAPS).forEach(([k,m])=>m.id=k);

/* helper grid (dipakai game.js, bisa dites di Node) */
const inR=(r,x,y)=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3];
const inW=(w,x,y)=>inR([w.x,w.y,w.w,w.h],x,y); // warp berbentuk objek {x,y,w,h}
const curMap=()=>MAPS[S.map];
const objs=()=>curMap().objs(S);
const objAt=(x,y)=>objs().find(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
function walkable(x,y){const m=curMap();
  if(!(m.walk.some(r=>inR(r,x,y))||m.warps.some(w=>inW(w,x,y)))||m.block.some(r=>inR(r,x,y)))return false;
  const o=objAt(x,y);return !(o&&o.solid!==false);}
