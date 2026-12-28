/* Resolver em lote com IA: gabarito provisório + solução para questões sem gabarito */
(function(){
let PROV={};try{PROV=JSON.parse(localStorage.getItem('bq_prov')||'{}')}catch(e){}
const saveP=()=>{try{localStorage.setItem('bq_prov',JSON.stringify(PROV))}catch(e){}};
const PRICE=m=>{m=(m||'').toLowerCase();return m.includes('haiku')?[0.1,0.5]:m.includes('opus')?[4,20]:m.includes('fable')||m.includes('mythos')?[8,40]:[2,10]};
const isProv=x=>PROV[x.id]&&PROV[x.id]===GAB[x.id];

/* filtros extras e selo "IA" nas linhas */
const st=document.querySelector('#st');
if(st){st.insertAdjacentHTML('beforeend','<option value="nog">Sem gabarito</option><option value="prov">Gabarito provisório (IA)</option>')}
const _f=filtered;
filtered=function(){const v=$('#st').value;
 if(v==='nog'||v==='prov'){$('#st').value='all';const r=_f();$('#st').value=v;return r.filter(x=>v==='nog'?!gabOf(x):isProv(x))}
 return _f()};
const _r=rowHtml;
rowHtml=function(x){let h=_r(x);const g=gabOf(x);
 if(g&&isProv(x))h=h.replace('<span class="chip b-g">Gab. '+g+'</span>','<span class="chip b-used">Gab. '+g+' · IA, conferir</span>');
 return h};

/* janela */
const css=document.createElement('style');
css.textContent='#loteM{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:none;align-items:center;justify-content:center}#loteM.on{display:flex}#loteM .box{background:#fff;border-radius:14px;width:min(640px,94vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#loteM h2{margin:0 0 4px;font-size:18px}#loteM label{display:block;font-size:13px;margin:10px 0 3px;color:#555}#loteM input,#loteM select{width:100%;box-sizing:border-box;padding:7px;font:inherit}#loteM .r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#loteM .bar{height:10px;background:#eee;border-radius:9px;overflow:hidden;margin:12px 0 4px}#loteM .bar i{display:block;height:100%;width:0;background:#3b7a3b}#loteM pre{background:#f6f6f6;padding:8px;border-radius:8px;max-height:170px;overflow:auto;font-size:12px;white-space:pre-wrap;margin:8px 0}#loteM .acts{display:flex;gap:8px;margin-top:12px;justify-content:flex-end}';
document.head.appendChild(css);
const M=document.createElement('div');M.id='loteM';
M.innerHTML=`<div class="box"><h2>✨ Resolver em lote com IA</h2>
<div class="hint">A IA resolve as questões <b>sem gabarito</b> e grava gabarito provisório + solução. Só entra no gabarito quando a confiança não é "baixa". Tudo fica marcado "IA, conferir".</div>
<label>Conteúdo</label><select id="lTop"></select>
<div class="r2"><div><label>Quantas questões nesta rodada</label><input type="number" id="lN" value="25" min="1" max="5000"></div>
<div><label>Em paralelo (1 a 5)</label><input type="number" id="lP" value="3" min="1" max="5"></div></div>
<div class="r2"><div><label>Modelo</label><input type="text" id="lMod"></div><div><label>Chave da API</label><input type="password" id="lKey" placeholder="sk-ant-…"></div></div>
<div id="lInfo" class="hint" style="margin-top:8px"></div>
<div class="bar"><i id="lBar"></i></div><div id="lPr" class="hint"></div><pre id="lLog"></pre>
<div class="acts"><button id="lClose">Fechar</button><button id="lStop" disabled>Parar</button><button class="p" id="lGo">Iniciar</button></div></div>`;
document.body.appendChild(M);
const $$=s=>M.querySelector(s);
let RUN=false,STOP=false;
const cands=()=>{const t=$$('#lTop').value;return IDX.filter(x=>!gabOf(x)&&!(SOL[x.id]&&SOL[x.id].g&&SOL[x.id].ai)&&(!t||x.t===t))};
function fillTop(){const c={};IDX.forEach(x=>{if(!gabOf(x))c[x.t]=(c[x.t]||0)+1});
 const cur=$$('#lTop').value||(typeof TOP!=='undefined'?TOP:'');
 $$('#lTop').innerHTML='<option value="">Todos os conteúdos ('+Object.values(c).reduce((a,b)=>a+b,0)+' sem gabarito)</option>'+Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([t,n])=>'<option value="'+esc(t)+'"'+(t===cur?' selected':'')+'>'+esc(t)+' ('+n+')</option>').join('');
 info()}
function info(){const n=Math.min(+$$('#lN').value||0,cands().length),[pi,po]=PRICE($$('#lMod').value);
 $$('#lInfo').textContent=cands().length+' questões sem gabarito neste conteúdo. Custo estimado desta rodada: ~US$ '+(n*(1100*pi+450*po)/1e6).toFixed(2)+' (o valor real aparece durante a execução).'}
['#lTop','#lN','#lMod'].forEach(s=>{$$(s).oninput=info});
function open(){try{$$('#lKey').value=localStorage.getItem('bq_key')||'';$$('#lMod').value=localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){}fillTop();M.classList.add('on')}
$$('#lClose').onclick=()=>{if(RUN&&!confirm('Há um lote em andamento. Fechar a janela interrompe? (use Parar antes)'))return;if(!RUN)M.classList.remove('on')};
$$('#lStop').onclick=()=>{STOP=true;$$('#lStop').disabled=true;log('Parando após as questões em andamento…')};
const log=m=>{const p=$$('#lLog');p.textContent+=m+'\n';p.scrollTop=p.scrollHeight};

async function call(key,model,content){
 for(let a=0;a<5;a++){
  let r;try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:4000,system:'Você é professor de Matemática do ensino médio no Brasil, muito cuidadoso com contas. Responda somente com JSON válido, sem blocos de código.',messages:[{role:'user',content}]})})}catch(e){await new Promise(z=>setTimeout(z,2000*(a+1)));continue}
  if(r.ok){const j=await r.json();return{text:j.content.filter(b=>b.type==='text').map(b=>b.text).join(''),u:j.usage||{}}}
  const body=(await r.text()).slice(0,300);
  if([401,402,403].includes(r.status)||/credit|billing|authentication/i.test(body)){const e=new Error('FATAL '+r.status+': '+body);e.fatal=true;throw e}
  if([429,500,502,503,529].includes(r.status)){await new Promise(z=>setTimeout(z,3000*(a+1)));continue}
  throw new Error('API '+r.status+': '+body)}
 throw new Error('Sem resposta da API após várias tentativas.')}

async function one(x,key,model){
 const q=await getQ(x);const{text,imgs}=htmlToText(q.h);const content=[];
 imgs.slice(0,6).forEach((u,i)=>{const m=/^data:(image\/[\w+]+);base64,(.+)$/.exec(u||'');if(m){content.push({type:'text',text:'Imagem '+(i+1)+':'});content.push({type:'image',source:{type:'base64',media_type:m[1],data:m[2]}})}});
 content.push({type:'text',text:'Questão do banco (fórmulas em $LaTeX$; "[imagem N]" refere-se à imagem N enviada acima):\n\n'+text+'\n\nResolva com rigor, conferindo as contas. Indique a alternativa correta. Se o enunciado estiver incompleto, ilegível ou sem a figura necessária, use gabarito "" e explique em obs. Responda SOMENTE com JSON: {"gabarito":"A|B|C|D|E","solucao":"resolução concisa, no máximo 120 palavras, para aluno do ensino médio, em português; fórmulas em $LaTeX$ (barras invertidas duplicadas no JSON); para dinheiro use R\\\\$","confianca":"alta|media|baixa","dificuldade":"1 (fácil: aplicação direta) | 2 (média: duas ou três etapas) | 3 (difícil: raciocínio elaborado ou muitas etapas), pensando em aluno do ensino médio","obs":"problemas no enunciado/alternativas (ou vazio)"}'});
 const{text:t,u}=await call(key,model,content);const j=window.IAapi.parseJ(t);
 const g=/^[A-E]$/i.test(j.gabarito||'')?j.gabarito.toUpperCase():'';const conf=String(j.confianca||'').toLowerCase();
 SOL[x.id]={t:String(j.solucao||'').trim(),g,ai:true,conf:j.confianca||'',obs:j.obs||'',lote:true};
 if(window.difAuto)SOL[x.id].obs=window.difAuto(x.id,j.dificuldade,SOL[x.id].obs);
 if(g&&conf!=='baixa'&&!gabOf(x)){GAB[x.id]=g;PROV[x.id]=g}
 return{u,g,conf}}

$$('#lGo').onclick=async()=>{
 const key=$$('#lKey').value.trim(),model=$$('#lMod').value.trim();if(!key){toast('Informe a chave da API.');return}
 try{localStorage.setItem('bq_key',key);localStorage.setItem('bq_model',model)}catch(e){}
 const list=cands().slice(0,Math.max(1,+$$('#lN').value||1));if(!list.length){toast('Nada a resolver neste conteúdo.');return}
 RUN=true;STOP=false;$$('#lGo').disabled=true;$$('#lStop').disabled=false;$$('#lLog').textContent='';
 const par=Math.min(5,Math.max(1,+$$('#lP').value||3)),[pi,po]=PRICE(model);
 let i=0,done=0,ok=0,fail=0,cost=0,fatal=false,lastSave=0;
 log('Iniciando '+list.length+' questões com '+model+'…');
 const worker=async()=>{while(!STOP&&!fatal){const k=i++;if(k>=list.length)return;const x=list[k];
  try{const r=await one(x,key,model);ok++;cost+=((r.u.input_tokens||0)*pi+(r.u.output_tokens||0)*po)/1e6;
   if(r.g&&r.conf.toLowerCase()==='baixa')log(x.id.toUpperCase()+': confiança baixa, gabarito '+r.g+' não gravado (veja a solução).');
   else if(!r.g)log(x.id.toUpperCase()+': a IA não conseguiu definir o gabarito.')}
  catch(e){fail++;if(e.fatal){fatal=true;log('ERRO: '+e.message+' — lote interrompido.')}else log(x.id.toUpperCase()+': falhou ('+e.message.slice(0,90)+')')}
  done++;if(Date.now()-lastSave>1500||done===list.length){save();saveP();lastSave=Date.now()}
  $$('#lBar').style.width=(100*done/list.length)+'%';$$('#lPr').textContent=done+' de '+list.length+' · resolvidas '+ok+' · falhas '+fail+' · custo real ≈ US$ '+cost.toFixed(3)}};
 await Promise.all(Array.from({length:par},worker));
 save();saveP();RUN=false;$$('#lGo').disabled=false;$$('#lStop').disabled=true;
 log('Fim. Resolvidas '+ok+', falhas '+fail+'. Custo real ≈ US$ '+cost.toFixed(3)+'.');
 fillTop();render();if(ACT)showPreview(ACT,true)};

/* botões de abrir */
const bIA=document.querySelector('#bIA');
if(bIA){const b=document.createElement('button');b.id='bLote';b.textContent='Resolver';b.title='Resolver em lote com IA';b.onclick=open;bIA.before(b)}
window.openLote=open;
})();
