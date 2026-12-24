'use strict';
/* ====== componentes de formulario ====== */
function rng(label,min,max,val,on,fmt=v=>v){const out=h('span',null,String(fmt(val))),inp=h('input',{type:'range',min,max,value:val,step:1});inp.addEventListener('input',()=>{out.textContent=String(fmt(+inp.value));on(+inp.value)});return h('div',null,h('div',{class:'lbl'},label),h('div',{class:'rng'},inp,out))}
function togRow(label,sub,val,on){const t=h('button',{class:'tog'+(val?' on':''),role:'switch','aria-checked':String(!!val),'aria-label':label});t.onclick=()=>{val=!val;t.classList.toggle('on',val);t.setAttribute('aria-checked',String(val));on(val)};return h('div',{class:'row sp',style:'padding:10px 0'},h('div',null,h('div',null,label),sub?h('div',{class:'lbl',style:'margin:2px 0 0'},sub):null),t)}
function chipSel(opts,val,on){const wrap=h('div',{class:'chips'});opts.forEach(([v,l])=>{const c=h('button',{class:'chip'+(v===val?' on':''),onclick:()=>{$$('.chip',wrap).forEach(x=>x.classList.remove('on'));c.classList.add('on');on(v)}},l);wrap.append(c)});return wrap}
const lbl=t=>h('div',{class:'lbl'},t);
function pickFiles({accept='image/*',multiple=false,capture=''}={}){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=accept;if(multiple)i.multiple=true;if(capture)i.setAttribute('capture',capture);i.style.display='none';document.body.append(i);i.addEventListener('change',()=>{res([...i.files]);i.remove()});i.addEventListener('cancel',()=>{res([]);i.remove()});i.click()})}
const STK=['#f7e27a','#f4a6b8','#9fd3f0','#b6e2a1','#f5b97a','#d4b8f0','#ffffff'];
const FSDEF={img:13,note:15,text:18,stamp:26,link:14,voice:13};

/* ====== editor de elemento ====== */
function openItemEditor(it){if(!it)return;const s=openSheet({title:typeName[it.type]||'Elemento',onClose:()=>commit()}),b=s.body;
 const upd=()=>{paintItem(it);renderStrings();commitSoon();miniSoon()};
 const nameLbl={img:'Pie de foto',note:'Título',text:'Texto',stamp:'Texto del sello',link:'Título',voice:'Título'}[it.type];
 const nameIn=h(it.type==='text'?'textarea':'input',{class:'fld',placeholder:nameLbl});nameIn.value=it.name||'';nameIn.addEventListener('input',()=>{it.name=nameIn.value;upd()});
 b.append(lbl(nameLbl),nameIn);
 if(it.type==='stamp'){const ch=h('div',{class:'chips',style:'margin-top:10px'});STAMPS.forEach(t=>ch.append(h('button',{class:'chip',onclick:()=>{it.name=t;nameIn.value=t;upd()}},t)));b.append(ch)}
 if(it.type==='link'){const u=h('input',{class:'fld',type:'url',placeholder:'https://…'});u.value=it.url||'';u.addEventListener('input',()=>{it.url=u.value.trim();upd()});b.append(lbl('Dirección'),u)}
 const nt=h('textarea',{class:'fld',placeholder:it.type==='note'?'Escribe aquí…':'Detalles, sospechas, fuentes…'});nt.value=it.note||'';nt.addEventListener('input',()=>{it.note=nt.value;upd()});
 b.append(lbl(it.type==='note'?'Contenido':'Notas (solo se ven aquí)'),nt);
 if(it.type==='note')b.append(lbl('Color del papel'),colorPicker(it.color||'#f7e27a',v=>{it.color=v;upd()},STK));
 if(it.type==='stamp')b.append(lbl('Color de la tinta'),colorPicker(it.color||'#b3261e',v=>{it.color=v;upd()},['#b3261e','#1f4fb4','#1c1c1c','#1d7a3a','#b36a00','#7a2fa8']));
 b.append(lbl('Etiqueta de color'),colorPicker(it.tag||'',v=>{it.tag=v;upd()},TAGS,true));
 const di=h('input',{class:'fld',type:'date'});di.value=it.date||'';di.addEventListener('change',()=>{it.date=di.value;upd()});
 b.append(lbl('Fecha del hecho (para la línea de tiempo)'),h('div',{class:'row'},di,h('button',{class:'chip',onclick:()=>{di.value='';it.date='';upd()}},'Quitar')));
 b.append(rng('Tamaño',60,900,Math.round(it.w),v=>{const e=els[it.id],cx=it.x+it.w/2,cy=it.y+e.offsetHeight/2;it.w=v;it.x=cx-v/2;paintItem(it);it.y=cy-e.offsetHeight/2;paintItem(it);renderStrings();commitSoon()},v=>v));
 b.append(rng('Rotación',-180,180,Math.round(it.rot),v=>{it.rot=v;upd()},v=>v+'°'));
 b.append(rng(it.type==='note'?'Tamaño del título':'Tamaño del texto',9,90,it.fs||FSDEF[it.type]||14,v=>{it.fs=v;upd()}));
 if(it.type==='note')b.append(rng('Tamaño del contenido',9,60,it.ns||13,v=>{it.ns=v;upd()}));
 b.append(togRow('Bloquear posición','No se podrá mover ni cambiar de tamaño',!!it.locked,v=>{it.locked=v;paintItem(it);updateCtx();upd()}));
 const acts=h('div',{class:'chips',style:'margin-top:8px'});
 const A=(t,f,cls)=>acts.append(h('button',{class:'chip '+(cls||''),onclick:f},t));
 A('Duplicar',()=>{s.close();duplicateItem(it)});A('Al frente',()=>{bringFront(it);toast('Al frente')});A('Al fondo',()=>{sendBack(it);toast('Al fondo')});
 if(it.type==='img'){A('Voltear',()=>{it.flip=!it.flip;upd()});A('Ver foto',()=>viewPhoto(it))}
 if(it.type==='link')A('Abrir enlace',()=>it.url&&Nat.openUrl(it.url));
 A('Borrar',()=>{s.close();deleteItem(it.id)},'dng');
 b.append(lbl('Acciones'),acts);
 const cons=B.strings.filter(x=>x.a===it.id||x.b===it.id);
 if(cons.length){b.append(lbl(`Conexiones (${cons.length})`));cons.forEach(st=>{const o=itOf(st.a===it.id?st.b:st.a);b.append(h('button',{class:'li-row',onclick:()=>{s.close();select({t:'st',id:st.id});setTimeout(()=>openStringEditor(st),150)}},h('span',{class:'ico',html:ic('thread',20)}),h('span',{class:'tt'},h('b',null,(o&&(o.name||typeName[o.type]))||'Elemento'),h('small',null,st.label||'Sin etiqueta'))))})}
 return s}
async function viewPhoto(it){const u=await urlOf(it.blob,'full');if(!u)return;const w=h('div',{style:'position:absolute;inset:0;background:#000;z-index:35;display:flex;align-items:center;justify-content:center;pointer-events:auto'},h('img',{src:u,style:'max-width:100%;max-height:100%;object-fit:contain'}),h('button',{class:'ib',style:'position:absolute;top:10px;right:10px;color:#fff;background:rgba(255,255,255,.18)','aria-label':'Cerrar',html:ic('x',22)}));
 const close=()=>{w.remove();const i=Dlgs.indexOf(w);if(i>=0)Dlgs.splice(i,1)};w.addEventListener('click',close);w._fin=close;Dlgs.push(w);$('#overlays').append(w)}
function itemMore(it){const items=[{icon:'up',label:'Traer al frente',run:()=>bringFront(it)},{icon:'down',label:'Enviar al fondo',run:()=>sendBack(it)}];
 if(it.type==='img'){items.push({icon:'flip',label:'Voltear foto',run:()=>{it.flip=!it.flip;paintItem(it);commit()}});items.push({icon:'eye',label:'Ver foto completa',run:()=>viewPhoto(it)})}
 if(it.type==='link'&&it.url)items.push({icon:'link',label:'Abrir enlace',sub:hostOf(it.url),run:()=>Nat.openUrl(it.url)});
 if(it.type==='voice')items.push({icon:'volume',label:'Reproducir / parar',run:()=>playVoice(it)});
 items.push({icon:'target',label:'Centrar en pantalla',run:()=>flyTo(it)});menu(it.name||typeName[it.type],items)}

/* ====== editor de hilo ====== */
function openStringEditor(st){if(!st)return;const s=openSheet({title:'Hilo',onClose:()=>commit()}),b=s.body,upd=()=>{renderStrings();commitSoon()};
 const l=h('input',{class:'fld',placeholder:'Ej.: coartada, mismo coche…'});l.value=st.label||'';l.addEventListener('input',()=>{st.label=l.value;upd()});
 b.append(lbl('Etiqueta'),l,lbl('Color'),colorPicker(st.color||'#c8322b',v=>{st.color=v;upd()},['#c8322b','#111111','#2b5fd9','#e0b020','#2f9e55','#8a4fd1']),
  lbl('Estilo'),chipSel([['curve','Curvo'],['line','Recto'],['dotted','Punteado'],['arrow','Flecha']],st.style||'curve',v=>{st.style=v;upd()}),
  rng('Grosor',1,10,st.width||3,v=>{st.width=v;upd()}));
 const a=h('div',{class:'chips',style:'margin-top:16px'},h('button',{class:'chip',onclick:()=>{B.def={style:st.style||'curve',color:st.color||'#c8322b',width:st.width||3};saveSoon();toast('Los hilos nuevos usarán este estilo')}},'Usar para los nuevos'),
  h('button',{class:'chip dng',onclick:()=>{s.close();B.strings=B.strings.filter(x=>x.id!==st.id);select(null);commit()}},'Quitar hilo'));b.append(a)}

/* ====== añadir ====== */
function openAddSheet(){const s=openSheet({title:'Añadir al board'}),g=h('div',{class:'addgrid'});
 const A=(ico,t,f)=>g.append(h('button',{onclick:()=>{s.close();setTimeout(f,140)}},h('span',{class:'ic',html:ic(ico,22)}),t));
 A('camera','Cámara',async()=>{const f=await pickFiles({accept:'image/*',capture:'environment'});if(f.length)await addPhotos(f)});
 A('image','Galería',async()=>{const f=await pickFiles({accept:'image/*',multiple:true});if(f.length){toast('Importando…');const n=await addPhotos(f);haptic(15);if(n>1)toast(n+' fotos añadidas')}});
 A('note','Nota',()=>addNote());
 A('type','Texto',async()=>{const v=await ask('Texto de la etiqueta','','Añadir');if(v)addText(v)});
 A('stamp','Sello',openStampSheet);
 A('link','Enlace',async()=>{let v=await ask('Enlace','','Añadir','https://…');if(!v)return;if(!/^[a-z]+:\/\//i.test(v))v='https://'+v;addLink(v,'')});
 A('mic','Voz',openRecorder);
 A('thread','Hilo',()=>{toggleThread()});
 s.body.append(g)}
function openStampSheet(){const s=openSheet({title:'Sello'}),b=s.body;let col='#b3261e';
 const ch=h('div',{class:'chips'});STAMPS.forEach(t=>ch.append(h('button',{class:'chip',onclick:()=>{s.close();addStamp(t,col)}},t)));
 b.append(lbl('Color de la tinta'),colorPicker(col,v=>col=v,['#b3261e','#1f4fb4','#1c1c1c','#1d7a3a','#b36a00','#7a2fa8']),lbl('Elige un sello'),ch,lbl('O escribe el tuyo'));
 const i=h('input',{class:'fld',placeholder:'TEXTO PROPIO'});b.append(i,h('div',{class:'row',style:'margin-top:12px;justify-content:flex-end'},h('button',{class:'btn pri sm',onclick:()=>{const v=i.value.trim();if(v){s.close();addStamp(v,col)}}},'Añadir')))}
async function openRecorder(){const body=h('div',{class:'rec'}),tm=h('div',{class:'tm'},'0:00'),big=h('button',{class:'big','aria-label':'Grabar',html:ic('mic',38)}),hint=h('div',{class:'lbl',style:'text-align:center'},'Toca para grabar (máx. 5 min)');body.append(tm,big,hint);
 let rec=null,stream=null,chunks=[],t0=0,tick=null,st='idle',saved=false;
 const cleanup=()=>{clearInterval(tick);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null};
 const s=openSheet({title:'Nota de voz',body,onClose:()=>{if(rec&&rec.state==='recording'){saved=true;try{rec.stop()}catch(e){}}cleanup()}});
 const finish=async(blob,dur)=>{const id='a'+uid();await DB.put('blobs',id,{type:'audio',full:blob});addItem({type:'voice',blob:id,dur,name:''});haptic(20)};
 big.onclick=async()=>{
  if(st==='idle'){try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('Sin permiso de micrófono');return}
   const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
   try{rec=new MediaRecorder(stream,mt?{mimeType:mt}:undefined)}catch(e){toast('Este dispositivo no puede grabar audio');cleanup();return}
   chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
   rec.onstop=async()=>{const dur=(Date.now()-t0)/1000;cleanup();if(saved)return;saved=true;const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});if(dur<1||!blob.size){toast('Grabación demasiado corta');return}await finish(blob,dur);s.close()};
   rec.start();t0=Date.now();st='rec';big.classList.add('live');big.innerHTML=ic('stop',34);big.setAttribute('aria-label','Parar');hint.textContent='Grabando… toca para parar';haptic(15);
   tick=setInterval(()=>{const d=(Date.now()-t0)/1000;tm.textContent=fmtDur(d);if(d>=300)big.click()},250)}
  else if(st==='rec'){st='done';try{rec.stop()}catch(e){}}}}

/* ====== notas por categorías ====== */
let notesSheet=null,notesCat='*';
function toggleNotes(){if(S.screen!=='board')return;if(notesSheet){notesSheet.close();return}
 notesSheet=openSheet({title:'Notas del caso',snaps:[.5,.9],noScrim:true,cls:'nav-pad',onClose:()=>{notesSheet=null;renderNav();commit()}});renderNav();renderNotes()}
window.refreshNotes=()=>{if(notesSheet)renderNotes()};
const catColor=n=>{const c=B.cats.find(x=>x.name===n);return c?c.color:'#888'};
function renderNotes(){if(!notesSheet||!B)return;const b=notesSheet.body,keep=b.scrollTop;b.innerHTML='';
 if(notesCat!=='*'&&!B.cats.some(c=>c.name===notesCat))notesCat='*';
 const chips=h('div',{class:'nchips'});
 const chip=(n,label,col)=>chips.append(h('button',{class:'chip'+(notesCat===n?' on':''),onclick:()=>{notesCat=n;renderNotes()}},col?h('i',{class:'cdot',style:'--cc:'+col}):null,label));
 chip('*','Todas');B.cats.forEach(c=>chip(c.name,c.name,c.color));
 chips.append(h('button',{class:'chip','aria-label':'Nueva categoría',onclick:async()=>{const v=await ask('Nueva categoría','','Crear');if(!v)return;if(B.cats.some(c=>c.name===v)){toast('Ya existe esa categoría');return}B.cats.push({name:v,color:PRESETS[B.cats.length%PRESETS.length]});notesCat=v;commit();renderNotes()},html:ic('plus',16)}));
 b.append(chips);
 if(notesCat!=='*'){const c=B.cats.find(x=>x.name===notesCat),r=h('div',{class:'chips',style:'margin-bottom:12px'});
  r.append(h('button',{class:'chip',onclick:async()=>{const v=await ask('Renombrar categoría',c.name,'Guardar');if(!v||v===c.name)return;if(B.cats.some(x=>x.name===v)){toast('Ya existe esa categoría');return}B.notes.forEach(n=>{if(n.cat===c.name)n.cat=v});c.name=v;notesCat=v;commit();renderNotes()}},'Renombrar'),
   h('button',{class:'chip',onclick:async()=>{let col=c.color;const ok=await dialog('Color de la categoría',colorPicker(col,v=>col=v),[{label:'Cancelar',val:false},{label:'Aplicar',cls:'pri',val:true}]);if(ok){c.color=col;commit();renderNotes()}}},'Color'),
   h('button',{class:'chip dng',onclick:async()=>{if(B.cats.length<2){toast('Debe quedar al menos una categoría');return}if(!await confirmDlg('Borrar categoría','Sus notas pasarán a otra categoría.','Borrar',true))return;B.cats=B.cats.filter(x=>x!==c);B.notes.forEach(n=>{if(n.cat===c.name)n.cat=B.cats[0].name});notesCat='*';commit();renderNotes()}},'Borrar'));b.append(r)}
 b.append(h('button',{class:'btn pri',style:'width:100%;margin-bottom:14px',onclick:()=>{const n={id:uid(),cat:notesCat==='*'?B.cats[0].name:notesCat,text:'',pinned:false,check:false,items:[]};B.notes.unshift(n);commit();renderNotes();const ta=$('.nt textarea,.nt .ck input',notesSheet.body);if(ta)ta.focus()},html:ic('plus',18)+' Nueva nota'}));
 const list=B.notes.filter(n=>notesCat==='*'||n.cat===notesCat).sort((x,y)=>(y.pinned?1:0)-(x.pinned?1:0));
 if(!list.length)b.append(h('p',{class:'lbl',style:'text-align:center;margin-top:24px'},'Aún no hay notas aquí. Úsalas para teorías, cronología o preguntas abiertas.'));
 list.forEach(n=>b.append(noteCard(n)));b.scrollTop=keep}
function noteCard(n){const card=h('div',{class:'nt'+(n.pinned?' pinned':''),style:'--cc:'+catColor(n.cat)}),body=h('div');
 const grow=t=>{t.style.height='auto';t.style.height=Math.max(44,t.scrollHeight)+'px'};
 const draw=()=>{body.innerHTML='';
  if(n.check){(n.items||[]).forEach((it,i)=>{const row=h('div',{class:'ck'+(it.done?' done':'')}),bx=h('button',{class:'bx','aria-label':'Marcar',html:ic('check',16,3)}),inp=h('input',{value:it.t,placeholder:'Tarea'});
    bx.onclick=()=>{it.done=!it.done;row.classList.toggle('done',it.done);commitSoon();haptic(8)};inp.addEventListener('input',()=>{it.t=inp.value;commitSoon()});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){n.items.splice(i+1,0,{t:'',done:false});draw();const r=$$('.ck input',body)[i+1];if(r)r.focus()}else if(e.key==='Backspace'&&!inp.value&&n.items.length>1){n.items.splice(i,1);draw();const r=$$('.ck input',body)[Math.max(0,i-1)];if(r)r.focus()}});
    row.append(bx,inp);body.append(row)});body.append(h('button',{class:'chip',style:'margin:4px 0',onclick:()=>{n.items.push({t:'',done:false});draw();const r=$$('.ck input',body);r[r.length-1].focus()}},'+ Tarea'))}
  else{const ta=h('textarea',{placeholder:'Escribe la nota…',rows:1});ta.value=n.text||'';ta.addEventListener('input',()=>{n.text=ta.value;grow(ta);commitSoon()});body.append(ta);setTimeout(()=>grow(ta),0)}};
 draw();
 const foot=h('div',{class:'nf'});
 foot.append(h('button',{class:'chip',onclick:()=>{const s=menu('Mover a categoría',B.cats.map(c=>({icon:'folder',label:c.name,run:()=>{n.cat=c.name;commit();renderNotes()}})))}},h('i',{class:'cdot',style:'--cc:'+catColor(n.cat)}),n.cat),h('span',{style:'flex:1'}),
  h('button',{class:'ib','aria-label':'Lista de tareas',style:n.check?'color:var(--ac)':'',onclick:()=>{if(!n.check){n.items=(n.text||'').split('\n').filter(x=>x.trim()).map(t=>({t,done:false}));if(!n.items.length)n.items=[{t:'',done:false}];n.check=true}else{n.text=(n.items||[]).map(i=>(i.done?'✓ ':'')+i.t).join('\n');n.check=false}commit();draw();card.replaceChildren(body,foot)},html:ic('list',19)}),
  h('button',{class:'ib','aria-label':'Fijar',style:n.pinned?'color:var(--ac)':'',onclick:()=>{n.pinned=!n.pinned;commit();renderNotes()},html:ic('pin',19)}),
  h('button',{class:'ib','aria-label':'Borrar nota',onclick:async()=>{const hasText=(n.text||'').trim()||(n.items||[]).some(i=>i.t);if(hasText&&!await confirmDlg('Borrar nota','¿Seguro que quieres borrar esta nota?','Borrar',true))return;B.notes=B.notes.filter(x=>x!==n);commit();renderNotes()},html:ic('trash',19)}));
 card.append(body,foot);return card}

/* ====== buscar, línea de tiempo, ayuda ====== */
function openSearch(){const s=openSheet({title:'Buscar y filtrar'}),b=s.body;
 const i=h('input',{class:'fld',placeholder:'Nombre, notas o enlace…',type:'search'});i.value=S.q;const cnt=h('div',{class:'lbl'});
 const run=()=>{S.q=i.value.trim();refreshAll();cnt.textContent=filtering()?`${B.items.filter(matchItem).length} de ${B.items.length} elementos coinciden`:'Sin filtro'};
 i.addEventListener('input',run);b.append(i);
 b.append(lbl('Etiqueta de color'),colorPicker(S.qTag,v=>{S.qTag=v;run()},TAGS,true),cnt,
  h('div',{class:'row',style:'margin-top:14px;justify-content:flex-end'},h('button',{class:'btn sm',onclick:()=>{S.q='';S.qTag='';i.value='';refreshAll();s.close()}},'Quitar filtro'),h('button',{class:'btn pri sm',onclick:()=>s.close()},'Listo')));run();setTimeout(()=>i.focus(),250)}
function openTimeline(){if(!B)return;const s=openSheet({title:'Línea de tiempo'}),b=s.body,all=B.items.filter(i=>i.type!=='stamp');
 if(!all.length){b.append(h('p',{class:'lbl',style:'text-align:center;margin:24px 0'},'Añade elementos y ponles fecha para verlos aquí en orden.'));return}
 const dated=all.filter(i=>i.date).sort((a,c)=>a.date.localeCompare(c.date)),und=all.filter(i=>!i.date);let last='';
 const row=async it=>{const th=h('div',{class:'th'});if(it.type==='img'){urlOf(it.blob).then(u=>{th.style.backgroundImage=`url("${u}")`})}else th.innerHTML=ic({note:'note',text:'type',link:'link',voice:'mic'}[it.type]||'note',20);
  return h('button',{class:'tl-i',onclick:()=>{s.close();select({t:'it',id:it.id});flyTo(it)}},th,h('span',null,h('b',null,it.name||typeName[it.type]),h('small',null,typeName[it.type]+(it.tag?' · ●':''))))};
 (async()=>{for(const it of dated){if(it.date!==last){last=it.date;b.append(h('div',{class:'tl-g'},fmtDate(it.date)))}b.append(await row(it))}
  if(und.length){b.append(h('div',{class:'tl-g'},'Sin fecha'));for(const it of und)b.append(await row(it))}})()}
function openHelp(){const s=openSheet({title:'Gestos y ayuda'});s.body.innerHTML=`<div class="help"><ul>
<li><b>Arrastrar</b> en vacío mueve el tablero; <b>pellizcar</b> con dos dedos acerca o aleja.</li>
<li><b>Tocar</b> un elemento lo selecciona y muestra su barra de acciones.</li>
<li><b>Doble toque</b> para renombrar rápido. <b>Mantener pulsado</b> abre el editor completo.</li>
<li><b>Chincheta roja:</b> arrástrala hasta otro elemento para unirlos con hilo. También puedes usar el botón de hilo y tocar uno tras otro.</li>
<li>Tocar un <b>hilo</b> permite cambiar su color, estilo, grosor y etiqueta.</li>
<li>Con un elemento seleccionado, el círculo amarillo de abajo a la derecha cambia el <b>tamaño</b> y el de arriba lo <b>gira</b>.</li>
<li><b>Enfoque</b> atenúa todo lo que no esté conectado con lo seleccionado.</li>
<li>En el menú ⋯ encuentras apariencia del tablero, minimapa, presentación y exportación.</li></ul></div>`}

/* ====== apariencia del board ====== */
function openBoardLook(){const s=openSheet({title:'Apariencia del board'}),b=s.body,g=B.bg=Object.assign({},DEFB,B.bg);
 const ap=()=>{applyBoard();B.items.forEach(paintItem);renderStrings();miniSoon();saveSoon()};
 b.append(lbl('Superficie'),colorPicker(g.surf,v=>{g.surf=v;ap()},['#b98a5a','#8d6b45','#d8c6a3','#262a31','#2f4a3a','#e9ebef','#3a2f2a','#1f3a5f']));
 b.append(lbl('Textura'),chipSel([['cork','Corcho'],['grid','Cuadrícula'],['none','Lisa']],g.tex,v=>{g.tex=v;ap()}));
 const photoRow=h('div',{class:'row wrap'});
 const phPrev=h('div',{class:'bgprev',style:'margin-top:8px;height:90px'},h('span',null,g.surfImg?'':'Sin foto'));
 const setPrev=async(id,dim)=>{phPrev.style.backgroundImage=id?`url("${await urlOf(id,'thumb')}")`:'none';phPrev.style.setProperty('--pd',dim/100);phPrev.firstChild.textContent=id?'':'Sin foto'};
 photoRow.append(h('button',{class:'btn sm',onclick:async()=>{const f=await pickFiles({accept:'image/*'});if(!f.length)return;toast('Procesando foto…');try{const r=await putImage(f[0],2200);g.surfImg=r.id;await urlOf(r.id,'full');await setPrev(r.id,g.surfDim);ap()}catch(e){toast('No se pudo usar esa foto')}},html:ic('image',18)+' Elegir foto'}),
  h('button',{class:'btn sm',onclick:()=>{g.surfImg='';setPrev('',0);ap()}},'Quitar'));
 b.append(lbl('Foto sobre la superficie'),photoRow,phPrev);setPrev(g.surfImg,g.surfDim);
 b.append(rng('Oscurecer la foto',0,80,g.surfDim,v=>{g.surfDim=v;phPrev.style.setProperty('--pd',v/100);ap()},v=>v+'%'),chipSel([['cover','Cubrir'],['tile','Mosaico']],g.fit,v=>{g.fit=v;ap()}));
 b.append(lbl('Marco'),colorPicker(g.frame,v=>{g.frame=v;ap()},['#5b3a1c','#2e1c0b','#14161a','#c9ced8','#8b0000','#c9a24b','#ffffff']));
 b.append(lbl('Color detrás del board'),colorPicker(g.out,v=>{g.out=v;ap()},['#2a1d10','#0b0b0c','#f2f3f6','#1b2a1f','#2a1f33','#3b2020']));
 const ob=h('div',{class:'row wrap'},h('button',{class:'btn sm',onclick:async()=>{const f=await pickFiles({accept:'image/*'});if(!f.length)return;toast('Procesando foto…');try{const r=await putImage(f[0],2200);g.img=r.id;await urlOf(r.id,'full');ap()}catch(e){toast('No se pudo usar esa foto')}},html:ic('image',18)+' Foto de fondo'}),h('button',{class:'btn sm',onclick:()=>{g.img='';ap()}},'Quitar'));
 b.append(lbl('Foto detrás del board (el entorno donde está apoyado)'),ob,rng('Oscurecer',0,80,g.outDim,v=>{g.outDim=v;ap()},v=>v+'%'));
 b.append(lbl('Tamaño del tablero'),chipSel([['1600x1000','Pequeño'],['2400x1600','Medio'],['3600x2400','Grande'],['5200x3400','Enorme']],`${B.w}x${B.h}`,v=>{const [w,hh]=v.split('x').map(Number);B.w=w;B.h=hh;ap();wSl.value=w;hSl.value=hh;wO.textContent=w;hO.textContent=hh}));
 const mkS=(l,min,max,val,on)=>{const o=h('span',null,String(val)),i=h('input',{type:'range',min,max,step:100,value:val});i.addEventListener('input',()=>{o.textContent=i.value;on(+i.value)});return{i,o,node:h('div',null,lbl(l),h('div',{class:'rng'},i,o))}};
 const ws=mkS('Ancho',1000,8000,B.w,v=>{B.w=v;ap()}),hs=mkS('Alto',800,6000,B.h,v=>{B.h=v;ap()});var wSl=ws.i,hSl=hs.i,wO=ws.o,hO=hs.o;b.append(ws.node,hs.node);
 b.append(lbl('Orden y estilo'),togRow('Imán a cuadrícula','Los elementos encajan al moverlos',!!B.snap,v=>{B.snap=v?40:0;saveSoon()}),
  lbl('Estilo de los hilos nuevos'),chipSel([['curve','Curvo'],['line','Recto'],['dotted','Punteado'],['arrow','Flecha']],(B.def&&B.def.style)||'curve',v=>{B.def.style=v;saveSoon()}),
  colorPicker((B.def&&B.def.color)||'#c8322b',v=>{B.def.color=v;saveSoon()},['#c8322b','#111111','#2b5fd9','#e0b020','#2f9e55','#8a4fd1']),
  h('div',{class:'row',style:'margin-top:18px;justify-content:space-between'},h('button',{class:'btn sm',onclick:()=>{Object.assign(g,DEFB,STYLE_BG[S.set.style]||{});ap();s.close();toast('Aspecto restaurado')}},'Restaurar aspecto'),h('button',{class:'btn pri sm',onclick:()=>s.close()},'Listo')))}
