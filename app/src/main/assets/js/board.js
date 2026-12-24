'use strict';
/* ====== motor del board ====== */
const view=$('#view'),world=$('#world'),sg=$('#sg'),tmpPath=$('#tmp'),miniC=$('#mini');
let B=null,els={},WW=2400,WH=1600,PZ=null,G=null,lastTap=null;
const PT=new Map();
const H_={stack:[],i:-1};
const DEFB={surf:'#b98a5a',tex:'cork',frame:'#5b3a1c',out:'#2a1d10',img:'',surfImg:'',surfDim:20,fit:'cover',outDim:30};
const STYLE_BG={exp:{},noir:{surf:'#262a31',tex:'grid',frame:'#14161a',out:'#0b0b0c'},min:{surf:'#e9ebef',tex:'none',frame:'#c9ced8',out:'#f2f3f6'}};
const STAMPS=['CONFIDENCIAL','SOSPECHOSO','PRUEBA','URGENTE','CASO CERRADO','DESCARTADO','VERIFICAR','CULPABLE'];
const SIZE0={img:220,note:180,text:200,stamp:230,link:230,voice:210};
const itOf=id=>B&&B.items.find(i=>i.id===id);
const typeName={img:'Foto',note:'Nota',text:'Texto',stamp:'Sello',link:'Enlace',voice:'Voz'};

function newBoard(name,style){return{id:'bd'+uid(),name,w:2400,h:1600,created:Date.now(),updated:Date.now(),bg:Object.assign({},DEFB,STYLE_BG[style]||{}),items:[],strings:[],notes:[],
 cats:[{name:'General',color:'#3b82f6'},{name:'Pistas',color:'#f0a020'},{name:'Sospechosos',color:'#e5483f'}],v:null,z:1,snap:0,def:{style:'curve',color:'#c8322b',width:3},cover:''}}

/* ---------- guardado e historial ---------- */
const saveSoon=debounce(()=>{if(!B)return;B.updated=Date.now();DB.put('boards',B.id,B).catch(()=>toast('No se pudo guardar'));coverSoon()},500);
const coverSoon=debounce(()=>{makeCover().catch(()=>{})},5000);
async function makeCover(b=B){if(!b)return;const blob=await renderBoardBlob(b,{maxSide:520,q:.72});if(!blob)return;const old=b.cover,id='c'+uid();await DB.put('blobs',id,{type:'cover',full:blob});b.cover=id;await DB.put('boards',b.id,b);if(old){DB.del('blobs',old);URLS.delete(old+':full')}if(window.onCoverReady)onCoverReady(b)}
const snapStr=()=>JSON.stringify({items:B.items,strings:B.strings,notes:B.notes,cats:B.cats});
function histReset(){H_.stack=[snapStr()];H_.i=0;updUndo()}
function commit(){if(!B)return;const s=snapStr();if(s===H_.stack[H_.i]){return}H_.stack.length=H_.i+1;H_.stack.push(s);if(H_.stack.length>80)H_.stack.shift();H_.i=H_.stack.length-1;updUndo();saveSoon()}
const commitSoon=debounce(commit,650);
function restore(str){const d=JSON.parse(str);B.items=d.items;B.strings=d.strings;B.notes=d.notes;B.cats=d.cats;rebuildItems();select(null);saveSoon();if(window.refreshNotes)refreshNotes()}
function undo(){commitSoon.flush();if(H_.i<=0)return;H_.i--;restore(H_.stack[H_.i]);updUndo()}
function redo(){commitSoon.flush();if(H_.i>=H_.stack.length-1)return;H_.i++;restore(H_.stack[H_.i]);updUndo()}
function updUndo(){$('#bUndo').disabled=H_.i<=0;$('#bRedo').disabled=H_.i>=H_.stack.length-1}

/* ---------- aspecto del tablero ---------- */
function applyBoard(){const cb=B,g=Object.assign({},DEFB,B.bg);WW=B.w;WH=B.h;const ws=world.style;ws.width=WW+'px';ws.height=WH+'px';ws.backgroundColor=g.surf;ws.borderColor=g.frame;
 const lines=lum(g.surf)<.3?'255,255,255':'0,0,0';
 const dots='radial-gradient(rgba(0,0,0,.28) 1px,transparent 1.6px),radial-gradient(rgba(255,255,255,.22) 1px,transparent 1.8px),radial-gradient(rgba(0,0,0,.14) 2px,transparent 3px)';
 const grid=`linear-gradient(rgba(${lines},.12) 1px,transparent 1px),linear-gradient(90deg,rgba(${lines},.12) 1px,transparent 1px)`;
 let bi='none',bs='auto',bp='0 0';
 const su=g.surfImg?cachedURL(g.surfImg,'full'):'';
 if(g.surfImg&&!su){urlOf(g.surfImg,'full').then(()=>{if(B===cb)applyBoard()})}
 if(su){const d=g.surfDim/100;bi=`linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),url("${su}")`;bs=g.fit==='tile'?'auto,420px':'auto,cover';bp='0 0,center'}
 else if(g.tex==='cork'){bi=dots;bs='7px 7px,11px 11px,23px 23px';bp='0 0,3px 5px,9px 4px'}
 else if(g.tex==='grid'){bi=grid;bs='40px 40px';bp='0 0'}
 ws.backgroundImage=bi;ws.backgroundSize=bs;ws.backgroundPosition=bp;ws.backgroundRepeat=su&&g.fit!=='tile'?'no-repeat':'repeat';
 view.style.backgroundColor=g.out;
 const ou=g.img?cachedURL(g.img,'full'):'';
 if(g.img&&!ou)urlOf(g.img,'full').then(()=>{if(B===cb)applyBoard()});
 if(ou){const d=g.outDim/100;view.style.backgroundImage=`linear-gradient(rgba(0,0,0,${d}),rgba(0,0,0,${d})),url("${ou}")`}else view.style.backgroundImage='none';
 B.items.forEach(i=>{i.x=clamp(i.x,0,Math.max(0,WW-i.w));i.y=clamp(i.y,0,Math.max(0,WH-60))})}
function applyView(){const v=B.v;world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;world.style.setProperty('--inv',clamp(1/v.k,.8,3).toFixed(3));miniSoon()}
function initialView(){const r=view.getBoundingClientRect();if(!r.width||!r.height)return;B.v={x:0,y:0,k:1};const v=B.v;
 if(B.items.length){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;B.items.forEach(i=>{x0=Math.min(x0,i.x);y0=Math.min(y0,i.y);x1=Math.max(x1,i.x+i.w);y1=Math.max(y1,i.y+i.w*.9)});
  const bw=x1-x0+320,bh=y1-y0+320;v.k=clamp(Math.min(r.width/bw,r.height/bh),.2,.9);const cx=(x0+x1)/2,cy=(y0+y1)/2;v.x=r.width/2-cx*v.k;v.y=r.height/2-cy*v.k}
 else{v.k=.6;v.x=r.width/2-WW/2*v.k;v.y=r.height/2-WH/2*v.k}applyView();saveSoon()}
function fitView(save=true){const r=view.getBoundingClientRect();if(!r.width||!r.height)return;if(!B.v)B.v={x:0,y:0,k:1};const v=B.v;v.k=Math.min(r.width/(WW+30),r.height/(WH+30));v.x=(r.width-WW*v.k)/2;v.y=(r.height-WH*v.k)/2;applyView();if(save)saveSoon()}
const toWorld=e=>{const r=view.getBoundingClientRect(),v=B.v;return{x:(e.clientX-r.left-v.x)/v.k,y:(e.clientY-r.top-v.y)/v.k}};
const centerW=()=>{const r=view.getBoundingClientRect();return toWorld({clientX:r.left+r.width/2,clientY:r.top+r.height/2})};
function zoomAt(cx,cy,f){const r=view.getBoundingClientRect(),v=B.v,k0=v.k,k=clamp(k0*f,.05,3),mx=cx-r.left,my=cy-r.top;v.x=mx-(mx-v.x)*k/k0;v.y=my-(my-v.y)*k/k0;v.k=k;applyView();saveSoon()}
function flyTo(it,k,anim=true){const e=els[it.id];if(!e)return;const r=view.getBoundingClientRect(),v=B.v,hh=e.offsetHeight||100,cx=it.x+it.w/2,cy=it.y+hh/2,kk=k||clamp(Math.min(r.width,r.height)*.62/Math.max(it.w,hh),.2,2.2);
 v.k=kk;v.x=r.width/2-cx*kk;v.y=r.height/2-cy*kk;if(anim){world.style.transition='transform .6s cubic-bezier(.3,.7,.3,1)';setTimeout(()=>{world.style.transition=''},650)}applyView();saveSoon()}

/* ---------- elementos ---------- */
function itemHTML(it){const pin='<div class="pin" data-pin="1"></div>';let c='';
 switch(it.type){
  case 'img':c=`<div class="card img">${pin}<img draggable="false" alt=""><div class="cap"></div></div>`;break;
  case 'note':c=`<div class="card note">${pin}<b></b><p></p></div>`;break;
  case 'text':c=`<div class="card text">${pin}<span></span></div>`;break;
  case 'stamp':c=`<div class="card stamp"><span></span></div>`;break;
  case 'link':c=`<div class="card link">${pin}<span class="li" data-open="1">${ic('link',16)}</span><b></b><small></small></div>`;break;
  case 'voice':{let bars='',s=0;for(let i=0;i<it.id.length;i++)s=(s*31+it.id.charCodeAt(i))>>>0;for(let i=0;i<26;i++){s=(s*1103515245+12345)>>>0;bars+=`<i style="height:${20+(s>>>16)%80}%"></i>`}
   c=`<div class="card voice">${pin}<div class="vr"><span class="vp" data-play="1">${ic('play',20)}</span><div class="vw">${bars}</div><span class="vt"></span></div><b></b></div>`;break}}
 return c+'<i class="hd rs" data-h="rs"></i><i class="hd ro" data-h="ro"></i><span class="tagdot" style="display:none"></span><span class="lkb" style="display:none">'+ic('lock',12)+'</span><span class="dateb" style="display:none"></span>'}
function mkItem(it,anim){const e=document.createElement('div');e.className='it'+(it.type==='stamp'?' stampit':'');e.dataset.id=it.id;e.innerHTML=itemHTML(it);
 const im=e.querySelector('img');if(im)im.addEventListener('load',()=>renderStrings());
 world.insertBefore(e,$('#sv'));els[it.id]=e;paintItem(it);if(anim)settle(e)}
function paintItem(it){const e=els[it.id];if(!e)return;const c=e.firstElementChild,dimmed=itemDim(it);
 Object.assign(e.style,{left:it.x+'px',top:it.y+'px',width:it.w+'px',zIndex:it.z||1,transform:'rotate('+it.rot+'deg)'});
 e.classList.toggle('sel',!!S.sel&&S.sel.t==='it'&&S.sel.id===it.id);e.classList.toggle('lockd',!!it.locked);e.classList.toggle('dim',dimmed);e.classList.toggle('thr',S.thread===it.id);
 const nm=it.name||'';
 switch(it.type){
  case 'img':{const im=c.querySelector('img');if(im.dataset.b!==it.blob){im.dataset.b=it.blob;const u=cachedURL(it.blob);if(u)im.src=u;else urlOf(it.blob).then(u=>{if(im.dataset.b===it.blob)im.src=u})}im.style.transform=it.flip?'scaleX(-1)':'';const cp=c.querySelector('.cap');cp.textContent=nm;cp.style.fontSize=(it.fs||13)+'px';break}
  case 'note':{c.style.background=it.color||'#f7e27a';c.style.minHeight=it.w*.85+'px';const b=c.querySelector('b'),p=c.querySelector('p');b.textContent=nm;b.style.display=nm?'block':'none';p.textContent=it.note||'';b.style.fontSize=(it.fs||15)+'px';p.style.fontSize=(it.ns||13)+'px';break}
  case 'text':{const s=c.querySelector('span');s.textContent=nm||'…';c.style.fontSize=(it.fs||18)+'px';break}
  case 'stamp':{c.style.color=it.color||'#b3261e';c.style.fontSize=(it.fs||26)+'px';c.querySelector('span').textContent=nm||'SELLO';break}
  case 'link':{c.querySelector('b').textContent=nm||hostOf(it.url)||'Enlace';c.querySelector('small').textContent=hostOf(it.url);c.querySelector('b').style.fontSize=(it.fs||14)+'px';break}
  case 'voice':{c.querySelector('.vt').textContent=fmtDur(it.dur);const b=c.querySelector('b');b.textContent=nm;b.style.display=nm?'block':'none';b.style.fontSize=(it.fs||13)+'px';break}}
 const td=e.querySelector('.tagdot');td.style.display=it.tag?'block':'none';if(it.tag)td.style.setProperty('--tg',it.tag);
 e.querySelector('.lkb').style.display=it.locked?'flex':'none';
 const db=e.querySelector('.dateb');db.style.display=it.date?'block':'none';db.textContent=it.date?fmtDate(it.date).slice(0,5):''}
const hostOf=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u||''}};
const fmtDur=s=>{s=Math.round(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function rebuildItems(){$$('.it',world).forEach(x=>x.remove());els={};B.items.forEach(i=>mkItem(i,false));renderStrings();updateCtx()}
function settle(el){const c=el.firstElementChild;c.classList.remove('drop');void c.offsetWidth;c.classList.add('drop');setTimeout(()=>{thock();haptic(12)},170)}
function pinOf(it){const e=els[it.id],w=e.offsetWidth,hh=e.offsetHeight,r=it.rot*Math.PI/180,dy=-hh/2+4;return{x:it.x+w/2-dy*Math.sin(r),y:it.y+hh/2+dy*Math.cos(r)}}
const curve=(a,c)=>{const m={x:(a.x+c.x)/2,y:(a.y+c.y)/2+Math.min(80,Math.hypot(a.x-c.x,a.y-c.y)*.16)};return{d:`M${a.x} ${a.y}Q${m.x} ${m.y} ${c.x} ${c.y}`,x:.25*a.x+.5*m.x+.25*c.x,y:.25*a.y+.5*m.y+.25*c.y,m}};
function strPath(s,a,c){const st=s.style||'curve';if(st==='line'||st==='arrow')return{d:`M${a.x} ${a.y}L${c.x} ${c.y}`,x:(a.x+c.x)/2,y:(a.y+c.y)/2};return curve(a,c)}
function matchItem(it){if(!it)return false;if(S.qTag&&it.tag!==S.qTag)return false;if(S.q&&!((it.name||'')+' '+(it.note||'')+' '+(it.url||'')).toLowerCase().includes(S.q.toLowerCase()))return false;return true}
const filtering=()=>!!(S.q||S.qTag);
function itemDim(it){if(filtering()&&!matchItem(it))return true;if(S.focus&&S.sel&&S.sel.t==='it'){const id=S.sel.id;if(it.id===id)return false;return !B.strings.some(s=>(s.a===id&&s.b===it.id)||(s.b===id&&s.a===it.id))}return false}
function stringDim(s){if(filtering()&&!(matchItem(itOf(s.a))||matchItem(itOf(s.b))))return true;if(S.focus&&S.sel&&S.sel.t==='it')return s.a!==S.sel.id&&s.b!==S.sel.id;return false}
function renderStrings(){if(!B)return;B.strings=B.strings.filter(s=>itOf(s.a)&&itOf(s.b));let out='';
 for(const s of B.strings){if(!els[s.a]||!els[s.b])continue;const pa=pinOf(itOf(s.a)),pb=pinOf(itOf(s.b)),p=strPath(s,pa,pb),on=S.sel&&S.sel.t==='st'&&S.sel.id===s.id,w=s.width||3,col=s.color||'#c8322b',dotted=s.style==='dotted';
  const dash=dotted?`stroke-dasharray="0.1 ${w*2.6}"`:'',sw=dotted?w+1.5:w;
  let arrow='';if(s.style==='arrow'){const ang=Math.atan2(pb.y-pa.y,pb.x-pa.x),L=12+w*2.5,bx=pb.x-Math.cos(ang)*4,by=pb.y-Math.sin(ang)*4;
   arrow=`<path d="M${bx} ${by}L${bx-Math.cos(ang-.45)*L} ${by-Math.sin(ang-.45)*L}L${bx-Math.cos(ang+.45)*L} ${by-Math.sin(ang+.45)*L}Z" fill="${col}"/>`}
  out+=`<g opacity="${stringDim(s)?.15:1}"><path d="${p.d}" fill="none" stroke="#000" opacity=".28" stroke-width="${sw+1}" stroke-linecap="round" ${dash} transform="translate(2 5)"/><path d="${p.d}" fill="none" stroke="${col}" stroke-width="${on?sw+2:sw}" stroke-linecap="round" ${dash}${on?' style="filter:drop-shadow(0 0 4px #ffd24a)"':''}/>${arrow}<path class="hit" data-sid="${s.id}" d="${p.d}"/>${s.label?`<text class="lb" x="${p.x}" y="${p.y+4}">${esc(s.label)}</text>`:''}</g>`}
 sg.innerHTML=out}
function refreshAll(){if(!B)return;B.items.forEach(paintItem);renderStrings();updatePill()}

/* ---------- selección y barra contextual ---------- */
function select(s){S.sel=s;refreshAll();updateCtx();miniSoon()}
function updateCtx(){const c=$('#ctx'),s=S.sel;if(!s||present.on){c.classList.remove('on');return}
 let b;if(s.t==='it'){const it=itOf(s.id);if(!it){c.classList.remove('on');return}b=[['edit','pen','Editar'],['thread','thread','Conectar con hilo'],['dup','copy','Duplicar'],['lock',it.locked?'unlock':'lock',it.locked?'Desbloquear':'Bloquear'],['del','trash','Borrar'],['more','more','Más']]}
 else b=[['editstr','pen','Editar hilo'],['delstr','trash','Borrar hilo']];
 c.innerHTML=b.map(x=>`<button class="ib" data-a="${x[0]}" aria-label="${x[2]}">${ic(x[1],22)}</button>`).join('');c.classList.add('on')}
$('#ctx').addEventListener('click',e=>{const b=e.target.closest('button');if(b)ctxAction(b.dataset.a)});
function ctxAction(a){const s=S.sel;if(!s)return;const it=s.t==='it'?itOf(s.id):null;
 switch(a){
  case 'edit':openItemEditor(it);break;
  case 'editstr':openStringEditor(B.strings.find(x=>x.id===s.id));break;
  case 'thread':startThread(it);break;
  case 'dup':duplicateItem(it);break;
  case 'lock':it.locked=!it.locked;paintItem(it);updateCtx();commit();haptic(15);toast(it.locked?'Bloqueado: no se puede mover':'Desbloqueado');break;
  case 'del':deleteItem(it.id);break;
  case 'delstr':B.strings=B.strings.filter(x=>x.id!==s.id);select(null);commit();break;
  case 'more':itemMore(it);break}}
function deleteItem(id){B.items=B.items.filter(i=>i.id!==id);B.strings=B.strings.filter(s=>s.a!==id&&s.b!==id);if(els[id]){els[id].remove();delete els[id]}select(null);commit();haptic(20)}
function duplicateItem(it){const c=JSON.parse(JSON.stringify(it));c.id=uid();c.x=clamp(it.x+34,0,WW-it.w);c.y=it.y+34;c.z=++B.z;c.locked=false;B.items.push(c);mkItem(c,true);select({t:'it',id:c.id});commit()}
function bringFront(it){it.z=++B.z;paintItem(it);commit()}
function sendBack(it){const mn=Math.min(...B.items.map(i=>i.z||1));it.z=mn-1;paintItem(it);commit()}

/* ---------- añadir elementos ---------- */
function spawn(){const c=centerW();return{x:c.x+(Math.random()*120-60),y:c.y+(Math.random()*120-60)}}
function addItem(o,anim=true){const doSel=o.select!==false;delete o.select;const w=o.w||SIZE0[o.type]||200,p=o.at||spawn();delete o.at;
 const it=Object.assign({rot:Math.round((Math.random()*8-4)*10)/10,name:'',note:'',w},o,{id:uid(),z:++B.z});it.x=clamp(o.x!=null?o.x:p.x-w/2,0,Math.max(0,WW-w));it.y=clamp(o.y!=null?o.y:p.y-70,0,Math.max(0,WH-60));
 B.items.push(it);mkItem(it,anim);if(doSel)select({t:'it',id:it.id});commit();return it}
async function addPhotos(files,at){let n=0;for(const f of files){if(!f||!(f.type||'').startsWith('image/'))continue;try{const r=await putImage(f);const p=at?{x:at.x+n*34,y:at.y+n*34}:spawn();n++;addItem({type:'img',blob:r.id,iw:r.w,ih:r.h,name:'',at:p})}catch(e){console.error(e);toast('No se pudo importar una imagen')}}return n}
const addNote=(o={})=>addItem(Object.assign({type:'note',color:'#f7e27a',name:'Nota',note:''},o));
const addText=(txt='Etiqueta')=>addItem({type:'text',name:txt});
const addStamp=(txt,color)=>addItem({type:'stamp',name:txt,color:color||'#b3261e',w:240});
const addLink=(url,title)=>addItem({type:'link',url,name:title||''});

/* ---------- hilos ---------- */
function startThread(it){if(!it)return;S.threadMode=true;S.thread=it.id;$('#fThread').classList.add('on');showHint('Toca el elemento con el que quieres unirlo');refreshAll()}
function endThread(){S.threadMode=false;S.thread=null;$('#fThread').classList.remove('on');showHint('');if(B)refreshAll()}
function toggleThread(){if(S.threadMode){endThread();return}S.threadMode=true;S.thread=null;$('#fThread').classList.add('on');showHint('Modo hilo: toca un elemento y luego otro');select(null)}
let hintT;function showHint(t,ms=0){const e=$('#hint');if(!t){e.classList.remove('on');return}e.textContent=t;e.classList.add('on');clearTimeout(hintT);if(ms)hintT=setTimeout(()=>e.classList.remove('on'),ms)}
function makeString(a,b){if(a===b)return null;if(B.strings.some(s=>(s.a===a&&s.b===b)||(s.a===b&&s.b===a))){toast('Ya están unidos por un hilo');return null}
 const d=B.def||{},s={id:uid(),a,b,label:'',color:d.color||'#c8322b',style:d.style||'curve',width:d.width||3};B.strings.push(s);thock(.6);haptic(25);select({t:'st',id:s.id});commit();return s}

/* ---------- gestos ---------- */
view.addEventListener('pointerdown',e=>{if(!B)return;if(e.pointerType==='mouse'&&e.button!==0)return;initAudio();try{view.setPointerCapture(e.pointerId)}catch(_){}
 PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PT.size===2){cancelSingle();startPinch();return}
 if(PT.size>2)return;
 const t=e.target,el=t.closest&&t.closest('.it'),it=el?itOf(el.dataset.id):null;
 G={sx:e.clientX,sy:e.clientY,moved:false,it,target:t,mode:'pan'};
 if(t.dataset&&t.dataset.sid){G.mode='string';G.sid=t.dataset.sid}
 else if(it&&t.dataset.h&&!it.locked){G.mode='handle';G.kind=t.dataset.h;const hh=el.offsetHeight;G.cx=it.x+el.offsetWidth/2;G.cy=it.y+hh/2;G.ratio=hh/el.offsetWidth}
 else if(it&&t.dataset.pin&&it.type!=='stamp'){G.mode='pin';G.pa=pinOf(it);G.moved=true}
 else if(it){G.mode=it.locked?'tap':'drag';G.ox=it.x;G.oy=it.y}
 else{G.mode='pan';G.vx=B.v.x;G.vy=B.v.y}
 if(G.it&&(G.mode==='drag'||G.mode==='tap')){G.lp=setTimeout(()=>{if(G&&!G.moved){G.long=true;S.guardUntil=Date.now()+900;haptic(22);select({t:'it',id:G.it.id});openItemEditor(G.it)}},520)}});
view.addEventListener('pointermove',e=>{const p=PT.get(e.pointerId);if(!p||!B)return;p.x=e.clientX;p.y=e.clientY;
 if(PZ&&PT.size===2){doPinch();return}
 if(!G)return;const dx=e.clientX-G.sx,dy=e.clientY-G.sy;
 if(!G.moved&&Math.hypot(dx,dy)>9){G.moved=true;clearTimeout(G.lp);if(G.mode==='tap'){G.mode='pan';G.vx=B.v.x;G.vy=B.v.y}}
 if(!G.moved&&G.mode!=='handle')return;
 const v=B.v;
 switch(G.mode){
  case 'pan':v.x=G.vx+dx;v.y=G.vy+dy;applyView();break;
  case 'drag':{const it=G.it;if(!G.lifted){G.lifted=true;els[it.id].classList.add('lift');if(!(S.sel&&S.sel.t==='it'&&S.sel.id===it.id))select({t:'it',id:it.id});it.z=++B.z;paintItem(it);haptic(8)}
   let x=G.ox+dx/v.k,y=G.oy+dy/v.k;if(B.snap){x=Math.round(x/B.snap)*B.snap;y=Math.round(y/B.snap)*B.snap}
   it.x=clamp(x,0,WW-it.w);it.y=clamp(y,0,WH-60);paintItem(it);renderStrings();miniSoon();break}
  case 'handle':{const it=G.it,el=els[it.id],p=toWorld(e);
   if(G.kind==='rs'){it.w=Math.round(clamp(2*Math.hypot(p.x-G.cx,p.y-G.cy)/Math.sqrt(1+G.ratio*G.ratio),60,900));it.x=G.cx-it.w/2;paintItem(it);it.y=G.cy-el.offsetHeight/2;paintItem(it)}
   else{let a=Math.atan2(p.y-G.cy,p.x-G.cx)*180/Math.PI+90;if(a>180)a-=360;const sn=Math.round(a/15)*15;if(Math.abs(a-sn)<3.5)a=sn;it.rot=Math.round(a*10)/10;paintItem(it)}
   G.moved=true;renderStrings();break}
  case 'pin':tmpPath.setAttribute('d',curve(G.pa,toWorld(e)).d);tmpPath.setAttribute('stroke',(B.def&&B.def.color)||'#c8322b');break}});
function upHandler(e,cancel){const had=PT.delete(e.pointerId);if(!had)return;
 if(PZ){if(PT.size<2){PZ=null;G=null;saveSoon()}return}
 if(!G)return;clearTimeout(G.lp);const g=G;G=null;if(cancel){if(g.lifted)els[g.it.id].classList.remove('lift');tmpPath.setAttribute('d','');return}
 if(g.long)return;
 switch(g.mode){
  case 'pan':if(!g.moved){if(S.threadMode&&S.thread){}else select(null)}else saveSoon();break;
  case 'string':select({t:'st',id:g.sid});haptic(8);break;
  case 'drag':case 'tap':if(g.lifted){els[g.it.id].classList.remove('lift');settle(els[g.it.id]);commit()}else tapItem(g.it,g.target);break;
  case 'handle':settle(els[g.it.id]);commit();break;
  case 'pin':{tmpPath.setAttribute('d','');const tg=document.elementFromPoint(e.clientX,e.clientY),te=tg&&tg.closest&&tg.closest('.it');if(te&&te.dataset.id!==g.it.id){const tt=itOf(te.dataset.id);if(tt&&tt.type!=='stamp')makeString(g.it.id,te.dataset.id)}break}}}
view.addEventListener('pointerup',e=>upHandler(e,false));
view.addEventListener('pointercancel',e=>upHandler(e,true));
function cancelSingle(){if(!G)return;clearTimeout(G.lp);if(G.lifted)els[G.it.id].classList.remove('lift');tmpPath.setAttribute('d','');G=null}
function startPinch(){const [a,b]=[...PT.values()];PZ={d0:Math.hypot(a.x-b.x,a.y-b.y)||1,mx0:(a.x+b.x)/2,my0:(a.y+b.y)/2,v0:{x:B.v.x,y:B.v.y,k:B.v.k}}}
function doPinch(){const [a,b]=[...PT.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=view.getBoundingClientRect(),z=PZ.v0,k=clamp(z.k*d/PZ.d0,.05,3),px=(PZ.mx0-r.left-z.x)/z.k,py=(PZ.my0-r.top-z.y)/z.k;B.v.k=k;B.v.x=mx-r.left-px*k;B.v.y=my-r.top-py*k;applyView()}
view.addEventListener('wheel',e=>{if(!B)return;e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.12:1/1.12)},{passive:false});
function tapItem(it,target){const now=performance.now();
 if(target&&target.closest){if(target.closest('[data-play]')&&it.type==='voice'){select({t:'it',id:it.id});playVoice(it);return}if(target.closest('[data-open]')&&it.type==='link'&&it.url){Nat.openUrl(it.url);return}}
 if(S.threadMode){if(!S.thread){if(it.type==='stamp'){toast('Los sellos no se unen con hilos');return}S.thread=it.id;showHint('Ahora toca el segundo elemento');haptic(10);refreshAll();return}
  const s=makeString(S.thread,it.id);if(s)endThread();return}
 if(lastTap&&lastTap.id===it.id&&now-lastTap.t<330){lastTap=null;quickRename(it);return}
 lastTap={id:it.id,t:now};select({t:'it',id:it.id});haptic(6)}
async function quickRename(it){const v=await ask(it.type==='text'||it.type==='stamp'?'Texto':'Nombre',it.name||'','Guardar');if(v==null)return;it.name=v;paintItem(it);renderStrings();commit()}

/* ---------- voz ---------- */
let curAudio=null,curAudioId=null;
function setPlaying(id,on){const e=els[id];if(!e)return;const c=e.querySelector('.card.voice');if(!c)return;c.classList.toggle('playing',on);const vp=c.querySelector('.vp');if(vp)vp.innerHTML=ic(on?'pause':'play',20)}
function stopAudio(){if(curAudio){try{curAudio.pause()}catch(e){}setPlaying(curAudioId,false);curAudio=null;curAudioId=null}}
async function playVoice(it){if(curAudio&&curAudioId===it.id){stopAudio();return}stopAudio();const u=await urlOf(it.blob,'full');if(!u){toast('Audio no encontrado');return}
 const a=new Audio(u);curAudio=a;curAudioId=it.id;a.onended=()=>{setPlaying(it.id,false);curAudio=null;curAudioId=null};a.play().then(()=>setPlaying(it.id,true)).catch(()=>{toast('No se pudo reproducir');curAudio=null})}

/* ---------- minimapa ---------- */
let miniQ=false;const miniSoon=()=>{if(miniQ||!B)return;miniQ=true;requestAnimationFrame(()=>{miniQ=false;drawMini()})};
function drawMini(){if(!B||!S.mini||S.screen!=='board'){miniC.style.display='none';return}const Wd=124,Hh=Math.max(40,Math.round(Wd*WH/WW));miniC.style.display='block';if(miniC.width!==Wd*2){miniC.width=Wd*2;miniC.height=Hh*2;miniC.style.width=Wd+'px';miniC.style.height=Hh+'px'}
 const c=miniC.getContext('2d'),k=miniC.width/WW;c.clearRect(0,0,miniC.width,miniC.height);c.fillStyle=(B.bg&&B.bg.surf)||'#b98a5a';c.globalAlpha=.9;c.fillRect(0,0,miniC.width,miniC.height);c.globalAlpha=1;
 B.items.forEach(it=>{const e=els[it.id],hh=(e&&e.offsetHeight)||60;c.fillStyle=it.type==='note'?(it.color||'#f7e27a'):it.type==='stamp'?'#b3261e':'#f3eee2';c.fillRect(it.x*k,it.y*k,Math.max(3,it.w*k),Math.max(3,hh*k))});
 const r=view.getBoundingClientRect(),v=B.v;c.strokeStyle='#ffd24a';c.lineWidth=3;c.strokeRect(-v.x/v.k*k,-v.y/v.k*k,r.width/v.k*k,r.height/v.k*k)}
miniC.addEventListener('pointerdown',e=>{const rc=miniC.getBoundingClientRect(),wx=(e.clientX-rc.left)/rc.width*WW,wy=(e.clientY-rc.top)/rc.height*WH,r=view.getBoundingClientRect(),v=B.v;v.x=r.width/2-wx*v.k;v.y=r.height/2-wy*v.k;applyView();saveSoon()});

/* ---------- presentación ---------- */
const present={on:false,list:[],i:0};
function startPresent(){const l=B.items.filter(i=>i.type!=='stamp').slice();if(!l.length){toast('No hay elementos que presentar');return}
 l.sort((a,b)=>(a.date?0:1)-(b.date?0:1)||(a.date||'').localeCompare(b.date||'')||(a.z||0)-(b.z||0));present.list=l;present.i=0;present.on=true;select(null);$('#present').classList.add('on');showPresent()}
function showPresent(){const it=present.list[present.i];if(!it)return;flyTo(it);$('#pName').textContent=it.name||typeName[it.type];$('#pCount').textContent=`${present.i+1} / ${present.list.length}`+(it.date?' · '+fmtDate(it.date):'')}
function stepPresent(d){present.i=clamp(present.i+d,0,present.list.length-1);showPresent()}
function endPresent(){present.on=false;$('#present').classList.remove('on');fitView()}

/* ---------- búsqueda / filtro ---------- */
function updatePill(){const p=$('#pill');if(!filtering()){p.classList.remove('on');return}const parts=[];if(S.q)parts.push('«'+S.q+'»');if(S.qTag)parts.push('etiqueta');const n=B.items.filter(matchItem).length;$('#pillT').textContent=parts.join(' + ')+' · '+n;p.classList.add('on')}

/* ---------- render a canvas (exportar, portadas) ---------- */
function wrapLines(c,text,maxW){const out=[];String(text||'').split('\n').forEach(par=>{if(!par){out.push('');return}let line='';for(const w of par.split(' ')){const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t}out.push(line)});return out}
const FT=(px,w)=>`${w||400} ${px}px SpecialElite,"Courier New",monospace`;
function measureItem(c,it){const w=it.w;let hh=60,L1=[],L2=[];
 switch(it.type){
  case 'img':{const fs=it.fs||13;c.font=FT(fs);L1=wrapLines(c,it.name,w-24);const ih=(w-20)*((it.ih||3)/(it.iw||4));hh=10+ih+Math.max(32,L1.length*fs*1.25+14);return{h:hh,L1,ih,fs}}
  case 'note':{const fs=it.fs||15,ns=it.ns||13;c.font=FT(fs);L1=it.name?wrapLines(c,it.name,w-24):[];c.font=FT(ns);L2=wrapLines(c,it.note,w-24);hh=Math.max(w*.85,32+L1.length*fs*1.25+(L1.length?4:0)+L2.length*ns*1.3);return{h:hh,L1,L2,fs,ns}}
  case 'text':{const fs=it.fs||18;c.font=FT(fs);L1=wrapLines(c,it.name||'…',w-28);return{h:20+L1.length*fs*1.25,L1,fs}}
  case 'stamp':{const fs=it.fs||26;c.font=FT(fs);L1=wrapLines(c,(it.name||'SELLO').toUpperCase(),w-fs*1.3);return{h:L1.length*fs+fs*.85,L1,fs}}
  case 'link':{const fs=it.fs||14;c.font=FT(fs);L1=wrapLines(c,it.name||hostOf(it.url)||'Enlace',w-64);return{h:Math.max(56,24+L1.length*fs*1.25+18),L1,fs}}
  case 'voice':{const fs=it.fs||13;c.font=FT(fs);L1=it.name?wrapLines(c,it.name,w-24):[];return{h:20+40+(L1.length?6+L1.length*fs*1.25:0)+(L1.length?0:0),L1,fs}}}
 return{h:hh,L1,L2}}
function drawTexture(c,g,w,hh){const lines=lum(g.surf)<.3?'255,255,255':'0,0,0';
 if(g.tex==='cork'){let s=7;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;for(let i=0;i<w*hh/420;i++){const x=rnd()*w,y=rnd()*hh,light=rnd()>.55;c.fillStyle=light?'rgba(255,235,190,.3)':'rgba(70,38,12,.34)';c.fillRect(x,y,1.6+rnd()*1.4,1.6+rnd()*1.4)}}
 else if(g.tex==='grid'){c.strokeStyle=`rgba(${lines},.12)`;c.lineWidth=1;c.beginPath();for(let x=0;x<w;x+=40){c.moveTo(x,0);c.lineTo(x,hh)}for(let y=0;y<hh;y+=40){c.moveTo(0,y);c.lineTo(w,y)}c.stroke()}}
async function renderBoardCanvas(b,{maxSide=1600}={}){try{await document.fonts.load('16px SpecialElite')}catch(e){}
 const g=Object.assign({},DEFB,b.bg),k=Math.min(1,maxSide/Math.max(b.w,b.h)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(b.w*k));cv.height=Math.max(1,Math.round(b.h*k));const c=cv.getContext('2d');c.scale(k,k);
 c.fillStyle=g.frame;c.fillRect(0,0,b.w,b.h);c.save();c.beginPath();c.rect(14,14,b.w-28,b.h-28);c.clip();c.fillStyle=g.surf;c.fillRect(0,0,b.w,b.h);
 if(g.surfImg){const bm=await bitmapOf(g.surfImg,'full');if(bm){if(g.fit==='tile'){const tw=420,th=tw*bm.height/bm.width;for(let y=0;y<b.h;y+=th)for(let x=0;x<b.w;x+=tw)c.drawImage(bm,x,y,tw,th)}else{const s=Math.max(b.w/bm.width,b.h/bm.height);c.drawImage(bm,(b.w-bm.width*s)/2,(b.h-bm.height*s)/2,bm.width*s,bm.height*s)}}c.fillStyle=`rgba(0,0,0,${g.surfDim/100})`;c.fillRect(0,0,b.w,b.h)}
 else drawTexture(c,g,b.w,b.h);
 c.restore();
 const items=b.items.slice().sort((x,y)=>(x.z||0)-(y.z||0)),pins={};
 for(const it of items){const m=measureItem(c,it);c.save();c.translate(it.x+it.w/2,it.y+m.h/2);c.rotate(it.rot*Math.PI/180);c.translate(-it.w/2,-m.h/2);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=9;c.shadowOffsetX=2;c.shadowOffsetY=5;
  await drawItemBody(c,it,m);c.restore();const r=it.rot*Math.PI/180,dy=-m.h/2+4;pins[it.id]={x:it.x+it.w/2-dy*Math.sin(r),y:it.y+m.h/2+dy*Math.cos(r)};
  if(it.type!=='stamp'){c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=5;c.shadowOffsetY=4;const gr=c.createRadialGradient(pins[it.id].x-2.5,pins[it.id].y-2.5,1,pins[it.id].x,pins[it.id].y,8);gr.addColorStop(0,'#ff9a8d');gr.addColorStop(.55,'#c8322b');gr.addColorStop(1,'#6e120d');c.fillStyle=gr;c.beginPath();c.arc(pins[it.id].x,pins[it.id].y,8,0,7);c.fill();c.restore()}
  if(it.tag){c.fillStyle=it.tag;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(it.x+2,it.y+2,9,0,7);c.fill();c.stroke()}}
 for(const s of b.strings){const pa=pins[s.a],pb=pins[s.b];if(!pa||!pb)continue;const st=s.style||'curve',w=s.width||3,col=s.color||'#c8322b';let mx=(pa.x+pb.x)/2,my=(pa.y+pb.y)/2;const straight=st==='line'||st==='arrow';if(!straight)my+=Math.min(80,Math.hypot(pa.x-pb.x,pa.y-pb.y)*.16);
  const path=()=>{c.beginPath();c.moveTo(pa.x,pa.y);if(straight)c.lineTo(pb.x,pb.y);else c.quadraticCurveTo(mx,my,pb.x,pb.y)};
  c.lineCap='round';c.save();c.translate(2,5);c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=w+1;if(st==='dotted')c.setLineDash([.1,w*2.6]);path();c.stroke();c.restore();
  c.strokeStyle=col;c.lineWidth=st==='dotted'?w+1.5:w;c.setLineDash(st==='dotted'?[.1,w*2.6]:[]);path();c.stroke();c.setLineDash([]);
  if(st==='arrow'){const ang=Math.atan2(pb.y-pa.y,pb.x-pa.x),L=12+w*2.5;c.fillStyle=col;c.beginPath();c.moveTo(pb.x-Math.cos(ang)*4,pb.y-Math.sin(ang)*4);c.lineTo(pb.x-Math.cos(ang)*4-Math.cos(ang-.45)*L,pb.y-Math.sin(ang)*4-Math.sin(ang-.45)*L);c.lineTo(pb.x-Math.cos(ang)*4-Math.cos(ang+.45)*L,pb.y-Math.sin(ang)*4-Math.sin(ang+.45)*L);c.closePath();c.fill()}
  if(s.label){const lx=.25*pa.x+.5*mx+.25*pb.x,ly=.25*pa.y+.5*my+.25*pb.y;c.font=FT(14);c.textAlign='center';c.lineWidth=4;c.strokeStyle='#3a0d0a';c.lineJoin='round';c.strokeText(s.label,lx,ly+4);c.fillStyle='#fff';c.fillText(s.label,lx,ly+4);c.textAlign='left'}}
 return cv}
async function drawItemBody(c,it,m){const w=it.w,hh=m.h;
 const lines=(arr,x,y,lh,align)=>{c.textAlign=align||'left';arr.forEach((l,i)=>c.fillText(l,x,y+i*lh));c.textAlign='left'};
 c.textBaseline='top';
 switch(it.type){
  case 'img':{c.fillStyle='#f3eee2';c.fillRect(0,0,w,hh);c.shadowColor='transparent';const bm=await bitmapOf(it.blob,'thumb');if(bm){c.save();if(it.flip){c.translate(w,0);c.scale(-1,1)}c.drawImage(bm,10,10,w-20,m.ih);c.restore()}c.fillStyle='#222';c.font=FT(m.fs);lines(m.L1,w/2,10+m.ih+7,m.fs*1.25,'center');break}
  case 'note':{c.fillStyle=it.color||'#f7e27a';c.fillRect(0,0,w,hh);c.shadowColor='transparent';c.fillStyle='#2b2208';let y=20;if(m.L1.length){c.font=FT(m.fs);lines(m.L1,12,y,m.fs*1.25);y+=m.L1.length*m.fs*1.25+4}c.font=FT(m.ns);lines(m.L2,12,y,m.ns*1.3);break}
  case 'text':{c.fillStyle='#f2ead3';c.fillRect(0,0,w,hh);c.shadowColor='transparent';c.fillStyle='#2a2418';c.font=FT(m.fs);lines(m.L1,w/2,10,m.fs*1.25,'center');break}
  case 'stamp':{c.shadowColor='transparent';c.globalAlpha=.88;c.strokeStyle=c.fillStyle=it.color||'#b3261e';c.lineWidth=m.fs*.12;c.strokeRect(m.fs*.06,m.fs*.06,w-m.fs*.12,hh-m.fs*.12);c.font=FT(m.fs);lines(m.L1,w/2,m.fs*.42,m.fs,'center');c.globalAlpha=1;break}
  case 'link':{c.fillStyle='#f3eee2';c.fillRect(0,0,w,hh);c.shadowColor='transparent';c.fillStyle='#2b5fd9';c.fillRect(12,12,30,30);c.fillStyle='#222';c.font=FT(m.fs);lines(m.L1,52,12,m.fs*1.25);c.fillStyle='#2b5fd9';c.font='12px sans-serif';c.fillText(hostOf(it.url),52,12+m.L1.length*m.fs*1.25+3);break}
  case 'voice':{c.fillStyle='#2a2622';c.beginPath();c.roundRect?c.roundRect(0,0,w,hh,12):c.rect(0,0,w,hh);c.fill();c.shadowColor='transparent';c.fillStyle='#c8322b';c.beginPath();c.arc(32,30,20,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(27,22);c.lineTo(40,30);c.lineTo(27,38);c.fill();c.fillStyle='#9a8f80';for(let i=0;i<22;i++){const bh=6+((i*37)%20);c.fillRect(62+i*5.2,30-bh/2,3,bh)}c.fillStyle='#bdb2a2';c.font=FT(12);c.fillText(fmtDur(it.dur),w-44,24);if(m.L1.length){c.fillStyle='#eee';c.font=FT(m.fs);lines(m.L1,12,62,m.fs*1.25)}break}}}
async function renderBoardBlob(b,{maxSide=1600,q=.85,type='image/jpeg'}={}){const cv=await renderBoardCanvas(b,{maxSide});return new Promise(r=>cv.toBlob(r,type,q))}

/* ---------- abrir / cerrar ---------- */
async function openBoard(id){const rec=await DB.get('boards',id);if(!rec){toast('No se encontró el board');return false}B=rec;
 if(!B.bg)B.bg=Object.assign({},DEFB);['items','strings','notes'].forEach(k=>{if(!Array.isArray(B[k]))B[k]=[]});if(!B.def)B.def={style:'curve',color:'#c8322b',width:3};
 S.cur=id;S.sel=null;S.q='';S.qTag='';S.focus=false;endThread();$('#fFocus').classList.remove('on');
 for(const it of B.items){if(it.blob)urlOf(it.blob)}
 applyBoard();rebuildItems();histReset();$('#bTitle').textContent=B.name;updatePill();return true}
function closeBoard(){if(!B)return;stopAudio();commitSoon.flush();saveSoon.flush();coverSoon.flush();$$('.it',world).forEach(x=>x.remove());els={};B=null;S.cur=null;S.sel=null;$('#ctx').classList.remove('on');$('#present').classList.remove('on');present.on=false}

function dropBoard(){stopAudio();commitSoon.cancel();saveSoon.cancel();coverSoon.cancel();$$('.it',world).forEach(x=>x.remove());els={};B=null;S.cur=null;S.sel=null;$('#ctx').classList.remove('on');$('#present').classList.remove('on');present.on=false}
