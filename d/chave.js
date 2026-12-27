/* Chave da API (Anthropic) guardada na sua conta, no Supabase: vale no computador e no celular.
   Só o seu login lê a sua chave (regra de acesso por usuário no banco de dados). */
(function(){
if(!window.BQAUTH||!BQAUTH.logged())return;
const U='https://wzfstallegpihgihiefg.supabase.co/rest/v1/bq_chave_api',K='sb_publishable_TcrH8oRXCNM3x_AMbK9MPA_p9Mt4nRn';
const ls=window.localStorage,set0=Storage.prototype.setItem,get0=Storage.prototype.getItem,rm0=Storage.prototype.removeItem;
const H=()=>({apikey:K,Authorization:'Bearer '+BQAUTH.token(),'Content-Type':'application/json'});
let ok=true;
function carregar(){
 try{const x=new XMLHttpRequest();x.open('GET',U+'?select=chave,modelo&limit=1',false);const h=H();for(const k in h)x.setRequestHeader(k,h[k]);x.setRequestHeader('Cache-Control','no-cache');x.send();
  if(x.status!==200)return null;const a=JSON.parse(x.responseText);return a[0]||{}}catch(e){return null}}
const nuvem=carregar();
if(nuvem===null)ok=false;
if(nuvem&&nuvem.chave){set0.call(ls,'bq_key',nuvem.chave);if(nuvem.modelo)set0.call(ls,'bq_model',nuvem.modelo)}
let t=null;
function enviar(){
 if(!ok)return;clearTimeout(t);t=setTimeout(()=>{
  const chave=get0.call(ls,'bq_key')||'',modelo=get0.call(ls,'bq_model')||'';if(!chave)return;
  fetch(U+'?on_conflict=user_id',{method:'POST',headers:Object.assign(H(),{Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({chave,modelo,atualizado_em:new Date().toISOString()})}).then(r=>{if(r.ok){window.BQ_CHAVE_NUVEM=true}}).catch(()=>{})},700)}
Storage.prototype.setItem=function(k,v){const r=set0.apply(this,arguments);if(this===ls&&(k==='bq_key'||k==='bq_model'))enviar();return r};
/* se esta máquina já tinha chave e a nuvem não, envia agora */
if(ok&&nuvem&&!nuvem.chave&&get0.call(ls,'bq_key'))enviar();
/* botão no menu ⋯ para apagar a chave da nuvem */
function menu(){const p=document.querySelector('.menu .pop');if(!p||document.getElementById('bqChaveDel'))return;
 const b=document.createElement('button');b.id='bqChaveDel';b.textContent='Apagar chave da API (nuvem)';
 b.onclick=()=>{if(!confirm('Apagar a chave da API da nuvem e deste aparelho? Você precisará digitá-la de novo para usar a IA.'))return;
  fetch(U+'?user_id=not.is.null',{method:'DELETE',headers:H()}).then(r=>{rm0.call(ls,'bq_key');alert(r.ok?'Chave apagada da nuvem e deste aparelho.':'Apaguei deste aparelho, mas não consegui apagar da nuvem agora.')}).catch(()=>{rm0.call(ls,'bq_key')})};
 p.appendChild(b)}
document.addEventListener('DOMContentLoaded',menu);setTimeout(menu,800);setTimeout(menu,2500);
})();
