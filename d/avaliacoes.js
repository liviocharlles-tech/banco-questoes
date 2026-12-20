/* Carregar uma avaliação já criada (guardadas pelo app, por data de uso, ou a partir de um .docx) */
(function(){
const Q=s=>document.querySelector(s);
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return JSON.parse(d)}};
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const e2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
window.bqGuardarAvaliacao=function(ids,nome){const L=ls('bq_provas','[]');L.unshift({nome,data:new Date().toLocaleDateString('pt-BR'),ids:[...ids]});try{localStorage.setItem('bq_provas',JSON.stringify(L.slice(0,200)))}catch(e){}};
const B=document.createElement('button');B.id='bAval';B.textContent='📂 Carregar avaliação já criada';B.title='Seleciona de uma vez as questões de uma avaliação feita antes';
const ref=Q('#bAdapt')||Q('#bExp');if(ref)ref.parentNode.insertBefore(B,ref);
const M=document.createElement('div');M.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:70;display:none;align-items:center;justify-content:center';
M.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#111);border-radius:14px;width:min(680px,96vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.3)"><h2 style="margin:0 0 4px;font-size:18px">📂 Carregar avaliação já criada</h2><div class="hint">As questões da avaliação escolhida entram na seleção. Depois você pode adaptar (🧩) ou gerar a prova de novo.</div>'+
'<h3 style="font-size:14px;margin:14px 0 4px">1. Provas e fichas salvas (📁 Salvos)</h3><div id="avL"></div>'+
'<h3 style="font-size:14px;margin:14px 0 4px">2. A partir de um arquivo Word (.docx) de uma prova</h3><div class="hint">O app procura no banco as questões que aparecem no arquivo.</div><div style="margin-top:6px"><input type="file" id="avF" accept=".docx"></div>'+
'<label style="font-size:13px;display:block;margin-top:10px"><input type="checkbox" id="avSub" checked> Substituir a seleção atual (desmarcado: soma à seleção)</label><div id="avMsg" class="hint" style="margin-top:8px"></div>'+
'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button id="avX" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">Fechar</button></div></div>';
document.body.appendChild(M);M.addEventListener('mousedown',e=>{if(e.target===M)M.style.display='none'});Q('#avX').onclick=()=>{M.style.display='none'};
function carregar(ids,rot){const ok=ids.filter(i=>IDX.some(q=>q.id===i));if(Q('#avSub').checked)SEL.clear();ok.forEach(i=>SEL.add(i));save();if(window.refreshBank)window.refreshBank();
 Q('#avMsg').textContent=rot+': '+ok.length+' questões na seleção'+(ok.length<ids.length?' ('+(ids.length-ok.length)+' não existem mais no banco)':'')+'. Já pode clicar em 🧩 Adaptar ou em "Gerar ficha / prova".'}
function lista(){const L=ls('bq_salvos','[]').map(x=>({nome:x.name,data:new Date(x.t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}),ids:x.ids}));const g={};Object.keys(USED).forEach(id=>{(g[USED[id]]=g[USED[id]]||[]).push(id)});
 const savedIds=new Set(L.flatMap(p=>p.ids));let h='';
 L.forEach((p,i)=>{h+='<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1"><b>'+e2(p.nome)+'</b> <span class="hint">· '+e2(p.data)+' · '+p.ids.length+' questões</span></span><button data-s="'+i+'">Carregar</button></div>'});
 Object.keys(g).sort((a,b)=>b.split('/').reverse().join().localeCompare(a.split('/').reverse().join())).forEach(d=>{h+='<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="flex:1">Questões marcadas como usadas em <b>'+e2(d)+'</b> <span class="hint">· '+g[d].length+' questões</span></span><button data-d="'+e2(d)+'">Carregar</button></div>'});
 Q('#avL').innerHTML=h||'<div class="hint">Nenhuma avaliação gerada ainda. Cada exportação para Word fica guardada automaticamente.</div>';
 Q('#avL').querySelectorAll('button[data-s]').forEach(b=>b.onclick=()=>{const p=L[+b.dataset.s];carregar(p.ids,p.nome)});
 Q('#avL').querySelectorAll('button[data-d]').forEach(b=>b.onclick=()=>carregar(g[b.dataset.d],'Usadas em '+b.dataset.d))}
B.onclick=()=>{lista();Q('#avMsg').textContent='';M.style.display='flex'};
Q('#avF').onchange=async e=>{const f=e.target.files[0];if(!f)return;Q('#avMsg').textContent='Lendo o arquivo…';
 try{const z=await JSZip.loadAsync(await f.arrayBuffer());const xml=await z.file('word/document.xml').async('string');
  const doc=norm(xml.replace(/<\/w:p>/g,' ').replace(/<[^>]+>/g,''));const hits=[];
  IDX.forEach(q=>{const t=norm(String(q.x||'').replace(/^\([^)]*\)\s*/,''));if(t.length<35)return;const k=t.slice(0,45),p=doc.indexOf(k);if(p>=0)hits.push([p,q.id])});
  hits.sort((a,b)=>a[0]-b[0]);const ids=[...new Set(hits.map(h=>h[1]))];
  if(!ids.length){Q('#avMsg').textContent='Não encontrei no banco nenhuma questão desse arquivo (talvez as questões não sejam do banco, ou o texto esteja em imagem).';return}
  carregar(ids,f.name);Q('#avMsg').textContent+=' Questões do arquivo que não estão no banco não entram.'}
 catch(err){Q('#avMsg').textContent='Erro ao ler o arquivo: '+err.message}finally{e.target.value=''}};
})();
