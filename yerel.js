// Telefona kurulan sürüm: kayıtlar yalnız bu cihazda (localStorage) durur.
{
const ANAHTAR='ders-programim-v1',ONCEKI=ANAHTAR+'-onceki',YEDEK=ANAHTAR+'-yedek-tarihi',K=['okul','seri','kayit'];
const bos=()=>({okul:{},seri:{},kayit:{}});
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
  kayit:d=>yazi(d.seri,60)&&yazi(d.kisi,60)&&yazi(d.ad,40)&&T.test(d.tarih)&&T.test(d.asil)&&S.test(d.saat)&&sure(d.sure)&&['','y','n'].includes(d.durum)&&yazi(d.not,120)
};
function coz(metin){
  const j=JSON.parse(metin);
  if(j?.uygulama!=='ders-programim'||j.surum!==1)throw 0;
  const v=bos();
  for(const c of K)for(const [i,d] of Object.entries(j[c])){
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
window.yerel={
  ilk:d=>K.some(c=>Object.keys(d[c]).length)?'':`<img src="icon-512.png" alt="_RoNiN_MC logosu" width="200" height="200" style="display:block;margin:0 auto 12px;border-radius:28px"><h2>RoNiN Math Club</h2><p class="note">Hazır programını getirmek için yedek dosyanı seç ya da aşağıdaki saatlere dokunup kendin doldur.</p>${kurDg()}${dg('yukle','Yedeği yükle')}`,
  yedek:()=>{const t=localStorage.getItem(YEDEK);return `<h2>Yedek</h2><p class="note">Kayıtların yalnız bu telefonda duruyor. ${t?'Son yedek: '+t.split('-').reverse().join('.')+'.':'Henüz yedek almadın.'}</p>${kurDg()}${paylasir()?dg('paylas','Yedeği Drive’a ya da başka yere gönder'):''}${dg('indir','Yedeği telefona indir')}${dg('yukle','Yedeği yükle')}`},
  bagla(A,t,c){
    toast=t;ciz=c;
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
