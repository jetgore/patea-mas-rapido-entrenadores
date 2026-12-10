// Patea Más Rápido · Entrenadores — mismo formato que solicitudes2.0:
// Firebase 10.12 (gstatic), cuentas con correo y contraseña, Firestore y registro en "logs".
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const LV={1:"Básico",2:"Intermedio",3:"Avanzado"};
const T={
1:[["SIN banda: técnica de bandal frente al espejo, lento 3×10 por pierna. Equilibrio sobre una pierna 3×20 s.","Saltos en el lugar y a la cuerda 3×20 s. Caídas suaves desde escalón bajo 2×6.","Guardia y desplazamientos 3×1 min. Bandal al cojín con kihap 3×10 por pierna."],
["Banda SUAVE 3×8 por pierna + SIN banda 2×6 rápidas.","Saltos con contramovimiento 3×6. Cuerda 3×30 s.","Patadas al cojín a media distancia 4×20 s, 40 s de pausa."],
["Banda SUAVE 4×8 por pierna + SIN banda 2×8 rápidas.","Saltos laterales sobre una línea 3×8. Contramovimiento 3×6.","Combinaciones bandal + bandal cambiando de pierna 4×30 s, 60 s de pausa."],
["Banda SUAVE 4×10 por pierna + SIN banda 3×8 rápidas.","Salto a cajón bajo (30 cm) 3×5. Saltos laterales 3×10.","Ritmo: 5×20 s de patadas al máximo, 40 s de pausa."]],
2:[["Banda MEDIA 4×8 por pierna + SIN banda 3×6 rápidas.","Cajón de 40 cm 4×5. Saltos laterales 3×10.","Distancia corta y larga al saco 4×30 s, alternando cada 10 s."],
["Banda MEDIA 5×8 por pierna + SIN banda 3×6.","Salto de profundidad (caída 20–30 cm) 3×5. Cajón 40 cm 3×5.","Combinaciones de 3 patadas con kihap 5×30 s, 60 s de pausa."],
["Banda FUERTE 4×8 por pierna + SIN banda 4×6.","Saltos laterales encadenados 4×6 por lado. Profundidad 3×5.","Con fatiga: 3 min de patadas a ritmo alto y luego 3×10 bandal técnicos por pierna."],
["Banda FUERTE 5×8 por pierna + SIN banda 4×6.","Cajón 40–50 cm + bandal al caer 4×4 por pierna.","Rounds de 2 min a ritmo de combate: 3 rounds, 1 min de pausa."]],
3:[["Banda FUERTE 5×8 por pierna + SIN banda: patadas de reacción a una señal 4×6.","Salto de profundidad 4×5. Saltos laterales 3×10.","Rounds de 2 min con cambios de ritmo cada 20 s: 4 rounds."],
["Banda FUERTE giros (dollyo, dwi chagi) 4×6 por pierna + SIN banda 3×6.","Profundidad + bandal al caer 4×5.","Combate condicionado (solo contraataque): 4 rounds de 2 min."],
["Carga alta: banda FUERTE 6×8 + SIN banda 4×8.","Volumen máximo: profundidad 4×6 + cajón 4×5.","Rounds de 3 min: 5 rounds, 1 min de pausa."],
["Afinamiento: banda MEDIA 3×6 + SIN banda 3×5 a máxima velocidad.","Pocos saltos, muy rápidos: 3×3.","Solo técnica y velocidad, sin agotarse: 3 rounds de 1 min."]]};
const plan=l=>Array.from({length:8},(_,w)=>[...T[l][w>>1]]);
const S=["A · Velocidad","B · Explosividad","C · Combate"];
const TESTS=[["k10","Patadas en 10 s",""],["salto","Salto vertical","cm"],["cad","Control cadera","/10"],["pecho","Control pecho","/10"]];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
let al={},sel=null,tab="plan",flt=0,col=null,mode="";
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),1800)};

/* --- Firebase: cuentas de entrenador y alumnos en Firestore (mismo esquema que solicitudes2.0) --- */
let app,db,auth,me=null,unsub=null,signup=false;
const alumnosCol=()=>collection(db,"entrenadores",me.uid,"alumnos");
function registrarLog(accion,detalle){if(!db||!me)return;addDoc(collection(db,"logs"),{usuario:me.email||me.uid,uid:me.uid,accion,detalle:String(detalle).slice(0,2000),fecha:serverTimestamp()}).catch(e=>console.error("Error log:",e))}
const save=async(s,accion="Guardar alumno")=>{al[s.id]=s;render();try{await setDoc(doc(alumnosCol(),s.id),{...JSON.parse(JSON.stringify(s)),plan:s.plan.flat().map(String)});registrarLog(accion,s.name)}catch(e){console.error(e);toast("No se pudo guardar: revisa tu conexión")}};
const remove=async id=>{const n=al[id]?.name;delete al[id];if(sel===id)sel=null;render();try{await deleteDoc(doc(alumnosCol(),id));registrarLog("Borrar alumno",n)}catch(e){toast("No se pudo borrar")}};
function mostrarLogin(){$("loginView").hidden=false;$("appShell").hidden=true;$("pendView").hidden=true}
function mostrarApp(){$("loginView").hidden=true;$("pendView").hidden=true;$("appShell").hidden=false;$("mode").textContent=me.email}
function mostrarPendiente(){$("loginView").hidden=true;$("appShell").hidden=true;$("pendView").hidden=false;$("pendMail").textContent=me.email}
function suscribir(){if(unsub)unsub();$("det").innerHTML='<div class="empty">Cargando tus alumnos…</div>';
  unsub=onSnapshot(alumnosCol(),sn=>{const n={};sn.forEach(d=>{const v=d.data();const f=Array.isArray(v.plan)?v.plan:[];const plan=Array.isArray(f[0])?f:Array.from({length:8},(_,w)=>[0,1,2].map(k=>f[w*3+k]??""));n[d.id]={...v,plan,id:d.id}});al=n;render()},e=>{console.error(e);toast("Error al leer tus alumnos")})}
// Devuelve el perfil (lo crea si no existe). La cuenta queda pendiente hasta que el admin la apruebe.
async function asegurarPerfil(nombre,club,compra){const ref=doc(db,"entrenadores",me.uid);let p=await getDoc(ref);
  if(!p.exists()){await setDoc(ref,{nombre:(nombre||me.email.split("@")[0]).slice(0,100),club:(club||"").slice(0,100),compra:(compra||"").slice(0,100),email:me.email,creado:serverTimestamp()});registrarLog("Solicitar cuenta",compra||"");p=await getDoc(ref)}
  return p.data()||{}}
async function entrar(){let perfil={};try{perfil=await asegurarPerfil(pendiente?.nombre,pendiente?.club,pendiente?.compra)}catch(e){console.error(e)}pendiente=null;
  const admin=perfil.role==="admin";$("adm").hidden=!admin;
  if(admin||perfil.aprobado===true){mostrarApp();suscribir()}else mostrarPendiente()}
let pendiente=null;
try{
  app=getApps().length?getApp():initializeApp(FIREBASE_CONFIG);
  db=getFirestore(app);auth=getAuth(app);
  await setPersistence(auth,browserLocalPersistence);
  onAuthStateChanged(auth,async u=>{
    if(u){me=u;await entrar()}
    else{if(unsub)unsub();unsub=null;me=null;al={};sel=null;mostrarLogin()}});
  $("lbtn").disabled=false;$("linit").textContent="";
}catch(e){$("linit").textContent="Error al conectar: "+e.message+". Revisa firebase-config.js."}
const ERR={"auth/email-already-in-use":"Ese correo ya tiene una cuenta. Ingresa con él.","auth/invalid-email":"El correo no es válido.","auth/weak-password":"La contraseña debe tener al menos 6 caracteres.","auth/too-many-requests":"Demasiados intentos. Espera unos minutos."};
$("lswap").onclick=()=>{signup=!signup;$("suFields").hidden=!signup;$("lbtn").textContent=signup?"Crear cuenta gratis":"Ingresar";$("lswap").textContent=signup?"¿Ya tienes cuenta? Ingresar":"¿No tienes cuenta? Crear una gratis";$("lpass").autocomplete=signup?"new-password":"current-password";$("lerr").textContent=""};
$("lf").onsubmit=async e=>{e.preventDefault();const em=$("lemail").value.trim(),pw=$("lpass").value,btn=$("lbtn");$("lerr").textContent="";
  if(signup&&!$("lnombre").value.trim())return $("lerr").textContent="Escribe tu nombre.";
  if(signup&&!$("lcompra").value.trim())return $("lerr").textContent="Escribe tu código de compra de Hotmart.";
  btn.disabled=true;const t=btn.textContent;btn.textContent=signup?"Creando cuenta…":"Ingresando…";
  try{if(signup){pendiente={nombre:$("lnombre").value.trim(),club:$("lclub").value.trim(),compra:$("lcompra").value.trim()};await createUserWithEmailAndPassword(auth,em,pw)}else await signInWithEmailAndPassword(auth,em,pw)}
  catch(er){pendiente=null;$("lerr").textContent=ERR[er.code]||(signup?"No se pudo crear la cuenta.":"Correo o contraseña incorrectos.")}
  btn.disabled=false;btn.textContent=t};
$("lreset").onclick=async()=>{const em=$("lemail").value.trim();if(!em)return $("lerr").textContent="Escribe tu correo arriba y vuelve a pulsar.";
  try{await sendPasswordResetEmail(auth,em);$("lerr").textContent="";toast("Te enviamos un correo para restablecer la contraseña")}catch(e){$("lerr").textContent=ERR[e.code]||"No se pudo enviar el correo."}};
$("pw").onclick=async()=>{try{await sendPasswordResetEmail(auth,me.email);toast("Correo enviado a "+me.email)}catch(e){toast("No se pudo enviar el correo")}};
$("out").onclick=()=>signOut(auth);
document.querySelector(".menu .pop").addEventListener("click",()=>document.querySelector(".menu").open=false);
$("pendOut").onclick=()=>signOut(auth);
$("pendRe").onclick=()=>entrar();

/* --- admin: aprobar cuentas tras verificar la compra en Hotmart --- */
const fecha=t=>t?.toDate?t.toDate().toLocaleDateString("es-CL"):"";
async function cargarCuentas(){const box=$("admList");box.innerHTML='<div class="empty">Cargando…</div>';
  try{const sn=await getDocs(collection(db,"entrenadores"));const L=[];sn.forEach(d=>L.push({id:d.id,...d.data()}));
    L.sort((a,b)=>(a.aprobado===true)-(b.aprobado===true)||(b.creado?.seconds||0)-(a.creado?.seconds||0));
    box.innerHTML=L.map(c=>`<div class="panel" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">
      <div><b>${esc(c.nombre)}</b> <br><span class="hint">${esc(c.email)}${c.club?", "+esc(c.club):""}. Registro: ${fecha(c.creado)}</span><br>
      <span class="hint">Código de compra: <b>${esc(c.compra||"no indicado")}</b>. Estado: <b>${c.role==="admin"?"administrador":c.aprobado===true?"aprobada":"pendiente"}</b></span></div>
      ${c.role==="admin"?"":`<button data-ap="${esc(c.id)}" data-v="${c.aprobado===true?0:1}" class="${c.aprobado===true?"":"pri"}">${c.aprobado===true?"Quitar acceso":"Aprobar"}</button>`}</div>`).join("")||'<div class="empty">Sin cuentas</div>';
  }catch(e){console.error(e);box.innerHTML='<div class="empty">No se pudieron leer las cuentas</div>'}}
$("adm").onclick=()=>{$("admd").showModal();cargarCuentas()};
$("admx").onclick=()=>$("admd").close();
$("admList").onclick=async e=>{const b=e.target.closest("[data-ap]");if(!b)return;const v=b.dataset.v==="1";b.disabled=true;
  try{await updateDoc(doc(db,"entrenadores",b.dataset.ap),{aprobado:v,aprobadoEn:serverTimestamp()});registrarLog(v?"Aprobar cuenta":"Quitar acceso",b.dataset.ap);toast(v?"Cuenta aprobada":"Acceso quitado");cargarCuentas()}
  catch(er){console.error(er);toast("No se pudo cambiar la cuenta");b.disabled=false}};

/* --- cálculos --- */
const doneN=s=>(s.done||[]).filter(Boolean).length;
const pct=s=>Math.round(doneN(s)/24*100);
const tests=s=>(s.tests||[]).slice().sort((a,b)=>a.date<b.date?-1:1);
const delta=(s,k)=>{const t=tests(s).filter(x=>x[k]!==""&&x[k]!=null);if(t.length<2)return null;return +t[t.length-1][k]-+t[0][k]};
const canUp=s=>s.level<3&&doneN(s)>=20&&(delta(s,"k10")>0||delta(s,"cad")>0);

/* --- vista --- */
function render(){
  const all=Object.values(al).sort((a,b)=>a.name.localeCompare(b.name));
  const avg=all.length?Math.round(all.reduce((t,s)=>t+pct(s),0)/all.length):0;
  $("sum").innerHTML=[[all.length,"Alumnos"],[avg+" %","Avance medio del plan"],[all.filter(canUp).length,"Listos para subir de nivel"],[[1,2,3].map(l=>all.filter(s=>s.level==l).length).join(" / "),"Básico / Intermedio / Avanzado"]].map(([b,s])=>`<div><b>${b}</b><small>${s}</small></div>`).join("");
  $("fl").innerHTML=[0,1,2,3].map(l=>`<button class="chip${flt==l?" on":""}" data-f="${l}">${l?LV[l]:"Todos"}</button>`).join("");
  const q=$("q").value.trim().toLowerCase();
  const vis=all.filter(s=>(!flt||s.level==flt)&&(!q||s.name.toLowerCase().includes(q)));
  $("list").innerHTML=vis.length?vis.map(s=>`<button class="st${s.id===sel?" on":""}" data-s="${esc(s.id)}"><span class="av lv${s.level}" aria-hidden="true"></span><span class="t"><div>${esc(s.name)}</div><small><span>${LV[s.level]}${s.belt?", cinturón "+esc(s.belt):""}${canUp(s)?' <span class="tag">listo para subir</span>':""}</span><span>${pct(s)} %</span></small><div class="bar"><i style="width:${pct(s)}%"></i></div></span></button>`).join(""):`<div class="empty">${all.length?"Nadie coincide con el filtro.":"Aún no hay alumnos.<br>Pulsa «+ Alumno» para empezar."}</div>`;
  renderDet();
}
function renderDet(){
  const s=al[sel],d=$("det");
  if(!s){d.innerHTML=`<div class="empty"><h2 style="color:var(--ink)">Elige un alumno</h2><p>Cada alumno recibe el plan de 8 semanas de su nivel (3 sesiones por semana). Puedes editar cualquier sesión, marcarla como hecha y registrar sus tests.</p><button class="pri" data-a="add">+ Agregar alumno</button></div>`;return}
  let h=`<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div><h2>${esc(s.name)}</h2><div class="meta">${LV[s.level]}${s.age?", "+esc(s.age)+" años":""}${s.belt?", cinturón "+esc(s.belt):""}. ${doneN(s)} de 24 sesiones hechas</div></div><div class="acts" style="margin:0"><button data-a="edit">Editar</button><button class="red" data-a="del">Borrar</button></div></div>`;
  if(canUp(s))h+=`<div class="note ok"><b>Listo para subir de nivel.</b> Completó ${doneN(s)} sesiones y mejoró su registro. <button class="pri" data-a="up" style="margin-left:6px">Pasar a ${LV[s.level+1]}</button></div>`;
  if(s.notes)h+=`<div class="note">${esc(s.notes)}</div>`;
  h+=`<div class="tabs">${[["plan","Plan de 8 semanas"],["test","Tests y progreso"]].map(([k,v])=>`<button class="chip${tab==k?" on":""}" data-t="${k}">${v}</button>`).join("")}</div>`;
  if(tab=="plan"){
    h+=`<div class="acts" style="margin:0 0 10px"><button data-a="reset">Restaurar plan del nivel</button></div><div class="grid"><div class="h">Semana</div>${S.map(x=>`<div class="h">${x}</div>`).join("")}`;
    for(let w=0;w<8;w++){h+=`<div class="wk">Sem. ${w+1}</div>`;for(let k=0;k<3;k++){const i=w*3+k,dn=s.done?.[i];h+=`<div class="cell${dn?" done":""}"><textarea data-p="${i}" aria-label="Semana ${w+1}, ${S[k]}">${esc(s.plan[w][k])}</textarea><label><input type="checkbox" data-d="${i}"${dn?" checked":""}> Hecha</label></div>`}}
    h+=`</div>`;
  }else{
    const t=tests(s);
    h+=`<details class="note" open><summary style="cursor:pointer;font-weight:700">Cómo se hace cada test</summary><dl class="tdef">
<dt>Patadas en 10 s</dt><dd>Bandal chagi alternando piernas contra un saco o cojín, lo más rápido posible durante 10 s. Grábalo y cuenta en el video las patadas que tocan el objetivo.</dd>
<dt>Salto vertical (cm)</dt><dd>De lado a una pared, con tiza en los dedos: marca con el brazo estirado y luego salta con contramovimiento (bajar y subir rápido). Anota la diferencia entre las dos marcas, el mejor de 3 intentos.</dd>
<dt>Control cadera (de 10)</dt><dd>10 bandal chagi seguidos con la misma pierna a la altura de la cadera, sin apoyar el pie entre patadas. Anota cuántas logra sin perder el equilibrio.</dd>
<dt>Control pecho (de 10)</dt><dd>Lo mismo, a la altura del pecho.</dd>
</dl><p class="hint" style="margin:8px 0 0">Hazlos antes de la semana 1 y al terminar la semana 8, en el mismo lugar, a la misma hora y con el mismo calentamiento.</p></details>`;
h+=`<form id="tf"><div class="row"><div><label for="td">Fecha</label><input id="td" type="date" value="${today()}"></div><div><label for="tk">Tipo</label><select id="tk"><option>Entrada</option><option>Control</option><option>Salida</option></select></div>${TESTS.map(([k,n,u])=>`<div><label for="t_${k}">${n}${u?" ("+u+")":""}</label><input id="t_${k}" type="number" inputmode="decimal" step="any" min="0"></div>`).join("")}</div><button class="pri" type="submit">Guardar test</button></form>`;
    h+=`<h3 style="margin:18px 0 6px">Progreso</h3><div class="row">${TESTS.map(([k,n,u])=>{const v=delta(s,k);return `<div class="panel" style="padding:12px"><small class="hint">${n}</small><div style="font-size:24px;font-weight:700" class="${v>0?"up":v<0?"down":""}">${v==null?"—":(v>0?"+":"")+(+v.toFixed(1))+" "+u}</div></div>`}).join("")}</div><p class="hint">Diferencia entre el primer y el último test registrado.</p>`;
    h+=t.length?`<div style="overflow-x:auto"><table><tr><th>Fecha</th><th>Tipo</th>${TESTS.map(([,n])=>`<th>${n}</th>`).join("")}<th></th></tr>${t.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.kind)}</td>${TESTS.map(([k])=>`<td class="n">${esc(x[k]??"")}</td>`).join("")}<td><button class="chip" data-x="${esc(x.id)}" aria-label="Borrar test">✕</button></td></tr>`).join("")}</table></div>`:`<div class="empty">Sin tests todavía. Registra el test de entrada antes de la semana 1.</div>`;
  }
  d.innerHTML=h;
}

/* --- eventos --- */
let editing=null;
const openForm=s=>{editing=s||null;$("dt").textContent=s?"Editar alumno":"Nuevo alumno";$("fn").value=s?.name||"";$("fa").value=s?.age||"";$("fb").value=s?.belt||"";$("fl2").value=s?.level||1;$("fo").value=s?.notes||"";$("dlg").showModal();$("fn").focus()};
$("add").onclick=()=>openForm();$("fc").onclick=()=>$("dlg").close();
$("f").onsubmit=e=>{e.preventDefault();const name=$("fn").value.trim();if(!name)return;const level=+$("fl2").value;
  let s=editing?{...editing}:{id:uid(),created:today(),plan:plan(level),done:Array(24).fill(false),tests:[]};
  if(editing&&editing.level!==level){s.plan=plan(level);s.done=Array(24).fill(false);toast("Nuevo nivel: plan reiniciado")}
  Object.assign(s,{name,age:$("fa").value,belt:$("fb").value.trim(),level,notes:$("fo").value.trim()});
  sel=s.id;$("dlg").close();save(s,editing?"Editar alumno":"Crear alumno")};
$("q").oninput=render;
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const s=al[sel];
  if(b.dataset.f!=null){flt=+b.dataset.f;render()}
  else if(b.dataset.s){sel=b.dataset.s;render();if(innerWidth<860)$("det").scrollIntoView({behavior:"smooth"})}
  else if(b.dataset.t){tab=b.dataset.t;renderDet()}
  else if(b.dataset.x&&s){save({...s,tests:s.tests.filter(t=>t.id!==b.dataset.x)},"Borrar test")}
  else if(b.dataset.a){const a=b.dataset.a;
    if(a=="add")openForm();else if(!s)return;
    else if(a=="edit")openForm(s);
    else if(a=="del"){if(b.dataset.sure){remove(s.id);toast("Alumno borrado")}else{b.dataset.sure=1;b.textContent="¿Seguro? Pulsa otra vez"}}
    else if(a=="reset"){if(b.dataset.sure){save({...s,plan:plan(s.level)});toast("Plan restaurado")}else{b.dataset.sure=1;b.textContent="Se pierden tus cambios: pulsa otra vez"}}
    else if(a=="up"){save({...s,level:s.level+1,plan:plan(s.level+1),done:Array(24).fill(false),tests:s.tests},"Subir de nivel");toast("¡Subió a "+LV[s.level+1]+"!")}}
});
document.addEventListener("change",e=>{const s=al[sel];if(!s)return;const el=e.target;
  if(el.dataset.d!=null){const done=[...(s.done||Array(24).fill(false))];done[+el.dataset.d]=el.checked;save({...s,done})}
  else if(el.dataset.p!=null){const i=+el.dataset.p,p=s.plan.map(r=>[...r]);p[i/3|0][i%3]=el.value;save({...s,plan:p});toast("Sesión guardada")}});
document.addEventListener("submit",e=>{if(e.target.id!=="tf")return;e.preventDefault();const s=al[sel];
  const t={id:uid(),date:$("td").value||today(),kind:$("tk").value};let any=false;for(const[k]of TESTS){const v=$("t_"+k).value;t[k]=v;if(v!=="")any=true}
  if(!any)return toast("Anota al menos un resultado");save({...s,tests:[...(s.tests||[]),t]},"Registrar test");toast("Test guardado")});
$("bk").onclick=()=>{$("bkt").value=JSON.stringify(Object.values(al));$("bkd").showModal()};
$("bkx").onclick=()=>$("bkd").close();
$("bkc").onclick=async()=>{try{await navigator.clipboard.writeText($("bkt").value);toast("Copiado")}catch(e){$("bkt").select();toast("Selecciona y copia el texto")}};
$("bki").onclick=async()=>{try{const arr=JSON.parse($("bkt").value);if(!Array.isArray(arr))throw 0;let n=0;
  for(const s of arr){if(!s||!s.id||!s.name||!Array.isArray(s.plan))continue;await save({id:String(s.id),name:String(s.name),age:s.age||"",belt:s.belt||"",level:[1,2,3].includes(+s.level)?+s.level:1,notes:s.notes||"",created:s.created||today(),plan:s.plan,done:Array.isArray(s.done)?s.done:Array(24).fill(false),tests:Array.isArray(s.tests)?s.tests:[]});n++}
  $("bkd").close();toast(n+" alumnos importados")}catch(e){toast("El texto no es un respaldo válido")}};
render();

