(function(){const KEY='bq_salvos',$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lst=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}};
const put=l=>{try{localStorage.setItem(KEY,JSON.stringify(l.slice(0,300)));return true}catch(e){alert('Não foi possível salvar (espaço do navegador cheio).');return false}};
const fdt=t=>new Date(t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const TIPO={avaliacao:'Prova',lista:'Ficha / lista'};
// 1) toda exportação fica salva automaticamente
const oe=window.openExport;
if(oe)window.openExport=function(ids,gq,IDX,done){return oe.call(this,ids,gq,IDX,(files,o)=>{try{const l=lst();l.unshift({id:'s'+Date.now(),name:o.name,t:Date.now(),ids:ids.slice(),o:Object.assign({},o)});put(l)}catch(e){}done(files,o)})};
// 2) janela "Salvos"
const M=document.createElement('div');M.id='svM';M.style.cssText='position:fixed;inset:0;background:#0006;z-index:200;display:none;align-items:center;justify-content:center';M.innerHTML='<div style="background:var(--bg,#fff);color:inherit;border-radius:12px;padding:16px;width:min(720px,94vw);max-height:82vh;overflow:auto;box-shadow:0 10px 40px #0005"></div>';document.body.appendChild(M);
const box=M.firstChild,close=()=>M.style.display='none';M.onmousedown=e=>{if(e.target===M)close()};
function show(){const l=lst();
 box.innerHTML='<h3 style="margin:0 0 4px">📁 Provas e fichas salvas</h3><div class="hint" style="margin-bottom:10px">Cada exportação para Word fica guardada aqui, com as questões e as opções usadas. Use <b>Reabrir</b> para corrigir ou imprimir de novo.</div>'+
 (l.length?l.map(x=>`<div style="display:flex;gap:8px;align-items:center;border:1px solid var(--line,#d5dbe6);border-radius:8px;padding:8px 10px;margin:6px 0"><div style="flex:1"><b>${esc(x.name)}</b><div class="hint">${fdt(x.t)} · ${x.ids.length} questões · ${TIPO[x.o.tipo]||'Lista'}${x.o.vers>1?' · '+x.o.vers+' versões':''}</div></div><button class="p" data-a="o" data-i="${x.id}">Reabrir</button><button data-a="r" data-i="${x.id}">Renomear</button><button data-a="x" data-i="${x.id}">Excluir</button></div>`).join(''):'<p>Nada salvo ainda. Quando você exportar uma prova ou ficha, ela aparece aqui.</p>')+
 '<div style="text-align:right;margin-top:10px"><button id="svC" style="background:#6b7280;border-color:#6b7280;color:#fff;font-weight:bold">← Voltar</button></div>';
 M.style.display='flex';$('#svC').onclick=close;
 box.querySelectorAll('button[data-a]').forEach(b=>b.onclick=()=>{const l=lst(),i=l.findIndex(x=>x.id===b.dataset.i),x=l[i];if(!x)return;const a=b.dataset.a;
  if(a==='x'){if(confirm('Excluir "'+x.name+'" da lista de salvos? (O arquivo Word já baixado não é afetado.)')){l.splice(i,1);put(l);show()}}
  if(a==='r'){const n=(prompt('Novo nome:',x.name)||'').trim();if(n){x.name=n;x.o.name=n;put(l);show()}}
  if(a==='o'){const have=new Set(window.QINDEX.map(q=>q.id)),ok=x.ids.filter(id=>have.has(id)),miss=x.ids.length-ok.length;
   if(!ok.length){alert('Nenhuma das questões desta lista existe mais no banco (foram apagadas ou ocultadas).');return}
   if(miss&&!confirm(miss+' questão(ões) desta lista não estão mais no banco e ficarão de fora. Continuar?'))return;
   try{localStorage.setItem('bq_exp',JSON.stringify(x.o))}catch(e){}
   SEL=new Set(ok);save();render();try{pvSel()}catch(e){}close();
   toast(ok.length+' questões selecionadas. Corrija o que precisar e clique em Exportar.');setTimeout(()=>{const e=$('#bExp');if(e&&!e.disabled)e.click()},150)}})}
const bIA=$('#bIA');if(bIA){const b=document.createElement('button');b.id='bSalvos';b.textContent='📁 Salvos';b.title='Provas e fichas já exportadas: corrigir ou reimprimir';b.onclick=show;bIA.before(b)}})();
