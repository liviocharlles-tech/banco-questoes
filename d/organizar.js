/* Organizar o banco: classificar "Outros" (gratuito ou com IA) e ocultar questões repetidas */
(function(){
const OUT='Outros (a classificar)';
let HIDE={};try{HIDE=JSON.parse(localStorage.getItem('bq_hide')||'{}')}catch(e){}
const saveH=()=>{try{localStorage.setItem('bq_hide',JSON.stringify(HIDE))}catch(e){}};
function applyHide(){const I=window.QINDEX;for(let i=I.length-1;i>=0;i--)if(HIDE[I[i].id])I.splice(i,1)}
const _cd=window.computeDups;
if(_cd)window.computeDups=function(){const o=_cd();for(const k of Object.keys(o)){if(HIDE[k]){delete o[k];continue}const a=byId(k);o[k]=o[k].filter(i=>{if(HIDE[i])return false;const b=byId(i);return !a||!b||strict({...a,x:xo(a)},{...b,x:xo(b)},true)||CID(a.x)||CID(b.x)});if(!o[k].length)delete o[k]}return o};
try{if(!localStorage.getItem('bq_hide0')){if(!HIDE.q0964)HIDE.q0964='q0299';saveH();localStorage.setItem('bq_hide0','1')}}catch(e){}
window.deleteQ=function(id){const x=byId(id);if(!x)return;if(SEL.has(id)||USED[id]){toast('Esta questão está selecionada/usada em prova. Remova da seleção antes de apagar.');return}
 if(!confirm('Apagar a questão '+id.toUpperCase()+'? Ela some do banco e não será cadastrada de novo numa importação. (Dá para desfazer em 🧹 Organizar → Restaurar ocultas.)'))return;
 HIDE[id]='apagada';saveH();if(_cd)_cd();applyHide();DUPS=window.computeDups();ACT=null;const bx=document.querySelector('#pvBox'),em=document.querySelector('#pvEmpty');if(bx)bx.hidden=true;if(em)em.hidden=false;render(true);toast('Questão apagada.')};
(window.IAready||Promise.resolve()).then(()=>{if(Object.keys(HIDE).length){if(_cd)_cd();applyHide();if(window.refreshBank)window.refreshBank()}});

/* ---------- janela ---------- */
const css=document.createElement('style');
css.textContent='#orgM{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:none;align-items:center;justify-content:center}#orgM.on{display:flex}#orgM .box{background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(700px,95vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#orgM h2{margin:0 0 2px;font-size:18px}#orgM h3{margin:0 0 4px;font-size:15px}#orgM .sec{border:1px solid var(--line,#ddd);border-radius:12px;padding:12px 14px;margin-top:12px}#orgM .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#orgM .bar{height:8px;background:var(--bg,#eee);border-radius:6px;overflow:hidden;margin-top:8px}#orgM .bar i{display:block;height:100%;width:0;background:var(--pri,#1f5fae)}#orgM pre{white-space:pre-wrap;font:12.5px/1.45 system-ui;color:var(--mut,#666);max-height:150px;overflow:auto;margin:6px 0 0}#orgM input[type=password]{width:100%;margin-top:6px}';
document.head.appendChild(css);
const M=document.createElement('div');M.id='orgM';
M.innerHTML=`<div class="box"><h2>🧹 Organizar o banco</h2><div class="hint">Nada é apagado: a classificação pode ser mudada questão a questão e as repetidas ficam só ocultas (dá para restaurar).</div>
<div class="sec"><h3>1. Questões sem conteúdo</h3><div id="oInfo1" class="hint"></div>
<div class="acts"><button id="oFree">Classificar de graça (só as óbvias)</button><button class="p" id="oAI">Classificar com IA (todas)</button><button id="oStop" disabled>Parar</button></div>
<input type="password" id="oKey" placeholder="Chave da API (sk-ant-…) — só para a opção com IA"><div id="oCost" class="hint"></div>
<div class="bar"><i id="oBar"></i></div><div id="oPr" class="hint"></div><pre id="oLog"></pre></div>
<div class="sec"><h3>2. Repetidas e ilegíveis</h3><div id="oInfo2" class="hint"></div>
<div class="acts"><button id="oAn">Analisar repetidas e ilegíveis</button><button class="p" id="oHide" disabled>Ocultar selecionadas</button><button id="oRest">Restaurar ocultas</button></div><div id="oRes2" class="hint" style="margin-top:6px"></div></div>
<div class="acts" style="justify-content:flex-end"><button id="oClose" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">← Voltar</button></div></div>`;
document.body.appendChild(M);
const $$=s=>M.querySelector(s);let RUN=false,STOP=false,PLAN=null;
const outs=()=>IDX.filter(x=>x.t===OUT);
function info(){const n=outs().length;$$('#oInfo1').textContent=n?n+' questões estão em “Outros (a classificar)”.':'Nenhuma questão em “Outros (a classificar)”. ✔';
 const h=Object.keys(HIDE).length;$$('#oInfo2').textContent=(DUPS&&Object.keys(DUPS).length?Object.keys(DUPS).length+' questões marcadas como “repetida?”. ':'')+(h?h+' já ocultas.':'');$$('#oRest').disabled=!h;
 const pi=2,po=10;$$('#oCost').textContent=n?'Custo estimado da IA: ~US$ '+(Math.ceil(n/25)*(4500*pi+300*po)/1e6).toFixed(2)+' no total (modelo padrão).':''}
const log=m=>{const p=$$('#oLog');p.textContent+=m+'\n';p.scrollTop=p.scrollHeight};
function setT(x,t){x.t=t;if(t===x.t0)delete TOPO[x.id];else TOPO[x.id]=t}
function open(){try{$$('#oKey').value=localStorage.getItem('bq_key')||''}catch(e){}$$('#oLog').textContent='';$$('#oRes2').textContent='';$$('#oHide').disabled=true;PLAN=null;info();M.classList.add('on')}
$$('#oClose').onclick=()=>{if(RUN)return;M.classList.remove('on')};
$$('#oStop').onclick=()=>{STOP=true;$$('#oStop').disabled=true};

/* 1a. gratuito */
$$('#oFree').onclick=()=>{const l=outs();let n=0;const c={};
 for(const x of l){const r=window.classifyStrong&&window.classifyStrong(x.x,x.f);if(r){setT(x,r.t);n++;c[r.t]=(c[r.t]||0)+1}}
 save();render();info();$$('#oLog').textContent='';log('Classificadas '+n+' de '+l.length+' (só as de alta confiança).');Object.entries(c).sort((a,b)=>b[1]-a[1]).forEach(([t,k])=>log('  '+k+' → '+t));
 if(l.length-n)log('As '+(l.length-n)+' restantes ficaram em Outros: use “Classificar com IA” ou mude uma a uma.')};

/* 1b. IA */
async function call(key,model,prompt){
 for(let a=0;a<5;a++){let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:1500,system:'Você classifica questões de Matemática do ensino médio por conteúdo. Responda somente com JSON válido.',messages:[{role:'user',content:prompt}]})})}catch(e){await new Promise(z=>setTimeout(z,2000*(a+1)));continue}
  if(r.ok){const j=await r.json();return j.content.filter(b=>b.type==='text').map(b=>b.text).join('')}
  const b=(await r.text()).slice(0,250);if([401,402,403].includes(r.status)||/credit|billing|authentication/i.test(b)){const e=new Error('API '+r.status+': '+b);e.fatal=true;throw e}
  if([429,500,502,503,529].includes(r.status)){await new Promise(z=>setTimeout(z,3000*(a+1)));continue}throw new Error('API '+r.status+': '+b)}
 throw new Error('Sem resposta da API.')}
$$('#oAI').onclick=async()=>{const key=$$('#oKey').value.trim();if(!key){toast('Informe a chave da API (ou use a opção gratuita).');return}
 try{localStorage.setItem('bq_key',key)}catch(e){}
 const model=(()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}})();
 const list=outs();if(!list.length){toast('Nada para classificar.');return}
 const T=TL.filter(t=>t!==OUT),lista=T.map((t,i)=>(i+1)+'. '+t).join('\n');
 const batches=[];for(let i=0;i<list.length;i+=25)batches.push(list.slice(i,i+25));
 RUN=true;STOP=false;$$('#oAI').disabled=true;$$('#oFree').disabled=true;$$('#oStop').disabled=false;$$('#oLog').textContent='';
 let bi=0,done=0,ok=0,unk=0,fail=0,fatal=false;log('Classificando '+list.length+' questões com '+model+'…');
 const worker=async()=>{while(!STOP&&!fatal){const k=bi++;if(k>=batches.length)return;const b=batches[k];
  try{const q=b.map((x,i)=>'['+(i+1)+'] '+String(x.x||'').replace(/\s+/g,' ').slice(0,260)+(x.f?'  (arquivo: '+String(x.f).slice(0,70)+')':'')).join('\n');
   const t=await call(key,model,'Classifique cada questão no conteúdo mais adequado.\n\nConteúdos:\n'+lista+'\n0. Não dá para saber\n\nQuestões:\n'+q+'\n\nResponda SOMENTE com JSON: {"r":[n1,n2,...]} com o número do conteúdo de cada questão, na mesma ordem ('+b.length+' números).');
   const j=window.IAapi.parseJ(t),r=j.r||[];b.forEach((x,i)=>{const n=+r[i];if(n>=1&&n<=T.length){setT(x,T[n-1]);ok++}else unk++})}
  catch(e){fail+=b.length;if(e.fatal){fatal=true;log('ERRO: '+e.message+' — interrompido.')}else log('Lote '+(k+1)+' falhou: '+e.message.slice(0,90))}
  done+=b.length;save();$$('#oBar').style.width=(100*done/list.length)+'%';$$('#oPr').textContent=done+' de '+list.length+' · classificadas '+ok+' · sem decisão '+unk+' · falhas '+fail}};
 await Promise.all([worker(),worker(),worker()]);
 save();render();RUN=false;$$('#oAI').disabled=false;$$('#oFree').disabled=false;$$('#oStop').disabled=true;info();
 log('Fim. Classificadas '+ok+'; '+unk+' ficaram em Outros (a IA não soube) e '+fail+' falharam.')};

/* 2. repetidas */
const nn=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const CID=t=>((t||'').match(/\(cid:\d+\)/g)||[]).length>=3;
function prep(t){t=String(t||'').replace(/\s+/g,' ').trim();let tag='';
 for(let k=0;k<3;k++)t=t.replace(/^(quest[aã]o\s*\d+|\(?\d{1,3}\s*[ºo°]?\s*[\)\.\-–:]|\d{1,3}\.)\s*/i,'');
 const m=/^\(([^)]{2,60})\)\s*/.exec(t);if(m){tag=nn(m[1]).replace(/[^a-z0-9]+/g,'');t=t.slice(m[0].length)}
 for(let k=0;k<3;k++)t=t.replace(/\s*(boa prova|escola paroquial|aluno\(a\)|eses\b).*$/i,'').replace(/\s*(resposta|gabarito)\s*:?\s*\[?[a-e]\]?.*$/i,'').replace(/\s+[A-E]\s*$/,'').trim();
 const figs=(t.match(/\[fig\]/g)||[]).length;t=t.replace(/\[fig\]/g,' ');
 const n=nn(t);return{tag,figs,t:n,nums:(n.match(/\d+(?:[.,]\d+)?/g)||[]).join(','),w:new Set(n.replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w.length>1))}}
function strict(a,b,loose){if(CID(a.x)||CID(b.x))return false;const A=prep(a.x),B=prep(b.x);
 if(A.nums!==B.nums||A.figs!==B.figs||A.w.size<6||B.w.size<6)return false;
 if(A.figs&&!loose&&!(A.tag&&A.tag===B.tag))return false;
 let i=0;for(const w of A.w)if(B.w.has(w))i++;if(i/(A.w.size+B.w.size-i)<.9)return false;
 const la=A.t.length,lb=B.t.length;return Math.min(la,lb)/Math.max(la,lb)>=.75||A.t.slice(0,200)===B.t.slice(0,200)}
const sc=x=>(GAB[x.id]||x.g?4:0)+(SOL[x.id]?4:0)+(x.c!=='x'?2:0)+(x.t!==OUT?1:0)+(SEL.has(x.id)||USED[x.id]?20:0);
const OX=()=>window.ORIGX||{};const xo=x=>OX()[x.id]||x.x;
function analyze(){const D=window.computeDups(),mk=()=>{const P=new Map();return{P,fd(a){while(P.has(a)&&P.get(a)!==a)a=P.get(a);return a},un(a,b){const ra=this.fd(a),rb=this.fd(b);if(!P.has(ra))P.set(ra,ra);if(!P.has(rb))P.set(rb,rb);if(ra!==rb)P.set(rb,ra)}}};
 const UA=mk(),UB=mk();
 for(const id of Object.keys(D)){const a=byId(id);if(!a||CID(a.x))continue;for(const o of D[id]){if(o<id)continue;const b=byId(o);if(!b||CID(b.x))continue;
   const A={...a,x:xo(a)},B={...b,x:xo(b)};if(strict(A,B,false)){UA.un(id,o);UB.un(id,o)}else if(strict(A,B,true))UB.un(id,o)}}
 const plan=U=>{const G=new Map();for(const id of U.P.keys()){const r=U.fd(id);(G.get(r)||G.set(r,[]).get(r)).push(id)}
  const rem=[];let groups=0;for(const ids of G.values()){if(ids.length<2)continue;groups++;const xs=ids.map(byId).filter(Boolean).sort((a,b)=>sc(b)-sc(a)||(a.id<b.id?-1:1));const k=xs[0];
   for(const o of xs.slice(1)){if(SEL.has(o.id)||USED[o.id])continue;rem.push([o.id,k.id])}}return{rem,groups}};
 const pa=plan(UA),pb=plan(UB),bad=IDX.filter(x=>CID(x.x)&&!SEL.has(x.id)&&!USED[x.id]).map(x=>[x.id,null]);
 PLAN={a:pa.rem,b:pb.rem,bad};return PLAN}
function showPlan(){const P=PLAN;$$('#oRes2').innerHTML='<label style="display:block;margin:4px 0"><input type="radio" name="oTier" value="a" checked> Só repetidas <b>com certeza</b>: '+P.a.length+' questões</label>'+
 '<label style="display:block;margin:4px 0"><input type="radio" name="oTier" value="b"> Certezas + <b>prováveis</b> (mesmo texto e números, com figura/equação): '+P.b.length+' questões</label>'+
 '<label style="display:block;margin:4px 0"><input type="checkbox" id="oBad" '+(P.bad.length?'checked':'disabled')+'> Ocultar também <b>'+P.bad.length+'</b> questões com texto corrompido (ilegíveis, vindas de PDF)</label>'+
 '<div class="hint">Em cada grupo de repetidas fica a melhor (com gabarito/solução ou já corrigida). Nada é apagado: dá para restaurar.</div>';$$('#oHide').disabled=!(P.b.length||P.bad.length)}
$$('#oAn').onclick=()=>{$$('#oRes2').textContent='Analisando…';setTimeout(()=>{analyze();showPlan()},30)};
$$('#oHide').onclick=()=>{if(!PLAN)return;const tier=(M.querySelector('input[name=oTier]:checked')||{}).value||'a',list=[...PLAN[tier]];if(M.querySelector('#oBad')&&M.querySelector('#oBad').checked)list.push(...PLAN.bad);let n=0;
 for(const[id,keep]of list){const o=byId(id);if(!o)continue;if(keep){const k=byId(keep);if(!k)continue;if(!gabOf(k)&&gabOf(o))GAB[keep]=gabOf(o);if(!SOL[keep]&&SOL[id])SOL[keep]=SOL[id]}HIDE[id]=keep||'bad';n++}
 saveH();save();applyHide();DUPS=window.computeDups();ACT=null;const bx=document.querySelector('#pvBox'),em=document.querySelector('#pvEmpty');if(bx)bx.hidden=true;if(em)em.hidden=false;render(true);
 $$('#oRes2').textContent=n+' questões ocultadas. Para desfazer, use “Restaurar ocultas”.';$$('#oHide').disabled=true;PLAN=null;info();toast(n+' questões ocultadas.')};
$$('#oRest').onclick=()=>{if(!confirm('Restaurar todas as questões ocultas? A página será recarregada.'))return;HIDE={};saveH();location.reload()};

/* 3. Questões que não são de Matemática (só entre as de "Outros"); some do banco como "apagada" (dá para Restaurar ocultas) */
{const box=M.querySelector('.box'),sec=document.createElement('div');sec.className='sec';
sec.innerHTML='<h3>3. Questões que não são de Matemática</h3><div id="oInfo3" class="hint">Procura só entre as de “Outros (a classificar)”. Você confere a lista antes de apagar; apagadas ficam ocultas e podem ser restauradas.</div><div class="acts"><button id="oNm">Procurar (grátis, por palavras)</button><button class="p" id="oNmAI">Procurar com IA</button><button id="oNmOut">Listar TODAS de “Outros”</button><button id="oNmDel" disabled>Apagar marcadas</button></div><div class="acts" style="margin-top:4px"><button id="oNmAll">Marcar todas</button><button id="oNmNone">Desmarcar todas</button></div><div id="oNmL" style="max-height:280px;overflow:auto;margin-top:8px;font-size:13px"></div>';
box.insertBefore(sec,box.lastElementChild);
const NMW=[['\\bmru\\b|\\bmruv\\b|movimento uniforme|queda livre|lancamento (obliquo|vertical|horizontal)|aceleracao da gravidade|g ?= ?10 ?m',3],['\\bnewton\\b|joule|\\bwatt|\\bohm|\\bvolts?\\b|ampere|resistor|corrente eletrica|campo (eletrico|magnetico)|carga eletrica|circuito|capacitor|\\bhertz|\\bpascal',3],['forca de atrito|energia (cinetica|potencial|mecanica|eletrica|solar|termica)|quantidade de calor|calor especifico|dilatacao|refracao|reflexao da luz|espelho|lente|onda sonora|ondas? eletromagnetic|velocidade da luz|termodinamic|gas ideal|pressao atmosferica|empuxo|inercia',2],['reacao quimica|\\bmol\\b|molecul|\\batomo|atomic|elemento quimico|tabela periodica|\\bph\\b|acido|oxidacao|solucao aquosa|isotopo|ligacao (ionica|covalente)|combustao',3],['fotossintese|\\bcelula|\\bdna\\b|\\brna\\b|cromossomo|ecossistema|bacteria|\\bvirus\\b|evolucao|biologic|organismo|mitocondria|genetic|hormonio|metabolismo',3],['revolucao|imperio|colonizacao|ditadura|guerra mundial|idade media|republica velha|escravid|feudal|iluminismo|capitalismo|socialismo|sociologo|filosof',3],['\\bautor\\b|poema|romance|narrador|figura de linguagem|\\bverbo\\b|substantivo|concordancia|literatur|crase|gramatica|interpretacao do texto|segundo o texto',2],['geografia|bioma|urbanizacao|globalizacao|continente',2],['\\bwhich\\b|according to the text|\\bwhat\\b.{0,25}\\bthe\\b',3]].map(([r,w])=>[new RegExp(r),w]);
const MATH=new RegExp('equacao|funcao|triangulo|perimetro|probabilidade|porcentagem|proporc|angulo|circunferencia|polinomio|matriz|progressao|logaritm|\\bseno\\b|cosseno|juros|numero (inteiro|natural|primo)|\\bmdc\\b|\\bmmc\\b','g');
const q3=$$('#oNmL');let NM=[];
function nmScore(t){const n=nn(t);let s=0;for(const[r,w]of NMW)if(r.test(n))s+=w;const m=new Set(n.match(MATH)||[]).size;return s-m}
window.nmScore=nmScore;
function listNM(){const ids=NM.map(x=>x.id);q3.innerHTML=NM.length?NM.map(x=>'<label style="display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-bottom:1px solid var(--line,#ddd)"><input type="checkbox" data-id="'+x.id+'" '+(x.on?'checked':'')+'><span><b>'+x.id.toUpperCase()+'</b> '+String(x.x||'').replace(/\s+/g,' ').slice(0,170).replace(/</g,'&lt;')+'</span></label>').join(''):'<div class="hint">Nenhuma encontrada.</div>';
 $$('#oNmDel').disabled=!NM.length;$$('#oInfo3').textContent=NM.length?NM.length+' candidatas encontradas. Desmarque as que são de Matemática e clique em “Apagar marcadas”.':'Procura só entre as de “Outros (a classificar)”.'}
$$('#oNm').onclick=()=>{const l=outs();NM=l.filter(x=>nmScore(x.x)>=3).map(x=>({id:x.id,x:x.x,on:true}));listNM();if(!NM.length)toast('Nenhuma óbvia por palavras. Tente “Procurar com IA”.')};
$$('#oNmOut').onclick=()=>{NM=outs().map(x=>({id:x.id,x:x.x,on:true}));listNM();toast(NM.length+' listadas, todas marcadas. Desmarque as de Matemática e clique em Apagar marcadas.')};
$$('#oNmAll').onclick=()=>q3.querySelectorAll('input').forEach(i=>i.checked=true);
$$('#oNmNone').onclick=()=>q3.querySelectorAll('input').forEach(i=>i.checked=false);
$$('#oNmAI').onclick=async()=>{const key=$$('#oKey').value.trim();if(!key){toast('Informe a chave da API na seção 1 (ou use a opção gratuita).');return}
 try{localStorage.setItem('bq_key',key)}catch(e){}
 const model=(()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}})();
 const list=outs();if(!list.length){toast('Nada em “Outros”.');return}
 const batches=[];for(let i=0;i<list.length;i+=25)batches.push(list.slice(i,i+25));
 RUN=true;STOP=false;NM=[];$$('#oNmAI').disabled=true;$$('#oNm').disabled=true;$$('#oStop').disabled=false;$$('#oLog').textContent='';
 let bi=0,done=0,fail=0,fatal=false;log('Verificando '+list.length+' questões com '+model+'…');
 const worker=async()=>{while(!STOP&&!fatal){const k=bi++;if(k>=batches.length)return;const b=batches[k];
  try{const q=b.map((x,i)=>'['+(i+1)+'] '+String(x.x||'').replace(/\s+/g,' ').slice(0,300)).join('\n');
   const t=await call(key,model,'Para cada questão diga se é de Matemática (1) ou de outra disciplina (0), como Física, Química, Biologia, História, Geografia, Português, Inglês. Problemas de contexto que se resolvem só com Matemática (mesmo falando de temperatura, velocidade média, dinheiro, etc., com a fórmula dada) são Matemática (1). Se o núcleo exige conhecimento da outra disciplina, é 0. Em dúvida, responda 1.\n\nQuestões:\n'+q+'\n\nResponda SOMENTE com JSON: {"r":[...]} com 1 ou 0 para cada questão, na mesma ordem ('+b.length+' valores).');
   const j=window.IAapi.parseJ(t),r=j.r||[];b.forEach((x,i)=>{if(+r[i]===0)NM.push({id:x.id,x:x.x,on:true})})}
  catch(e){fail+=b.length;if(e.fatal){fatal=true;log('ERRO: '+e.message+' — interrompido.')}else log('Lote '+(k+1)+' falhou: '+e.message.slice(0,90))}
  done+=b.length;$$('#oBar').style.width=(100*done/list.length)+'%';$$('#oPr').textContent=done+' de '+list.length+' · não-matemática encontradas '+NM.length+' · falhas '+fail}};
 await Promise.all([worker(),worker(),worker()]);
 RUN=false;$$('#oNmAI').disabled=false;$$('#oNm').disabled=false;$$('#oStop').disabled=true;listNM();log('Fim. Confira a lista da seção 3 antes de apagar.')};
$$('#oNmDel').onclick=()=>{const ids=[...q3.querySelectorAll('input:checked')].map(i=>i.dataset.id);if(!ids.length){toast('Nenhuma marcada.');return}
 let n=0,sk=0;for(const id of ids){if(SEL.has(id)||USED[id]){sk++;continue}HIDE[id]='apagada';n++}
 if(!n){toast('As marcadas estão selecionadas/usadas em prova. Remova da seleção antes.');return}
 if(!confirm('Apagar '+n+' questões que não são de Matemática? Elas somem do banco (dá para desfazer em Restaurar ocultas).'))return;
 saveH();if(_cd)_cd();applyHide();DUPS=window.computeDups();ACT=null;const bx=document.querySelector('#pvBox'),em=document.querySelector('#pvEmpty');if(bx)bx.hidden=true;if(em)em.hidden=false;render(true);
 NM=NM.filter(x=>!ids.includes(x.id));listNM();info();toast(n+' questões apagadas.'+(sk?' ('+sk+' puladas por estarem selecionadas/usadas.)':''))};
}
/* chave da API única: qualquer campo de chave grava em bq_key assim que é preenchido */
{const sv=e=>{const t=e.target;if(t&&t.matches&&t.matches('#oKey,#vKey,#lKey,#iaKey')){const v=t.value.trim();if(v&&v.length>20){try{localStorage.setItem('bq_key',v)}catch(x){}}}};document.addEventListener('input',sv,true);document.addEventListener('change',sv,true)}
const bIA=document.querySelector('#bIA');
if(bIA){const b=document.createElement('button');b.id='bOrg';b.textContent='🧹 Organizar';b.onclick=open;bIA.before(b)}
})();
