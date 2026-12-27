/* Fichas para estudantes: o professor monta a ficha com as questões selecionadas, atribui a turmas/e-mails e acompanha as respostas. */
(function(){
if(!window.BQAUTH||!BQAUTH.logged())return;
const REST='https://wzfstallegpihgihiefg.supabase.co/rest/v1/',K='sb_publishable_TcrH8oRXCNM3x_AMbK9MPA_p9Mt4nRn';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const H=()=>({apikey:K,Authorization:'Bearer '+BQAUTH.token(),'Content-Type':'application/json'});
async function rest(m,path,body){const r=await fetch(REST+path,{method:m,headers:Object.assign(H(),{Prefer:'return=minimal'}),body:body?JSON.stringify(body):undefined});if(!r.ok)throw new Error('HTTP '+r.status+' '+(await r.text()).slice(0,120))}
const css=document.createElement('style');css.textContent=`
.fcm{position:fixed;inset:0;background:rgba(10,18,34,.55);z-index:80;display:flex;align-items:center;justify-content:center;padding:12px}
.fcb{background:#fff;color:#17233c;border-radius:14px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:18px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
@media(prefers-color-scheme:dark){html:not([data-theme=light]) .fcb{background:#18223a;color:#e6ebf5}}html[data-theme=dark] .fcb{background:#18223a;color:#e6ebf5}
.fcb h2{margin:0 0 10px;font-size:18px}.fcb label{display:block;font-size:13px;margin:10px 0 3px;opacity:.85}.fcb input[type=text],.fcb input[type=datetime-local],.fcb textarea{width:100%;box-sizing:border-box;padding:9px;border:1px solid #c5cddd;border-radius:8px;font:inherit;background:transparent;color:inherit}
.fcb .bt{padding:9px 14px;border:0;border-radius:8px;background:#2f6fed;color:#fff;font:inherit;font-weight:600;cursor:pointer;margin:6px 6px 0 0}.fcb .bt.s{background:#6b7686}.fcb .bt.r{background:#d64545}.fcb .bt.g{background:#1c8a4d}
.fcb table{width:100%;border-collapse:collapse;font-size:14px}.fcb td,.fcb th{padding:7px;border-bottom:1px solid rgba(128,128,128,.3);text-align:left;vertical-align:top}.fcb .m{font-size:13px;opacity:.8}.fcb .ok{color:#1c8a4d;font-weight:700}.fcb .er{color:#d64545;font-weight:700}`;
document.head.appendChild(css);
function modal(html){const m=document.createElement('div');m.className='fcm';m.innerHTML='<div class="fcb">'+html+'</div>';m.addEventListener('mousedown',e=>{if(e.target===m)m.remove()});document.body.appendChild(m);return m}

async function criar(){
 const ids=[...SEL];if(!ids.length){alert('Selecione primeiro as questões que irão para a ficha.');return}
 const sem=ids.filter(id=>{const x=byId(id);return !x||!gabOf(x)}).length;
 const hoje=new Date().toLocaleDateString('pt-BR');
 const m=modal(`<h2>📤 Criar ficha para estudantes</h2><div class="m">${ids.length} questão(ões) selecionada(s)${sem?` · <b>${sem} sem gabarito</b> (não contarão na nota)`:''}</div>
 <label>Título</label><input type="text" id="fcT" value="Ficha de Matemática — ${hoje}">
 <label>Instruções (opcional)</label><textarea id="fcI" rows="2" placeholder="Ex.: Resolva no caderno, marque a alternativa e envie a foto do cálculo."></textarea>
 <label>Quem recebe? Marque as turmas e/ou estudantes cadastrados</label>
 <div id="fcL" class="m" style="max-height:190px;overflow:auto;border:1px solid #c5cddd;border-radius:8px;padding:8px">Carregando cadastrados…</div>
 <label style="margin-top:8px">Outros e-mails ou turmas (opcional, separados por vírgula)</label><input type="text" id="fcA" autocomplete="off" placeholder="ex.: 3º A, aluno@email.com">
 <label>Prazo (opcional)</label><input type="datetime-local" id="fcP">
 <label><input type="checkbox" id="fcG" checked> Mostrar gabarito e nota ao estudante depois que ele enviar</label>
 <div id="fcM" class="m" style="min-height:20px;margin-top:8px"></div>
 <button class="bt" id="fcOk">Publicar ficha</button><button class="bt s" id="fcX">Cancelar</button>`);
 m.querySelector('#fcX').onclick=()=>m.remove();
 (async()=>{const box=m.querySelector('#fcL');try{const L=await BQAUTH.rpc('bq_alunos_listar',{})||[];
  if(!L.length){box.innerHTML='Nenhum estudante cadastrado ainda. Libere-os em ⋯ → 👥 Usuários e permissões, ou digite abaixo.';return}
  const T={};L.forEach(a=>{const t=(a.turma||'').trim();if(t)(T[t]=T[t]||[]).push(a)});
  box.innerHTML='<b>Turmas</b>'+(Object.keys(T).length?Object.keys(T).sort().map(t=>`<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" class="fcT" value="${esc(t)}"> ${esc(t)} <span class="m">(${T[t].length} estudante${T[t].length>1?'s':''})</span></label>`).join(''):'<div class="m">Nenhuma turma cadastrada.</div>')+
   '<div style="margin-top:8px"><b>Estudantes</b></div>'+L.map(a=>`<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" class="fcE" value="${esc(a.email)}"> ${esc(a.nome||a.email)} <span class="m">${esc(a.email)}${a.turma?' · '+esc(a.turma):''}</span></label>`).join('')}catch(e){box.textContent='Não consegui carregar a lista ('+e.message+'). Digite as turmas/e-mails abaixo.'}})();
 m.querySelector('#fcOk').onclick=async()=>{
  const b=m.querySelector('#fcOk'),msg=m.querySelector('#fcM');
  const sel=[...m.querySelectorAll('.fcT:checked')].map(x=>x.value).concat([...m.querySelectorAll('.fcE:checked')].map(x=>x.value));
  const nomes=sel.concat(m.querySelector('#fcA').value.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean));const vistos=new Set();
  const alvos=nomes.filter(s=>{const k=s.toLowerCase();if(vistos.has(k))return false;vistos.add(k);return true}).map(s=>s.includes('@')?{email:s}:{turma:s});
  if(!alvos.length){msg.textContent='Marque ao menos uma turma ou estudante.';return}
  const tt=m.querySelector('#fcT').value.trim();if(!tt){msg.textContent='Dê um título à ficha.';return}
  b.disabled=true;try{
   const qs=[];for(let i=0;i<ids.length;i++){msg.textContent='Preparando questão '+(i+1)+' de '+ids.length+'…';const x=byId(ids[i]);const d=await getQ(x);qs.push({qid:ids[i],html:d.h,gabarito:gabOf(x)||''})}
   msg.textContent='Publicando…';
   const p=m.querySelector('#fcP').value;
   await BQAUTH.rpc('bq_ficha_criar',{p_titulo:tt,p_instr:m.querySelector('#fcI').value,p_libera:m.querySelector('#fcG').checked,p_prazo:p?new Date(p).toISOString():null,p_alvos:alvos,p_questoes:qs});
   m.remove();alert('Ficha publicada! Os estudantes das turmas/e-mails informados já a veem na Área do estudante.');minhas();
  }catch(e){msg.textContent='Erro: '+e.message;b.disabled=false}};
}

async function minhas(){
 const m=modal('<h2>📋 Minhas fichas</h2><div class="m">Carregando…</div>');
 try{const L=await BQAUTH.rpc('bq_fichas_minhas',{})||[];
  const box=m.querySelector('.fcb');
  box.innerHTML='<h2>📋 Minhas fichas</h2>'+(L.length?'<table><tbody>'+L.map((f,i)=>`<tr><td><b>${esc(f.titulo)}</b><div class="m">${f.total} questões · para: ${esc(f.alvos||'—')}${f.dono?' · por '+esc(f.dono):''}<br>${f.enviados}/${f.destinatarios} enviaram · ${f.aberta?'🟢 aberta':'🔒 fechada'}${f.prazo?' · prazo '+new Date(f.prazo).toLocaleString('pt-BR'):''}</div></td><td style="white-space:nowrap"><button class="bt" data-r="${i}">Resultados</button><button class="bt s" data-t="${i}">${f.aberta?'Fechar':'Abrir'}</button><button class="bt r" data-x="${i}">Excluir</button></td></tr>`).join('')+'</tbody></table>':'<p>Nenhuma ficha ainda. Selecione questões e use “Criar ficha para estudantes”.</p>')+'<button class="bt s" id="fcC">Fechar</button>';
  box.querySelector('#fcC').onclick=()=>m.remove();
  box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{m.remove();resultados(L[b.dataset.r])});
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=async()=>{const f=L[b.dataset.t];try{await rest('PATCH','bq_ficha?id=eq.'+f.id,{aberta:!f.aberta});m.remove();minhas()}catch(e){alert(e.message)}});
  box.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const f=L[b.dataset.x];if(!confirm('Excluir a ficha "'+f.titulo+'" e todas as respostas dos estudantes? Não dá para desfazer.'))return;try{await rest('DELETE','bq_ficha?id=eq.'+f.id);m.remove();minhas()}catch(e){alert(e.message)}});
 }catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

async function resultados(f){
 const m=modal(`<h2>Resultados — ${esc(f.titulo)}</h2><div class="m">Carregando…</div>`);
 try{const L=await BQAUTH.rpc('bq_ficha_resultados',{p_id:f.id})||[];let NF={};try{(await BQAUTH.rpc('bq_ficha_nfotos',{p_id:f.id})||[]).forEach(x=>NF[String(x.email).toLowerCase()]=x.fotos)}catch(e){}const box=m.querySelector('.fcb');
  box.innerHTML=`<h2>Resultados — ${esc(f.titulo)}</h2><table><thead><tr><th>Estudante</th><th>Turma</th><th>Andamento</th><th>Nota</th><th></th></tr></thead><tbody>`+(L.map((a,i)=>`<tr><td>${esc(a.nome||a.email)}<div class="m">${esc(a.email)}</div></td><td>${esc(a.turma||'')}</td><td>${a.enviado?'✅ enviou':(a.respondidas?'✏️ '+a.respondidas+'/'+a.total:'— não começou')}</td><td>${a.enviado?a.acertos+'/'+a.total:''}${NF[String(a.email).toLowerCase()]?'<div class="m">📷 '+NF[String(a.email).toLowerCase()]+'</div>':''}</td><td><button class="bt s" data-d="${i}">Ver respostas</button></td></tr>`).join('')||'<tr><td colspan="5">Nenhum estudante cadastrado nessas turmas/e-mails. Libere-os em ⋯ → Usuários.</td></tr>')+'</tbody></table><button class="bt s" id="fcV">Voltar</button>';
  box.querySelector('#fcV').onclick=()=>{m.remove();minhas()};
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>detalhe(f,L[b.dataset.d],m))}catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

async function detalhe(f,a,mPai){
 const m=modal('<h2>'+esc(a.nome||a.email)+'</h2><div class="m">Carregando…</div>');
 try{const [L,FT,CO]=await Promise.all([BQAUTH.rpc('bq_ficha_respostas_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_fotos_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_correcoes_aluno',{p_id:f.id,p_email:a.email})]);
  const C={};(CO||[]).forEach(c=>C[c.ordem]=c);const box=m.querySelector('.fcb');
  box.innerHTML=`<h2>${esc(a.nome||a.email)} — ${esc(f.titulo)}</h2>`+(L||[]).map(r=>{const c=r.resposta&&r.gabarito?(r.resposta===r.gabarito):null;const fs=(FT||[]).filter(x=>x.ordem===r.ordem);const co=C[r.ordem]||{};
   return `<div style="border-top:1px solid rgba(128,128,128,.3);padding:10px 0" data-o="${r.ordem}"><b>Questão ${r.ordem}</b> <span class="m">(${esc((r.qid||'').toUpperCase())})</span> · resposta: <span class="${c===true?'ok':c===false?'er':''}">${esc(r.resposta||'—')}</span> · gabarito: ${esc(r.gabarito||'—')}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${fs.length?fs.map(x=>`<img src="${x.img}" style="height:120px;border-radius:8px;border:1px solid #c5cddd;cursor:zoom-in" class="zf">`).join(''):'<span class="m">Sem foto de cálculo.</span>'}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select class="cs"><option value="">Sem avaliação</option><option value="certo">✅ Certo</option><option value="parcial">🟡 Parcial</option><option value="errado">❌ Errado</option></select><input type="text" class="cc" placeholder="Comentário para o estudante" style="flex:1;min-width:180px"><button class="bt g sv">Salvar</button><span class="m sm"></span></div></div>`}).join('')+'<button class="bt s" id="fcV">Fechar</button>';
  box.querySelectorAll('[data-o]').forEach(d=>{const o=+d.dataset.o,co=C[o]||{};d.querySelector('.cs').value=co.status||'';d.querySelector('.cc').value=co.comentario||'';
   d.querySelector('.sv').onclick=async()=>{const sm=d.querySelector('.sm');try{await BQAUTH.rpc('bq_ficha_corrigir',{p_id:f.id,p_email:a.email,p_ordem:o,p_status:d.querySelector('.cs').value,p_comentario:d.querySelector('.cc').value});sm.textContent='✔ salvo'}catch(e){sm.textContent='Erro: '+e.message}}});
  box.querySelectorAll('.zf').forEach(im=>im.onclick=()=>{const z=modal('<img src="'+im.src+'" style="max-width:100%;display:block;margin:auto"><button class="bt s" style="margin-top:10px">Fechar</button>');z.querySelector('button').onclick=()=>z.remove()});
  box.querySelector('#fcV').onclick=()=>m.remove()}catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

function menu(){const p=document.querySelector('.menu .pop');if(!p||document.getElementById('bqFicha'))return;
 const a=document.createElement('button');a.id='bqFicha';a.textContent='📤 Criar ficha para estudantes';a.onclick=criar;
 const b=document.createElement('button');b.id='bqFichas';b.textContent='📋 Minhas fichas (estudantes)';b.onclick=minhas;
 p.insertBefore(b,p.firstChild);p.insertBefore(a,p.firstChild)}
document.addEventListener('DOMContentLoaded',menu);setTimeout(menu,800);setTimeout(menu,2500);
window.bqFichaCriar=criar;window.bqFichasMinhas=minhas;
})();
