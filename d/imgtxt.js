/* Imagem → texto editável: questões que são só figura (print/PDF) são lidas pela IA e viram texto + equações editáveis */
(function(){
const DB='bq_fix';let FIX={};
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const dbAll=async()=>{const d=await idb();return new Promise(r=>{const q=d.transaction('f').objectStore('f').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])})};
const dbPut=async o=>{const d=await idb();return new Promise((r,j)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(o);t.oncomplete=r;t.onerror=()=>j(t.error)})};
const dbClear=async()=>{const d=await idb();return new Promise(r=>{const t=d.transaction('f','readwrite');t.objectStore('f').clear();t.oncomplete=r})};
const READY=(async()=>{try{for(const o of await dbAll())FIX[o.id]=o}catch(e){}})();
const b64u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const PRICE=m=>{m=(m||'').toLowerCase();return m.includes('haiku')?[0.1,0.5]:m.includes('opus')?[4,20]:m.includes('fable')||m.includes('mythos')?[8,40]:[2,10]};

/* a questão corrigida substitui o docx de imagem */
const _gq=getQ;
getQ=async function(x){await READY;const f=FIX[x.id];if(f)return{h:f.h,m:f.m};return _gq(x)};
const _rh=rowHtml;
rowHtml=function(x){let h=_rh(x);if(FIX[x.id])h=h.replace(/<\/div><\/div><\/div>$/,'<span class="chip b-used">texto lido por IA · conferir</span></div></div></div>');return h};

async function rawM(x){if(x.c==='x'){const r=await window.getExtra(x.id);return r&&r.m}const d=await loadChunk(x.c);return d[x.id]&&d[x.id].m}
async function imgOnly(m){const z=await JSZip.loadAsync(b64u8(m));const f=z.file('word/document.xml');if(!f)return false;const xml=await f.async('string');
 const txt=xml.replace(/<w:instrText[\s\S]*?<\/w:instrText>/g,'').replace(/<[^>]+>/g,'').replace(/\s/g,'');
 return txt.length<40&&/<w:drawing|<w:pict/.test(xml)}

/* janela */
const css=document.createElement('style');
css.textContent='#imgM{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:none;align-items:center;justify-content:center}#imgM.on{display:flex}#imgM .box{background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(660px,94vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)}#imgM h2{margin:0 0 4px;font-size:18px}#imgM label{display:block;font-size:13px;margin:10px 0 3px}#imgM input,#imgM select{width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid var(--line,#ccd);border-radius:8px;background:transparent;color:inherit}#imgM .hint{font-size:13px;opacity:.8}#imgM .acts{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}#imgM .r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}#imgM .bar{height:8px;background:rgba(120,120,140,.25);border-radius:6px;overflow:hidden;margin:6px 0}#imgM .bar i{display:block;height:100%;width:0;background:#2f5bea}#imgM pre{max-height:170px;overflow:auto;font-size:12px;background:rgba(120,120,140,.12);padding:8px;border-radius:8px;white-space:pre-wrap;margin:6px 0}';
document.head.appendChild(css);
const M=document.createElement('div');M.id='imgM';
M.innerHTML=`<div class="box"><h2>🔤 Imagem → texto editável</h2>
<div class="hint">Algumas questões estão no banco só como <b>imagem</b> (print ou PDF), por isso não dá para editar no Word. A IA lê a imagem e refaz a questão com <b>texto e equações editáveis</b>. A figura da questão (gráfico, desenho) continua como imagem. Nada é apagado: dá para desfazer.</div>
<label>Onde procurar</label><select id="iPdf"><option value="2">Só ENEM e SSA (PDF) em imagem</option><option value="1">Só questões vindas de PDF (rápido)</option><option value="0">Todo o banco (demora alguns minutos)</option></select>
<div class="r2"><div><label>Modelo</label><input type="text" id="iMod"></div><div><label>Chave da API</label><input type="password" id="iKey" placeholder="sk-ant-…"></div></div>
<div class="acts"><button id="iScan">1. Procurar questões em imagem</button><button class="p" id="iGo" disabled>2. Converter com IA</button><button id="iDel" disabled>Apagar as encontradas</button><button id="iStop" disabled>Parar</button></div>
<div class="bar"><i id="iBar"></i></div><div id="iInfo" class="hint"></div><pre id="iLog"></pre>
<div class="acts" style="justify-content:space-between"><button id="iUndo">Desfazer conversões</button><button id="iClose">← Voltar</button></div></div>`;
document.body.appendChild(M);
const $$=s=>M.querySelector(s);let CAND=[],RUN=false,STOP=false;
const log=t=>{const p=$$('#iLog');p.textContent+=t+'\n';p.scrollTop=p.scrollHeight};
const bar=f=>{$$('#iBar').style.width=Math.round(f*100)+'%'};
function updInfo(){const n=Object.keys(FIX).length;$$('#iInfo').textContent=(CAND.length?CAND.length+' questões só em imagem encontradas. ':'')+(n?n+' já convertidas.':'');
 const [pi,po]=PRICE($$('#iMod').value);if(CAND.length)$$('#iInfo').textContent+=' Custo estimado da IA: ~US$ '+(CAND.length*(2200*pi+700*po)/1e6).toFixed(2)+'.'}
function open(){try{$$('#iKey').value=localStorage.getItem('bq_key')||'';$$('#iMod').value=localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){}M.classList.add('on');updInfo()}
$$('#iClose').onclick=()=>{if(RUN&&!confirm('Há uma conversão em andamento. Parar e fechar?'))return;STOP=true;M.classList.remove('on')};

$$('#iScan').onclick=async()=>{if(RUN)return;RUN=true;STOP=false;CAND=[];$$('#iGo').disabled=true;$$('#iStop').disabled=false;$$('#iLog').textContent='';
 const scope=$$('#iPdf').value;const byC=new Map();let total=0;
 for(const x of window.QINDEX){if(x.c==='x'||FIX[x.id])continue;if(scope==='2'&&!/^(ENEM |SSA \(PDF\))/.test(x.f||''))continue;if(scope==='1'&&!/\(PDF\)/i.test(x.f||''))continue;if(!byC.has(x.c))byC.set(x.c,[]);byC.get(x.c).push(x);total++}
 log('Verificando '+total+' questões em '+byC.size+' arquivos…');let i=0;
 try{for(const[c,arr]of byC){if(STOP)break;const had=!!(window.QC&&QC[c]);const d=await loadChunk(c);
  for(const x of arr){const r=d[x.id];try{if(r&&r.m&&await imgOnly(r.m))CAND.push(x.id)}catch(e){}}
  if(!had)delete QC[c];i++;bar(i/byC.size);$$('#iInfo').textContent='Verificando… '+i+'/'+byC.size+' arquivos · '+CAND.length+' em imagem'}
  if(!STOP)for(const x of window.QINDEX){if(x.c!=='x'||FIX[x.id])continue;try{const m=await rawM(x);if(m&&await imgOnly(m))CAND.push(x.id)}catch(e){}}}
 catch(e){log('Erro: '+e.message)}
 RUN=false;$$('#iStop').disabled=true;bar(0);log(STOP?'Busca interrompida.':'Busca concluída: '+CAND.length+' questões só em imagem.');if(CAND.length)log('Ids: '+CAND.slice(0,40).map(s=>s.toUpperCase()).join(', ')+(CAND.length>40?'…':''));
 $$('#iGo').disabled=!CAND.length;$$('#iDel').disabled=!CAND.length;updInfo()};

async function mediaCanvases(m){const z=await JSZip.loadAsync(b64u8(m));const names=Object.keys(z.files).filter(n=>/^word\/media\/.+\.(png|jpe?g|gif|bmp)$/i.test(n));
 const items=[];for(const n of names){const u8=await z.file(n).async('uint8array');items.push({n,u8})}
 items.sort((a,b)=>b.u8.length-a.u8.length);const cvs=[];
 for(const it of items.slice(0,3)){const ext=it.n.split('.').pop().toLowerCase();const blob=new Blob([it.u8],{type:ext==='png'?'image/png':ext==='gif'?'image/gif':ext==='bmp'?'image/bmp':'image/jpeg'});const u=URL.createObjectURL(blob);
  try{const im=await new Promise((r,j)=>{const g=new Image();g.onload=()=>r(g);g.onerror=j;g.src=u});if(im.width<40||im.height<20)continue;
   const sc=Math.min(1,2000/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);cvs.push(cv)}catch(e){}finally{URL.revokeObjectURL(u)}}
 return cvs}
async function convertOne(id,key,model){const x=window.QINDEX.find(q=>q.id===id);if(!x)throw new Error('questão não encontrada');
 const m=await rawM(x);const cvs=await mediaCanvases(m);if(!cvs.length)throw new Error('sem imagem legível (formato WMF/EMF)');
 let res,err;for(let t=0;t<3;t++){try{res=await window.IAapi.fromImages(key,model,cvs,id.toUpperCase());err=null;break}catch(e){err=e;if(/API 4(01|00|03)/.test(e.message))throw e;await new Promise(r=>setTimeout(r,2000*(t+1)))}}
 if(err)throw err;if(!res||!res.length)throw new Error('a IA não achou questão de Matemática na imagem');
 const c=res[0];if(res.length>1)c.stem=res.map(r=>r.stem).join('\n');
 c.stem=(c.stem||'').replace(/^\s*(Quest[ãa]o\s*)?\d{1,3}\s*[\.\)º°\-–]\s*/i,'');if(!c.stem.trim())throw new Error('enunciado vazio');
 {const mm=/^(ENEM|SSA)/.exec(x.f||'');if(mm){let y=null;try{y=yearOf(x)}catch(e){}c.origin=mm[1]+(y?' '+y:'')}else if(!c.origin&&x.o)c.origin=x.o.replace(/^\s*20\d\d\s*\|\s*/,'')}
 const nm=await window.IAapi.buildAiMini(c);const h=await window.previewMini(nm);
 const rec={id,m:nm,h,note:c.note||'',at:Date.now()};FIX[id]=rec;await dbPut(rec);return rec}

$$('#iGo').onclick=async()=>{if(RUN||!CAND.length)return;const key=$$('#iKey').value.trim(),model=$$('#iMod').value.trim()||'claude-sonnet-5-5';
 if(!key){log('Digite a chave da API (só aqui no app).');return}
 try{localStorage.setItem('bq_key',key);localStorage.setItem('bq_model',model)}catch(e){}
 RUN=true;STOP=false;$$('#iGo').disabled=true;$$('#iScan').disabled=true;$$('#iStop').disabled=false;
 const list=[...CAND];let done=0,ok=0,fail=0,fatal=false,next=0;log('Convertendo '+list.length+' questões com '+model+'…');
 const worker=async()=>{while(!STOP&&!fatal){const k=next++;if(k>=list.length)return;const id=list[k];
  try{await convertOne(id,key,model);ok++;CAND=CAND.filter(z=>z!==id)}catch(e){fail++;log(id.toUpperCase()+': '+e.message);if(/API 4(01|03)/.test(e.message)){fatal=true;log('Chave inválida ou sem permissão. Parei.')}}
  done++;bar(done/list.length);$$('#iInfo').textContent='Convertendo… '+done+'/'+list.length+' · '+ok+' ok · '+fail+' falhas'}};
 await Promise.all([worker(),worker()]);
 RUN=false;$$('#iScan').disabled=false;$$('#iStop').disabled=true;$$('#iGo').disabled=!CAND.length;
 log('Pronto: '+ok+' convertidas'+(fail?', '+fail+' com falha (tente de novo)':'')+'. Confira algumas no painel de visualização.');updInfo();
 try{if(window.refreshBank)window.refreshBank();else render()}catch(e){}};
$$('#iDel').onclick=()=>{if(!CAND.length)return;if(!confirm('Apagar '+CAND.length+' questões que são só imagem? Elas somem do banco (dá para restaurar em Organizar → Restaurar ocultas). A página será recarregada.'))return;let H={};try{H=JSON.parse(localStorage.getItem('bq_hide')||'{}')}catch(e){}CAND.forEach(id=>H[id]='apagada');try{localStorage.setItem('bq_hide',JSON.stringify(H))}catch(e){}location.reload()};
$$('#iStop').onclick=()=>{STOP=true;log('Parando…')};
$$('#iUndo').onclick=async()=>{if(!Object.keys(FIX).length){log('Nada para desfazer.');return}if(!confirm('Voltar todas as questões convertidas para a imagem original?'))return;await dbClear();FIX={};log('Conversões desfeitas.');updInfo();try{render()}catch(e){}};

const bIA=document.querySelector('#bIA');if(bIA){const b=document.createElement('button');b.id='bImg';b.textContent='🔤 Imagem → texto';b.onclick=open;bIA.before(b)}
window.openImgTxt=open;
/* eliminação automática única: varre o banco todo e oculta as questões que são só imagem */
(async function auto(){try{if(localStorage.getItem('bq_auto_img'))return}catch(e){return}
 try{await window.IAready;await READY}catch(e){}await new Promise(r=>setTimeout(r,2500));
 const say=t=>{try{toast(t)}catch(e){}};say('Procurando e eliminando questões só em imagem… pode levar alguns minutos, deixe a página aberta.');
 const byC=new Map();for(const x of window.QINDEX){if(x.c==='x'||FIX[x.id])continue;if(!byC.has(x.c))byC.set(x.c,[]);byC.get(x.c).push(x)}
 const found=[];let i=0;
 try{for(const[c,arr]of byC){const had=!!(window.QC&&QC[c]);const d=await loadChunk(c);
  for(const x of arr){const r=d[x.id];try{if(r&&r.m&&await imgOnly(r.m))found.push(x.id)}catch(e){}}
  if(!had)delete QC[c];if(++i%40===0)say('Procurando questões só em imagem… '+Math.round(100*i/byC.size)+'%')}
  for(const x of window.QINDEX){if(x.c!=='x'||FIX[x.id])continue;try{const m=await rawM(x);if(m&&await imgOnly(m))found.push(x.id)}catch(e){}}}
 catch(e){say('A busca automática falhou; use 🔤 Imagem → texto.');return}
 try{let H={};try{H=JSON.parse(localStorage.getItem('bq_hide')||'{}')}catch(e){}found.forEach(id=>H[id]='apagada');localStorage.setItem('bq_hide',JSON.stringify(H));localStorage.setItem('bq_auto_img','1')}catch(e){return}
 if(found.length){say(found.length+' questões só em imagem eliminadas. Recarregando…');setTimeout(()=>location.reload(),2000)}else say('Nenhuma outra questão só em imagem no banco.')})();

})();
