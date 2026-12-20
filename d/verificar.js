/* Verificar e corrigir questões/gabaritos com IA */
(function(){
const lsG=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return JSON.parse(d)}};
const lsS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let FIX=lsG('bq_fix','{}'),AUD=lsG('bq_aud','{}');
const saveV=()=>{lsS('bq_fix',FIX);lsS('bq_aud',AUD);save()};

/* ---------- aplicar correções de texto (HTML e Word) ---------- */
function rx(de){const e=String(de).trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'[\\s\\u00a0]*');return new RegExp(e)}
function replAcross(nodes,de,para){const full=nodes.map(n=>n.get()).join('');const m=rx(de).exec(full);if(!m)return false;
 const a=m.index,b=a+m[0].length;let off=0,first=true;
 nodes.forEach(n=>{const t=n.get(),s=off,e=off+t.length;off=e;if(e<=a||s>=b){if(e===a&&s<a&&false){}return}
  const ls=Math.max(a,s)-s,le=Math.min(b,e)-s;let nt=t.slice(0,ls)+(first?para:'')+t.slice(le);first=false;n.set(nt)});return true}
const WNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
function altDocx(p,L,texto){ /* troca o conteúdo da alternativa L (parágrafo que começa com "L)") */
 const kids=[...p.childNodes].filter(n=>n.nodeType===1&&n.localName!=='pPr');let acc='',cut=-1,m=null,pre=0;
 for(let i=0;i<kids.length;i++){pre=acc.length;acc+=[...kids[i].getElementsByTagNameNS(WNS,'t')].map(t=>t.textContent).join('');m=/^\s*([A-Ea-e])\s*\)/.exec(acc);if(m){cut=i;break}if(acc.trim().length>3)return false}
 if(cut<0||m[1].toUpperCase()!==L)return false;const k=kids[cut],end=m[0].length-pre;let pos=0,node=null;
 for(const t of [...k.getElementsByTagNameNS(WNS,'t')]){const tx=t.textContent;if(!node&&pos+tx.length>=end){node=t;t.textContent=tx.slice(0,end-pos)}pos+=tx.length}
 if(!node)return false;let after=false;[...k.childNodes].forEach(n=>{if(after&&n.localName!=='rPr')k.removeChild(n);if(n===node)after=true});
 for(let i=cut+1;i<kids.length;i++)p.removeChild(kids[i]);
 const rp=k.localName==='r'?[...k.childNodes].find(n=>n.localName==='rPr'):null;const r=p.ownerDocument.createElementNS(WNS,'w:r');if(rp)r.appendChild(rp.cloneNode(true));
 const t=p.ownerDocument.createElementNS(WNS,'w:t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=' '+texto;r.appendChild(t);p.appendChild(r);return true}
async function fixM(m,pairs){const z=await JSZip.loadAsync(m,{base64:true});const f=z.file('word/document.xml');if(!f)return m;
 const doc=new DOMParser().parseFromString(await f.async('string'),'application/xml');let ch=false;
 for(const p of [...doc.getElementsByTagNameNS(WNS,'p')]){
  for(const c of pairs)if(c.alt&&altDocx(p,c.alt,c.texto))ch=true;
  const ts=[...p.getElementsByTagNameNS(WNS,'t')];if(!ts.length)continue;
  const nodes=ts.map(t=>({get:()=>t.textContent,set:v=>{t.textContent=v;t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve')}}));
  for(const c of pairs)if(c.de&&replAcross(nodes,c.de,c.para))ch=true}
 if(!ch)return m;z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+new XMLSerializer().serializeToString(doc.documentElement));
 return await z.generateAsync({type:'base64',compression:'DEFLATE'})}
function altHtml(el,L,texto){const w=el.ownerDocument.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('math')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let acc='',n,hit=null,cutAt=0;while(n=w.nextNode()){const before=acc.length;acc+=n.data;const m=/^\s*([A-Ea-e])\s*\)/.exec(acc);if(m){if(m[1].toUpperCase()!==L)return false;hit=n;cutAt=m[0].length-before;break}if(acc.trim().length>3)return false}
 if(!hit)return false;hit.data=hit.data.slice(0,cutAt);let cur=hit;while(cur&&cur!==el){while(cur.nextSibling)cur.parentNode.removeChild(cur.nextSibling);cur=cur.parentNode}
 el.appendChild(el.ownerDocument.createTextNode(' '+texto));return true}
function leafTexts(h){const d=new DOMParser().parseFromString('<div id="r">'+h+'</div>','text/html'),out=[];
 d.querySelectorAll('p,li,td,th,div').forEach(el=>{if(el.id==='r'||el.querySelector('p,li,td,th,div'))return;
  const w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('math')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let t,txt='';while(t=w.nextNode())txt+=t.data;if(txt.trim())out.push(txt)});return out}
function fixH(h,pairs){fixH.ch=false;const d=new DOMParser().parseFromString('<div id="r">'+h+'</div>','text/html');
 d.querySelectorAll('p,li,td,th,div').forEach(el=>{if(el.id==='r'||el.querySelector('p,li,td,th,div'))return;
  for(const c of pairs)if(c.alt&&altHtml(el,c.alt,c.texto))fixH.ch=true;
  const w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('math')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const arr=[];let t;
  while(t=w.nextNode()){const tt=t;arr.push({get:()=>tt.data,set:v=>{tt.data=v}})}
  for(const c of pairs)if(c.de&&replAcross(arr,c.de,c.para))fixH.ch=true});
 return d.getElementById('r').innerHTML}
const _gq=getQ;
getQ=async function(x){const r=await _gq(x);const pr=FIX[x.id];if(!pr||!pr.length||!r)return r;const o={...r};try{if(r.h)o.h=fixH(r.h,pr);if(r.m)o.m=await fixM(r.m,pr)}catch(e){}return o};


/* mantém o texto da lista (à esquerda) igual ao texto corrigido */
window.ORIGX=window.ORIGX||lsG('bq_ox','{}');
async function refreshX(id){const x=byId(id);if(!x)return;if(!ORIGX[id]){ORIGX[id]=x.x;lsS('bq_ox',ORIGX)}try{const q=await getQ(x);let t=htmlToText(q.h).text.replace(/\s+/g,' ').trim().replace(/^\d{1,3}\s*º\)\s*/,'');
 const num=(/^\d{1,3}º\)\s*/.exec(x.x)||[''])[0],rest=x.x.slice(num.length),org=(/^\([^)]*\)\s*/.exec(rest)||[''])[0];
 if(org&&!t.startsWith(org.trim()))t=org+t;x.x=(num+t).slice(0,260);updRow(id)}catch(e){}}
(window.IAready||Promise.resolve()).then(async()=>{const ids=Object.keys(FIX);if(!ids.length)return;for(const id of ids)await refreshX(id);render()});

/* ---------- chamada à IA ---------- */
const SYS='Você é professor de Matemática do ensino médio no Brasil, muito rigoroso. Responda somente com JSON válido, sem blocos de código.';
async function call(key,model,content){
 for(let a=0;a<5;a++){let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:4000,system:SYS,messages:[{role:'user',content}]})})}catch(e){await new Promise(z=>setTimeout(z,2000*(a+1)));continue}
  if(r.ok){const j=await r.json();return{text:j.content.filter(b=>b.type==='text').map(b=>b.text).join(''),u:j.usage||{}}}
  const b=(await r.text()).slice(0,250);if([401,402,403].includes(r.status)||/credit|billing|authentication/i.test(b)){const e=new Error('API '+r.status+': '+b);e.fatal=true;throw e}
  if([429,500,502,503,529].includes(r.status)){await new Promise(z=>setTimeout(z,3000*(a+1)));continue}throw new Error('API '+r.status+': '+b)}
 throw new Error('Sem resposta da API.')}
const getKey=()=>{try{return localStorage.getItem('bq_key')||''}catch(e){return''}};
const getModel=()=>{try{return localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){return'claude-sonnet-5-5'}};
async function verify(x,key,model){
 const q=await getQ(x);const{text,imgs}=htmlToText(q.h);const c=[];
 imgs.slice(0,6).forEach((u,i)=>{const m=/^data:(image\/[\w+]+);base64,(.+)$/.exec(u||'');if(m){c.push({type:'text',text:'Imagem '+(i+1)+':'});c.push({type:'image',source:{type:'base64',media_type:m[1],data:m[2]}})}});
 const g=gabOf(x);
 c.push({type:'text',text:'Questão do banco (fórmulas em $LaTeX$; "[imagem N]" refere-se à imagem N enviada acima):\n\n'+text+'\n\nGabarito atual no banco: '+(g||'nenhum')+'.\n\nTarefa: resolva a questão com rigor, conferindo as contas, e verifique (1) se o enunciado e as alternativas estão corretos e (2) se o gabarito atual está certo.\nVeredito: "ok" (enunciado coerente e gabarito certo ou sem gabarito definido), "gabarito_errado" (existe alternativa correta, mas o gabarito do banco é outro), "enunciado_errado" (nenhuma alternativa está correta ou o enunciado tem erro/falta de dados) ou "ilegivel" (falta figura ou o texto está incompleto).\nSe o erro for evidente e simples (digitação no enunciado ou em uma alternativa) e uma correção mínima tornar exatamente uma alternativa correta, informe em "correcoes" pares {"de":"trecho exato do texto","para":"trecho corrigido"} e o "gabarito" da questão corrigida. Nunca invente dados; se não houver certeza, deixe "correcoes" vazio.\nResponda SOMENTE com JSON: {"veredito":"ok|gabarito_errado|enunciado_errado|ilegivel","gabarito":"A|B|C|D|E ou vazio","solucao":"resolução concisa, no máximo 150 palavras, para aluno do ensino médio; fórmulas em $LaTeX$ (barras invertidas duplicadas no JSON); dinheiro como R\\\\$","confianca":"alta|media|baixa","correcoes":[{"de":"","para":""}],"obs":"explicação curta do problema encontrado, se houver"}'});
 const{text:t,u}=await call(key,model,c);const j=window.IAapi.parseJ(t);
 const ver=['ok','gabarito_errado','enunciado_errado','ilegivel'].includes(j.veredito)?j.veredito:'ok';
 const gg=/^[A-E]$/i.test(j.gabarito||'')?j.gabarito.toUpperCase():'';const conf=String(j.confianca||'').toLowerCase();
 const corr=Array.isArray(j.correcoes)?j.correcoes.filter(k=>k&&k.de&&k.para&&k.de!==k.para):[];
 return{ver,g:gg,conf,corr,t:String(j.solucao||'').trim(),obs:String(j.obs||''),u,cur:g}}
/* grava o resultado; aplica sozinho só quando a confiança é alta */
function record(x,r,auto){const id=x.id,old=SOL[id];const keepOwn=old&&old.t&&!old.ai;
 const s=keepOwn?{...old}:{t:r.t,g:r.g,ai:true,conf:r.conf,obs:r.obs};s.ver=r.ver;s.conf=keepOwn?s.conf:r.conf;
 const needsG=(r.ver==='gabarito_errado'||r.ver==='enunciado_errado')&&r.g&&r.g!==r.cur;
 s.sug=(needsG||r.corr.length)?{g:r.g,corr:r.corr}:null;s.rev=r.ver!=='ok'||!!s.sug;SOL[id]=s;
 let applied=false;if(auto&&r.conf==='alta'&&s.sug&&r.ver!=='ilegivel'){applied=applySug(id,true)}
 else if(r.ver==='ok'&&r.g&&!gabOf(x)&&r.conf!=='baixa'){GAB[id]=r.g}
 saveV();return applied}
function applySug(id,quiet){const s=SOL[id];if(!s||!s.sug)return false;const x=byId(id);const a=AUD[id]||{g0:gabOf(x)||''};
 if(s.sug.g)GAB[id]=s.sug.g;if(s.sug.corr&&s.sug.corr.length)FIX[id]=[...(FIX[id]||[]),...s.sug.corr];
 AUD[id]={g0:a.g0,g1:s.sug.g||gabOf(x),corr:s.sug.corr||[],when:new Date().toLocaleDateString('pt-BR')};s.rev=false;s.applied=true;saveV();refreshX(id);
 if(!quiet){if(ACT===id)showPreview(id,true);updRow(id)}return true}
function undo(id){const a=AUD[id];if(!a)return;if(a.g0)GAB[id]=a.g0;else delete GAB[id];delete FIX[id];delete AUD[id];if(SOL[id]){SOL[id].applied=false;SOL[id].rev=!!SOL[id].sug}saveV();refreshX(id);if(ACT===id)showPreview(id,true);updRow(id)}


/* ---------- editor de alternativas ---------- */
function parseAlts(h){const d=new DOMParser().parseFromString('<div id="r">'+h+'</div>','text/html');const out={};
 d.querySelectorAll('p,li,td,th,div').forEach(el=>{if(el.id==='r'||el.querySelector('p,li,td,th,div'))return;
  const w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('math')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let t='',n;while(n=w.nextNode())t+=n.data;
  const hasMath=!!el.querySelector('math');const re=/(^|\s)([A-Ea-e])\s*\)\s*/g;const hits=[];let m;while(m=re.exec(t))hits.push({lab:m[2],L:m[2].toUpperCase(),i:m.index+m[1].length,e:m.index+m[0].length});
  if(!hits.length)return;
  if(hits.length>=3||(hits.length===2&&hits[1].L.charCodeAt(0)===hits[0].L.charCodeAt(0)+1)){hits.forEach((h0,k)=>{const nx=hits[k+1],end=nx?nx.i:t.length,body=t.slice(h0.e,end).trim();if(!out[h0.L])out[h0.L]={text:body,math:hasMath,inline:true,lab:h0.lab,raw:t.slice(h0.i,end).trim()}})}
  else if(hits.length===1&&t.slice(0,hits[0].i).trim()===''){const h0=hits[0];if(!out[h0.L])out[h0.L]={text:t.slice(h0.e).trim(),math:hasMath,inline:false,lab:h0.lab}}});
 return out}
const E=document.createElement('div');E.id='edM';E.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:60;display:none;align-items:center;justify-content:center';
E.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(560px,95vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)"><h2 style="margin:0 0 4px;font-size:18px">✏️ Editar alternativas e resposta</h2><div class="hint">Altere o texto de cada alternativa e marque a resposta correta. Vale na tela e no Word exportado. Alternativa com equação aparece em branco: se digitar, ela é <b>substituída</b> pelo texto digitado.</div><div id="edRows" style="margin-top:10px"></div><div id="edMsg" class="hint"></div><div class="acts" style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button id="edCancel" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">← Voltar</button><button class="p" id="edSave">Salvar</button></div></div>';
document.body.appendChild(E);let EDID=null,EDALTS={};
async function openEd(id){EDID=id;const q=await getQ(byId(id));EDALTS=parseAlts(q.h||'');const got='ABCDE'.split('').filter(l=>EDALTS[l]);
 if(got.length<3){toast('Não consegui identificar as alternativas desta questão. Use “Alterar o texto” abaixo.');return}
 const g=gabOf(byId(id))||'';E.querySelector('#edRows').innerHTML='ABCDE'.split('').map(l=>{const a=EDALTS[l];if(!a)return'';const dis=a.inline&&a.math;
  return '<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><label title="Resposta correta" style="white-space:nowrap"><input type="radio" name="edG" value="'+l+'"'+(g===l?' checked':'')+'> <b>'+l+'</b></label><input type="text" data-l="'+l+'" value="'+esc(a.math?'':a.text)+'" placeholder="'+(a.math?(dis?'contém equação — edite no Word':'equação atual — digite para substituir'):'')+'"'+(dis?' disabled':'')+' style="flex:1;padding:7px"></div>'}).join('');
 E.querySelector('#edMsg').textContent='A bolinha marca a resposta correta (gabarito).';E.style.display='flex'}
E.querySelector('#edCancel').onclick=()=>{E.style.display='none'};
E.querySelector('#edSave').onclick=()=>{const id=EDID,pairs=[];
 E.querySelectorAll('input[type=text]').forEach(i=>{const l=i.dataset.l,a=EDALTS[l],v=i.value.trim();if(!a||i.disabled||!v)return;
  if(a.inline){if(v!==a.text)pairs.push({de:a.raw,para:a.lab+') '+v})}else if(a.math||v!==a.text)pairs.push({alt:l,texto:v})});
 const g=(E.querySelector('input[name=edG]:checked')||{}).value;if(g&&g!==gabOf(byId(id)))GAB[id]=g;
 if(pairs.length)FIX[id]=[...(FIX[id]||[]),...pairs];if(SOL[id])SOL[id].rev=false;saveV();refreshX(id);E.style.display='none';toast(pairs.length||g?'Alterações salvas.':'Nada foi alterado.');showPreview(id,true);updRow(id)};

/* ---------- painel da questão ---------- */
const VT={ok:'✔ Questão e gabarito conferem.',gabarito_errado:'⚠ O gabarito do banco parece errado.',enunciado_errado:'⛔ Nenhuma alternativa confere com o enunciado (enunciado ou alternativas com erro).',ilegivel:'❔ Falta informação (figura ou texto incompleto).'};
function panel(id){const S=document.querySelector('#pvS');if(!S)return;const s=SOL[id],a=AUD[id];let h='<div class="vbox" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><div class="acts" style="margin-bottom:8px"><button class="p" id="vEdAlt">✏️ Editar alternativas e resposta</button><button id="vRun">🔎 Verificar e corrigir com IA</button><button id="vSim">✨ Gerar questão semelhante (IA)</button><button id="vDel" style="color:var(--bad,#c0392b)">🗑 Apagar questão</button></div>';
 if(a)h+='<div class="ai" style="background:var(--okS);border-color:var(--ok)">✔ Corrigido pela IA em '+a.when+(a.g0!==a.g1?': gabarito '+(a.g0||'—')+' → <b>'+a.g1+'</b>':'')+(a.corr&&a.corr.length?'<br>Texto: '+a.corr.map(c=>'“'+esc(c.de)+'” → “'+esc(c.para)+'”').join('; '):'')+' <button id="vUndo">Desfazer</button></div>';
 else if(s&&s.ver&&s.ver!=='ok'){h+='<div class="ai"><b>'+VT[s.ver]+'</b>'+(s.conf?' (confiança '+esc(s.conf)+')':'')+(s.obs?'<br>'+esc(s.obs):'')+(s.sug?'<br>Sugestão: '+(s.sug.g?'gabarito <b>'+s.sug.g+'</b>':'')+(s.sug.corr&&s.sug.corr.length?(s.sug.g?'; ':'')+'corrigir '+s.sug.corr.map(c=>'“'+esc(c.de)+'” → “'+esc(c.para)+'”').join('; '):''):'')+'<div class="acts">'+(s.sug?'<button class="p" id="vApply">Aplicar correção</button>':'')+'<button id="vKeep">Manter como está</button></div></div>'}
 else if(s&&s.ver==='ok')h+='<div class="hint">✔ Verificada pela IA: questão e gabarito conferem.</div>';
 const man=(FIX[id]||[]).length&&!AUD[id];
 h+=''+
 '<details style="margin-top:10px"'+(man?' open':'')+'><summary style="cursor:pointer">✏️ Alterar o texto da questão</summary><div class="hint" style="margin:6px 0">Edite o texto abaixo diretamente (uma linha por parágrafo; mantenha o mesmo número de linhas). Equações não aparecem aqui. Vale para a tela e para o Word exportado.</div><textarea id="vTxt" rows="9" style="width:100%;padding:8px;font:inherit;line-height:1.45" placeholder="Carregando o texto…" disabled></textarea><div class="acts"><button class="p" id="vSalvaTxt" disabled>Salvar texto editado</button></div>'+
 '<div class="hint" style="margin:10px 0 4px"><b>Ou trocar qualquer trecho:</b></div>'+
 '<input type="text" id="vDe" placeholder="Trecho a trocar (ex.: a3 + a5)" style="width:100%;margin-bottom:6px"><input type="text" id="vPara" placeholder="Trocar por (ex.: a3 + a4)" style="width:100%"><div class="acts"><button class="p" id="vTroca">Trocar</button>'+(man?'<button id="vDesf">Desfazer alterações de texto</button>':'')+'</div>'+
 (man?'<div class="hint">Alterações feitas: '+FIX[id].map(c=>c.alt?'alternativa '+esc(c.alt)+' → “'+esc(c.texto)+'”':'“'+esc(c.de)+'” → “'+esc(c.para)+'”').join('; ')+'</div>':'')+'</details></div>';S.insertAdjacentHTML('beforeend',h);
 const on=(i,f)=>{const b=S.querySelector('#'+i);if(b)b.onclick=f};
 (function(){const T=S.querySelector('#vTxt'),SB=S.querySelector('#vSalvaTxt');if(!T)return;let orig=[];
  getQ(byId(id)).then(q=>{orig=leafTexts((q&&q.h)||'');T.value=orig.map(t=>t.replace(/\s*\n\s*/g,' ')).join('\n');T.placeholder='';T.disabled=false;SB.disabled=false}).catch(()=>{T.placeholder='Não consegui carregar o texto.'});
  SB.onclick=async()=>{const nl=T.value.split('\n');if(nl.length!==orig.length){toast('Mantenha o mesmo número de linhas ('+orig.length+'). Para trocar partes, use o campo “Trocar qualquer trecho”.');return}
   const pairs=[];orig.forEach((o,i)=>{const oo=o.replace(/\s*\n\s*/g,' ');if(nl[i]!==oo&&(nl[i].trim()||!oo.trim()))pairs.push({de:o,para:nl[i]})});
   if(!pairs.length){toast('Nada foi alterado.');return}
   const q=await getQ(byId(id));fixH(q.h,pairs);if(!fixH.ch){toast('Não consegui aplicar a alteração.');return}
   FIX[id]=[...(FIX[id]||[]),...pairs];if(SOL[id])SOL[id].rev=false;saveV();refreshX(id);toast('Texto alterado.');showPreview(id,true);updRow(id)}})();
 on('vUndo',()=>undo(id));on('vDel',()=>{if(window.deleteQ)window.deleteQ(id)});on('vEdAlt',()=>openEd(id));on('vSim',()=>{if(window.gerarSemelhante)window.gerarSemelhante(id)});
 on('vTroca',async()=>{const de=S.querySelector('#vDe').value.trim(),para=S.querySelector('#vPara').value;if(!de){toast('Digite o trecho que será trocado.');return}
  const q=await getQ(byId(id));fixH(q.h,[{de,para}]);if(!fixH.ch){toast('Trecho não encontrado. Copie exatamente como aparece no enunciado.');return}
  FIX[id]=[...(FIX[id]||[]),{de,para}];if(SOL[id])SOL[id].rev=false;saveV();refreshX(id);toast('Texto alterado.');showPreview(id,true);updRow(id)});
 on('vDesf',()=>{if(AUD[id])return;delete FIX[id];saveV();refreshX(id);showPreview(id,true)});on('vApply',()=>applySug(id));on('vKeep',()=>{SOL[id].rev=false;saveV();showPreview(id,true);updRow(id)});
 on('vRun',async()=>{let key=getKey();if(!key){key=(window.prompt('Cole sua chave da API da Anthropic (fica salva só neste navegador):')||'').trim();if(!key)return;try{localStorage.setItem('bq_key',key)}catch(e){}}
  const b=S.querySelector('#vRun');b.disabled=true;b.textContent='Verificando…';
  try{const r=await verify(byId(id),key,getModel());record(byId(id),r,false);if(ACT===id)showPreview(id,true);updRow(id)}catch(e){toast('Erro ao verificar: '+e.message);b.disabled=false;b.textContent='🔎 Verificar e corrigir com IA'}})}
const _rs=renderSol;renderSol=function(id){_rs.apply(this,arguments);try{panel(id)}catch(e){}};

/* ---------- filtro e selo ---------- */
const st=document.querySelector('#st');if(st)st.insertAdjacentHTML('beforeend','<option value="rev">Revisar (IA apontou problema)</option><option value="cor">Corrigidas pela IA</option>');
const _f=filtered;filtered=function(){const v=$('#st').value;if(v==='rev'||v==='cor'){$('#st').value='all';const r=_f();$('#st').value=v;return r.filter(x=>v==='rev'?(SOL[x.id]&&SOL[x.id].rev):AUD[x.id])}return _f()};
const _r=rowHtml;rowHtml=function(x){let h=_r(x);const chip=AUD[x.id]?'<span class="chip b-sel">corrigida (IA)</span>':(SOL[x.id]&&SOL[x.id].rev?'<span class="chip b-used">⚠ revisar</span>':'');return chip?h.replace('</span></span>','</span>'+chip+'</span>'):h};

/* ---------- janela em lote ---------- */
const css=document.createElement('style');
css.textContent='#verM{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:none;align-items:center;justify-content:center}#verM.on{display:flex}#verM .box{background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(660px,95vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#verM h2{margin:0 0 4px;font-size:18px}#verM label{display:block;font-size:13px;margin:10px 0 3px;color:var(--mut,#555)}#verM input,#verM select{width:100%;padding:7px}#verM .r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#verM .acts{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}#verM .bar{height:8px;background:var(--bg,#eee);border-radius:6px;overflow:hidden;margin-top:8px}#verM .bar i{display:block;height:100%;width:0;background:var(--pri,#1f5fae)}#verM pre{white-space:pre-wrap;font:12.5px/1.45 system-ui;color:var(--mut,#666);max-height:170px;overflow:auto;margin:6px 0 0}';
document.head.appendChild(css);
const M=document.createElement('div');M.id='verM';
M.innerHTML=`<div class="box"><h2>🔎 Verificar e corrigir questões</h2><div class="hint">A IA resolve cada questão e confere enunciado, alternativas e gabarito. Quando a confiança é <b>alta</b>, corrige sozinha (dá para desfazer). Nos outros casos, marca “⚠ revisar” e deixa a sugestão no painel da questão.</div>
<label>O que verificar</label><select id="vScope"><option value="rev">Questões com solução da IA de confiança baixa ou com problema</option><option value="flt">Questões da lista atual (filtros e conteúdo escolhidos), que já têm gabarito</option></select>
<div class="r2"><div><label>Quantas nesta rodada</label><input type="number" id="vN" value="25" min="1" max="5000"></div><div><label>Em paralelo (1 a 5)</label><input type="number" id="vP" value="3" min="1" max="5"></div></div>
<div class="r2"><div><label>Modelo</label><input type="text" id="vMod"></div><div><label>Chave da API</label><input type="password" id="vKey" placeholder="sk-ant-…"></div></div>
<div id="vInfo" class="hint" style="margin-top:8px"></div><div class="bar"><i id="vBar"></i></div><div id="vPr" class="hint"></div><pre id="vLog"></pre>
<div class="acts"><button id="vClose" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">← Voltar</button><button id="vStop" disabled>Parar</button><button class="p" id="vGo">Iniciar</button></div></div>`;
document.body.appendChild(M);const $$=s=>M.querySelector(s);let RUN=false,STOP=false;
const cands=()=>{const sc=$$('#vScope').value;return sc==='rev'?IDX.filter(x=>SOL[x.id]&&(SOL[x.id].conf==='baixa'||(SOL[x.id].rev&&!AUD[x.id]))&&!(SOL[x.id].ver&&SOL[x.id].ver!=='ok'&&SOL[x.id].verified)):filtered().filter(x=>gabOf(x)&&!(SOL[x.id]&&SOL[x.id].verified))};
const PRICE=m=>{m=(m||'').toLowerCase();return m.includes('haiku')?[0.1,0.5]:m.includes('opus')?[4,20]:m.includes('fable')||m.includes('mythos')?[8,40]:[2,10]};
function info(){const c=cands(),n=Math.min(+$$('#vN').value||0,c.length),[pi,po]=PRICE($$('#vMod').value);$$('#vInfo').textContent=c.length+' questões neste escopo. Custo estimado desta rodada: ~US$ '+(n*(1300*pi+500*po)/1e6).toFixed(2)+'.'}
['#vScope','#vN','#vMod'].forEach(s=>$$(s).oninput=info);
function open(){$$('#vKey').value=getKey();$$('#vMod').value=getModel();$$('#vLog').textContent='';info();M.classList.add('on')}
$$('#vClose').onclick=()=>{if(!RUN)M.classList.remove('on')};$$('#vStop').onclick=()=>{STOP=true;$$('#vStop').disabled=true};
const log=m=>{const p=$$('#vLog');p.textContent+=m+'\n';p.scrollTop=p.scrollHeight};
$$('#vGo').onclick=async()=>{const key=$$('#vKey').value.trim(),model=$$('#vMod').value.trim();if(!key){toast('Informe a chave da API.');return}
 try{localStorage.setItem('bq_key',key);localStorage.setItem('bq_model',model)}catch(e){}
 const list=cands().slice(0,Math.max(1,+$$('#vN').value||1));if(!list.length){toast('Nada a verificar neste escopo.');return}
 RUN=true;STOP=false;$$('#vGo').disabled=true;$$('#vStop').disabled=false;$$('#vLog').textContent='';
 const par=Math.min(5,Math.max(1,+$$('#vP').value||3)),[pi,po]=PRICE(model);let i=0,done=0,ok=0,fix=0,rev=0,fail=0,cost=0,fatal=false,last=0;
 log('Verificando '+list.length+' questões com '+model+'…');
 const worker=async()=>{while(!STOP&&!fatal){const k=i++;if(k>=list.length)return;const x=list[k];
  try{const r=await verify(x,key,model);cost+=((r.u.input_tokens||0)*pi+(r.u.output_tokens||0)*po)/1e6;const ap=record(x,r,true);SOL[x.id].verified=true;
   if(ap){fix++;log(x.id.toUpperCase()+': corrigida ('+r.ver.replace('_',' ')+(r.g?', gabarito '+r.cur+' → '+r.g:'')+(r.corr.length?', texto ajustado':'')+')')}
   else if(r.ver!=='ok'){rev++;log(x.id.toUpperCase()+': revisar — '+r.ver.replace('_',' ')+' ('+(r.conf||'?')+'): '+r.obs.slice(0,100))}else ok++}
  catch(e){fail++;if(e.fatal){fatal=true;log('ERRO: '+e.message+' — interrompido.')}else log(x.id.toUpperCase()+': falhou ('+e.message.slice(0,80)+')')}
  done++;if(Date.now()-last>1500||done===list.length){save();last=Date.now()}
  $$('#vBar').style.width=(100*done/list.length)+'%';$$('#vPr').textContent=done+' de '+list.length+' · conferem '+ok+' · corrigidas '+fix+' · para revisar '+rev+' · falhas '+fail+' · custo real ≈ US$ '+cost.toFixed(3)}};
 await Promise.all(Array.from({length:par},worker));saveV();RUN=false;$$('#vGo').disabled=false;$$('#vStop').disabled=true;
 log('Fim. Conferem '+ok+', corrigidas '+fix+', para revisar '+rev+', falhas '+fail+'. Custo ≈ US$ '+cost.toFixed(3)+'.'+(rev?' Use o filtro “Revisar (IA apontou problema)”.':''));info();render();if(ACT)showPreview(ACT,true)};
const bIA=document.querySelector('#bIA');if(bIA){const b=document.createElement('button');b.id='bVer';b.textContent='🔎 Verificar';b.onclick=open;bIA.before(b)}
})();
