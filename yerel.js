// Telefona kurulan sürüm: kayıtlar yalnız bu cihazda (localStorage) durur.
{
const ANAHTAR='ders-programim-v1',ONCEKI=ANAHTAR+'-onceki',YEDEK=ANAHTAR+'-yedek-tarihi',K=['okul','seri','kayit','borc'];
const bos=()=>({okul:{},seri:{},kayit:{},borc:{}});
const oku=()=>{const s=localStorage.getItem(ANAHTAR);return s?{...bos(),...JSON.parse(s)}:bos()};
const L={};
const haber=()=>{const v=oku();for(const c of K)L[c]?.({empty:!Object.keys(v[c]).length,metadata:{fromCache:false},docs:Object.entries(v[c]).map(([id,d])=>({id,data:()=>d}))})};
const koy=v=>{localStorage.setItem(ANAHTAR,JSON.stringify(v));haber()};
const db={
  collection:c=>({onSnapshot(f){L[c]=f;setTimeout(haber)}}),
  doc(p){const [c,i]=p.split('/');return{
    async set(d){const v=oku();v[c][i]=d;koy(v)},
    async delete(){const v=oku();delete v[c][i];koy(v)}}}
};
window.claude={use:async()=>{oku();navigator.storage?.persist?.().catch(()=>{});return db}};
addEventListener('storage',e=>{if(e.key===ANAHTAR)haber()});

const T=/^\d{4}-\d\d-\d\d$/,S=/^\d\d:\d\d$/,ID=/^[\w.-]{1,80}$/,yazi=(x,n)=>typeof x==='string'&&x.length<=n,sure=x=>Number.isFinite(x)&&x>=10&&x<=300;
const kural={
  okul:d=>yazi(d.s,24)&&d.s!=='',
  seri:d=>yazi(d.kisi,60)&&yazi(d.ad,40)&&d.gun>=1&&d.gun<=7&&S.test(d.saat)&&sure(d.sure)&&T.test(d.bas)&&(d.bit===''||T.test(d.bit)),
  kayit:d=>yazi(d.seri,60)&&yazi(d.kisi,60)&&yazi(d.ad,40)&&T.test(d.tarih)&&T.test(d.asil)&&S.test(d.saat)&&sure(d.sure)&&['','y','n'].includes(d.durum)&&[undefined,'','y'].includes(d.odeme)&&yazi(d.not,120),
  borc:d=>yazi(d.ad,40)&&Number.isInteger(d.sayi)&&d.sayi>=1&&d.sayi<=999
};
function coz(metin){
  const j=JSON.parse(metin);
  if(j?.uygulama!=='ders-programim'||j.surum!==1)throw 0;
  const v=bos();
  for(const c of K)for(const [i,d] of Object.entries(c==='borc'?j[c]??{}:j[c])){ // eski yedeklerde borc yok
    if(!ID.test(i)||c==='okul'&&!/^[1-7]-[0-8]$/.test(i)||!kural[c](d))throw 0;
    v[c][i]=d;
  }
  return v;
}
const gun=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const metin=()=>JSON.stringify({uygulama:'ders-programim',surum:1,tarih:gun(),...oku()},null,1);
const dosya=()=>new File([metin()],'ders-programi-yedek-'+gun()+'.txt',{type:'text/plain'});
const paylasir=()=>{try{return !!navigator.canShare?.({files:[new File(['a'],'a.txt',{type:'text/plain'})]})}catch{return false}};
let kur=null,toast,ciz;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();kur=e;ciz?.()});
addEventListener('appinstalled',()=>{kur=null;ciz?.()});
const dg=(a,m)=>`<button data-a="${a}" data-k="" class="save" style="width:100%;margin-top:8px">${m}</button>`;
const kurDg=()=>kur?dg('kur','Telefona kur'):'';

/* Açılış: logo -> iki düğmeli ana ekran -> okul ya da özel ders programı.
   Ekranlar tarayıcı geçmişinde durur; telefonun geri tuşu bir önceki ekrana döner. */
document.head.insertAdjacentHTML('beforeend',`<style>
#acilis{position:fixed;inset:0;z-index:9;background:#000;display:flex;flex-direction:column;align-items:center;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
#acilis[hidden]{display:none}
#acilis .lg{flex:1;min-height:0;width:100%;border-radius:0;padding:16px;display:grid;place-items:center;grid-template-rows:100%}
#acilis img{width:100%;height:100%;object-fit:contain}
#acilis .sec{width:100%;max-width:460px;display:grid;gap:12px;padding:0 20px 28px}
#acilis .sec button{min-height:64px;border-radius:18px;background:#ffffff1f;border:1px solid #ffffff3d;color:#fff;font-size:18px;font-weight:500}
#acilis .sec button:active{background:#ffffff40}
</style>`);
const AC=document.createElement('div');AC.id='acilis';document.body.append(AC);
const ekran=()=>history.state?.e||'logo';
function perde(){
  const e=ekran(),ac=e==='logo'||e==='menu',im='<img src="logo-ekran.png" alt="_RoNiN_MC, _RoNiN_ Math Club">';
  AC.hidden=!ac;
  AC.innerHTML=!ac?'':e==='logo'?`<button class="lg" data-a="gec" data-k="" aria-label="_RoNiN_MC, devam etmek için dokun">${im}</button>`:
    `<div class="lg">${im}</div><div class="sec"><button data-a="mod" data-k="okul">Okul ders programı</button><button data-a="mod" data-k="ozel">Özel ders programı</button></div>`;
  for(const q of ['header','main','nav'])document.querySelector(q).inert=ac;
  document.querySelector('meta[name=theme-color]').content=ac?'#000000':getComputedStyle(document.body).backgroundColor;
}
perde();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',perde);
window.yerel={
  ilk:d=>K.some(c=>Object.keys(d[c]).length)?'':`<h2>_RoNiN_ Math Club</h2><p class="note">Hazır programını getirmek için yedek dosyanı seç ya da aşağıdaki saatlere dokunup kendin doldur.</p>${kurDg()}${dg('yukle','Yedeği yükle')}`,
  yedek:()=>{const t=localStorage.getItem(YEDEK);return `<h2>Yedek</h2><p class="note">Kayıtların yalnız bu telefonda duruyor. ${t?'Son yedek: '+t.split('-').reverse().join('.')+'.':'Henüz yedek almadın.'}</p>${kurDg()}${paylasir()?dg('paylas','Yedeği Drive’a ya da başka yere gönder'):''}${dg('indir','Yedeği telefona indir')}${dg('yukle','Yedeği yükle')}`},
  bagla(A,t,c,S,kapat){
    toast=t;ciz=c;
    const uygula=()=>{const e=ekran();if((e==='okul'||e==='ozel')&&S.mod!==e){S.mod=e;S.tab='gun'}perde()};
    const git=e=>{history.pushState({e},'');uygula()};
    A.gec=()=>git('menu');
    A.mod=k=>{git(k);S.tab='gun';A.bugun()};
    A.ev=()=>history.back();
    addEventListener('popstate',()=>{kapat();uygula();ciz()});
    uygula();
    const alindi=()=>{localStorage.setItem(YEDEK,gun());ciz()};
    A.kur=async()=>{const k=kur;if(!k)return;kur=null;await k.prompt();ciz()};
    A.indir=()=>{const u=URL.createObjectURL(dosya()),a=document.createElement('a');a.href=u;a.download=dosya().name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);alindi();toast('Yedek İndirilenler klasörüne kaydediliyor.')};
    A.paylas=async()=>{try{await navigator.share({files:[dosya()]});alindi()}catch(e){if(e.name!=='AbortError')toast('Gönderilemedi. Yedeği telefona indirmeyi dene.')}};
    A.yukle=()=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>{
      const f=i.files[0];if(!f)return;let v;
      try{v=coz(await f.text())}catch{return toast('Bu dosya ders programı yedeği değil ya da bozuk.')}
      const eski=oku(),dolu=K.some(c=>Object.keys(eski[c]).length);
      if(dolu&&!confirm('Telefondaki bütün kayıtların yerine yedektekiler gelecek. Devam edilsin mi?'))return;
      try{if(dolu)localStorage.setItem(ONCEKI,JSON.stringify(eski));koy(v)}catch{return toast('Yedek yüklenemedi, telefonda yer olmayabilir.')}
      toast('Yedek yüklendi',()=>{koy(eski);toast('Geri alındı')});
    };i.click()};
  }
};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
}
