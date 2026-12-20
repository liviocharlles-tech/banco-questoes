/* Gerar questão semelhante (valores diferentes) com IA */
(function(){
const $$=s=>document.querySelector(s);
const getKey=()=>{try{return localStorage.getItem('bq_key')||''}catch(e){return''}};
const getModel=()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}};
const SYS='Você é um professor de Matemática experiente, autor de questões de múltipla escolha para o ensino médio e vestibulares (SSA/UPE, ENEM). Responda sempre em português do Brasil e SOMENTE com JSON válido.';
const M=document.createElement('div');M.id='simM';M.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:70;display:none;align-items:center;justify-content:center';
M.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(720px,96vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)"><h2 style="margin:0 0 4px;font-size:18px">✨ Gerar questão semelhante com IA</h2><div class="hint" id="simOrig"></div>'+
'<div style="display:flex;gap:10px;align-items:end;margin-top:10px;flex-wrap:wrap"><label style="font-size:13px">Quantas questões<br><select id="simN" style="padding:7px"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><label style="font-size:13px;flex:1;min-width:220px">Instruções extras (opcional)<br><input type="text" id="simExtra" style="width:100%;padding:7px" placeholder="ex.: números maiores; trocar o contexto; mais difícil"></label><button class="p" id="simGo">Gerar</button></div>'+
'<div id="simMsg" class="hint" style="margin-top:8px"></div><div id="simRes"></div>'+
'<div class="acts" style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="simClose" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">Fechar</button><button class="p" id="simAdd" disabled>Adicionar ao banco</button></div></div>';
document.body.appendChild(M);
let SRC=null,CANDS=[];
M.addEventListener('mousedown',e=>{if(e.target===M)M.style.display='none'});
$$('#simClose').onclick=()=>{M.style.display='none'};
function esc2(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function renderC(){const R=$$('#simRes');R.innerHTML=CANDS.map((c,i)=>'<div style="border:1px solid var(--line,#ddd);border-radius:10px;padding:10px 12px;margin-top:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-i="'+i+'"'+(c.inc?' checked':'')+'> Questão gerada '+(i+1)+' · gabarito '+esc2(c.gab)+'</label><div style="margin-top:6px">'+rich(c.stem)+'</div>'+c.alts.map((a,k)=>'<div style="margin-left:14px;'+('ABCDE'[k]===c.gab?'background:#e7f5ec;border-radius:6px;padding:1px 6px;':'')+'">'+'ABCDE'[k]+') '+rich(a)+'</div>').join('')+(c.sol?'<details style="margin-top:6px"><summary style="cursor:pointer">Resolução</summary><div class="hint">'+rich(c.sol)+'</div></details>':'')+'</div>').join('');
 R.querySelectorAll('input[type=checkbox]').forEach(cb=>cb.onchange=()=>{CANDS[+cb.dataset.i].inc=cb.checked;$$('#simAdd').disabled=!CANDS.some(c=>c.inc)});
 $$('#simAdd').disabled=!CANDS.some(c=>c.inc)}
async function gerar(){const key=getKey()||((window.prompt('Cole sua chave da API da Anthropic (fica salva só neste navegador):')||'').trim());if(!key)return;try{localStorage.setItem('bq_key',key)}catch(e){}
 const n=+$$('#simN').value,extra=$$('#simExtra').value.trim();$$('#simGo').disabled=true;$$('#simMsg').textContent='Gerando… (pode levar até 1 minuto)';
 try{const q=await getQ(byId(SRC));const{text,imgs}=htmlToText(q.h);const c=[];
  imgs.slice(0,6).forEach((u,i)=>{const m=/^data:(image\/[\w+]+);base64,(.+)$/.exec(u||'');if(m){c.push({type:'text',text:'Imagem '+(i+1)+':'});c.push({type:'image',source:{type:'base64',media_type:m[1],data:m[2]}})}});
  c.push({type:'text',text:'Questão original (fórmulas em $LaTeX$; "[imagem N]" refere-se às imagens enviadas acima):\n\n'+text+'\n\nGabarito da original: '+(gabOf(byId(SRC))||'não informado')+'.\n\nTarefa: crie '+n+' questão(ões) NOVA(S), semelhante(s) à original: mesmo assunto, mesmo tipo de raciocínio e mesmo nível de dificuldade, mas com VALORES NUMÉRICOS DIFERENTES (e, se fizer sentido, nomes/contexto diferentes). Regras:\n1) Cada questão tem enunciado completo e autossuficiente, 5 alternativas (A–E) com exatamente uma correta; os distratores devem vir de erros comuns de cálculo; as alternativas não podem ser repetidas.\n2) Resolva cada questão com rigor, conferindo as contas, e só então defina o gabarito. Os números devem ser escolhidos para que a resposta fique "limpa" e coerente com o contexto.\n3) Varie a letra do gabarito entre as questões.\n4) Se a original depende de figura, gráfico ou tabela, escreva os dados no próprio enunciado (use texto ou lista), sem referir "a figura".\n5) Use $LaTeX$ para fórmulas (barras invertidas duplicadas no JSON) e escreva dinheiro como R\\\\$.\n6) Não copie os números da original.'+(extra?'\n7) Instruções extras do professor: '+extra:'')+'\n\nResponda SOMENTE com JSON: {"questoes":[{"enunciado":"...","alternativas":["texto A","texto B","texto C","texto D","texto E"],"gabarito":"A|B|C|D|E","solucao":"resolução concisa, no máximo 120 palavras"}]}. Nas alternativas, NÃO inclua a letra no início.'});
  const t=await window.IAapi.callAI(key,getModel(),c,SYS);const j=window.IAapi.parseJ(t);const arr=Array.isArray(j.questoes)?j.questoes:[];
  CANDS=arr.filter(k=>k&&k.enunciado&&Array.isArray(k.alternativas)&&k.alternativas.length>=5&&/^[A-E]$/i.test(k.gabarito||'')).map(k=>({stem:String(k.enunciado).trim(),alts:k.alternativas.slice(0,5).map(a=>String(a).replace(/^\s*\(?[A-Ea-e]\s*[\)\.]\s*/,'').trim()),gab:k.gabarito.toUpperCase(),sol:String(k.solucao||'').trim(),inc:true}));
  if(!CANDS.length)throw new Error('A IA não devolveu questões válidas. Tente de novo.');
  $$('#simMsg').textContent=CANDS.length+' questão(ões) gerada(s). Confira o gabarito e a resolução antes de adicionar.';renderC()}
 catch(e){$$('#simMsg').textContent='Erro: '+e.message}finally{$$('#simGo').disabled=false}}
$$('#simGo').onclick=gerar;
$$('#simAdd').onclick=async()=>{const sel=CANDS.filter(c=>c.inc);if(!sel.length)return;const A=window.IAapi,x0=byId(SRC);if(!A||!A.dbPutMany||!A.richHtml){$$('#simMsg').textContent='Atualize a página com Ctrl+F5 (arquivos antigos no navegador) e tente de novo.';return}$$('#simAdd').disabled=true;let n=0,last=null;
 try{for(const c of sel){const origin='Semelhante a '+SRC.toUpperCase();const m=await A.buildAiMini({stem:c.stem,alts:c.alts,origin:'',fig:null});
   const h='<p>'+A.richHtml(c.stem).replace(/\n/g,'<br>')+'</p>'+c.alts.map((a,i)=>'<p style="margin-left:18px">'+'ABCDE'[i]+') '+A.richHtml(a)+'</p>').join('');
   const x=A.aiText(c).replace(/\s+/g,' ').trim().slice(0,260);const id='x'+Date.now().toString(36)+(n++).toString(36);
   const rec={id,t:x0.t,o:origin,f:'Gerada por IA (semelhante a '+SRC.toUpperCase()+')',x,g:c.gab,e:true,h,m,added:new Date().toLocaleDateString('pt-BR')};
   await A.dbPutMany([rec]);A.addToIndex(rec);if(c.sol){SOL[id]={t:c.sol,g:c.gab,ai:true,conf:'media',ver:'ok'}};last=id}
  save();if(window.refreshBank)window.refreshBank();$$('#simMsg').textContent=n+' questão(ões) adicionada(s) ao banco (aparecem como "Adicionada com IA — revisar").';CANDS=CANDS.filter(c=>!c.inc);renderC();if(last)openQ(last)}
 catch(e){$$('#simMsg').textContent='Erro ao adicionar: '+e.message}finally{$$('#simAdd').disabled=!CANDS.some(c=>c.inc)}};
function abrir(id){SRC=id;CANDS=[];$$('#simRes').innerHTML='';$$('#simMsg').textContent='';$$('#simAdd').disabled=true;const x=byId(id);$$('#simOrig').textContent='Questão de origem: '+id.toUpperCase()+' · '+x.t+'. A IA cria questões parecidas, com valores diferentes. As geradas ficam marcadas para revisão.';M.style.display='flex'}
window.gerarSemelhante=abrir;
})();
