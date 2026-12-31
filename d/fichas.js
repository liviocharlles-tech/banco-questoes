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
.fcb table{width:100%;border-collapse:collapse;font-size:14px}.fcb td,.fcb th{padding:7px;border-bottom:1px solid rgba(128,128,128,.3);text-align:left;vertical-align:top}.fcb .m{font-size:13px;opacity:.8}.fcb .ok{color:#1c8a4d;font-weight:700}.fcb .er{color:#d64545;font-weight:700}
@media(max-width:700px){.fcm{padding:8px!important}.fcb{padding:14px;max-height:96vh}.fcb *{min-width:0}.fcb img{max-width:100%}
.fcb table,.fcb tbody,.fcb tr,.fcb td{display:block;width:100%;box-sizing:border-box}.fcb thead{display:none}
.fcb tr{border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:10px 12px;margin-bottom:8px}.fcb td{border:0;padding:2px 0}.fcb td:first-child{font-weight:700;font-size:15px}
.fcb td:nth-child(2){font-size:12.5px;opacity:.8}.fcb td:nth-child(4):not(:empty)::before{content:'Nota: ';font-weight:700}.fcb td .bt{margin:8px 0 0;width:100%;box-sizing:border-box}
.fcb td:first-child .m{font-weight:400}.fcb>.bt,.fcb>div>.bt{display:block;width:100%;box-sizing:border-box;margin:6px 0 0;text-align:center}.fcb [style*="display:flex"]{gap:6px}.fcb input[type=text]{min-width:0!important}.fcb .cs{flex:1 1 100%;width:100%;max-width:100%}.fcb .cc{flex:1 1 100%!important;min-width:100%!important;box-sizing:border-box}.fcb .sr,.fcb .sv{flex:1 1 calc(50% - 6px);margin:0!important}}`;
document.head.appendChild(css);
const semGab=h=>String(h||'').replace(/<p[^>]*>\s*(<[^>]+>\s*)*(resposta|gabarito)\s*(correta)?\s*:?\s*[\[\(]?\s*[A-E]\s*[\]\)]?\s*\.?\s*(<\/[^>]+>\s*)*<\/p>/gi,'').replace(/(^|>)\s*(resposta|gabarito)\s*(correta)?\s*:?\s*[\[\(]\s*[A-E]\s*[\]\)]\s*\.?\s*(?=<|$)/gi,'$1');
function modal(html){const m=document.createElement('div');m.className='fcm';m.innerHTML='<div class="fcb">'+html+'</div>';m.addEventListener('mousedown',e=>{if(e.target===m)m.remove()});document.body.appendChild(m);return m}

async function criar(){
 const ids=[...SEL];if(!ids.length){alert('Selecione primeiro as questões que irão para a ficha.');return}
 const sem=ids.filter(id=>{const x=byId(id);return !x||!gabOf(x)}).length;
 const hoje=new Date().toLocaleDateString('pt-BR');
 const m=modal(`<h2>📤 Criar ficha para estudantes</h2><div class="m">${ids.length} questão(ões) selecionada(s)${sem?` · <b>${sem} sem gabarito</b> (não contarão na nota)`:''}</div>
 <label>Título</label><input type="text" id="fcT" value="Ficha de Matemática — ${hoje}">
 <label>Instruções (opcional)</label><textarea id="fcI" rows="2" placeholder="Ex.: Resolva no caderno, marque a alternativa e envie a foto do cálculo."></textarea>
 <label>Quem recebe? Escolha a turma e depois os estudantes</label>
 <div id="fcL" class="m" style="max-height:190px;overflow:auto;border:1px solid #c5cddd;border-radius:8px;padding:8px">Carregando cadastrados…</div>
 <label style="margin-top:8px">Outros e-mails ou turmas (opcional, separados por vírgula)</label><input type="text" id="fcA" autocomplete="off" placeholder="ex.: 3º A, aluno@email.com">
 <label>Prazo (opcional)</label><input type="datetime-local" id="fcP">
 <label><input type="checkbox" id="fcG" checked> Mostrar gabarito e nota ao estudante depois que eu liberar a correção</label>
 <div id="fcM" class="m" style="min-height:20px;margin-top:8px"></div>
 <button class="bt" id="fcOk">Publicar ficha</button><button class="bt s" id="fcX">Cancelar</button>`);
 m.querySelector('#fcX').onclick=()=>m.remove();
 (async()=>{const box=m.querySelector('#fcL');try{const L=await BQAUTH.rpc('bq_alunos_listar',{})||[];
  if(!L.length){box.innerHTML='Nenhum estudante cadastrado ainda. Libere-os em ⋯ → 👥 Usuários e permissões, ou digite abaixo.';return}
  const T={};L.forEach(a=>{const t=(a.turma||'').trim()||'__s';(T[t]=T[t]||[]).push(a)});
  const nomes=Object.keys(T).sort((a,b)=>a==='__s'?1:b==='__s'?-1:a.localeCompare(b,'pt'));
  const rot=t=>t==='__s'?'Sem turma':t;
  const S={};nomes.forEach(t=>S[t]={all:false,em:new Set()});let cur='';
  m.fichaSel=()=>{const r=[];nomes.forEach(t=>{const x=S[t];if(x.all&&t!=='__s')r.push(t);else if(x.all)T[t].forEach(a=>r.push(a.email));else x.em.forEach(e=>r.push(e))});return r};
  const resumo=()=>{const p=[];nomes.forEach(t=>{const x=S[t],n=T[t].length;if(x.all)p.push('<b>'+esc(rot(t))+'</b> (todos · '+n+')');else if(x.em.size)p.push('<b>'+esc(rot(t))+'</b> ('+x.em.size+' de '+n+')')});return p.length?'Vai para: '+p.join(' · '):'Nenhum estudante marcado ainda.'};
  const desenha=()=>{const x=cur?S[cur]:null,A=cur?T[cur]:[];
   box.innerHTML='<label style="margin-top:0">1) Escolha a turma</label><select id="fcTs" style="width:100%;padding:9px;border:1px solid #c5cddd;border-radius:8px;font:inherit"><option value="">— selecione —</option>'+nomes.map(t=>`<option value="${esc(t)}" ${t===cur?'selected':''}>${esc(rot(t))} (${T[t].length} estudante${T[t].length>1?'s':''})${S[t].all?' ✔ todos':S[t].em.size?' · '+S[t].em.size+' marcado'+(S[t].em.size>1?'s':''):''}</option>`).join('')+'</select>'+
    (cur?`<label style="margin-top:12px">2) Quem recebe nesta turma</label><label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-weight:700"><input type="checkbox" id="fcAll" ${x.all?'checked':''}> Todos os estudantes da turma</label><div style="margin-left:6px;border-left:3px solid #dfe5f2;padding-left:10px">`+A.map(a=>`<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" class="fcE" value="${esc(a.email)}" ${x.all||x.em.has(a.email)?'checked':''}> ${esc(a.nome||a.email)} <span class="m">${esc(a.email)}</span></label>`).join('')+'</div>':'<div class="m" style="margin-top:8px">Depois de escolher a turma, você marca todos ou só alguns estudantes.</div>')+
    `<div class="m" style="margin-top:10px;padding:8px 10px;background:#f1f5fd;border-radius:8px">${resumo()}</div>`;
   box.querySelector('#fcTs').onchange=e=>{cur=e.target.value;desenha()};
   if(cur){box.querySelector('#fcAll').onchange=e=>{x.all=e.target.checked;x.em.clear();desenha()};
    box.querySelectorAll('.fcE').forEach(c=>c.onchange=()=>{const em=c.value;if(x.all){x.all=false;A.forEach(a=>{if(a.email!==em)x.em.add(a.email)})}else if(c.checked)x.em.add(em);else x.em.delete(em);if(x.em.size===A.length){x.all=true;x.em.clear()}desenha()})}};
  desenha()}catch(e){box.textContent='Não consegui carregar a lista ('+e.message+'). Digite as turmas/e-mails abaixo.'}})();
 m.querySelector('#fcOk').onclick=async()=>{
  const b=m.querySelector('#fcOk'),msg=m.querySelector('#fcM');
  const sel=m.fichaSel?m.fichaSel():[];
  const nomes=sel.concat(m.querySelector('#fcA').value.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean));const vistos=new Set();
  const alvos=nomes.filter(s=>{const k=s.toLowerCase();if(vistos.has(k))return false;vistos.add(k);return true}).map(s=>s.includes('@')?{email:s}:{turma:s});
  if(!alvos.length){msg.textContent='Escolha uma turma e marque os estudantes.';return}
  const tt=m.querySelector('#fcT').value.trim();if(!tt){msg.textContent='Dê um título à ficha.';return}
  b.disabled=true;try{
   const qs=[];for(let i=0;i<ids.length;i++){msg.textContent='Preparando questão '+(i+1)+' de '+ids.length+'…';const x=byId(ids[i]);const d=await getQ(x);qs.push({qid:ids[i],html:semGab(d.h),gabarito:gabOf(x)||''})}
   msg.textContent='Publicando…';
   const p=m.querySelector('#fcP').value;
   const fid=await BQAUTH.rpc('bq_ficha_criar',{p_titulo:tt,p_instr:m.querySelector('#fcI').value,p_libera:m.querySelector('#fcG').checked,p_prazo:p?new Date(p).toISOString():null,p_alvos:alvos,p_questoes:qs});
   if(window.bqAvisar)bqAvisar('nova',fid);
   m.remove();alert('Ficha publicada! Os estudantes das turmas/e-mails informados já a veem na Área do estudante.');minhas();
  }catch(e){msg.textContent='Erro: '+e.message;b.disabled=false}};
}

async function minhas(){
 const m=modal('<h2>📋 Minhas fichas</h2><div class="m">Carregando…</div>');
 try{const L=await BQAUTH.rpc('bq_fichas_minhas',{})||[];
  const box=m.querySelector('.fcb');
  box.innerHTML='<h2>📋 Minhas fichas</h2>'+(L.length?'<table><tbody>'+L.map((f,i)=>`<tr><td><b>${esc(f.titulo)}</b><div class="m">${f.total} questões · para: ${esc(f.alvos||'—')}${f.dono?' · por '+esc(f.dono):''}<br>${f.enviados}/${f.destinatarios} enviaram · ${f.aberta?'🟢 aberta':'🔒 fechada'}${f.prazo?' · prazo '+new Date(f.prazo).toLocaleString('pt-BR'):''}</div></td><td style="white-space:nowrap"><button class="bt" data-r="${i}">Resultados</button><button class="bt s" data-p="${i}">Editar prazo</button><button class="bt s" data-t="${i}">${f.aberta?'Fechar':'Abrir'}</button><button class="bt r" data-x="${i}">Excluir</button></td></tr>`).join('')+'</tbody></table>':'<p>Nenhuma ficha ainda. Selecione questões e use “Criar ficha para estudantes”.</p>')+'<button class="bt s" id="fcC">Fechar</button>';
  box.querySelector('#fcC').onclick=()=>m.remove();
  box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{m.remove();resultados(L[b.dataset.r])});
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const f=L[b.dataset.p];m.remove();editarPrazo(f)});
  box.querySelectorAll('[data-t]').forEach(b=>b.onclick=async()=>{const f=L[b.dataset.t];try{await rest('PATCH','bq_ficha?id=eq.'+f.id,{aberta:!f.aberta});m.remove();minhas()}catch(e){alert(e.message)}});
  box.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{const f=L[b.dataset.x];if(!confirm('Excluir a ficha "'+f.titulo+'" e todas as respostas dos estudantes? Não dá para desfazer.'))return;try{await rest('DELETE','bq_ficha?id=eq.'+f.id);m.remove();minhas()}catch(e){alert(e.message)}});
 }catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

function editarPrazo(f,volta){volta=volta||minhas;
 const loc=f.prazo?new Date(new Date(f.prazo).getTime()-new Date(f.prazo).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
 const m=modal(`<h2>⏰ Prazo — ${esc(f.titulo)}</h2><div class="m">${f.prazo?'Prazo atual: '+new Date(f.prazo).toLocaleString('pt-BR'):'Esta ficha está sem prazo.'}</div>
 <label>Novo prazo</label><input type="datetime-local" id="fcNP" value="${loc}">
 <div id="fcM" class="m" style="min-height:20px;margin-top:8px"></div>
 <button class="bt" id="fcSv">Salvar prazo</button><button class="bt s" id="fcSp">Sem prazo</button><button class="bt s" id="fcCa">Cancelar</button>`);
 const salvar=async v=>{try{await rest('PATCH','bq_ficha?id=eq.'+f.id,{prazo:v});m.remove();volta()}catch(e){m.querySelector('#fcM').textContent='Erro: '+e.message}};
 m.querySelector('#fcSv').onclick=()=>{const v=m.querySelector('#fcNP').value;if(!v){m.querySelector('#fcM').textContent='Escolha uma data e hora, ou use “Sem prazo”.';return}salvar(new Date(v).toISOString())};
 m.querySelector('#fcSp').onclick=()=>salvar(null);
 m.querySelector('#fcCa').onclick=()=>{m.remove();volta()}}

async function resultados(f){
 const m=modal(`<h2>Resultados — ${esc(f.titulo)}</h2><div class="m">Carregando…</div>`);
 try{const L=await BQAUTH.rpc('bq_ficha_resultados',{p_id:f.id})||[];let NF={};try{(await BQAUTH.rpc('bq_ficha_nfotos',{p_id:f.id})||[]).forEach(x=>NF[String(x.email).toLowerCase()]=x.fotos)}catch(e){}const box=m.querySelector('.fcb');
  box.innerHTML=`<h2>Resultados — ${esc(f.titulo)}</h2><table><thead><tr><th>Estudante</th><th>Turma</th><th>Andamento</th><th>Nota</th><th></th></tr></thead><tbody>`+(L.map((a,i)=>`<tr><td>${esc(a.nome||a.email)}<div class="m">${esc(a.email)}</div></td><td>${esc(a.turma||'')}</td><td>${a.enviado?'✅ enviou':(a.respondidas?'✏️ '+a.respondidas+'/'+a.total:'— não começou')}</td><td>${a.enviado?a.acertos+'/'+a.total+(a.liberado?'<div class="m">✔ liberada ao estudante</div>':'<div class="m" style="color:#c77a00">⏳ não liberada</div>'):''}${NF[String(a.email).toLowerCase()]?'<div class="m">📷 '+NF[String(a.email).toLowerCase()]+'</div>':''}</td><td><button class="bt s" data-d="${i}">Ver respostas</button></td></tr>`).join('')||'<tr><td colspan="5">Nenhum estudante cadastrado nessas turmas/e-mails. Libere-os em ⋯ → Usuários.</td></tr>')+'</tbody></table><div style="margin-top:10px"><button class="bt" id="fcIAT">✅ Corrigir todas as questões de todos</button><button class="bt g" id="fcENT">✔ Confirmar e enviar todos os rascunhos</button></div><div class="m" id="fcSt2" style="min-height:20px"></div><button class="bt s" id="fcV">Voltar</button>';
  box.querySelector('#fcIAT').onclick=async e=>{const st=box.querySelector('#fcSt2');e.target.disabled=true;let n=0,er=0;try{for(const a of L.filter(x=>x.enviado)){const r=await corrigirTodas(f,a,t=>st.textContent=t);n+=r.ia+r.auto;er+=r.erros}st.textContent='✔ '+n+' questão(ões) corrigida(s) em rascunho'+(er?' ('+er+' com erro)':'')+'. Abra cada estudante em “Ver respostas” para conferir, ou confirme tudo abaixo.'}catch(err){st.textContent='Erro: '+err.message}e.target.disabled=false};
  box.querySelector('#fcENT').onclick=async()=>{const st=box.querySelector('#fcSt2');if(!confirm('Enviar aos estudantes TODOS os rascunhos de correção desta ficha? Eles passam a ver nota, gabarito e comentários, e recebem um aviso por e-mail. Recomendo conferir antes.'))return;try{const n=await BQAUTH.rpc('bq_ficha_liberar',{p_id:f.id,p_email:null});if(window.bqAvisar)bqAvisar('corrigida',f.id);st.textContent='✔ '+n+' correção(ões) enviada(s).'}catch(err){st.textContent='Erro: '+err.message}};
  box.querySelector('#fcV').onclick=()=>{m.remove();if(window.bqAtivRecarregar&&document.getElementById('pFichas').classList.contains('vA'))bqAtivRecarregar();else minhas()};
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>detalhe(f,L[b.dataset.d],m))}catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

async function rget(path){const r=await fetch(REST+path,{headers:H()});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
const txt=h=>{try{const d=new DOMParser().parseFromString(String(h||''),'text/html');d.querySelectorAll('script,style').forEach(n=>n.remove());return(d.body.textContent||'').replace(/\s+/g,' ').trim().slice(0,3500)}catch(e){return''}};
const SYS=`Você é um assistente de professor de Matemática do Ensino Médio no Brasil. Recebe o enunciado de uma questão, a alternativa marcada pelo estudante, o gabarito oficial e FOTOS do cálculo feito à mão pelo estudante.
Tarefa: (1) transcreva em poucas linhas o que o estudante escreveu (passos principais); (2) avalie o raciocínio e não apenas o resultado: método correto, erros de conta ou de conceito, e se o cálculo realmente leva à alternativa marcada; (3) escreva um comentário curto (no máximo 3 frases), em português, dirigido ao estudante, gentil, dizendo o que está certo e, se houver erro, onde e como corrigir.
Se a foto estiver ilegível, ou não tiver relação com a questão, diga isso com clareza e use status "".
Status: "certo" (raciocínio e resultado corretos), "parcial" (método certo com erro, ou resposta certa com cálculo incompleto ou incoerente) ou "errado".
Responda SOMENTE um JSON: {"leitura":"...","status":"certo|parcial|errado|","comentario":"..."}`;
async function iaCorrigirQuestao(q,r,fotos){
 const key=localStorage.getItem('bq_key');if(!key)throw new Error('Configure a chave da API da Anthropic (menu ⋯ → Adicionar com IA) antes de usar a correção automática.');
 const model=localStorage.getItem('bq_model')||'claude-sonnet-5-5';
 const content=[{type:'text',text:'ENUNCIADO: '+txt(q.html)+'\nGABARITO OFICIAL: '+(q.gabarito||'(não informado)')+'\nALTERNATIVA MARCADA PELO ESTUDANTE: '+(r.resposta||'(nenhuma)')+'\nFotos do cálculo do estudante a seguir ('+fotos.length+').'}];
 fotos.forEach(f=>content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:String(f.img).replace(/^data:image\/jpeg;base64,/,'')}}));
 const out=await IAapi.callAI(key,model,content,SYS);const j=IAapi.parseJ(out);
 const st=['certo','parcial','errado'].includes(j.status)?j.status:'';
 return{status:st,comentario:String(j.comentario||'').slice(0,1800),leitura:String(j.leitura||'').slice(0,5500)}}
async function iaAluno(f,a,progress){
 const [Q,R,FT,CO]=await Promise.all([rget('bq_ficha_questao?ficha_id=eq.'+f.id+'&select=ordem,qid,html,gabarito&order=ordem'),BQAUTH.rpc('bq_ficha_respostas_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_fotos_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_correcoes_aluno',{p_id:f.id,p_email:a.email})]);
 const feitas=new Set((CO||[]).map(c=>c.ordem));let n=0,erros=0;
 for(const q of Q){const fotos=(FT||[]).filter(x=>x.ordem===q.ordem);if(!fotos.length||feitas.has(q.ordem))continue;
  const r=(R||[]).find(x=>x.ordem===q.ordem)||{};if(progress)progress('Lendo a questão '+q.ordem+' de '+(a.nome||a.email)+'…');
  try{const res=await iaCorrigirQuestao(q,r,fotos);await BQAUTH.rpc('bq_ficha_corrigir',{p_id:f.id,p_email:a.email,p_ordem:q.ordem,p_status:res.status,p_comentario:res.comentario,p_liberado:false,p_origem:'ia',p_leitura:res.leitura});n++}catch(e){erros++;if(/Configure a chave|API 401|API 403/.test(e.message))throw e}}
 return{n,erros}}

async function corrigirTodas(f,a,progress){
 const [Q,R,FT,CO]=await Promise.all([rget('bq_ficha_questao?ficha_id=eq.'+f.id+'&select=ordem,qid,html,gabarito&order=ordem'),BQAUTH.rpc('bq_ficha_respostas_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_fotos_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_correcoes_aluno',{p_id:f.id,p_email:a.email})]);
 const feitas=new Set((CO||[]).map(c=>c.ordem));let ia=0,auto=0,erros=0;
 for(const q of Q){if(feitas.has(q.ordem))continue;
  const fotos=(FT||[]).filter(x=>x.ordem===q.ordem),r=(R||[]).find(x=>x.ordem===q.ordem)||{};
  if(fotos.length){if(progress)progress('Lendo a questão '+q.ordem+' de '+(a.nome||a.email)+'…');
   try{const res=await iaCorrigirQuestao(q,r,fotos);await BQAUTH.rpc('bq_ficha_corrigir',{p_id:f.id,p_email:a.email,p_ordem:q.ordem,p_status:res.status,p_comentario:res.comentario,p_liberado:false,p_origem:'ia',p_leitura:res.leitura});ia++}catch(e){erros++;if(/Configure a chave|API 401|API 403/.test(e.message))throw e}}
  else if(q.gabarito){const resp=r.resposta,st=!resp?'errado':(resp===q.gabarito?'certo':'errado');
   try{await BQAUTH.rpc('bq_ficha_corrigir',{p_id:f.id,p_email:a.email,p_ordem:q.ordem,p_status:st,p_comentario:resp?'':'Questão não respondida.',p_liberado:false,p_origem:'prof',p_leitura:null});auto++}catch(e){erros++}}}
 return{ia,auto,erros}}
async function escolheEnvio(f,a,depois){
 let P=[];try{P=await BQAUTH.rpc('bq_ficha_rascunhos',{p_id:f.id})||[]}catch(e){}
 const meu=P.find(x=>String(x.email).toLowerCase()===String(a.email).toLowerCase()),outros=P.filter(x=>x!==meu);
 const m=modal(`<h2>✅ Correção pronta</h2><div class="m">Ao enviar, o estudante passa a ver nota, gabarito e comentários, e recebe um aviso por e-mail. Quem já recebeu a correção <b>não recebe de novo</b>.</div>
 <div style="display:grid;gap:8px;margin-top:12px">${meu?`<button class="bt" id="eU" style="margin:0">Enviar só a ${esc(a.nome||a.email)}</button>`:'<div class="m">A correção de '+esc(a.nome||a.email)+' já foi enviada.</div>'}
 ${P.length>1?`<button class="bt g" id="eT" style="margin:0">Enviar a todos os corrigidos (${P.length} estudantes)</button><div class="m">${P.map(x=>esc(x.nome||x.email)).join(', ')}</div>`:''}
 <button class="bt s" id="eN" style="margin:0">Agora não, vou conferir antes</button><div class="m" id="eS" style="min-height:18px"></div></div>`);
 const feito=async(email,txt)=>{const st=m.querySelector('#eS');st.textContent='Enviando…';try{const n=await BQAUTH.rpc('bq_ficha_liberar',{p_id:f.id,p_email:email});if(window.bqAvisar)bqAvisar('corrigida',f.id);st.textContent='✔ '+txt;setTimeout(()=>{m.remove();if(depois)depois()},900)}catch(e){st.textContent='Erro: '+e.message}};
 const u=m.querySelector('#eU');if(u)u.onclick=()=>feito(a.email,'Correção enviada a '+(a.nome||a.email)+'.');
 const t=m.querySelector('#eT');if(t)t.onclick=()=>{if(confirm('Enviar a correção a '+P.length+' estudantes? Quem já recebeu antes não recebe de novo.'))feito(null,'Correção enviada a '+P.length+' estudantes.')};
 m.querySelector('#eN').onclick=()=>{m.remove();if(depois)depois()}}

async function detalhe(f,a,mPai){
 const m=modal('<h2>'+esc(a.nome||a.email)+'</h2><div class="m">Carregando…</div>');
 const render=async()=>{
  const [L,FT,CO]=await Promise.all([BQAUTH.rpc('bq_ficha_respostas_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_fotos_aluno',{p_id:f.id,p_email:a.email}),BQAUTH.rpc('bq_ficha_correcoes_aluno',{p_id:f.id,p_email:a.email})]);
  const C={};(CO||[]).forEach(c=>C[c.ordem]=c);const box=m.querySelector('.fcb');const rasc=(CO||[]).filter(c=>!c.liberado).length;
  box.innerHTML=`<h2>${esc(a.nome||a.email)} — ${esc(f.titulo)}</h2>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><button class="bt" id="fcIA">✅ Corrigir todas as questões</button><button class="bt g" id="fcEnv"${rasc?'':' disabled'}>✔ Confirmar e enviar ${rasc||''} rascunho${rasc===1?'':'s'}</button><span class="m" id="fcSt"></span></div>
  <div class="m"><b>Corrigir todas as questões</b>: a IA lê as fotos de cálculo e as demais são conferidas pelo gabarito. Fica como rascunho: o estudante só vê depois que você enviar.</div>`+(L||[]).map(r=>{const c=r.resposta&&r.gabarito?(r.resposta===r.gabarito):null;const fs=(FT||[]).filter(x=>x.ordem===r.ordem);const co=C[r.ordem]||{};
   const tag=co.ordem==null?'':co.liberado?'<span class="ok">✅ enviado ao estudante</span>':'<span style="color:#c77a00;font-weight:700">'+(co.origem==='ia'?'🤖 rascunho da IA — não enviado':'📝 rascunho — não enviado')+'</span>';
   return `<div style="border-top:1px solid rgba(128,128,128,.3);padding:10px 0" data-o="${r.ordem}"><b>Questão ${r.ordem}</b> <span class="m">(${esc((r.qid||'').toUpperCase())})</span> · resposta: <span class="${c===true?'ok':c===false?'er':''}">${esc(r.resposta||'—')}</span> · gabarito: ${esc(r.gabarito||'—')} ${tag?'· '+tag:''}
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${fs.length?fs.map(x=>`<img src="${x.img}" style="height:120px;border-radius:8px;border:1px solid #c5cddd;cursor:zoom-in" class="zf">`).join(''):'<span class="m">Sem foto de cálculo.</span>'}</div>
   ${co.leitura?`<details style="margin:4px 0"><summary class="m" style="cursor:pointer">Leitura da IA (confira se bate com a foto)</summary><div class="m" style="white-space:pre-wrap;padding:6px 0">${esc(co.leitura)}</div></details>`:''}
   <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select class="cs"><option value="">Sem avaliação</option><option value="certo">✅ Certo</option><option value="parcial">🟡 Parcial</option><option value="errado">❌ Errado</option></select><input type="text" class="cc" placeholder="Comentário para o estudante" style="flex:1;min-width:180px"><button class="bt s sr">Salvar rascunho</button><button class="bt g sv">Enviar ao estudante</button><span class="m sm"></span></div></div>`}).join('')+'<button class="bt s" id="fcV">Fechar</button>';
  box.querySelectorAll('[data-o]').forEach(d=>{const o=+d.dataset.o,co=C[o]||{};d.querySelector('.cs').value=co.status||'';d.querySelector('.cc').value=co.comentario||'';
   const salvar=async lib=>{const sm=d.querySelector('.sm');try{await BQAUTH.rpc('bq_ficha_corrigir',{p_id:f.id,p_email:a.email,p_ordem:o,p_status:d.querySelector('.cs').value,p_comentario:d.querySelector('.cc').value,p_liberado:lib,p_origem:(co.origem==='ia'&&!lib)?'ia':'prof'});sm.textContent=lib?'✔ enviado':'✔ rascunho salvo';setTimeout(()=>render().catch(()=>{}),600)}catch(e){sm.textContent='Erro: '+e.message}};
   d.querySelector('.sv').onclick=()=>salvar(true);d.querySelector('.sr').onclick=()=>salvar(false)});
  box.querySelectorAll('.zf').forEach(im=>im.onclick=()=>{const z=modal('<img src="'+im.src+'" style="max-width:100%;display:block;margin:auto"><button class="bt s" style="margin-top:10px">Fechar</button>');z.querySelector('button').onclick=()=>z.remove()});
  const st=box.querySelector('#fcSt');
  box.querySelector('#fcIA').onclick=async e=>{e.target.disabled=true;try{const r=await corrigirTodas(f,a,t=>st.textContent=t);st.textContent='';await render();const s2=m.querySelector('#fcSt'),tot=r.ia+r.auto;if(s2)s2.textContent=tot?('✔ '+tot+' questão(ões) corrigida(s)'+(r.ia?' ('+r.ia+' com a IA lendo as fotos, '+r.auto+' pelo gabarito)':' pelo gabarito')+'. Confira e envie.'):'Nada novo para corrigir (já corrigido).'+(r.erros?' '+r.erros+' com erro.':'');if(tot)escolheEnvio(f,a,()=>render().catch(()=>{}))}catch(err){st.textContent='Erro: '+err.message;e.target.disabled=false}};
  box.querySelector('#fcEnv').onclick=async()=>{if(!confirm('Enviar ao estudante todas as correções em rascunho? Ele passa a ver nota, gabarito e comentários, e recebe um aviso por e-mail.'))return;try{const n=await BQAUTH.rpc('bq_ficha_liberar',{p_id:f.id,p_email:a.email});if(window.bqAvisar)bqAvisar('corrigida',f.id);await render();const s2=m.querySelector('#fcSt');if(s2)s2.textContent='✔ '+n+' correção(ões) enviada(s).'}catch(err){st.textContent='Erro: '+err.message}};
  box.querySelector('#fcV').onclick=()=>m.remove()};
 try{await render()}catch(e){m.querySelector('.m').textContent='Erro: '+e.message}}

function menu(){const p=document.querySelector('.menu .pop');if(!p||document.getElementById('bqFicha'))return;
 const a=document.createElement('button');a.id='bqFicha';a.textContent='📤 Criar ficha para estudantes';a.onclick=criar;
 const b=document.createElement('button');b.id='bqFichas';b.textContent='📋 Minhas fichas (estudantes)';b.onclick=minhas;
 p.insertBefore(b,p.firstChild);p.insertBefore(a,p.firstChild)}
document.addEventListener('DOMContentLoaded',menu);setTimeout(menu,800);setTimeout(menu,2500);
window.bqFichaApi={resultados,editarPrazo,rest};window.bqFichaCriar=criar;window.bqFichasMinhas=minhas;
})();
