/* Abas "Atividades" e "Estudantes" dentro de Fichas e avaliações */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rpc=(n,a)=>BQAUTH.rpc(n,a||{});
const LINK='https://liviocharlles-tech.github.io/banco-questoes/';
const st=document.createElement('style');st.textContent=`
#fsub{display:flex;gap:8px;padding:8px 16px 0;flex-wrap:wrap}
#fsub button{border:1px solid var(--line,#d5dbe8);background:var(--card,#fff);color:var(--ink,#17233c);padding:7px 14px;border-radius:999px;font-weight:600;font-size:13.5px;cursor:pointer}
#fsub button.on{background:var(--pri,#2f5bea);border-color:var(--pri,#2f5bea);color:#fff}
#fsub .bd{background:#d64545;color:#fff;border-radius:999px;padding:0 7px;font-size:11.5px;margin-left:5px}
#pFichas.vA>.tools,#pFichas.vA>#selbar,#pFichas.vA>.app,#pFichas.vE>.tools,#pFichas.vE>#selbar,#pFichas.vE>.app{display:none!important}
.fpan{display:none;flex:1;min-height:0;overflow:auto;padding:14px 16px 40px}
#pFichas.vA>#fAtiv,#pFichas.vE>#fEst{display:block}
.fpan .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.fpan .sp{flex:1}
.fpan h3{margin:0 0 8px;font-size:15px}
.fpan .b{padding:8px 14px;border:0;border-radius:8px;background:var(--pri,#2f5bea);color:#fff;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer}
.fpan .b.s{background:#6b7686}.fpan .b.r{background:#d64545}.fpan .b.g{background:#1c8a4d}.fpan .b.big{padding:11px 20px;font-size:15px}
.fpan .b.sm{padding:5px 10px;font-size:12.5px}.fpan .b:disabled{opacity:.5;cursor:default}
.fpan select,.fpan input[type=text],.fpan input[type=search]{padding:8px 10px;border:1px solid var(--line,#c5cddd);border-radius:8px;font:inherit;background:var(--card,#fff);color:var(--ink,#17233c)}
.fcard{background:var(--card,#fff);border:1px solid var(--line,#dde3ef);border-radius:12px;padding:14px;margin-bottom:10px}
.fcard .t{font-weight:700;font-size:15px}.fcard .m,.fpan .m{font-size:12.5px;opacity:.75}
.bar{height:8px;border-radius:99px;background:rgba(128,128,128,.25);overflow:hidden;margin:8px 0 4px}.bar i{display:block;height:100%;background:#1c8a4d}
.tg{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;margin:2px 4px 2px 0;background:rgba(47,91,234,.12);color:var(--pri,#2f5bea)}
.tg.w{background:#fff1d6;color:#8a5a00}.tg.o{background:#dff5e7;color:#1c6b3d}.tg.x{background:#fde2e2;color:#a12c2c}.tg.g{background:rgba(128,128,128,.2);color:inherit}
.alert{background:#fff7e0;border:1px solid #f3d28a;color:#6b4a00;border-radius:12px;padding:12px 14px;margin-bottom:12px}
.alert .it{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px}
.eg{display:grid;grid-template-columns:230px 1fr;gap:14px}@media(max-width:760px){.eg{grid-template-columns:1fr}}
.tl button.tt{display:flex;width:100%;justify-content:space-between;text-align:left;padding:9px 12px;border:1px solid var(--line,#dde3ef);border-radius:10px;background:var(--card,#fff);color:var(--ink,#17233c);margin-bottom:6px;cursor:pointer;font:inherit}
.tl button.tt.on{border-color:var(--pri,#2f5bea);background:rgba(47,91,234,.1);font-weight:700}
.tl .tacts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line,#dde3ef)}.tl .tacts button{width:100%;margin:0;justify-content:center;white-space:nowrap}.tl .tacts .tn{grid-column:1/-1}
.atop{flex-wrap:nowrap!important;gap:8px}.atop #aNew{white-space:nowrap;flex:0 0 auto;padding:10px 14px}.atop #aT{flex:1 1 120px;max-width:240px;min-width:0}.atop #aR{flex:0 0 auto;padding:8px 14px}.atop .sp{flex:1}
.fact{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}.fact .pri{flex:1 1 100%;justify-content:center;padding:10px 14px;font-weight:700}.fact .b:not(.pri){flex:1 1 0;min-width:0;white-space:nowrap;text-align:center}
@media(min-width:761px){.fact{gap:8px}.fact .pri{flex:0 0 auto;padding:8px 16px;font-size:14px}.fact .b:not(.pri){flex:0 0 auto;padding:8px 14px;font-size:13px}}
.et{width:100%;border-collapse:collapse;font-size:14px}.et th,.et td{text-align:left;padding:8px;border-bottom:1px solid rgba(128,128,128,.25)}
.et tr.off td{opacity:.55}.wrap{overflow-x:auto}
@media(prefers-color-scheme:dark){.alert{background:#3a2d10;border-color:#6b5320;color:#ffd27a}.tg.w{background:#3a2d10;color:#ffd27a}.tg.o{background:#12341f;color:#8de0ae}.tg.x{background:#3b1818;color:#ff9c9c}}`;
st.textContent+="@media(max-width:760px){.eg>*,#fEst>*{min-width:0}#fEst{overflow-x:hidden}#fEst .row,.eg .row{flex-wrap:wrap;gap:6px}#fEst .row .sp,.eg .row .sp{display:none}#fEst #eB{flex:1 1 100%;width:100%;box-sizing:border-box}#fEst .row .b{font-size:14px;padding:9px 12px}.fcard .row{background:none!important;box-shadow:none!important;border:0!important;padding:0!important;margin:0 0 4px!important}#fAtiv .atop .sp{display:block}#fEst #eB{padding:10px 12px;font-size:15px;height:auto;line-height:1.3}.eg .row h3{width:100%}\n.tl{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}.tl h3{width:100%;margin:0 0 2px}.tl button.tt{width:auto;margin:0;padding:7px 11px;gap:8px}.tl .tacts{width:100%;grid-template-columns:repeat(3,auto);justify-content:start;margin-top:4px;padding-top:8px}.tl .tacts .tn{grid-column:auto}\n.wrap{overflow-x:visible}.et,.et tbody,.et tr,.et td{display:block;width:100%;box-sizing:border-box}.et thead tr{border:0;padding:0 0 6px;background:none}.et thead th{display:none;border:0}.et thead th:first-child{display:block;padding:4px 0}.et thead th:first-child::after{content:' Selecionar todos';font-weight:600;font-size:13px}\n.et tbody tr{position:relative;border:1px solid var(--line,#dde3ef);border-radius:12px;padding:10px 12px 10px 42px;margin-bottom:8px;background:var(--card,#fff)}.et td{border:0;padding:1px 0}.et tbody td:first-child{position:absolute;left:12px;top:12px;width:auto}.et tbody td:nth-child(2){font-weight:700}.et tbody td:nth-child(3){font-size:12.5px;opacity:.8;word-break:break-all}.et tbody td:nth-child(4){font-size:12.5px}.et tbody td:nth-child(6){margin-top:6px;display:flex;gap:6px;flex-wrap:wrap}.et tbody td[colspan]{padding:12px 0;position:static}.et tbody tr:has(td[colspan]){padding-left:12px}}\n";st.textContent+='#bqFicha,#bqFichas{display:none!important}';st.textContent+='.tools button.mvd{display:none!important}#iaM #iaTools{margin-top:16px;border-top:1px solid var(--line);padding-top:10px}#iaM #iaTools h4{margin:0 0 8px;font-size:13px;color:var(--mut);font-weight:600}#iaM #iaTools button{margin:0 6px 6px 0}';document.head.appendChild(st);
function modal(h){const m=document.createElement('div');m.className='fcm';m.innerHTML='<div class="fcb">'+h+'</div>';m.addEventListener('mousedown',e=>{if(e.target===m)m.remove()});document.body.appendChild(m);return m}
const API=()=>window.bqFichaApi||{};
let V='q',AT=[],TU=[],ES=[],TSEL='',TFILT='',BUSCA='';

/* ---------- estrutura ---------- */
function montar(){
 const p=document.getElementById('pFichas');if(!p||document.getElementById('fsub'))return;
 const n=document.createElement('div');n.id='fsub';
 n.innerHTML='<button data-v="q" class="on">📚 Questões</button><button data-v="a">📤 Atividades<span class="bd" id="fsBd" hidden></span></button><button data-v="e">👥 Estudantes</button>';
 p.insertBefore(n,p.firstChild);
 const a=document.createElement('div');a.id='fAtiv';a.className='fpan';const e=document.createElement('div');e.id='fEst';e.className='fpan';
 p.appendChild(a);p.appendChild(e);
 n.querySelectorAll('button').forEach(b=>b.onclick=()=>ir(b.dataset.v));
 pendencias();
}
function ir(v){
 V=v;const p=document.getElementById('pFichas');if(!p)return;
 p.classList.remove('vA','vE');if(v==='a')p.classList.add('vA');if(v==='e')p.classList.add('vE');
 document.querySelectorAll('#fsub button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 if(v==='a')atividades();if(v==='e')estudantes();
}
window.bqIrAtividades=()=>{const t=document.querySelector('.tab[data-tab="fichas"]');if(t&&!t.classList.contains('on'))t.click();const mn=document.getElementById('mn');if(mn)mn.removeAttribute('open');ir('a')};
window.bqAtivRecarregar=()=>{if(V==='a')atividades()};

/* ---------- ATIVIDADES ---------- */
async function pendencias(){try{const L=await rpc('bq_atividades_painel');const n=L.reduce((s,f)=>s+(f.pendentes||0)+(f.rascunhos||0),0);const b=document.getElementById('fsBd');if(b){b.textContent=n;b.hidden=!n}}catch(e){}}
async function atividades(){
 const box=document.getElementById('fAtiv');box.innerHTML='<div class="m">Carregando…</div>';
 try{[AT,TU]=await Promise.all([rpc('bq_atividades_painel'),rpc('bq_turmas_listar').catch(()=>[])]);AT=AT||[];TU=TU||[]}catch(e){box.innerHTML='<div class="m">Erro: '+esc(e.message)+'</div>';return}
 desenhaAt()}
function desenhaAt(){
 const box=document.getElementById('fAtiv');
 const k=s=>String(s||'').trim().toLowerCase();
 const L=TFILT?AT.filter(f=>(f.turmas||[]).some(t=>k(t)===k(TFILT))):AT;
 const pen=L.filter(f=>f.pendentes>0||f.rascunhos>0);
 const nPend=pen.reduce((s,f)=>s+f.pendentes+f.rascunhos,0);
 const b=document.getElementById('fsBd');if(b&&!TFILT){const n=AT.reduce((s,f)=>s+f.pendentes+f.rascunhos,0);b.textContent=n;b.hidden=!n}
 box.innerHTML=`<div class="row atop"><button class="b big" id="aNew">➕ Criar ficha</button><span class="sp"></span><select id="aT" title="Filtrar por turma" aria-label="Turma"><option value="">Todas</option>${TU.map(t=>`<option ${k(t.nome)===k(TFILT)?'selected':''}>${esc(t.nome)}</option>`).join('')}</select><button class="b s" id="aR" title="Atualizar" aria-label="Atualizar">↻</button></div>`
 +(pen.length?`<div class="alert"><b>⚠️ ${nPend} item(ns) aguardando a sua correção</b><div class="m" style="opacity:.9">Estudantes que enviaram fotos e ainda não receberam correção, ou rascunhos da IA não enviados.</div>${pen.map(f=>`<div class="it"><span><b>${esc(f.titulo)}</b> — ${f.pendentes?f.pendentes+' para corrigir':''}${f.pendentes&&f.rascunhos?' · ':''}${f.rascunhos?f.rascunhos+' rascunho(s) da IA':''}</span><button class="b sm" data-res="${esc(f.id)}">Abrir correção</button></div>`).join('')}</div>`:'')
 +(L.length?L.map(f=>{const pc=f.destinatarios?Math.round(f.enviados*100/f.destinatarios):0;const atras=f.prazo&&new Date(f.prazo)<new Date();
  return `<div class="fcard"><div class="row" style="margin:0"><span class="t">${esc(f.titulo)}</span><span class="sp"></span>${f.aberta?'<span class="tg o">🟢 aberta</span>':'<span class="tg g">🔒 fechada</span>'}${f.prazo?`<span class="tg ${atras?'x':'w'}">⏰ ${atras?'encerrou ':''}${new Date(f.prazo).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</span>`:''}</div>
  <div class="m">${f.total} questões · para: ${esc(f.alvos||'—')}${f.dono?' · por '+esc(f.dono):''} · criada em ${new Date(f.criado_em).toLocaleDateString('pt-BR')}</div>
  <div class="bar"><i style="width:${pc}%"></i></div>
  <div class="m"><b>${f.enviados}/${f.destinatarios}</b> enviaram${f.nota_media!=null?' · nota média <b>'+f.nota_media+'%</b>':''}${f.pendentes?` · <b style="color:#c0392b">${f.pendentes} p/ corrigir</b>`:''}${f.rascunhos?` · ${f.rascunhos} rascunho(s) IA`:''}</div>
  <div class="fact"><button class="b pri" data-res="${esc(f.id)}">📊 Resultados e correção</button><button class="b sm s" data-prz="${esc(f.id)}">⏰ Prazo</button><button class="b sm s" data-tg="${esc(f.id)}">${f.aberta?'🔒 Fechar':'🔓 Abrir'}</button><button class="b sm r" data-del="${esc(f.id)}">🗑 Excluir</button></div></div>`}).join(''):'<div class="m" style="padding:20px 0">Nenhuma ficha'+(TFILT?' para esta turma':'')+' ainda. Clique em <b>Criar ficha</b>.</div>');
 const get=id=>AT.find(x=>x.id===id);
 box.querySelector('#aNew').onclick=()=>{const SELn=(window.eval('SEL')||[]).size;if(!SELn){ir('q');alert('Selecione as questões que irão para a ficha (clique nelas ou use Espaço) e depois escolha “Criar ficha” no menu ⋯.');return}window.bqFichaCriar()};
 box.querySelector('#aT').onchange=e=>{TFILT=e.target.value;desenhaAt()};
 box.querySelector('#aR').onclick=atividades;
 box.querySelectorAll('[data-res]').forEach(b=>b.onclick=()=>API().resultados(get(b.dataset.res)));
 box.querySelectorAll('[data-prz]').forEach(b=>b.onclick=()=>API().editarPrazo(get(b.dataset.prz),atividades));
 box.querySelectorAll('[data-tg]').forEach(b=>b.onclick=async()=>{const f=get(b.dataset.tg);try{await API().rest('PATCH','bq_ficha?id=eq.'+f.id,{aberta:!f.aberta});atividades()}catch(e){alert(e.message)}});
 box.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const f=get(b.dataset.del);if(!confirm('Excluir a ficha "'+f.titulo+'" e todas as respostas dos estudantes? Não dá para desfazer.'))return;try{await API().rest('DELETE','bq_ficha?id=eq.'+f.id);atividades()}catch(e){alert(e.message)}})}

/* ---------- ESTUDANTES ---------- */
async function estudantes(){
 const box=document.getElementById('fEst');box.innerHTML='<div class="m">Carregando…</div>';
 try{[TU,ES]=await Promise.all([rpc('bq_turmas_listar'),rpc('bq_estudantes_listar')]);TU=TU||[];ES=ES||[]}catch(e){box.innerHTML='<div class="m">Erro: '+esc(e.message)+'</div>';return}
 desenhaEs()}
const k=s=>String(s||'').trim().toLowerCase();
function desenhaEs(){
 const box=document.getElementById('fEst');
 const semT=ES.filter(x=>!k(x.turma)).length;
 const lista=ES.filter(x=>(TSEL===''||(TSEL==='__s'?!k(x.turma):k(x.turma)===k(TSEL)))&&(!BUSCA||(k(x.nome)+' '+k(x.email)).includes(k(BUSCA))));
 box.innerHTML=`<div class="row"><button class="b big" id="eMass">➕ Cadastro em massa</button><button class="b s" id="eOne">➕ Um estudante</button><button class="b s" id="eConv">📋 Copiar convite</button><span class="sp"></span><input type="search" id="eB" placeholder="Buscar nome ou e-mail…" value="${esc(BUSCA)}"></div>
 <div class="eg"><div class="tl"><h3>Turmas</h3>
  <button class="tt ${TSEL===''?'on':''}" data-t=""><span>Todas</span><span>${ES.length}</span></button>
  ${TU.map(t=>`<button class="tt ${k(t.nome)===k(TSEL)&&TSEL!==''?'on':''}" data-t="${esc(t.nome)}"><span>${esc(t.nome)}</span><span>${t.alunos}</span></button>`).join('')}
  ${semT?`<button class="tt ${TSEL==='__s'?'on':''}" data-t="__s"><span>Sem turma</span><span>${semT}</span></button>`:''}
  <div class="tacts"><button class="b sm tn" id="tNew">➕ Nova turma</button>
  ${TSEL&&TSEL!=='__s'?`<button class="b sm s" id="tRen">✏️ Renomear</button><button class="b sm r" id="tDel">🗑 Excluir</button>`:''}</div></div>
 <div><div class="row"><h3 style="margin:0">${TSEL===''?'Todos os estudantes':TSEL==='__s'?'Sem turma':esc(TSEL)} <span class="m">(${lista.length})</span></h3><span class="sp"></span>
  <button class="b sm" id="eCvT" title="Envia o convite por e-mail a todos que ainda não criaram conta">✉ Convidar quem falta</button><button class="b sm s" id="eMv" disabled>Mover selecionados…</button><button class="b sm r" id="eRm" disabled>Excluir selecionados</button></div>
  <div class="wrap"><table class="et"><thead><tr><th><input type="checkbox" id="eAll"></th><th>Nome</th><th>E-mail</th><th>Turma</th><th>Situação</th><th></th></tr></thead><tbody>
  ${lista.map((x,i)=>`<tr class="${x.ativo?'':'off'}"><td><input type="checkbox" class="ec" data-e="${esc(x.email)}"></td><td>${esc(x.nome||'—')}</td><td>${esc(x.email)}</td><td>${esc(x.turma||'—')}</td><td>${x.ativo?(x.conta?'<span class="tg o">conta criada</span>':'<span class="tg w">aguardando cadastro</span>'):'<span class="tg x">bloqueado</span>'}</td><td style="white-space:nowrap">${x.ativo&&!x.conta?`<button class="b sm" data-cv="${i}" title="Envia ao estudante um e-mail com o link para criar a senha e entrar">✉ Convidar</button> `:''}<button class="b sm s" data-ed="${i}">Editar</button> <button class="b sm r" data-rm="${i}">Excluir</button></td></tr>`).join('')||'<tr><td colspan="6" class="m">Nenhum estudante aqui. Use “Cadastro em massa”.</td></tr>'}
  </tbody></table></div>
  <p class="m">“Aguardando cadastro”: o estudante ainda não criou a conta. Toque em <b>✉ Convidar</b>: ele recebe um e-mail, toca no botão, escolhe uma senha e já entra no app.</p></div></div>`;
 box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{TSEL=b.dataset.t;desenhaEs()});
 box.querySelector('#eB').oninput=e=>{BUSCA=e.target.value;const p=e.target.selectionStart;desenhaEs();const n=document.getElementById('eB');n.focus();n.setSelectionRange(p,p)};
 box.querySelector('#eMass').onclick=massa;box.querySelector('#eOne').onclick=()=>editar(null);
 box.querySelector('#eConv').onclick=convite;
 box.querySelector('#tNew').onclick=async()=>{const n=prompt('Nome da nova turma (ex.: 3º ANO - Médio):');if(!n||!n.trim())return;try{await rpc('bq_turma_criar',{p_nome:n});TSEL=n.trim();estudantes()}catch(e){alert(e.message)}};
 const r=box.querySelector('#tRen');if(r)r.onclick=async()=>{const n=prompt('Novo nome da turma:',TSEL);if(!n||!n.trim()||n.trim()===TSEL)return;try{await rpc('bq_turma_renomear',{p_antigo:TSEL,p_novo:n});TSEL=n.trim();estudantes()}catch(e){alert(e.message)}};
 const d=box.querySelector('#tDel');if(d)d.onclick=async()=>{if(!confirm('Excluir a turma "'+TSEL+'"?'))return;try{await rpc('bq_turma_remover',{p_nome:TSEL});TSEL='';estudantes()}catch(e){alert(e.message)}};
 const sel=()=>[...box.querySelectorAll('.ec:checked')].map(c=>c.dataset.e);
 const upd=()=>{const n=sel().length;box.querySelector('#eMv').disabled=!n;box.querySelector('#eRm').disabled=!n;box.querySelector('#eMv').textContent=n?'Mover '+n+' para…':'Mover selecionados…';box.querySelector('#eRm').textContent=n?'Excluir '+n:'Excluir selecionados'};
 box.querySelectorAll('.ec').forEach(c=>c.onchange=upd);
 box.querySelector('#eAll').onchange=e=>{box.querySelectorAll('.ec').forEach(c=>c.checked=e.target.checked);upd()};
 box.querySelector('#eMv').onclick=async()=>{const t=prompt('Mover para qual turma? (digite o nome; deixe vazio para tirar da turma)\n\nTurmas: '+TU.map(x=>x.nome).join(', '));if(t===null)return;try{await rpc('bq_estudantes_mover',{p_emails:sel(),p_turma:t});estudantes()}catch(e){alert(e.message)}};
 box.querySelector('#eRm').onclick=async()=>{const s=sel();if(!confirm('Excluir o acesso de '+s.length+' estudante(s)? As contas deles continuam existindo, mas sem acesso. Não dá para desfazer em lote.'))return;try{for(const e of s)await rpc('bq_estudante_remover',{p_email:e});estudantes()}catch(e){alert(e.message)}};
 box.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>editar(lista[b.dataset.ed]));
 box.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>convidaAuto([lista[b.dataset.cv]],b));
 box.querySelector('#eCvT').onclick=()=>{const f=lista.filter(x=>x.ativo&&!x.conta);if(!f.length)return alert('Todos desta lista já criaram a conta. 👍');convidaAuto(f,box.querySelector('#eCvT'))};
 box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{const x=lista[b.dataset.rm];if(!confirm('Excluir o acesso de '+(x.nome||x.email)+'? A conta continua existindo, mas sem acesso.'))return;try{await rpc('bq_estudante_remover',{p_email:x.email});estudantes()}catch(e){alert(e.message)}})}

function editar(x){
 const m=modal(`<h2>${x?'✏️ Editar estudante':'➕ Novo estudante'}</h2><label>Nome</label><input type="text" id="xN" autocomplete="off" value="${esc(x&&x.nome)}"><label>E-mail</label><input type="text" id="xE" autocomplete="off" value="${esc(x&&x.email)}" ${x?'readonly':''}>
 <label>Turma</label><input type="text" id="xT" list="xTl" autocomplete="off" value="${esc(x?x.turma:(TSEL&&TSEL!=='__s'?TSEL:''))}"><datalist id="xTl">${TU.map(t=>`<option value="${esc(t.nome)}">`).join('')}</datalist>
 <label><input type="checkbox" id="xA" ${!x||x.ativo?'checked':''}> Acesso ativo</label><div id="xM" class="m" style="min-height:20px;margin-top:8px"></div>
 <button class="bt" id="xS">Salvar</button><button class="bt s" id="xC">Cancelar</button>`);
 m.querySelector('#xC').onclick=()=>m.remove();
 m.querySelector('#xS').onclick=async()=>{try{await rpc('bq_estudante_salvar',{p_email:m.querySelector('#xE').value,p_nome:m.querySelector('#xN').value,p_turma:m.querySelector('#xT').value,p_ativo:m.querySelector('#xA').checked});m.remove();estudantes()}catch(e){m.querySelector('#xM').textContent='Erro: '+e.message}}}

function parse(txt){
 const out=[],ruins=[];
 for(const ln of String(txt||'').split(/\r?\n/)){
  const l=ln.trim();if(!l)continue;
  const m=l.match(/[^\s,;<>()"'\t]+@[^\s,;<>()"'\t]+\.[^\s,;<>()"'\t]+/);
  if(!m){ruins.push(l);continue}
  const nome=l.replace(m[0],'').replace(/[<>()"'\t;,|–—-]+/g,' ').replace(/\s+/g,' ').trim();
  out.push({nome,email:m[0].toLowerCase()});
 }
 const vis=new Set();return{itens:out.filter(i=>vis.has(i.email)?false:(vis.add(i.email),true)),ruins,dup:out.length-vis.size}}
function massa(){
 const m=modal(`<h2>➕ Cadastro em massa</h2><div class="m">Cole a lista, um estudante por linha: <b>Nome, e-mail</b> (também vale só o e-mail, ou copiado direto de uma planilha).</div>
 <label>Turma</label><input type="text" id="mT" list="mTl" autocomplete="off" placeholder="escolha ou digite uma nova" value="${esc(TSEL&&TSEL!=='__s'?TSEL:'')}"><datalist id="mTl">${TU.map(t=>`<option value="${esc(t.nome)}">`).join('')}</datalist>
 <label>Lista</label><textarea id="mL" rows="9" placeholder="Maria da Silva, maria@email.com&#10;João Souza joao@email.com&#10;ana@email.com"></textarea>
 <div id="mP" class="m" style="min-height:20px;margin-top:6px"></div>
 <button class="bt" id="mOk">Cadastrar</button><button class="bt s" id="mX">Cancelar</button>`);
 const prev=()=>{const r=parse(m.querySelector('#mL').value);m.querySelector('#mP').innerHTML=r.itens.length||r.ruins.length?`<b>${r.itens.length}</b> e-mail(s) válido(s)${r.dup?' · '+r.dup+' repetido(s) ignorado(s)':''}${r.ruins.length?` · <span style="color:#c0392b">${r.ruins.length} linha(s) sem e-mail ignorada(s)</span>`:''}`:''};
 m.querySelector('#mL').oninput=prev;m.querySelector('#mX').onclick=()=>m.remove();
 m.querySelector('#mOk').onclick=async e=>{const r=parse(m.querySelector('#mL').value),t=m.querySelector('#mT').value.trim();
  if(!t){m.querySelector('#mP').textContent='Informe a turma.';return}
  if(!r.itens.length){m.querySelector('#mP').textContent='Cole ao menos um e-mail válido.';return}
  e.target.disabled=true;m.querySelector('#mP').textContent='Cadastrando…';
  try{const res=await rpc('bq_estudantes_importar',{p_turma:t,p_itens:r.itens});
   m.querySelector('.fcb').innerHTML=`<h2>✅ Cadastro concluído</h2><div class="m" style="font-size:14px;opacity:1"><b>${res.novos}</b> novo(s) · <b>${res.atualizados}</b> atualizado(s)${res.ignorados?` · <b>${res.ignorados}</b> ignorado(s) (${esc((res.ruins||[]).join(', '))})`:''}<br><br>Agora cada estudante precisa abrir o app, tocar em <b>Criar conta</b> com o e-mail cadastrado e confirmar pelo link. Use <b>📋 Copiar convite</b> para mandar as instruções por WhatsApp.</div><button class="bt" id="mF">Fechar</button>`;
   m.querySelector('#mF').onclick=()=>{m.remove();TSEL=t;estudantes()}}catch(er){e.target.disabled=false;m.querySelector('#mP').textContent='Erro: '+er.message}}}
async function convidaAuto(L,btn){
 const t0=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Enviando…'}
 let j=null;try{j=window.bqConvidar?await window.bqConvidar(L.map(x=>x.email)):null}catch(e){}
 if(btn){btn.disabled=false;btn.textContent=t0}
 if(j&&(j.enviados>0||(j.ja&&!j.falhas)))return;
 if(j&&j.erro==='nao_configurado'&&!confirm('O envio automático ainda não está ativado. Abrir o e-mail pronto para você enviar?'))return;
 if(j&&j.erro&&j.erro!=='nao_configurado'&&!confirm('Não consegui enviar automaticamente ('+(j.detalhe||j.erro)+'). Abrir o e-mail pronto para você enviar?'))return;
 enviaConvite(L)}
function enviaConvite(L){
 const um=L.length===1,nome=um&&L[0].nome?String(L[0].nome).split(' ')[0]:'';
 const su='Banco de Questões de Matemática — seu acesso';
 const bd=(nome?'Olá, '+nome+'!':'Olá!')+'\n\nVocê foi cadastrado(a) no Banco de Questões de Matemática.\n\n1) Abra o link: '+LINK+'\n2) Toque em "Criar conta" e use o SEU e-mail (este mesmo que recebeu esta mensagem) e crie uma senha.\n3) Confirme pelo link que chegar no seu e-mail (veja também a caixa de spam).\n4) Entre com e-mail e senha. Dica: no navegador, use "Instalar aplicativo" para ter o ícone na tela inicial.\n\nQualquer dúvida, me procure.\nProf. Lívio';
 const em=L.map(x=>x.email).join(',');
 const mob=/Android|iPhone|iPad/i.test(navigator.userAgent);
 const q='su='+encodeURIComponent(su)+'&body='+encodeURIComponent(bd);
 const u=mob?'mailto:'+(um?em:'')+'?'+q+(um?'':'&bcc='+encodeURIComponent(em)):'https://mail.google.com/mail/?view=cm&fs=1&'+(um?'to='+encodeURIComponent(em):'bcc='+encodeURIComponent(em))+'&'+q;
 if(mob)location.href=u;else window.open(u,'_blank','noopener');
}
async function convite(){
 const t='Olá! Você foi cadastrado(a) no Banco de Questões de Matemática.\n\n1) Abra o link: '+LINK+'\n2) Toque em "Criar conta" e use o SEU e-mail (o mesmo que informou ao professor) e crie uma senha.\n3) Confirme pelo link que chegar no seu e-mail.\n4) Entre com e-mail e senha. Dica: no navegador, use "Instalar aplicativo" para ter o ícone na tela inicial.';
 try{await navigator.clipboard.writeText(t);alert('Convite copiado! Cole no WhatsApp ou onde preferir.')}catch(e){prompt('Copie o convite:',t)}}

/* menu ⋯: fecha ao clicar em qualquer item, fora dele ou com Esc */
document.addEventListener('click',e=>{const mn=document.getElementById('mn');if(!mn||!mn.open)return;const pop=mn.querySelector('.pop');
 if(!pop||!pop.contains(e.target)||e.target.closest('button'))setTimeout(()=>mn.removeAttribute('open'),0)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const mn=document.getElementById('mn');if(mn)mn.removeAttribute('open')}});
function botaoCriar(){if(document.getElementById('bqCriarT'))return;const ex=document.getElementById('bExp');if(!ex||!window.bqFichaCriar)return;
 const b=document.createElement('button');b.id='bqCriarT';b.textContent='📤 Ficha para estudantes';b.title='Cria uma ficha online com as questões selecionadas';b.onclick=()=>window.bqFichaCriar();ex.parentNode.insertBefore(b,ex)}
/* barra de ferramentas enxuta: só Adicionar, Ficha para estudantes e Gerar ficha/prova; o resto vai para dentro de Adicionar */
const KEEP=new Set(['bIA','bExp','bqCriarT']);
function enxuga(){const t=document.querySelector('#pFichas .tools');if(!t)return;
 t.querySelectorAll('button').forEach(b=>{if(!KEEP.has(b.id)&&!b.classList.contains('mvd'))b.classList.add('mvd')});
 const ia=document.getElementById('bIA');if(ia&&!ia._r){ia._r=1;[...ia.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.textContent='Adicionar questões'})}}
function proxies(){const M=document.getElementById('iaM');if(!M)return;const w=M.querySelector('.opt.wide');if(!w)return;let box=M.querySelector('#iaTools');if(box)box.remove();
 const mv=[...document.querySelectorAll('#pFichas .tools button.mvd')];if(!mv.length)return;
 box=document.createElement('details');box.id='iaTools';box.innerHTML='<summary class="hint" style="cursor:pointer">Ferramentas avançadas do banco</summary><div style="margin-top:8px"></div>';
 mv.forEach(b=>{const x=document.createElement('button');x.type='button';x.textContent=(b.textContent||b.title||'').trim();x.disabled=b.disabled;if(b.disabled)x.title='Disponível quando houver questões selecionadas';
  x.onclick=()=>{const c=M.querySelector('#iaClose');if(c)c.click();setTimeout(()=>b.click(),50)};box.lastChild.appendChild(x)});
 w.appendChild(box)}
function ligaIA(){if(window.openIA&&!window.openIA._w){const o=window.openIA;const f=function(){const r=o.apply(this,arguments);try{enxuga();proxies()}catch(e){}return r};f._w=1;window.openIA=f}}
function menuBtn(){enxuga();ligaIA();botaoCriar();const b=document.getElementById('bqFichas');if(b&&!b._a){b._a=1;b.onclick=window.bqIrAtividades}}
function init(){montar();menuBtn()}
document.addEventListener('DOMContentLoaded',init);setTimeout(init,900);setTimeout(init,2800);setTimeout(init,6000);try{new MutationObserver(()=>enxuga()).observe(document.getElementById('pFichas')||document.body,{childList:true,subtree:true})}catch(e){}
})();
