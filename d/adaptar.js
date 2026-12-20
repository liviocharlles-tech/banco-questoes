/* Adaptar a seleção (prova/teste) para uma forma mais simples e com menos questões — IA */
(function(){
const Q=s=>document.querySelector(s);
const getKey=()=>{try{return localStorage.getItem('bq_key')||''}catch(e){return''}};
const getModel=()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}};
const SYS='Você é um professor de Matemática experiente em adaptação de avaliações para alunos com dificuldade de aprendizagem ou de leitura, no ensino fundamental e médio. Responda sempre em português do Brasil e SOMENTE com JSON válido.';
const NIV={leve:'LEVE: mantenha as questões, mas reescreva o enunciado com frases curtas e vocabulário simples; retire informações desnecessárias; mantenha os números.',
 media:'MÉDIA: frases curtas e vocabulário simples E números mais fáceis (inteiros, valores redondos), com no máximo 2 etapas de raciocínio.',
 forte:'FORTE: uma única ideia por questão, enunciado bem curto (no máximo 3 frases), números pequenos e inteiros, contexto concreto do dia a dia, 1 ou 2 etapas de cálculo, distratores bem distintos.'};
const B=document.createElement('button');B.id='bAdapt';B.textContent='🧩 Adaptar seleção (mais simples)';B.disabled=true;B.title='Cria uma versão simplificada e com menos questões das selecionadas';
const be=Q('#bExp');if(be)be.parentNode.insertBefore(B,be);
const M=document.createElement('div');M.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:70;display:none;align-items:center;justify-content:center';
M.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(780px,96vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)"><h2 style="margin:0 0 4px;font-size:18px">🧩 Adaptar avaliação para uma forma mais simples</h2><div class="hint" id="adInfo"></div>'+
'<div style="display:flex;gap:12px;align-items:end;margin-top:10px;flex-wrap:wrap"><label style="font-size:13px">Nº de questões na versão adaptada<br><input type="number" id="adN" min="1" max="60" style="width:90px;padding:7px"></label>'+
'<label style="font-size:13px">Nível de simplificação<br><select id="adNiv" style="padding:7px"><option value="leve">Leve (só a linguagem)</option><option value="media" selected>Média (linguagem + números)</option><option value="forte">Forte (bem simples)</option></select></label>'+
'<label style="font-size:13px;flex:1;min-width:230px">Instruções extras (opcional)<br><input type="text" id="adExtra" style="width:100%;padding:7px" placeholder="ex.: aluno com dificuldade de leitura; só 4 alternativas"></label></div>'+
'<label style="font-size:13px;display:block;margin-top:8px"><input type="checkbox" id="adSub" checked> Depois de adicionar, trocar a seleção atual pelas questões adaptadas</label>'+
'<div style="margin-top:10px"><button class="p" id="adGo">Adaptar</button></div><div id="adMsg" class="hint" style="margin-top:8px"></div><div id="adRes"></div>'+
'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="adClose" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">Fechar</button><button class="p" id="adAdd" disabled>Adicionar ao banco</button></div></div>';
document.body.appendChild(M);
M.addEventListener('mousedown',e=>{if(e.target===M)M.style.display='none'});Q('#adClose').onclick=()=>{M.style.display='none'};
const e2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let SRC=[],CANDS=[];
const sync=()=>{B.disabled=!SEL.size};setInterval(sync,700);sync();
B.onclick=()=>{SRC=IDX.filter(x=>SEL.has(x.id));if(!SRC.length)return;CANDS=[];Q('#adRes').innerHTML='';Q('#adMsg').textContent='';Q('#adAdd').disabled=true;
 Q('#adInfo').textContent=SRC.length+' questões selecionadas. A IA escolhe as mais essenciais (cobrindo os conteúdos), reescreve de forma mais simples e você revisa antes de adicionar. As originais não são alteradas.';
 Q('#adN').value=Math.max(1,Math.ceil(SRC.length/2));Q('#adN').max=SRC.length;M.style.display='flex'};
function render(){const R=Q('#adRes');R.innerHTML=CANDS.map((c,i)=>'<div style="border:1px solid var(--line,#ddd);border-radius:10px;padding:10px 12px;margin-top:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-i="'+i+'"'+(c.inc?' checked':'')+'> '+(i+1)+'. adaptada de '+e2(c.orig.toUpperCase())+' · gabarito '+e2(c.keep?'(o da original)':c.gab)+'</label>'+
 (c.keep?'<div class="hint" style="margin-top:6px">Depende de figura/tabela: a original será mantida sem alteração. '+e2(c.motivo||'')+'</div>':'<div style="margin-top:6px">'+rich(c.stem)+'</div>'+c.alts.map((a,k)=>'<div style="margin-left:14px;'+('ABCDE'[k]===c.gab?'background:#e7f5ec;border-radius:6px;padding:1px 6px;':'')+'">'+'ABCDE'[k]+') '+rich(a)+'</div>').join('')+(c.sol?'<details style="margin-top:6px"><summary style="cursor:pointer">Resolução</summary><div class="hint">'+rich(c.sol)+'</div></details>':''))+'</div>').join('');
 R.querySelectorAll('input[type=checkbox]').forEach(cb=>cb.onchange=()=>{CANDS[+cb.dataset.i].inc=cb.checked;Q('#adAdd').disabled=!CANDS.some(c=>c.inc)});Q('#adAdd').disabled=!CANDS.some(c=>c.inc)}
Q('#adGo').onclick=async()=>{const key=getKey()||((window.prompt('Cole sua chave da API da Anthropic (fica salva só neste navegador):')||'').trim());if(!key)return;try{localStorage.setItem('bq_key',key)}catch(e){}
 const n=Math.max(1,Math.min(+Q('#adN').value||1,SRC.length)),niv=Q('#adNiv').value,extra=Q('#adExtra').value.trim();Q('#adGo').disabled=true;Q('#adMsg').textContent='Adaptando… (pode levar 1 a 2 minutos)';
 try{const c=[];let ni=0,txt='';
  for(const x of SRC){const q=await getQ(x);const{text,imgs}=htmlToText(q.h);let t=text;
   imgs.slice(0,2).forEach(u=>{const m=/^data:(image\/[\w+]+);base64,(.+)$/.exec(u||'');if(m&&ni<12){ni++;c.push({type:'text',text:'Imagem da questão '+x.id+':'});c.push({type:'image',source:{type:'base64',media_type:m[1],data:m[2]}})}});
   txt+='### '+x.id+' | conteúdo: '+x.t+' | gabarito: '+(gabOf(x)||'?')+(imgs.length?' | TEM FIGURA':'')+'\n'+t.slice(0,1800)+'\n\n'}
  c.push({type:'text',text:'Avaliação original com '+SRC.length+' questões (fórmulas em $LaTeX$):\n\n'+txt+'\nTarefa: monte uma versão ADAPTADA, mais simples, com exatamente '+n+' questão(ões).\n1) Escolha as '+n+' questões mais essenciais, cobrindo o máximo possível de conteúdos diferentes e deixando de fora as mais longas ou difíceis.\n2) Nível de simplificação — '+NIV[niv]+'\n3) Cada questão adaptada: enunciado autossuficiente, 5 alternativas (A–E) com exatamente uma correta, sem repetir alternativas. Resolva com rigor e só então defina o gabarito.\n4) Se a questão depende de figura, gráfico ou tabela que não dá para escrever em texto, devolva {"origem":"id","manter":true,"motivo":"..."} e ela será mantida como está.\n5) Use $LaTeX$ para fórmulas (barras invertidas duplicadas no JSON) e R\\\\$ para dinheiro. Nas alternativas, NÃO escreva a letra no início.'+(extra?'\n6) Instruções extras do professor: '+extra:'')+'\n\nResponda SOMENTE com JSON: {"questoes":[{"origem":"id da questão original","enunciado":"...","alternativas":["A","B","C","D","E"],"gabarito":"A|B|C|D|E","solucao":"resolução curta, até 80 palavras"}]}'});
  const t=await window.IAapi.callAI(key,getModel(),c,SYS);const j=window.IAapi.parseJ(t);const ids=new Set(SRC.map(x=>x.id));const arr0=Array.isArray(j.questoes)?j.questoes:(Array.isArray(j.questões)?j.questões:[]);arr0.forEach((k,i)=>{if(!k)return;let o=String(k.origem||k.origin||k.id||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(!ids.has(o)&&SRC[i])o=SRC[i].id;k.origem=o;if(k.enunciado===undefined&&k.stem)k.enunciado=k.stem;if(!k.alternativas&&k.alts)k.alternativas=k.alts;if(!k.gabarito&&k.gab)k.gabarito=k.gab});
  CANDS=arr0.filter(k=>k&&ids.has(k.origem)).map(k=>{
   if(k.manter)return{orig:k.origem,keep:true,motivo:k.motivo||'',inc:true};
   if(!k.enunciado||!Array.isArray(k.alternativas)||k.alternativas.length<4||!/^[A-E]$/i.test(k.gabarito||''))return null;
   return{orig:k.origem,stem:String(k.enunciado).trim(),alts:k.alternativas.slice(0,5).map(a=>String(a).replace(/^\s*\(?[A-Ea-e]\s*[\)\.]\s*/,'').trim()),gab:k.gabarito.toUpperCase(),sol:String(k.solucao||'').trim(),inc:true}}).filter(Boolean);
  if(!CANDS.length)throw new Error('A IA não devolveu questões válidas. Resposta recebida: '+String(t).slice(0,300));
  Q('#adMsg').textContent=CANDS.length+' questão(ões) na versão adaptada. Confira os gabaritos e desmarque o que não quiser.';render()}
 catch(e){Q('#adMsg').textContent='Erro: '+e.message}finally{Q('#adGo').disabled=false}};
Q('#adAdd').onclick=async()=>{const sel=CANDS.filter(c=>c.inc);if(!sel.length)return;const A=window.IAapi;if(!A||!A.dbPutMany||!A.richHtml){Q('#adMsg').textContent='Atualize a página com Ctrl+F5 (arquivos antigos no navegador) e tente de novo.';return}Q('#adAdd').disabled=true;let n=0;const novos=[];
 try{for(const c of sel){if(c.keep){novos.push(c.orig);continue}
   const x0=byId(c.orig);const m=await A.buildAiMini({stem:c.stem,alts:c.alts,origin:'',fig:null});
   const h='<p>'+A.richHtml(c.stem).replace(/\n/g,'<br>')+'</p>'+c.alts.map((a,i)=>'<p style="margin-left:18px">'+'ABCDE'[i]+') '+A.richHtml(a)+'</p>').join('');
   const x=A.aiText(c).replace(/\s+/g,' ').trim().slice(0,260);const id='x'+Date.now().toString(36)+(n++).toString(36);
   const rec={id,t:x0.t,o:'Adaptada de '+c.orig.toUpperCase(),f:'Adaptada por IA (de '+c.orig.toUpperCase()+')',x,g:c.gab,e:true,h,m,added:new Date().toLocaleDateString('pt-BR')};
   await A.dbPutMany([rec]);A.addToIndex(rec);if(c.sol)SOL[id]={t:c.sol,g:c.gab,ai:true,conf:'media',ver:'ok'};novos.push(id)}
  if(Q('#adSub').checked){SEL.clear();novos.forEach(i=>SEL.add(i))}
  save();if(window.refreshBank)window.refreshBank();else render&&0;
  Q('#adMsg').textContent=n+' questão(ões) adaptada(s) adicionada(s)'+(Q('#adSub').checked?'; a seleção agora tem '+novos.length+' questões. Feche e clique em "Gerar ficha / prova (.docx)".':'.');
  CANDS=CANDS.filter(c=>!c.inc);Q('#adRes').innerHTML=''}
 catch(e){Q('#adMsg').textContent='Erro ao adicionar: '+e.message}finally{Q('#adAdd').disabled=true}};
})();
