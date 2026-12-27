(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(!BQAUTH.logged()){location.replace('index.html');return}
$('#s').onclick=()=>BQAUTH.logout();
const msg=t=>{$('#msg').textContent=t||''};
/* HTML vindo do banco: remove tudo que não seja texto, figura e fórmula */
function limpar(h){const d=new DOMParser().parseFromString(String(h||''),'text/html');
 d.querySelectorAll('script,iframe,object,embed,link,meta,style,form,base,svg,audio,video,input,button,textarea,select').forEach(n=>n.remove());
 d.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes]){const k=a.name.toLowerCase(),v=a.value.trim().toLowerCase();
  if(k.startsWith('on')||k==='href'||k==='srcset'||k==='formaction'||k==='xlink:href'||(k==='src'&&!/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/.test(v))||(k==='style'&&/url\(|expression|javascript/.test(v)))n.removeAttribute(a.name)}});
 return d.body.innerHTML}
let ME=null,FID=null;
async function lista(){FID=null;$('#ficha').classList.add('hid');$('#lista').classList.remove('hid');$('#v').classList.add('hid');$('#h').textContent='🎓 Olá, '+(ME.nome||ME.email)+'!';
 try{const L=await BQAUTH.rpc('bq_aluno_fichas',{})||[];
  $('#lista').innerHTML=(ME.turma?'<p class="m">Turma: '+esc(ME.turma)+'</p>':'')+(L.length?L.map((f,i)=>'<div class="c"><h2>'+esc(f.titulo)+'</h2><div class="m">'+f.total+' questões'+(f.prazo?' · prazo '+new Date(f.prazo).toLocaleString('pt-BR'):'')+'</div><div style="margin-top:6px">'+(f.enviado?'✅ Enviada'+(f.libera_gabarito&&f.acertos!=null?' · <b>nota '+f.acertos+'/'+f.total+'</b>':''):(f.respondidas?'✏️ '+f.respondidas+'/'+f.total+' respondidas':'Não começou'))+'</div><button class="bt" data-i="'+i+'">'+(f.enviado?'Ver':'Abrir')+'</button></div>').join(''):'<div class="c">Nenhuma ficha liberada para você ainda.</div>');
  $('#lista').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>abrir(L[b.dataset.i].id))}catch(e){msg('Não consegui carregar as fichas: '+e.message)}}
async function abrir(id){msg('');FID=id;
 try{const j=await BQAUTH.rpc('bq_aluno_ficha',{p_id:id});
  $('#lista').classList.add('hid');const F=$('#ficha');F.classList.remove('hid');$('#v').classList.remove('hid');$('#h').textContent=j.titulo;
  const R=j.respostas||{};const env=j.enviado;
  F.innerHTML=(j.instrucoes?'<div class="c m">'+esc(j.instrucoes)+'</div>':'')+(env?'<div class="c"><span class="nota">'+(j.acertos!=null?'Nota: '+j.acertos+' de '+j.total:'Ficha enviada ✅')+'</span></div>':'')+
   j.questoes.map(q=>'<div class="c q" data-o="'+q.ordem+'"><div class="m">Questão '+q.ordem+'</div><div class="body">'+limpar(q.html)+'</div><div class="alts">'+'ABCDE'.split('').map(l=>{let c='';const r=R[q.ordem];if(r===l)c='on';if(env&&q.gabarito){if(q.gabarito===l)c=(r===l?'ok':'gab');else if(r===l)c='er'}return '<button data-l="'+l+'" class="'+c+'"'+(env?' disabled':'')+'>'+l+'</button>'}).join('')+'</div></div>').join('')+
   (env?'':'<div class="c"><div class="m" id="cont"></div><button class="bt g" id="env">Enviar ficha</button><div class="m">Depois de enviar, não dá para mudar as respostas.</div></div>');
  const cont=()=>{const n=Object.keys(R).length,e=$('#cont');if(e)e.textContent=n+' de '+j.questoes.length+' questões respondidas'};cont();
  if(!env){F.querySelectorAll('.q').forEach(q=>q.querySelectorAll('.alts button').forEach(b=>b.onclick=async()=>{const o=q.dataset.o,l=b.dataset.l,igual=R[o]===l;
   try{await BQAUTH.rpc('bq_aluno_responder',{p_id:id,p_ordem:+o,p_alt:igual?'':l});if(igual)delete R[o];else R[o]=l;q.querySelectorAll('.alts button').forEach(x=>x.classList.toggle('on',R[o]===x.dataset.l));cont()}catch(e){msg(e.message)}}));
   $('#env').onclick=async()=>{const falta=j.questoes.length-Object.keys(R).length;if(!confirm((falta?'Faltam '+falta+' questão(ões) sem resposta. ':'')+'Enviar a ficha agora? Não dá para mudar depois.'))return;try{await BQAUTH.rpc('bq_aluno_enviar',{p_id:id});abrir(id)}catch(e){msg(e.message)}}}
  scrollTo(0,0)}catch(e){msg('Não consegui abrir: '+e.message)}}
$('#v').onclick=()=>{msg('');lista()};
BQAUTH.eu().then(e=>{if(!e){BQAUTH.logout();return}if(e.papel!=='aluno'){location.replace('app.html');return}ME=e;lista()}).catch(e=>msg('Erro: '+e.message));
})();
