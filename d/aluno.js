(function(){
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(!BQAUTH.logged()){location.replace('index.html');return}
$('#s').onclick=()=>BQAUTH.logout();
const msg=t=>{$('#msg').textContent=t||''};
/* HTML vindo do banco: remove tudo que não seja texto, figura e fórmula */
const semGab=h=>String(h||'').replace(/<p[^>]*>\s*(<[^>]+>\s*)*(resposta|gabarito)\s*(correta)?\s*:?\s*[\[\(]?\s*[A-E]\s*[\]\)]?\s*\.?\s*(<\/[^>]+>\s*)*<\/p>/gi,'').replace(/(^|>)\s*(resposta|gabarito)\s*(correta)?\s*:?\s*[\[\(]\s*[A-E]\s*[\]\)]\s*\.?\s*(?=<|$)/gi,'$1');
function limpar(h){h=semGab(h);const d=new DOMParser().parseFromString(String(h||''),'text/html');
 d.querySelectorAll('script,iframe,object,embed,link,meta,style,form,base,svg,audio,video,input,button,textarea,select').forEach(n=>n.remove());
 d.querySelectorAll('*').forEach(n=>{for(const a of [...n.attributes]){const k=a.name.toLowerCase(),v=a.value.trim().toLowerCase();
  if(k.startsWith('on')||k==='href'||k==='srcset'||k==='formaction'||k==='xlink:href'||(k==='src'&&!/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/.test(v))||(k==='style'&&/url\(|expression|javascript/.test(v)))n.removeAttribute(a.name)}});
 return d.body.innerHTML}
function comprimir(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);let W=im.width,Hh=im.height,L=1400;const k=Math.min(1,L/Math.max(W,Hh));W=Math.round(W*k);Hh=Math.round(Hh*k);
 const c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,Hh);g.drawImage(im,0,0,W,Hh);
 let q=.75,d=c.toDataURL('image/jpeg',q);while(d.length>800000&&q>.3){q-=.1;d=c.toDataURL('image/jpeg',q)}
 if(d.length>800000)return rej(new Error('Foto grande demais. Tente de mais longe ou com menos detalhes.'));res(d)};im.onerror=()=>rej(new Error('Não consegui ler essa imagem.'));im.src=u})}
let ME=null,FID=null;
async function lista(){FID=null;$('#ficha').classList.add('hid');$('#lista').classList.remove('hid');$('#v').classList.add('hid');$('#h').textContent='🎓 Olá, '+(ME.nome||ME.email)+'!';
 try{const L=await BQAUTH.rpc('bq_aluno_fichas',{})||[];
  $('#lista').innerHTML=(ME.turma?'<p class="m">Turma: '+esc(ME.turma)+'</p>':'')+(L.length?L.map((f,i)=>'<div class="c"><h2>'+esc(f.titulo)+'</h2><div class="m">'+f.total+' questões'+(f.prazo?' · prazo '+new Date(f.prazo).toLocaleString('pt-BR'):'')+'</div><div style="margin-top:6px">'+(f.enviado?'✅ Enviada'+(f.libera_gabarito&&f.acertos!=null?' · <b>nota '+f.acertos+'/'+f.total+'</b>':(f.corrigido?' · corrigida':' · ⏳ aguardando correção do professor')):(f.respondidas?'✏️ '+f.respondidas+'/'+f.total+' respondidas':'Não começou'))+'</div><button class="bt" data-i="'+i+'">'+(f.enviado?'Ver':'Abrir')+'</button></div>').join(''):'<div class="c">Nenhuma ficha liberada para você ainda.</div>');
  $('#lista').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>abrir(L[b.dataset.i].id))}catch(e){msg('Não consegui carregar as fichas: '+e.message)}}
async function abrir(id){msg('');FID=id;
 try{const j=await BQAUTH.rpc('bq_aluno_ficha',{p_id:id});
  $('#lista').classList.add('hid');const F=$('#ficha');F.classList.remove('hid');$('#v').classList.remove('hid');$('#h').textContent=j.titulo;
  const R=j.respostas||{};const env=j.enviado;let FT=[],CO={};try{FT=await BQAUTH.rpc('bq_aluno_fotos',{p_id:id})||[]}catch(e){}if(env)try{for(const c of(await BQAUTH.rpc('bq_aluno_correcoes',{p_id:id})||[]))CO[c.ordem]=c}catch(e){}
  F.innerHTML='<div class="noprint" style="margin-bottom:10px"><button class="bt" id="pr" style="margin:0">🖨 Imprimir / salvar em PDF</button></div><div class="pt"><b>'+esc(j.titulo)+'</b><br>Estudante: '+esc(ME.nome||ME.email)+(ME.turma?' · Turma: '+esc(ME.turma):'')+'</div>'+(j.instrucoes?'<div class="c m">'+esc(j.instrucoes)+'</div>':'')+(env?'<div class="c"><span class="nota">'+(j.acertos!=null?'Nota: '+j.acertos+' de '+j.total:(j.corrigido?'Ficha corrigida ✅':'Ficha enviada ✅ — aguardando a correção do professor. O resultado aparece aqui depois dela.'))+'</span></div>':'')+
   j.questoes.map(q=>'<div class="c q" data-o="'+q.ordem+'"><div class="m">Questão '+q.ordem+'</div><div class="body">'+limpar(q.html)+'</div><div class="alts">'+'ABCDE'.split('').map(l=>{let c='';const r=R[q.ordem];if(r===l)c='on';if(env&&q.gabarito){if(q.gabarito===l)c=(r===l?'ok':'gab');else if(r===l)c='er'}return '<button data-l="'+l+'" class="'+c+'"'+(env?' disabled':'')+'>'+l+'</button>'}).join('')+'</div><div class="fts"></div>'+(env?'':'<div><button class="bt cam" style="background:#6b7686">📷 Foto do cálculo</button><input type="file" accept="image/*" class="fi hid"></div>')+(CO[q.ordem]?'<div class="cor '+(CO[q.ordem].status||'')+'">'+({certo:'✅ Certo',parcial:'🟡 Parcialmente certo',errado:'❌ Errado'}[CO[q.ordem].status]||'💬 Comentário do professor')+(CO[q.ordem].comentario?': '+esc(CO[q.ordem].comentario):'')+'</div>':'')+'</div>').join('')+
   (env?'':'<div class="c"><div class="m" id="cont"></div><button class="bt g" id="env">Enviar ficha</button><div class="m">Depois de enviar, não dá para mudar as respostas.</div></div>');
  $('#pr').onclick=()=>{const t=document.title;document.title=j.titulo;window.print();document.title=t};
  const cont=()=>{const n=Object.keys(R).length,e=$('#cont');if(e)e.textContent=n+' de '+j.questoes.length+' questões respondidas'};cont();
  const fotos=o=>FT.filter(f=>String(f.ordem)===String(o));
  const desenha=q=>{const o=q.dataset.o,box=q.querySelector('.fts');box.innerHTML=fotos(o).map(f=>'<span class="th"><img src="'+f.img+'" alt="cálculo">'+(env?'':'<button data-n="'+f.n+'" title="Remover">✕</button>')+'</span>').join('');
   box.querySelectorAll('button[data-n]').forEach(b=>b.onclick=async()=>{try{await BQAUTH.rpc('bq_aluno_foto_remover',{p_id:id,p_ordem:+o,p_n:+b.dataset.n});FT=FT.filter(f=>!(String(f.ordem)===String(o)&&f.n===+b.dataset.n));desenha(q)}catch(e){msg(e.message)}});
   const cb=q.querySelector('.cam');if(cb)cb.style.display=fotos(o).length>=3?'none':''};
  F.querySelectorAll('.q').forEach(q=>{desenha(q);const cb=q.querySelector('.cam'),fi=q.querySelector('.fi');if(!cb)return;cb.onclick=()=>fi.click();
   fi.onchange=async()=>{const file=fi.files[0];fi.value='';if(!file)return;const o=q.dataset.o;cb.disabled=true;cb.textContent='Enviando…';
    try{const img=await comprimir(file);const usados=new Set(fotos(o).map(f=>f.n));let n=1;while(usados.has(n))n++;if(n>3)throw new Error('Máximo de 3 fotos por questão.');
     await BQAUTH.rpc('bq_aluno_foto_salvar',{p_id:id,p_ordem:+o,p_n:n,p_img:img});FT.push({ordem:+o,n,img});desenha(q);msg('')}catch(e){msg(e.message)}cb.disabled=false;cb.textContent='📷 Foto do cálculo'}});
  if(!env){F.querySelectorAll('.q').forEach(q=>q.querySelectorAll('.alts button').forEach(b=>b.onclick=async()=>{const o=q.dataset.o,l=b.dataset.l,igual=R[o]===l;
   try{await BQAUTH.rpc('bq_aluno_responder',{p_id:id,p_ordem:+o,p_alt:igual?'':l});if(igual)delete R[o];else R[o]=l;q.querySelectorAll('.alts button').forEach(x=>x.classList.toggle('on',R[o]===x.dataset.l));cont()}catch(e){msg(e.message)}}));
   $('#env').onclick=async()=>{const falta=j.questoes.length-Object.keys(R).length;if(!confirm((falta?'Faltam '+falta+' questão(ões) sem resposta. ':'')+'Enviar a ficha agora? Não dá para mudar depois.'))return;try{await BQAUTH.rpc('bq_aluno_enviar',{p_id:id});if(window.bqAvisar)bqAvisar('enviada',id,true);abrir(id)}catch(e){msg(e.message)}}}
  scrollTo(0,0)}catch(e){msg('Não consegui abrir: '+e.message)}}
$('#v').onclick=()=>{msg('');lista()};
BQAUTH.eu().then(e=>{if(!e){BQAUTH.logout();return}if(e.papel!=='aluno'){location.replace('app.html');return}ME=e;lista()}).catch(e=>msg('Erro: '+e.message));
})();
