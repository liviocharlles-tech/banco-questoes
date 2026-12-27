/* Sincronização com a nuvem (Supabase): questões adicionadas, correções por IA e o seu estado
   (usadas, gabaritos, conteúdos, ocultas, soluções, dificuldade, fichas salvas).
   Vale no computador e no celular. Só o seu login lê e grava (regra de acesso no banco). */
(function(){
if(!window.BQAUTH||!BQAUTH.logged())return;
const REST='https://wzfstallegpihgihiefg.supabase.co/rest/v1/',K='sb_publishable_TcrH8oRXCNM3x_AMbK9MPA_p9Mt4nRn';
const ls=window.localStorage,set0=Storage.prototype.setItem,get0=Storage.prototype.getItem;
const H=(x)=>Object.assign({apikey:K,Authorization:'Bearer '+BQAUTH.token(),'Content-Type':'application/json'},x||{});
const MAPS=['bq_used','bq_topics','bq_gab','bq_sol','bq_prov','bq_dif','bq_hide','bq_fix','bq_aud','bq_ox'];
const LISTS=['bq_salvos'];           /* listas de objetos com "id" (viram mapas para mesclar) */
const SELK='bq_sel';                 /* seleção atual: lista de ids, vira mapa {id:1} */
const KEYS=MAPS.concat(LISTS,[SELK]);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+s.length.toString(36)};
const hv=v=>hash(JSON.stringify(v===undefined?null:v));
const jget=(k,d)=>{try{const r=get0.call(ls,k);return r?JSON.parse(r):d}catch(e){return d}};
const jset=(k,v)=>{try{set0.call(ls,k,JSON.stringify(v));return true}catch(e){return false}};

/* mapa local de uma chave */
function toMap(key,raw){
 if(key===SELK){const o={};if(Array.isArray(raw))for(const x of raw)o[x]=1;return o}
 if(LISTS.includes(key)){const o={};if(Array.isArray(raw))for(const x of raw)if(x&&x.id!=null)o[x.id]=x;return o}
 return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}}
function fromMap(key,map){
 if(key===SELK){const a=jget(SELK,[]).filter(x=>x in map);const s=new Set(a);for(const k in map)if(!s.has(k))a.push(k);return a}
 if(LISTS.includes(key))return Object.values(map).sort((a,b)=>(b.t||0)-(a.t||0)).slice(0,300);
 return map}
const localMap=k=>toMap(k,jget(k,null));

/* ---- mescla de 3 lados: base (hash do que já estava sincronizado), local e nuvem ---- */
function merge3(baseH,local,cloud){
 const out={},keys=new Set([...Object.keys(local),...Object.keys(cloud),...Object.keys(baseH)]);
 for(const k of keys){
  const inL=k in local,inC=k in cloud,inB=k in baseH;
  const changed=inL?(!inB||hv(local[k])!==baseH[k]):inB;   /* mudou (ou foi apagado) neste aparelho */
  if(changed){if(inL)out[k]=local[k]}
  else if(inC)out[k]=cloud[k];
 }
 return out}
if(window.__NUVEM_TEST__)window.__NUVEM_TEST__={merge3,hv,toMap,fromMap};

let BASE=jget('bq_nb',{});               /* {chave:{id:hash}} */
const saveBase=()=>jset('bq_nb',BASE);
let ok=true;                              /* false se estiver offline ou sem permissão */
let DIRTY={};                             /* {chave:true} aguardando envio */

/* ---- 1) ao abrir: traz o estado da nuvem ANTES do aplicativo ler o armazenamento ---- */
function carregarEstado(){
 try{const x=new XMLHttpRequest();x.open('GET',REST+'bq_nuvem?tipo=eq.estado&select=id,meta',false);const h=H();for(const k in h)x.setRequestHeader(k,h[k]);x.setRequestHeader('Cache-Control','no-cache');x.send();
  if(x.status!==200)return null;const o={};for(const r of JSON.parse(x.responseText))o[r.id]=r.meta||{};return o}catch(e){return null}}
const nuvem=carregarEstado();
if(nuvem===null)ok=false;
else{
 for(const key of KEYS){
  try{
   const local=localMap(key),cloud=nuvem[key]||{},baseH=BASE[key]||{};
   const res=merge3(baseH,local,cloud);
   /* adota o resultado no aparelho */
   if(JSON.stringify(res)!==JSON.stringify(local)||(LISTS.includes(key)&&get0.call(ls,key)===null&&Object.keys(res).length)){
    if(Object.keys(res).length||get0.call(ls,key)!==null)jset(key,fromMap(key,res));
   }
   const nb={};for(const k in res)nb[k]=hv(res[k]);BASE[key]=nb;
   /* o que a nuvem ainda não tem */
   for(const k in res){if(!(k in cloud)||hv(cloud[k])!==hv(res[k])){DIRTY[key]=true;break}}
   if(!DIRTY[key])for(const k in cloud)if(!(k in res)){DIRTY[key]=true;break}
  }catch(e){}
 }
 saveBase();
}

/* ---- 2) envia as mudanças (só as entradas alteradas) ---- */
let busy={};
async function rpc(fn,body){const r=await fetch(REST+'rpc/'+fn,{method:'POST',headers:H(),body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);return true}
function parts(set){/* divide em blocos de ~350 KB */
 const out=[];let cur={},sz=0;
 for(const k in set){const s=JSON.stringify(set[k]).length+k.length+8;if(sz+s>350000&&Object.keys(cur).length){out.push(cur);cur={};sz=0}cur[k]=set[k];sz+=s}
 if(Object.keys(cur).length)out.push(cur);return out}
async function enviarChave(key){
 if(!ok||busy[key])return;busy[key]=true;
 try{
  const local=localMap(key),baseH=BASE[key]||{};
  const set={},del=[];
  for(const k in local)if(!(k in baseH)||hv(local[k])!==baseH[k])set[k]=local[k];
  for(const k in baseH)if(!(k in local))del.push(k);
  /* proteção: não propaga uma "limpeza em massa" */
  const totBase=Object.keys(baseH).length;
  const delOk=key===SELK||del.length<=50||del.length<=totBase*0.5?del:[];
  const nSet=Object.keys(set).length;
  if(!nSet&&!delOk.length){delete DIRTY[key];return}
  const blocos=parts(set);
  if(!blocos.length)blocos.push({});
  for(let i=0;i<blocos.length;i++){
   await rpc('bq_estado_patch',{p_chave:key,p_set:blocos[i],p_del:i===0?delOk:[]});
   for(const k in blocos[i])baseH[k]=hv(blocos[i][k]);
  }
  for(const k of delOk)delete baseH[k];
  BASE[key]=baseH;saveBase();delete DIRTY[key];
 }catch(e){DIRTY[key]=true}
 finally{busy[key]=false}}
let tm={};
function agendar(key,ms){clearTimeout(tm[key]);tm[key]=setTimeout(()=>enviarChave(key),ms==null?1500:ms)}
Storage.prototype.setItem=function(k,v){const r=set0.apply(this,arguments);if(this===ls&&KEYS.includes(k)&&ok)agendar(k);return r};
if(ok)for(const key in DIRTY)agendar(key,2500);
setInterval(()=>{if(!ok||document.hidden)return;for(const key of KEYS)if(DIRTY[key])agendar(key,0)},30000);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ok)for(const key of KEYS)enviarChave(key)});
window.addEventListener('pagehide',()=>{if(ok)for(const key of KEYS)enviarChave(key)});

/* ---- 3) questões adicionadas e correções por IA (conteúdo) ---- */
const toast=t=>{try{let d=document.getElementById('bqNuvemT');if(!d){d=document.createElement('div');d.id='bqNuvemT';d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:60;background:#17233c;color:#fff;padding:9px 16px;border-radius:999px;font-size:13.5px;box-shadow:0 6px 24px rgba(0,0,0,.3);display:none';document.body.appendChild(d)}d.textContent=t;d.style.display='block';clearTimeout(d._t);d._t=setTimeout(()=>d.style.display='none',4500)}catch(e){}};
const opened={};
function openDb(name,ver){if(opened[name])return opened[name];return opened[name]=new Promise((res,rej)=>{const r=indexedDB.open(name,ver);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onupgradeneeded=()=>{const d=r.result;
  if(name==='bq_extra'){if(!d.objectStoreNames.contains('q'))d.createObjectStore('q',{keyPath:'id'});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id'})}
  else if(!d.objectStoreNames.contains('f'))d.createObjectStore('f',{keyPath:'id'})}})}
const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const done=t=>new Promise((res,rej)=>{t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});

async function localIds(){
 const e=await openDb('bq_extra',2),f=await openDb('bq_fix',1);
 const ex=await req(e.transaction('meta').objectStore('meta').getAllKeys());
 const fx=await req(f.transaction('f').objectStore('f').getAllKeys());
 return{extra:new Set(ex),fix:new Set(fx)}}
async function nuvemIds(){
 const out=[];for(let off=0;;off+=1000){
  const r=await fetch(REST+'bq_nuvem?tipo=in.(extra,fix)&select=tipo,id,apagado&order=id&limit=1000&offset='+off,{headers:H()});
  if(!r.ok)throw new Error('HTTP '+r.status);const a=await r.json();out.push(...a);if(a.length<1000)break}
 return out}
async function lerLocal(tipo,id){
 if(tipo==='extra'){const d=await openDb('bq_extra',2);const t=d.transaction(['q','meta']);const q=await req(t.objectStore('q').get(id)),m=await req(t.objectStore('meta').get(id));if(!q||!m)return null;
  return{tipo,id,meta:m,h:q.h||null,m:q.m||null}}
 const d=await openDb('bq_fix',1);const r=await req(d.transaction('f').objectStore('f').get(id));if(!r)return null;
 return{tipo,id,meta:{note:r.note||'',at:r.at||0},h:r.h||null,m:r.m||null}}
async function upsert(rows){
 const r=await fetch(REST+'bq_nuvem?on_conflict=user_id,tipo,id',{method:'POST',headers:H({Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify(rows)});
 if(!r.ok)throw new Error('HTTP '+r.status+' '+(await r.text()).slice(0,100))}
async function enviarLinhas(rows){
 let cur=[],sz=0;
 for(const x of rows){const s=(x.m||'').length+(x.h||'').length+JSON.stringify(x.meta||{}).length+100;
  if(sz+s>1200000&&cur.length){await upsert(cur);cur=[];sz=0}cur.push(x);sz+=s}
 if(cur.length)await upsert(cur)}
async function gravarLocal(r){
 if(r.tipo==='extra'){const d=await openDb('bq_extra',2);const t=d.transaction(['q','meta'],'readwrite');
  t.objectStore('q').put({id:r.id,h:r.h||null,m:r.m});t.objectStore('meta').put(r.meta);await done(t);
  try{if(window.QINDEX&&!window.QINDEX.some(x=>x.id===r.id)&&window.IAapi&&IAapi.addToIndex)IAapi.addToIndex(r.meta)}catch(e){}}
 else{const d=await openDb('bq_fix',1);const t=d.transaction('f','readwrite');t.objectStore('f').put({id:r.id,m:r.m,h:r.h,note:(r.meta&&r.meta.note)||'',at:(r.meta&&r.meta.at)||Date.now()});await done(t)}}
async function apagarLocal(tipo,id){
 if(tipo==='extra'){if(window.__removeExtraLocal)await window.__removeExtraLocal(id);else{const d=await openDb('bq_extra',2);const t=d.transaction(['q','meta'],'readwrite');t.objectStore('q').delete(id);t.objectStore('meta').delete(id);await done(t);try{const I=window.QINDEX,i=I.findIndex(x=>x.id===id);if(i>=0)I.splice(i,1)}catch(e){}}}
 else{const d=await openDb('bq_fix',1);const t=d.transaction('f','readwrite');t.objectStore('f').delete(id);await done(t)}}

/* exclusões feitas neste aparelho (ficam na fila se estiver sem internet) */
const filaDel=()=>jget('bq_ndel',[]);
async function enviarExclusoes(){
 const f=filaDel();if(!f.length)return;
 try{await upsert(f.map(x=>({tipo:x.tipo,id:x.id,meta:{},h:null,m:null,apagado:true,atualizado_em:new Date().toISOString()})));jset('bq_ndel',[])}catch(e){}}
function marcarExcluida(tipo,id){const f=filaDel();if(!f.some(x=>x.tipo===tipo&&x.id===id))f.push({tipo,id});jset('bq_ndel',f);enviarExclusoes()}

let rodando=false,ultimo={baixadas:0,enviadas:0,apagadas:0,erro:''};
async function sincronizar(manual){
 if(!ok||rodando)return ultimo;rodando=true;const res={baixadas:0,enviadas:0,apagadas:0,erro:''};
 try{
  await enviarExclusoes();
  const [loc,cl]=await Promise.all([localIds(),nuvemIds()]);
  const pend=new Set(filaDel().map(x=>x.tipo+'|'+x.id));
  const cmap=new Map(cl.map(r=>[r.tipo+'|'+r.id,r]));
  const baixar=[],enviar=[];
  for(const r of cl){
   const ex=(r.tipo==='extra'?loc.extra:loc.fix).has(r.id);
   if(r.apagado){if(ex&&r.tipo==='extra'){await apagarLocal(r.tipo,r.id);res.apagadas++}}
   else if(!ex)baixar.push(r)}
  for(const tipo of ['extra','fix'])for(const id of loc[tipo])if(!cmap.has(tipo+'|'+id)&&!pend.has(tipo+'|'+id))enviar.push({tipo,id});
  /* baixar */
  let fixNovo=false;
  for(let i=0;i<baixar.length;i+=8){
   const lote=baixar.slice(i,i+8);
   for(const tipo of ['extra','fix']){const ids=lote.filter(x=>x.tipo===tipo).map(x=>x.id);if(!ids.length)continue;
    const r=await fetch(REST+'bq_nuvem?tipo=eq.'+tipo+'&id=in.('+ids.map(x=>'"'+x+'"').join(',')+')&select=tipo,id,meta,h,m',{headers:H()});
    if(!r.ok)throw new Error('HTTP '+r.status);
    for(const row of await r.json()){await gravarLocal(row);res.baixadas++;if(tipo==='fix')fixNovo=true}}}
  /* enviar */
  const rows=[];for(const x of enviar){const l=await lerLocal(x.tipo,x.id);if(l)rows.push(l)}
  if(rows.length){await enviarLinhas(rows);res.enviadas=rows.length}
  if(res.baixadas||res.apagadas){try{window.refreshBank&&window.refreshBank()}catch(e){}}
  if(fixNovo&&!sessionStorage.getItem('bq_nrl')){sessionStorage.setItem('bq_nrl','1');toast('☁ Correções por IA atualizadas — recarregando…');setTimeout(()=>location.reload(),1200)}
  else if(manual||res.baixadas||res.enviadas||res.apagadas){const p=[];if(res.baixadas)p.push(res.baixadas+' recebida(s)');if(res.enviadas)p.push(res.enviadas+' enviada(s)');if(res.apagadas)p.push(res.apagadas+' removida(s)');toast('☁ '+(p.length?'Sincronizado: '+p.join(', '):'Tudo sincronizado'))}
 }catch(e){res.erro=String(e&&e.message||e);if(manual)toast('☁ Não consegui sincronizar agora ('+res.erro+')')}
 finally{rodando=false;ultimo=res}
 return res}
window.bqSincronizar=()=>sincronizar(true);

/* liga a exclusão de questão adicionada à nuvem e inicia a sincronização */
function ligar(){
 if(!window.IAready||typeof window.removeExtra!=='function')return false;
 if(!window.__removeExtraLocal){const r0=window.removeExtra;window.__removeExtraLocal=r0;window.removeExtra=async id=>{await r0(id);marcarExcluida('extra',id)}}
 return true}
(async()=>{
 if(!ok)return;
 for(let i=0;i<60&&!ligar();i++)await new Promise(r=>setTimeout(r,250));
 try{await window.IAready}catch(e){}
 await sincronizar(false);
 setInterval(()=>{if(!document.hidden)sincronizar(false)},45000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizar(false)});
 window.addEventListener('online',()=>{sincronizar(false);for(const key of KEYS)if(DIRTY[key])agendar(key,0)});
})();

/* botão no menu ⋯ */
function menu(){const p=document.querySelector('.menu .pop');if(!p||document.getElementById('bqNuvemBtn'))return;
 const b=document.createElement('button');b.id='bqNuvemBtn';b.textContent='☁ Sincronizar agora';
 b.onclick=async()=>{b.disabled=true;await sincronizar(true);for(const key of KEYS)await enviarChave(key);b.disabled=false};p.appendChild(b)}
document.addEventListener('DOMContentLoaded',menu);setTimeout(menu,800);setTimeout(menu,2500);
})();
