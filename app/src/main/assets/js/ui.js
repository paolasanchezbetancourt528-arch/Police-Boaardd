'use strict';
/* ====== tema ====== */
const BARS={light:{exp:'#fbf8f0',min:'#ffffff',noir:'#fbf8f0'},dark:{exp:'#211d17',min:'#181b21',noir:'#151313'},black:{exp:'#0c0c0c',min:'#0c0c0c',noir:'#0c0c0c'}};
function applyTheme(){const s=S.set,R=document.documentElement;let mode=s.mode;if(mode==='auto')mode=matchMedia('(prefers-color-scheme:dark)').matches||s.style==='noir'?'dark':'light';
 R.dataset.style=s.style;R.dataset.mode=mode;const acc=s.accent||ACC[s.style];R.style.setProperty('--ac',acc);R.style.setProperty('--on-ac',lum(acc)>.45?'#1a1208':'#ffffff');
 const bg=$('#appbg');
 if(s.appbg){urlOf(s.appbg,'full').then(u=>{if(!u||!S.set.appbg)return;bg.style.backgroundImage=`url("${u}")`;bg.style.filter=`blur(${s.blur}px)`;bg.style.setProperty('--dim',s.dim/100);bg.classList.add('on');R.classList.add('has-bg')})}
 else{bg.classList.remove('on');bg.style.backgroundImage='none';R.classList.remove('has-bg')}
 Nat.bars((BARS[mode]||BARS.light)[s.style]||'#fbf8f0',mode==='light')}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(S.set&&S.set.mode==='auto')applyTheme()});

/* ====== navegación ====== */
function renderNav(){const n=$('#nav'),sc=S.screen,inB=sc==='board';
 const btn=(k,ico,txt,on,off)=>`<button data-n="${k}" class="${on?'on':''} ${off?'off':''}" aria-label="${txt}">${ic(ico,24)}<span>${txt}</span></button>`;
 n.innerHTML=btn('home','folder','Casos',sc==='home')+btn('notes','list','Notas',!!notesSheet,!inB)+`<button data-n="add" class="mid" aria-label="${inB?'Añadir':'Nuevo caso'}"><i>${ic('plus',28,2.2)}</i><span>${inB?'Añadir':'Nuevo'}</span></button>`+btn('time','clock','Tiempo',false,!inB)+btn('settings','sliders','Ajustes',sc==='settings')}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;initAudio();haptic(6);const k=b.dataset.n,inB=S.screen==='board';
 if(k==='home'){goHome()}
 else if(k==='add'){inB?openAddSheet():openNewBoard()}
 else if(k==='notes'){inB?toggleNotes():toast('Abre un caso para ver sus notas')}
 else if(k==='time'){inB?openTimeline():toast('Abre un caso para ver su línea de tiempo')}
 else if(k==='settings'){if(S.screen!=='settings'){S.ret=S.screen;show('settings')}}});
function show(name){S.screen=name;const map={home:'home',board:'boardScreen',settings:'settings'};Object.keys(map).forEach(k=>$('#'+map[k]).classList.toggle('on',k===name));renderNav();
 if(name==='home')renderHome();if(name==='settings')renderSettings();
 if(name==='board')requestAnimationFrame(()=>{if(!B)return;if(!B.v){initialView()}else applyView();miniSoon()});else miniSoon()}
async function loadBoards(){S.boards=((await DB.all('boards'))||[]).filter(Boolean)}
function closeAllSheets(){Sheets.slice().forEach(s=>s.close());notesSheet=null}
async function goHome(){closeAllSheets();Dlgs.filter(w=>w.isConnected).forEach(w=>w._fin&&w._fin(null));if(present.on)endPresent();if(B)closeBoard();await loadBoards();show('home')}
function leaveSettings(){const r=S.ret||'home';if(r==='board'&&B)show('board');else goHome()}
async function openBoardById(id){if(B&&B.id!==id)closeBoard();if(!B||B.id!==id){if(!await openBoard(id))return}show('board')}
window.onCoverReady=async()=>{if(S.screen==='home'){await loadBoards();renderHome()}};

/* ====== inicio (lista de casos) ====== */
function emptySVG(){return `<svg width="150" height="110" viewBox="0 0 150 110" fill="none"><rect x="14" y="20" width="52" height="64" rx="3" fill="#f3eee2" stroke="currentColor" stroke-opacity=".25" transform="rotate(-6 40 52)"/><rect x="86" y="30" width="50" height="58" rx="3" fill="#f7e27a" stroke="currentColor" stroke-opacity=".25" transform="rotate(5 110 59)"/><path d="M42 24C70 70 90 8 112 34" stroke="#c8322b" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="24" r="6" fill="#c8322b"/><circle cx="112" cy="34" r="6" fill="#c8322b"/></svg>`}
function renderHome(){const el=$('#home');el.innerHTML='';const bs=S.boards.slice().sort((a,b)=>b.updated-a.updated);
 el.append(h('div',{class:'home-head'},h('h1',{class:'home-title'},'Casos'),h('div',{class:'home-sub'},bs.length?`${bs.length} ${bs.length===1?'board':'boards'}`:'Tu mesa de investigación')));
 if(!bs.length){el.append(h('div',{class:'empty',html:emptySVG()+'<h2>Aún no hay casos</h2><p>Crea un board, pega fotos y une las pistas con hilo rojo.</p>'}));el.lastChild.append(h('button',{class:'btn pri',onclick:openNewBoard,html:ic('plus',20)+' Crear mi primer caso'}));return}
 const g=h('div',{class:'grid'});
 bs.forEach(b=>{const cv=h('div',{class:'cover',style:`background-color:${(b.bg&&b.bg.surf)||'#b98a5a'}`});if(b.cover)urlOf(b.cover,'full').then(u=>{cv.style.backgroundImage=`url("${u}")`});else cv.innerHTML=ic('pin',34,1.4);
  g.append(h('div',{class:'card-b',role:'button',tabindex:'0',onclick:()=>openBoardById(b.id)},cv,h('div',{class:'cb-info'},h('div',{class:'cb-name'},b.name),h('div',{class:'cb-meta'},`${(b.items||[]).length} elem. · ${ago(b.updated)}`)),
   h('button',{class:'cb-more','aria-label':'Opciones',html:ic('more',20),onclick:e=>{e.stopPropagation();homeMenu(b)}})))});
 el.append(g)}
function homeMenu(b){menu(b.name,[
 {icon:'folder',label:'Abrir',run:()=>openBoardById(b.id)},
 {icon:'pen',label:'Renombrar',run:async()=>{const v=await ask('Nombre del caso',b.name);if(!v)return;const rec=await DB.get('boards',b.id);rec.name=v;await DB.put('boards',b.id,rec);await loadBoards();renderHome()}},
 {icon:'copy',label:'Duplicar',run:async()=>{const rec=await DB.get('boards',b.id),c=JSON.parse(JSON.stringify(rec));c.id='bd'+uid();c.name+=' (copia)';c.created=c.updated=Date.now();c.cover='';await DB.put('boards',c.id,c);await loadBoards();renderHome();toast('Caso duplicado')}},
 {icon:'download',label:'Guardar copia (.json)',sub:'Con todas sus fotos',run:async()=>{const rec=await DB.get('boards',b.id);saveBackup([rec],safe(b.name))}},
 {icon:'trash',label:'Borrar',danger:true,run:async()=>{if(!await confirmDlg('Borrar caso','Se borrará «'+b.name+'» con todas sus fotos y notas. No se puede deshacer.','Borrar',true))return;await DB.del('boards',b.id);await gcBlobs();await loadBoards();renderHome();toast('Caso borrado')}}])}

/* ====== plantillas ====== */
const rr=()=>Math.round((Math.random()*6-3)*10)/10;
const tI=(b,o)=>{const it=Object.assign({id:uid(),rot:rr(),name:'',note:'',z:++b.z,w:200},o);b.items.push(it);return it};
const tS=(b,a,c,label)=>{b.strings.push({id:uid(),a:a.id,b:c.id,label:label||'',color:'#c8322b',style:'curve',width:3})};
const TPL={
 blank:{n:'En blanco',d:'Un tablero vacío para empezar de cero',i:'pin',f:()=>{}},
 crime:{n:'Caso criminal',d:'Víctima, sospechosos, pistas y cronología',i:'shield',f:b=>{
  const v=tI(b,{type:'note',x:250,y:220,w:240,color:'#f4a6b8',name:'VÍCTIMA',note:'Nombre, edad, ocupación…'}),s1=tI(b,{type:'note',x:800,y:160,w:230,color:'#9fd3f0',name:'SOSPECHOSO 1',note:'Motivo y coartada'}),s2=tI(b,{type:'note',x:1300,y:300,w:230,color:'#9fd3f0',name:'SOSPECHOSO 2',note:'Motivo y coartada'}),p=tI(b,{type:'note',x:320,y:780,w:240,color:'#f7e27a',name:'PISTAS',note:'Lo que se sabe hasta ahora'});
  tI(b,{type:'text',x:900,y:840,w:320,name:'CRONOLOGÍA'});tI(b,{type:'stamp',x:1750,y:180,w:270,name:'CASO ABIERTO',color:'#b3261e',rot:-8});tS(b,v,s1);tS(b,v,s2);tS(b,v,p)}},
 people:{n:'Personajes y relaciones',d:'Una figura central y sus conexiones',i:'thread',f:b=>{
  const c=tI(b,{type:'note',x:1100,y:620,w:240,color:'#f7e27a',name:'PERSONAJE CENTRAL',note:'Quién es y qué quiere'});
  [[500,260,'#9fd3f0','Familia'],[1700,260,'#b6e2a1','Trabajo'],[500,1000,'#f4a6b8','Amistades'],[1700,1000,'#d4b8f0','Enemigos']].forEach(([x,y,col,n])=>{tS(b,c,tI(b,{type:'note',x,y,w:210,color:col,name:n,note:''}))})}},
 timeline:{n:'Línea de tiempo',d:'Hechos en orden, unidos por hilo',i:'clock',f:b=>{let prev=null;[0,1,2,3,4].forEach(i=>{const t=tI(b,{type:'note',x:200+i*430,y:i%2?820:560,w:200,color:i%2?'#9fd3f0':'#f7e27a',name:'Día '+(i+1),note:'¿Qué ocurrió?'});if(prev)tS(b,prev,t);prev=t})}},
 ideas:{n:'Lluvia de ideas',d:'Una idea central con ramas',i:'note',f:b=>{const c=tI(b,{type:'note',x:1100,y:660,w:260,color:'#f4a6b8',name:'IDEA CENTRAL',note:''});[[600,300],[1600,300],[1100,1100]].forEach(([x,y],i)=>tS(b,c,tI(b,{type:'note',x,y,w:200,color:['#f7e27a','#9fd3f0','#b6e2a1'][i],name:'Idea '+(i+1),note:''})))}}};
function openNewBoard(){const s=openSheet({title:'Nuevo caso'}),b=s.body;let tpl='blank';
 const name=h('input',{class:'fld',placeholder:'Nombre del caso'});name.value='Caso '+String(S.boards.length+1).padStart(3,'0');
 b.append(lbl('Nombre'),name,lbl('Plantilla'));const list=h('div');
 Object.entries(TPL).forEach(([k,t])=>{const r=h('button',{class:'li-row'+(k===tpl?' selrow':''),onclick:()=>{tpl=k;$$('.li-row',list).forEach(x=>x.classList.remove('selrow'));r.classList.add('selrow')}},h('span',{class:'ico',html:ic(t.i,20)}),h('span',{class:'tt'},h('b',null,t.n),h('small',null,t.d)),h('span',{class:'chk',html:ic('check',20,2.4)}));list.append(r)});
 b.append(list,h('div',{class:'row',style:'margin-top:16px;justify-content:flex-end'},h('button',{class:'btn pri',onclick:async()=>{const bd=newBoard(name.value.trim()||'Caso',S.set.style);TPL[tpl].f(bd);await DB.put('boards',bd.id,bd);await loadBoards();s.close();await openBoardById(bd.id);}},'Crear caso')));
 setTimeout(()=>{name.focus();name.select()},300)}

/* ====== barra superior del board ====== */
$('#bBack').innerHTML=ic('back',24);$('#bUndo').innerHTML=ic('undo',22);$('#bRedo').innerHTML=ic('redo',22);$('#bSearch').innerHTML=ic('search',22);$('#bMore').innerHTML=ic('more',22);
$('#fThread').innerHTML=ic('thread',22);$('#fFit').innerHTML=ic('fit',22);$('#fFocus').innerHTML=ic('target',22);$('#pillX').innerHTML=ic('x',16);
$('#pPrev').innerHTML=ic('back',22);$('#pNext').innerHTML='<span style="display:block;transform:scaleX(-1)">'+ic('back',22)+'</span>';$('#pClose').innerHTML=ic('x',22);
$('#bBack').onclick=goHome;$('#bUndo').onclick=undo;$('#bRedo').onclick=redo;$('#bSearch').onclick=openSearch;$('#bMore').onclick=openBoardMenu;
$('#bTitle').onclick=async()=>{if(!B)return;const v=await ask('Nombre del board',B.name);if(v){B.name=v;$('#bTitle').textContent=v;saveSoon()}};
$('#fThread').onclick=()=>{haptic(8);toggleThread()};$('#fFit').onclick=()=>fitView();
$('#fFocus').onclick=()=>{S.focus=!S.focus;$('#fFocus').classList.toggle('on',S.focus);refreshAll();toast(S.focus?'Enfoque: selecciona un elemento':'Enfoque desactivado')};
$('#pillX').onclick=()=>{S.q='';S.qTag='';refreshAll()};
$('#pPrev').onclick=()=>stepPresent(-1);$('#pNext').onclick=()=>stepPresent(1);$('#pClose').onclick=endPresent;
function openBoardMenu(){if(!B)return;menu(B.name,[
 {icon:'palette',label:'Apariencia del board',sub:'Colores, foto de fondo, tamaño y estilo de hilos',run:openBoardLook},
 {icon:'search',label:'Buscar y filtrar',run:openSearch},
 {icon:'present',label:'Modo presentación',sub:'Recorre los elementos uno a uno',run:startPresent},
 {icon:'map',label:S.mini?'Ocultar minimapa':'Mostrar minimapa',run:()=>{S.mini=!S.mini;miniSoon()}},
 {icon:'grid',label:B.snap?'Desactivar imán a cuadrícula':'Activar imán a cuadrícula',run:()=>{B.snap=B.snap?0:40;saveSoon();toast(B.snap?'Imán activado':'Imán desactivado')}},
 {icon:'download',label:'Exportar…',sub:'Imagen, PDF, Markdown para Obsidian o copia',run:openExport},
 {icon:'pen',label:'Renombrar board',run:()=>$('#bTitle').click()},
 {icon:'help',label:'Gestos y ayuda',run:openHelp},
 {icon:'trash',label:'Borrar este caso',danger:true,run:async()=>{if(!await confirmDlg('Borrar caso','Se borrará «'+B.name+'» con todas sus fotos y notas. No se puede deshacer.','Borrar',true))return;const id=B.id;closeAllSheets();dropBoard();await DB.del('boards',id);await gcBlobs();await loadBoards();show('home');toast('Caso borrado')}}])}

/* ====== exportar y copias ====== */
const safe=s=>(s||'sin nombre').replace(/[\\/:*?"<>|#^\[\]]/g,'-').replace(/\s+/g,' ').trim().slice(0,60)||'caso';
async function saveFile(name,mime,blob,sub){try{const p=await Nat.save(name,mime,blob,sub);toast('Guardado: '+p,4200);return true}catch(e){console.error(e);toast('No se pudo guardar el archivo');return false}}
function openExport(){menu('Exportar «'+B.name+'»',[
 {icon:'image',label:'Imagen (PNG)',sub:'El tablero completo en alta calidad',run:()=>exportImage('png')},
 {icon:'filetext',label:'PDF',sub:'Una página con todo el tablero',run:()=>exportImage('pdf')},
 {icon:'note',label:'Markdown para Obsidian',sub:'Nota con elementos, conexiones y notas + las fotos',run:exportMarkdown},
 {icon:'download',label:'Copia del caso (.json)',sub:'Para guardarlo o pasarlo a otro móvil',run:async()=>{commitSoon.flush();saveSoon.flush();saveBackup([B],safe(B.name))}}])}
async function exportImage(kind){toast('Generando…',8000);try{const max=kind==='pdf'?2800:3600,k=Math.min(1,max/Math.max(B.w,B.h)),w=Math.round(B.w*k),hh=Math.round(B.h*k);
 const blob=await renderBoardBlob(B,{maxSide:max,q:.92,type:kind==='png'?'image/png':'image/jpeg'});if(!blob)throw new Error('vacío');
 if(kind==='png')await saveFile(safe(B.name)+'.png','image/png',blob,'PoliceBoard');else await saveFile(safe(B.name)+'.pdf','application/pdf',await jpegToPdf(blob,w,hh),'PoliceBoard')}catch(e){console.error(e);toast('No se pudo generar la imagen')}}
async function exportMarkdown(){toast('Preparando nota…',8000);const folder='PoliceBoard/'+safe(B.name),names={};let n=0;
 for(const it of B.items){if(it.type==='img'){n++;const f=`${safe(it.name||'foto')}-${n}.jpg`,r=await DB.get('blobs',it.blob);if(r)await Nat.save(f,'image/jpeg',r.full,folder).catch(()=>{});names[it.id]=f}}
 const nm=it=>it.name||typeName[it.type],tagEmoji={'#e5483f':'🔴','#f0a020':'🟠','#e8d33a':'🟡','#3fae5a':'🟢','#3b82f6':'🔵','#a855f7':'🟣'};
 let md=`---\ntags: [police-board]\ncreado: ${new Date(B.created||Date.now()).toISOString().slice(0,10)}\n---\n# ${B.name}\n\n## Elementos\n`;
 const ord=B.items.slice().sort((a,c)=>(a.date?0:1)-(c.date?0:1)||(a.date||'').localeCompare(c.date||''));
 ord.forEach(it=>{md+=`\n### ${nm(it)}\n- Tipo: ${typeName[it.type]}\n`+(it.date?`- Fecha: ${it.date}\n`:'')+(it.tag?`- Etiqueta: ${tagEmoji[it.tag]||'●'}\n`:'')+(it.url?`- Enlace: ${it.url}\n`:'')+(names[it.id]?`\n![[${names[it.id]}]]\n`:'')+(it.note?`\n${it.note}\n`:'')});
 if(B.strings.length){md+='\n## Conexiones\n';B.strings.forEach(s=>{const a=itOf(s.a),c=itOf(s.b);if(a&&c)md+=`- **${nm(a)}** → **${nm(c)}**${s.label?' ('+s.label+')':''}\n`})}
 if(B.notes.length){md+='\n## Notas del caso\n';B.cats.forEach(c=>{const l=B.notes.filter(x=>x.cat===c.name);if(!l.length)return;md+=`\n### ${c.name}\n`;l.forEach(x=>{if(x.check)(x.items||[]).forEach(i=>md+=`- [${i.done?'x':' '}] ${i.t}\n`);else if((x.text||'').trim())md+=`- ${x.text.trim().replace(/\n/g,'\n  ')}\n`})})}
 await saveFile(safe(B.name)+'.md','text/markdown',new Blob([md],{type:'text/markdown'}),folder)}
async function buildBackup(boards){const ids=new Set();boards.forEach(b=>{(b.items||[]).forEach(i=>i.blob&&ids.add(i.blob));const g=b.bg||{};[g.img,g.surfImg].forEach(x=>x&&ids.add(x))});
 const parts=['{"app":"police-board","ver":1,"boards":',JSON.stringify(boards.map(b=>Object.assign({},b,{cover:''}))),',"blobs":{'];let first=true;
 for(const id of ids){const r=await DB.get('blobs',id);if(!r)continue;parts.push((first?'':',')+JSON.stringify(id)+':{"type":'+JSON.stringify(r.type)+',"mime":'+JSON.stringify(r.full.type||'')+',"data":"'+await blobToB64(r.full)+'"}');first=false}
 parts.push('}}');return new Blob(parts,{type:'application/json'})}
async function saveBackup(boards,name){toast('Preparando copia…',8000);try{const blob=await buildBackup(boards);await saveFile(`policeboard-${name}-${new Date().toISOString().slice(0,10)}.json`,'application/json',blob,'PoliceBoard')}catch(e){console.error(e);toast('No se pudo crear la copia')}}
async function importBackup(file){toast('Importando…',8000);try{const d=JSON.parse(await file.text());if(!d||d.app!=='police-board'||!Array.isArray(d.boards))throw new Error('formato');
 const bl=d.blobs||{};for(const id in bl){const o=bl[id];if(await DB.get('blobs',id))continue;const blob=await b64ToBlob(o.data,o.mime);
  if(o.type==='img'){const bm=await decodeImg(blob),sw=bm.width||bm.naturalWidth,sh=bm.height||bm.naturalHeight,t=await scaleTo(bm,sw,sh,640,.8);await DB.put('blobs',id,{type:'img',full:blob,thumb:t.blob,w:sw,h:sh})}else await DB.put('blobs',id,{type:o.type,full:blob})}
 let n=0;for(const b of d.boards){if(await DB.get('boards',b.id)){b.id='bd'+uid();b.name+=' (importado)'}b.updated=Date.now();b.cover='';await DB.put('boards',b.id,b);n++}
 await loadBoards();if(S.screen==='home')renderHome();toast(n+(n===1?' caso importado':' casos importados'))}catch(e){console.error(e);toast('El archivo no es una copia válida')}}
async function gcBlobs(){if(B)return{n:0,bytes:0};const keys=await DB.keys('blobs'),boards=await DB.all('boards'),used=new Set();
 boards.forEach(b=>{if(b.cover)used.add(b.cover);const g=b.bg||{};[g.img,g.surfImg].forEach(x=>x&&used.add(x));(b.items||[]).forEach(i=>i.blob&&used.add(i.blob))});if(S.set.appbg)used.add(S.set.appbg);
 let n=0,bytes=0;for(const k of keys){if(used.has(k))continue;const r=await DB.get('blobs',k);bytes+=((r&&r.full&&r.full.size)||0)+((r&&r.thumb&&r.thumb.size)||0);await DB.del('blobs',k);URLS.delete(k+':full');URLS.delete(k+':thumb');n++}return{n,bytes}}

/* ====== ajustes de la app ====== */
const mb=b=>(b/1048576).toFixed(1)+' MB';
function renderSettings(){const el=$('#settings'),keep=el.scrollTop,s=S.set;el.innerHTML='';
 const re=()=>{saveSet();applyTheme();renderSettings()};
 el.append(h('div',{class:'set-top'},h('button',{class:'ib','aria-label':'Volver',onclick:leaveSettings,html:ic('back',24)}),h('div',{class:'set-h'},'Ajustes')));
 /* apariencia */
 const stl=h('div',{class:'styles'});[['exp','Expediente'],['noir','Noir'],['min','Minimal']].forEach(([k,n])=>stl.append(h('button',{class:'stl'+(s.style===k?' on':''),onclick:()=>{s.style=k;re()}},h('div',{class:'pv '+k}),n)));
 el.append(h('div',{class:'set-group'},lbl('Estilo visual'),stl,lbl('Modo'),chipSel([['auto','Auto'],['light','Claro'],['dark','Oscuro'],['black','Negro puro']],s.mode,v=>{s.mode=v;re()}),
  lbl('Color de acento'),colorPicker(s.accent||ACC[s.style],v=>{s.accent=v;saveSet();applyTheme()},['#b3261e','#e5483f','#f0a020','#3fae5a','#2f9e9e','#4f6bed','#a855f7','#e0549c']),
  h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'chip',onclick:()=>{s.accent='';re()}},'Acento del estilo'))));
 /* fondo */
 const prev=h('div',{class:'bgprev'},h('span',null,s.appbg?'':'Sin foto de fondo'));prev.style.setProperty('--pd',s.dim/100);if(s.appbg)urlOf(s.appbg,'thumb').then(u=>{prev.style.backgroundImage=`url("${u}")`});
 el.append(h('div',{class:'set-group'},lbl('Fondo de la app (tu foto)'),prev,
  h('div',{class:'row wrap',style:'margin-top:10px'},h('button',{class:'btn sm pri',html:ic('image',18)+' Elegir foto',onclick:async()=>{const f=await pickFiles({accept:'image/*'});if(!f.length)return;toast('Procesando foto…');try{const r=await putImage(f[0],2000);s.appbg=r.id;re()}catch(e){toast('No se pudo usar esa foto')}}}),s.appbg?h('button',{class:'btn sm',onclick:()=>{s.appbg='';re()}},'Quitar'):null),
  s.appbg?[rng('Oscurecer',0,85,s.dim,v=>{s.dim=v;prev.style.setProperty('--pd',v/100);$('#appbg').style.setProperty('--dim',v/100);saveSet()},v=>v+'%'),rng('Desenfoque',0,24,s.blur,v=>{s.blur=v;$('#appbg').style.filter=`blur(${v}px)`;saveSet()},v=>v+' px')]:h('p',{class:'lbl'},'Se verá detrás de las pantallas y los paneles. Puedes usar cualquier imagen de tu galería.')));
 /* sonido */
 el.append(h('div',{class:'set-group'},togRow('Sonido al colocar','Golpe de pieza de ajedrez sobre el tablero',s.sound,v=>{s.sound=v;saveSet();if(v){initAudio();thock()}}),togRow('Vibración','Un toque háptico al soltar y conectar',s.haptic,v=>{s.haptic=v;saveSet();if(v)Nat.vibrate(15)})));
 /* seguridad */
 const sec=h('div',{class:'set-group'},togRow('Bloqueo con PIN','Pide un PIN de 4 dígitos al abrir la app',!!s.pin,async v=>{if(v){const ok=await setPin();if(!ok)return renderSettings()}else{if(!await confirmDlg('Quitar PIN','La app dejará de pedir el PIN.','Quitar')){return renderSettings()}s.pin='';s.salt='';saveSet()}renderSettings()}));
 if(s.pin)sec.append(lbl('Bloquear al volver tras'),chipSel([[0,'Siempre'],[20,'20 s'],[60,'1 min'],[300,'5 min']],s.lockAfter,v=>{s.lockAfter=v;saveSet()}),h('p',{class:'lbl'},'El PIN protege la entrada a la app. Los datos no están cifrados en el dispositivo.'));
 el.append(sec);
 /* datos */
 const st=h('div',{class:'lbl',id:'stor'},'Calculando espacio…');
 el.append(h('div',{class:'set-group'},lbl('Copia de seguridad'),h('div',{class:'row wrap'},h('button',{class:'btn sm',html:ic('download',18)+' Exportar todo',onclick:async()=>{await loadBoards();if(!S.boards.length){toast('No hay casos que exportar');return}saveBackup(S.boards,'todo')}}),h('button',{class:'btn sm',html:ic('upload',18)+' Importar',onclick:async()=>{const f=await pickFiles({accept:'*/*'});if(f.length)importBackup(f[0])}})),
  lbl('Espacio'),st,h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn sm',onclick:async()=>{if(B){toast('Vuelve a Casos antes de limpiar');return}const r=await gcBlobs();toast(r.n?`Liberados ${mb(r.bytes)}`:'No había nada que limpiar');renderSettings()}},'Limpiar fotos sin usar'))));
 if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>{const x=$('#stor');if(x)x.textContent=`Usado: ${mb(e.usage||0)}`}).catch(()=>{});
 el.append(h('div',{class:'set-group'},h('button',{class:'li-row',onclick:openHelp},h('span',{class:'ico',html:ic('help',20)}),h('span',{class:'tt'},h('b',null,'Gestos y ayuda'))),h('div',{class:'lbl'},'Police Board 1.0 · funciona sin conexión')));
 el.scrollTop=keep}

/* ====== PIN ====== */
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function pinPad({title,sub,cancel,onSubmit}){const L=$('#lock');let pin='';L.classList.add('on');
 const dots=h('div',{class:'dots'}),msg=h('div',{class:'msg'},sub||''),pad=h('div',{class:'pad'});
 const paint=()=>{dots.innerHTML='';for(let i=0;i<4;i++)dots.append(h('i',{class:i<pin.length?'f':''}))};
 const key=d=>{if(pin.length>=4)return;pin+=d;paint();haptic(6);if(pin.length===4)setTimeout(async()=>{const r=await onSubmit(pin);if(r===true)return;pin='';paint();dots.classList.remove('shake');void dots.offsetWidth;dots.classList.add('shake');haptic(30);msg.textContent=typeof r==='string'?r:'PIN incorrecto'},120)};
 for(const d of [1,2,3,4,5,6,7,8,9])pad.append(h('button',{onclick:()=>key(String(d))},String(d)));
 pad.append(cancel?h('button',{style:'font-size:14px',onclick:cancel},'Cancelar'):h('span'),h('button',{onclick:()=>key('0')},'0'),h('button',{'aria-label':'Borrar',onclick:()=>{pin=pin.slice(0,-1);paint()},html:ic('back',24)}));
 L.innerHTML='';L.append(h('div',{html:ic('lock',34)}),h('h2',null,title),dots,msg,pad);paint()}
function hideLock(){$('#lock').classList.remove('on');S.lockOn=false;if(S.pendingShare){S.pendingShare=false;onShare()}}
function showLock(){if(!S.set.pin||S.lockOn)return;S.lockOn=true;pinPad({title:'Police Board',onSubmit:async p=>{if(await sha(S.set.salt+p)===S.set.pin){hideLock();return true}return false}})}
function setPin(){return new Promise(res=>{const done=v=>{$('#lock').classList.remove('on');res(v)};
 pinPad({title:'Crea un PIN',sub:'4 dígitos',cancel:()=>done(false),onSubmit:async p1=>{pinPad({title:'Repite el PIN',cancel:()=>done(false),onSubmit:async p2=>{if(p1!==p2){return 'No coinciden, inténtalo otra vez'}const salt=uid();S.set.salt=salt;S.set.pin=await sha(salt+p2);await saveSet();done(true);toast('PIN activado');return true}});return true}})})}
document.addEventListener('visibilitychange',()=>{if(document.hidden){S.hiddenAt=Date.now();if(B){commitSoon.flush();saveSoon.flush()}}else if(S.set&&S.set.pin&&S.hiddenAt&&Date.now()-S.hiddenAt>=S.set.lockAfter*1000)showLock()});
window.addEventListener('pagehide',()=>{if(B){commitSoon.flush();saveSoon.flush()}});

/* ====== atrás y compartir (llamados desde Android) ====== */
window.onBack=function(){if(S.lockOn)return true;const d=Dlgs.slice().reverse().find(w=>w.isConnected);if(d){d._fin(null);return true}
 if(Sheets.length){closeTopSheet();return true}if(present.on){endPresent();return true}if(S.threadMode){endThread();return true}if(S.sel){select(null);return true}
 if(S.screen==='settings'){leaveSettings();return true}if(S.screen==='board'){goHome();return true}return false};
window.onShare=async function(){if(!S.set)return;if(S.lockOn){S.pendingShare=true;return}const files=await Nat.takeShare();if(!files.length)return;
 const go=async()=>{toast('Importando…');const n=await addPhotos(files);toast(n+(n===1?' foto añadida':' fotos añadidas'))};
 if(B&&S.screen==='board'){await go();return}
 const s=openSheet({title:`Añadir ${files.length} ${files.length===1?'foto':'fotos'} a…`});const bs=S.boards.slice().sort((a,b)=>b.updated-a.updated);
 bs.forEach(b=>s.body.append(h('button',{class:'li-row',onclick:async()=>{s.close();await openBoardById(b.id);setTimeout(()=>{fitView(false);go()},80)}},h('span',{class:'ico',html:ic('folder',20)}),h('span',{class:'tt'},h('b',null,b.name),h('small',null,(b.items||[]).length+' elementos')))));
 s.body.append(h('button',{class:'li-row',onclick:async()=>{s.close();const bd=newBoard('Caso '+String(S.boards.length+1).padStart(3,'0'),S.set.style);await DB.put('boards',bd.id,bd);await loadBoards();await openBoardById(bd.id);setTimeout(go,80)}},h('span',{class:'ico',html:ic('plus',20)}),h('span',{class:'tt'},h('b',null,'Nuevo caso'))))};

/* ====== arranque ====== */
(async function init(){
 try{await DB.open()}catch(e){document.body.innerHTML='<p style="padding:30px">No se pudo abrir el almacenamiento.</p>';return}
 S.set=Object.assign({},DEFSET,await DB.get('kv','settings')||{});applyTheme();await loadBoards();renderNav();show('home');
 if(S.set.pin)showLock();
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 onShare()})();
