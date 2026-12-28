/* Nível de dificuldade: 1 Fácil · 2 Média · 3 Difícil (salvo neste navegador: bq_dif) */
(function(){
const NM={1:'Fácil',2:'Média',3:'Difícil'},CL={1:'#1f8a4c',2:'#b7791f',3:'#c0392b'},EM={1:'🟢',2:'🟡',3:'🔴'};
let D={};try{D=JSON.parse(localStorage.getItem('bq_dif')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('bq_dif',JSON.stringify(D))}catch(e){}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
let FD='';
window.difGet=id=>D[id]||0;
window.difFilter=x=>!FD||(FD==='0'?!D[x.id]:String(D[x.id]||0)===FD);
window.difChip=id=>D[id]?`<span class="chip" style="background:${CL[D[id]]}1f;color:${CL[D[id]]};border-color:${CL[D[id]]}66;font-weight:600">${EM[D[id]]} ${NM[D[id]]}</span>`:'';
window.difSel=id=>`<label>Dificuldade: <select id="pvD"><option value="">—</option>${[1,2,3].map(n=>`<option value="${n}"${D[id]===n?' selected':''}>${EM[n]} ${NM[n]}</option>`).join('')}</select></label>`;
window.difBind=id=>{const s=$('#pvD');if(s)s.onchange=e=>{const v=+e.target.value;if(v)D[id]=v;else delete D[id];save();if(window.render)render()}};
window.difExport=()=>D;
window.difAuto=(id,v,obs)=>{v=parseInt(v);if(!(v>=1&&v<=3))return obs||'';if(!D[id]){D[id]=v;save();return obs||''}
 if(D[id]!==v)return((obs||'')+(obs?' ':'')+'A IA estima dificuldade '+NM[v]+' (a atual é '+NM[D[id]]+').').trim();return obs||''};
/* filtro na barra lateral */
function mkFilter(){const fo=$('#fo');if(!fo||$('#fd'))return;const s=document.createElement('select');s.id='fd';s.innerHTML='<option value="">Todas as dificuldades</option><option value="1">🟢 Fácil</option><option value="2">🟡 Média</option><option value="3">🔴 Difícil</option><option value="0">Sem classificação</option>';
 s.style.marginLeft='6px';fo.insertAdjacentElement('afterend',s);s.onchange=()=>{FD=s.value;if(window.render)render(true)}}
/* menu ⋯ */
function mkMenu(){const p=document.querySelector('#mn .pop');if(!p||$('#bDif'))return;const b=document.createElement('button');b.id='bDif';b.textContent='Classificar dificuldade (IA)';b.onclick=()=>{$('#mn').open=false;abrir()};p.appendChild(b)}
const getKey=()=>{try{return localStorage.getItem('bq_key')||''}catch(e){return''}};
const getModel=()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}};
const SYS='Você é professor de Matemática do Ensino Médio brasileiro. Classifique o NÍVEL DE DIFICULDADE de cada questão para alunos do Ensino Médio: 1 = Fácil (uma etapa, aplicação direta de fórmula ou leitura simples), 2 = Média (duas ou três etapas, exige interpretar o enunciado ou combinar conceitos), 3 = Difícil (várias etapas, raciocínio não direto, cálculo longo ou conceito avançado). Responda SOMENTE com JSON: {"n":[{"id":"q0001","d":1}, ...]} com todos os ids recebidos.';
function abrir(){
 const rows=(window.filtered?filtered():[]);const sem=rows.filter(x=>!D[x.id]);
 let m=$('#difM');if(m)m.remove();m=document.createElement('div');m.id='difM';m.style.cssText='position:fixed;inset:0;background:#0007;z-index:9999;display:flex;align-items:center;justify-content:center';
 m.innerHTML=`<div style="background:var(--bg,#fff);color:var(--fg,#222);max-width:520px;width:92%;border-radius:14px;padding:18px;box-shadow:0 10px 40px #0005"><h3 style="margin:0 0 8px">🎯 Classificar dificuldade com IA</h3>
 <p style="font-size:14px">Questões na lista atual (filtros aplicados): <b>${rows.length}</b> · sem dificuldade: <b>${sem.length}</b>.</p>
 <label style="font-size:14px"><input type="checkbox" id="difAll"> Reclassificar também as que já têm nível</label>
 <p style="font-size:13px;opacity:.75;margin:8px 0">A IA lê o início do enunciado de cada questão (e o gabarito). Serve como ponto de partida: você pode ajustar qualquer uma no painel da questão. Use os filtros da lista para classificar só um conteúdo ou fonte.</p>
 <div id="difLog" style="font-size:13px;min-height:20px;margin:6px 0"></div>
 <div style="display:flex;gap:8px;justify-content:flex-end"><button id="difX">Fechar</button><button id="difGo" style="font-weight:700">Classificar</button></div></div>`;
 document.body.appendChild(m);$('#difX').onclick=()=>m.remove();
 $('#difGo').onclick=async()=>{const all=$('#difAll').checked;const L=all?rows:sem;const log=t=>$('#difLog').textContent=t;
  if(!L.length){log('Nada a classificar.');return}
  if(!window.IAapi){log('Atualize a página com Ctrl+F5.');return}
  let key=getKey()||((window.prompt('Cole sua chave da API da Anthropic (fica salva só neste navegador):')||'').trim());if(!key)return;try{localStorage.setItem('bq_key',key)}catch(e){}
  $('#difGo').disabled=true;let ok=0;const B=25;
  try{for(let i=0;i<L.length;i+=B){const part=L.slice(i,i+B);log(`Classificando ${i+1}–${i+part.length} de ${L.length}…`);
    const txt=part.map(x=>`[${x.id}] ${(x.t||'')}${x.g?' (gab. '+x.g+')':''}: ${String(x.x||'').replace(/\s+/g,' ').slice(0,420)}`).join('\n\n');
    const r=await IAapi.callAI(key,getModel(),txt,SYS);const j=IAapi.parseJ(r);
    for(const o of (j.n||[])){const d=+o.d;if(d>=1&&d<=3&&part.some(p=>p.id===o.id)){D[o.id]=d;ok++}}
    save();if(window.render)render()}
   log(`Pronto: ${ok} questão(ões) classificada(s).`)}catch(e){log('Erro: '+(e.message||e));}finally{$('#difGo').disabled=false}}}
function init(){mkFilter();mkMenu()}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
setTimeout(init,800);
})();
