/* Avisos por e-mail aos estudantes (função "notificar" do Supabase) */
(function(){
const U='https://wzfstallegpihgihiefg.supabase.co',K='sb_publishable_TcrH8oRXCNM3x_AMbK9MPA_p9Mt4nRn';
function toast(t,cor){const d=document.createElement('div');d.textContent=t;d.setAttribute('role','status');
 d.style.cssText='position:fixed;left:50%;bottom:76px;transform:translateX(-50%);max-width:90vw;background:'+(cor||'#1c2540')+';color:#fff;padding:11px 16px;border-radius:10px;font:600 14px Arial,sans-serif;z-index:100000;box-shadow:0 6px 24px rgba(0,0,0,.3);text-align:center';
 document.body.appendChild(d);setTimeout(()=>d.remove(),7000)}
window.bqAvisar=async function(tipo,fid,silencioso){
 try{const t=BQAUTH.token();if(!t)return null;
  const r=await fetch(U+'/functions/v1/notificar',{method:'POST',headers:{apikey:K,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({tipo:tipo,ficha_id:fid})});
  const j=await r.json().catch(()=>({ok:false,erro:'HTTP '+r.status}));
  if(!silencioso){
   if(j.erro==='nao_configurado')toast('✉ Aviso por e-mail ainda não está ativado (falta guardar a senha de app no Supabase).','#9a5b00');
   else if(j.enviados>0)toast('✉ '+j.enviados+' estudante'+(j.enviados>1?'s':'')+' avisado'+(j.enviados>1?'s':'')+' por e-mail'+(j.falhas?' ('+j.falhas+' falha'+(j.falhas>1?'s':'')+')':'')+'.','#1e7a3c');
   else if(j.erro)toast('✉ Não consegui enviar o e-mail: '+(j.detalhe||j.erro),'#b3261e')}
  return j}catch(e){if(!silencioso)toast('✉ Não consegui enviar o aviso por e-mail.','#b3261e');return null}};
window.bqConvidar=async function(emails){
 try{const t=BQAUTH.token();if(!t)return {ok:false,erro:'sem_login'};
  const r=await fetch(U+'/functions/v1/convidar',{method:'POST',headers:{apikey:K,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({emails:emails})});
  const j=await r.json().catch(()=>({ok:false,erro:'HTTP '+r.status}));
  if(j.enviados>0)toast('✉ Convite enviado a '+j.enviados+' estudante'+(j.enviados>1?'s':'')+(j.falhas?' ('+j.falhas+' falha'+(j.falhas>1?'s':'')+')':'')+'.','#1e7a3c');
  else if(j.ja&&!j.falhas)toast('Esses estudantes já criaram a conta. 👍','#1c2540');
  return j}catch(e){return {ok:false,erro:'rede'}}};
})();
