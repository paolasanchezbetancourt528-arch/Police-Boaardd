'use strict';
/* ====== utilidades ====== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v===false||v==null)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e}
const debounce=(fn,ms)=>{let t;const d=(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)};d.flush=()=>{clearTimeout(t);fn()};d.cancel=()=>clearTimeout(t);return d};
const fmtDate=d=>{if(!d)return '';const [y,m,dd]=d.split('-');return `${dd}/${m}/${y}`};
const ago=t=>{const d=Date.now()-t,m=60000;if(d<m)return 'ahora';if(d<60*m)return `hace ${Math.round(d/m)} min`;if(d<24*60*m)return `hace ${Math.round(d/60/m)} h`;const dd=Math.round(d/24/60/m);return dd==1?'ayer':`hace ${dd} días`};

/* ====== iconos ====== */
const P={
plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',
more:'<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
search:'<circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.3-4.3"/>',
trash:'<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
unlock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
mic:'<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>',
link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
type:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',pen:'<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
undo:'<path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.7L3 8"/>',redo:'<path d="M21 7v6h-6"/><path d="M21 13a9 9 0 1 1-3-7.7L21 8"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
note:'<path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V10l-7-7z"/><path d="M14 3v7h7"/>',
stamp:'<path d="M5 21h14M7 17h10v-3a3 3 0 0 0-3-3V7a2 2 0 1 0-4 0v4a3 3 0 0 0-3 3z"/>',
thread:'<circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="5" r="2.2"/><path d="M6.5 17.4C9 8 15 16 17.5 6.6"/>',
check:'<path d="M20 6L9 17l-5-5"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
play:'<path d="M6 4l14 8-14 8z" fill="currentColor"/>',pause:'<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>',
stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
layers:'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
flip:'<path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M12 20v2M12 14v2M12 8v2M12 2v2"/>',
up:'<path d="M12 19V5M5 12l7-7 7 7"/>',down:'<path d="M12 5v14M19 12l-7 7-7-7"/>',
map:'<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>',
fit:'<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.3"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
present:'<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>',
volume:'<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19 5a10 10 0 0 1 0 14M15.5 8.5a5 5 0 0 1 0 7"/>',
filetext:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
grid:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>',
target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.3"/>',
pin:'<path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3z"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
trash2:'<path d="M3 6h18"/>',palette:'<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 2a10 10 0 0 0 0 20 2 2 0 0 0 1.5-3.3 2 2 0 0 1 1.5-3.4H18a4 4 0 0 0 4-4C22 6 17.5 2 12 2z"/>',
cork:'<circle cx="7" cy="7" r="1"/><circle cx="17" cy="9" r="1"/><circle cx="10" cy="15" r="1"/><circle cx="18" cy="17" r="1"/><circle cx="5" cy="19" r="1"/>',
bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
zoomin:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>'};
const ic=(n,s=22,sw=1.8)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||''}</svg>`;

/* ====== estado y ajustes ====== */
const S={set:null,boards:[],cur:null,screen:'home',prev:'home',sel:null,thread:null,threadMode:false,q:'',qTag:'',focus:false,mini:false};
const DEFSET={style:'exp',mode:'auto',accent:'',appbg:'',dim:35,blur:6,sound:true,haptic:true,pin:'',salt:'',lockAfter:20};
const ACC={exp:'#b3261e',noir:'#e5483f',min:'#4f6bed'};
const TAGS=['#e5483f','#f0a020','#e8d33a','#3fae5a','#3b82f6','#a855f7'];

/* ====== base de datos (IndexedDB) ====== */
const DB={db:null,
 open(){return new Promise((res,rej)=>{const r=indexedDB.open('pboard',1);r.onupgradeneeded=()=>{['kv','boards','blobs'].forEach(n=>r.result.createObjectStore(n))};r.onsuccess=()=>{this.db=r.result;res()};r.onerror=()=>rej(r.error)})},
 tx(st,mode,fn){return new Promise((res,rej)=>{const t=this.db.transaction(st,mode),s=t.objectStore(st);let out,rq=fn(s);if(rq)rq.onsuccess=()=>out=rq.result;t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 get(st,k){return this.tx(st,'readonly',s=>s.get(k))},
 put(st,k,v){return this.tx(st,'readwrite',s=>s.put(v,k))},
 del(st,k){return this.tx(st,'readwrite',s=>s.delete(k))},
 all(st){return this.tx(st,'readonly',s=>s.getAll())},
 keys(st){return this.tx(st,'readonly',s=>s.getAllKeys())}};
async function saveSet(){await DB.put('kv','settings',S.set)}

/* ====== puente nativo ====== */
const Nat={
 has:!!window.Native,
 vibrate(ms){try{if(window.Native&&Native.vibrate)Native.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}},
 openUrl(u){try{if(window.Native&&Native.openUrl)Native.openUrl(u);else window.open(u,'_blank')}catch(e){}},
 bars(color,light){try{if(window.Native&&Native.setBars)Native.setBars(color,!!light)}catch(e){}},
 async save(name,mime,blob,sub){
  if(!(window.Native&&Native.beginSave)){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();return 'Descargas/'+name}
  const id=Native.beginSave(name,mime,sub||'');if(!id)throw new Error('No se pudo crear el archivo');
  const CH=720*1024;
  for(let o=0;o<blob.size;o+=CH){const b64=await blobToB64(blob.slice(o,o+CH));if(!Native.appendChunk(id,b64))throw new Error('Error al escribir')}
  return Native.endSave(id)||('Descargas/'+name)},
 async takeShare(){try{if(!(window.Native&&Native.takeShare))return[];const j=Native.takeShare();if(!j)return[];const a=JSON.parse(j),out=[];for(const f of a){const r=await fetch('data:'+(f.mime||'image/jpeg')+';base64,'+f.b64);const b=await r.blob();try{b.name=f.name}catch(e){}out.push(b)}return out}catch(e){return[]}}};
function blobToB64(b){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(b)})}
async function b64ToBlob(b64,mime){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:mime||'application/octet-stream'})}
const haptic=ms=>{if(S.set&&S.set.haptic)Nat.vibrate(ms==null?10:ms)};

/* ====== sonido ====== */
let AC=null;
function initAudio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function thock(v=1){if(!AC||!S.set||!S.set.sound)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=170+Math.random()*50;
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.7*v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.2);
 const n=AC.createBuffer(1,AC.sampleRate*.04,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g2=AC.createGain();s.buffer=n;bp.type='bandpass';bp.frequency.value=1500+Math.random()*600;bp.Q.value=.8;g2.gain.value=.5*v;s.connect(bp).connect(g2).connect(AC.destination);s.start(t)}

/* ====== imágenes y blobs ====== */
async function decodeImg(file){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){return await new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}}
function scaleTo(src,sw,sh,max,q){const k=Math.min(1,max/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*k)),hh=Math.max(1,Math.round(sh*k)),cv=document.createElement('canvas');cv.width=w;cv.height=hh;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,w,hh);c.imageSmoothingQuality='high';c.drawImage(src,0,0,w,hh);return new Promise(r=>cv.toBlob(b=>r({blob:b,w,h:hh}),'image/jpeg',q))}
async function putImage(file,max=1600){const bm=await decodeImg(file),sw=bm.width||bm.naturalWidth,sh=bm.height||bm.naturalHeight;
 const f=await scaleTo(bm,sw,sh,max,.86),t=await scaleTo(bm,sw,sh,640,.8);if(bm.close)bm.close();
 const id='b'+uid();await DB.put('blobs',id,{type:'img',full:f.blob,thumb:t.blob,w:f.w,h:f.h});return{id,w:f.w,h:f.h}}
const URLS=new Map();
async function urlOf(id,kind='thumb'){if(!id)return '';const key=id+':'+kind;if(URLS.has(key))return URLS.get(key);const r=await DB.get('blobs',id);if(!r)return '';const b=(kind==='thumb'&&r.thumb)?r.thumb:r.full;const u=URL.createObjectURL(b);URLS.set(key,u);return u}
const cachedURL=(id,kind='thumb')=>URLS.get(id+':'+kind)||'';
async function bitmapOf(id,kind='full'){const r=await DB.get('blobs',id);if(!r)return null;try{return await createImageBitmap(kind==='thumb'&&r.thumb?r.thumb:r.full)}catch(e){return null}}

/* ====== toast, diálogos, hojas ====== */
let toastT;
function toast(msg,ms=2400){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
const Sheets=[];
function openSheet(o={}){
 const wrap=h('div',{class:'sheet-wrap'+(Date.now()<(S.guardUntil||0)?' wait':'')}),sc=h('div',{class:'scrim'+(o.noScrim?' none':'')}),sh=h('div',{class:'sheet '+(o.cls||'')});
 const x=h('button',{class:'ib','aria-label':'Cerrar',html:ic('x',20)});
 const body=h('div',{class:'sh-body'});
 const dragEl=h('div',{class:'sheet-drag'},h('div',{class:'grab'}),h('div',{class:'sh-head'},h('h3',null,o.title||''),x));
 sh.append(dragEl,body);wrap.append(sc,sh);
 if(o.body){if(typeof o.body==='string')body.innerHTML=o.body;else body.append(o.body)}
 const api={el:sh,body,wrap,closed:false,
  close(){if(api.closed)return;api.closed=true;sh.classList.remove('in');sc.classList.remove('in');const i=Sheets.indexOf(api);if(i>=0)Sheets.splice(i,1);setTimeout(()=>wrap.remove(),260);o.onClose&&o.onClose()},
  title(t){$('h3',dragEl).textContent=t}};
 const snaps=o.snaps;let si=0;
 const setSnap=i=>{si=i;sh.style.height=Math.round(snaps[i]*100)+'%'};
 if(snaps)setSnap(0);
 let dy0=null,dy=0;
 dragEl.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dy0=e.clientY;dy=0;sh.classList.add('drag');dragEl.setPointerCapture(e.pointerId)});
 dragEl.addEventListener('pointermove',e=>{if(dy0==null)return;dy=e.clientY-dy0;if(dy>0||snaps)sh.style.transform=`translateY(${Math.max(0,dy)}px)`});
 const end=()=>{if(dy0==null)return;sh.classList.remove('drag');sh.style.transform='';
  if(snaps){if(dy<-50&&si<snaps.length-1)setSnap(si+1);else if(dy>70){if(si>0)setSnap(si-1);else api.close()}}else if(dy>90)api.close();dy0=null};
 dragEl.addEventListener('pointerup',end);dragEl.addEventListener('pointercancel',end);
 sc.addEventListener('click',()=>api.close());x.addEventListener('click',()=>api.close());
 $('#overlays').append(wrap);requestAnimationFrame(()=>{sc.classList.add('in');sh.classList.add('in')});
 if(wrap.classList.contains('wait'))setTimeout(()=>wrap.classList.remove('wait'),480);
 Sheets.push(api);return api}
function closeTopSheet(){const s=Sheets[Sheets.length-1];if(s){s.close();return true}return false}
function dialog(title,bodyNode,buttons){return new Promise(res=>{const wrap=h('div',{class:'dlg-wrap'}),d=h('div',{class:'dlg'},h('h4',null,title));if(bodyNode)d.append(bodyNode);
 const acts=h('div',{class:'acts'});let done=false;const fin=v=>{if(done)return;done=true;wrap.classList.remove('in');setTimeout(()=>wrap.remove(),200);res(v)};
 buttons.forEach(b=>acts.append(h('button',{class:'btn sm '+(b.cls||''),onclick:()=>fin(b.val===undefined?null:(typeof b.val==='function'?b.val():b.val))},b.label)));
 d.append(acts);wrap.append(d);wrap.addEventListener('click',e=>{if(e.target===wrap)fin(null)});$('#overlays').append(wrap);requestAnimationFrame(()=>wrap.classList.add('in'));
 wrap._fin=fin;const inp=$('input,textarea',d);if(inp)setTimeout(()=>{inp.focus();inp.select&&inp.select()},120);if(inp)inp.addEventListener('keydown',e=>{if(e.key==='Enter'){const ok=buttons.find(b=>b.cls&&b.cls.includes('pri'));if(ok)fin(typeof ok.val==='function'?ok.val():ok.val)}});
 Dlgs.push(wrap)})}
const Dlgs=[];
function ask(title,value='',ok='Guardar',ph=''){const inp=h('input',{class:'fld',value,placeholder:ph,type:'text'});return dialog(title,inp,[{label:'Cancelar',val:null},{label:ok,cls:'pri',val:()=>inp.value.trim()}])}
function confirmDlg(title,msg,ok='Aceptar',danger=false){return dialog(title,h('p',null,msg),[{label:'Cancelar',val:false},{label:ok,cls:danger?'pri dng':'pri',val:true}]).then(v=>!!v)}
function menu(title,items){const s=openSheet({title});items.filter(Boolean).forEach(it=>{
 s.body.append(h('button',{class:'li-row'+(it.danger?' dng':''),onclick:()=>{s.close();setTimeout(()=>it.run&&it.run(),120)}},h('span',{class:'ico',html:ic(it.icon||'more',20)}),h('span',{class:'tt'},h('b',null,it.label),it.sub?h('small',null,it.sub):null)))});return s}

/* ====== color ====== */
function hex2hsl(hx){let r=parseInt(hx.slice(1,3),16)/255,g=parseInt(hx.slice(3,5),16)/255,b=parseInt(hx.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let hh=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60}return[Math.round(hh),Math.round(s*100),Math.round(l*100)]}
function hsl2hex(hh,s,l){s/=100;l/=100;const k=n=>(n+hh/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));const x=v=>Math.round(v*255).toString(16).padStart(2,'0');return '#'+x(f(0))+x(f(8))+x(f(4))}
function lum(hx){if(!/^#[0-9a-f]{6}$/i.test(hx))return .5;const c=[1,3,5].map(i=>{const v=parseInt(hx.slice(i,i+2),16)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const PRESETS=['#b3261e','#e5483f','#f0a020','#e8c33a','#3fae5a','#2f9e9e','#3b82f6','#4f6bed','#a855f7','#e0549c','#6b4f2a','#2b2b2b'];
function colorPicker(value,onChange,presets=PRESETS,allowNone=false){
 const wrap=h('div'),row=h('div',{class:'row wrap'}),hsl=h('div',{class:'hsl',style:'display:none'});let cur=value||'';
 const paint=()=>{$$('.sw',row).forEach(s=>s.classList.toggle('on',s.hasAttribute('data-c')&&s.dataset.c===cur))};
 const set=v=>{cur=v;paint();onChange(v)};
 if(allowNone)row.append(h('button',{class:'sw none','data-c':'','aria-label':'Ninguno',onclick:()=>set('')}));
 presets.forEach(c=>row.append(h('button',{class:'sw','data-c':c,style:`background:${c}`,'aria-label':c,onclick:()=>set(c)})));
 row.append(h('button',{class:'sw','aria-label':'Color personalizado',style:'background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)',onclick:()=>{hsl.style.display=hsl.style.display==='none'?'flex':'none'}}));
 const base=/^#[0-9a-f]{6}$/i.test(cur)?hex2hsl(cur):[20,60,45];
 const mk=(max,v,cls)=>h('input',{type:'range',min:0,max,value:v,class:cls||''});
 const H=mk(360,base[0],'hue'),Sa=mk(100,base[1]),L=mk(100,base[2]);
 const upd=()=>{const hx=hsl2hex(+H.value,+Sa.value,+L.value);cur=hx;paint();onChange(hx)};
 [H,Sa,L].forEach(i=>i.addEventListener('input',upd));hsl.append(H,Sa,L);wrap.append(row,hsl);paint();return wrap}

/* ====== PDF mínimo (una imagen JPEG) ====== */
async function jpegToPdf(jpegBlob,w,hh){const jpg=new Uint8Array(await jpegBlob.arrayBuffer()),enc=new TextEncoder(),parts=[],offs=[];let off=0;
 const push=u=>{parts.push(u);off+=u.length},s=t=>push(enc.encode(t));
 const pw=Math.round(w*.75),ph=Math.round(hh*.75);
 s('%PDF-1.4\n');offs[1]=off;s('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
 offs[2]=off;s('2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
 offs[3]=off;s(`3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`);
 offs[4]=off;s(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${hh}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`);push(jpg);s('\nendstream\nendobj\n');
 const cs=`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;offs[5]=off;s(`5 0 obj\n<</Length ${cs.length}>>\nstream\n${cs}\nendstream\nendobj\n`);
 const xo=off;s('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)s(String(offs[i]).padStart(10,'0')+' 00000 n \n');s(`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xo}\n%%EOF`);
 return new Blob(parts,{type:'application/pdf'})}
