/* Visual: letra ajustável (A− / A+), questão mais legível, cartões com fonte e gabarito coloridos, barra fixa de seleção no celular */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS=window.localStorage;
let fs=1;try{fs=Math.min(1.6,Math.max(.8,parseFloat(LS.getItem('bq_fs'))||1))}catch(e){}
const apply=()=>{document.documentElement.style.setProperty('--fs',fs);try{LS.setItem('bq_fs',String(fs))}catch(e){}};apply();
const css=`
.body{font-size:calc(16px*var(--fs,1))!important;line-height:1.7}
.body p{margin:8px 0}
.body p.alt:not(.gab){padding:6px 10px;border-radius:10px;background:var(--bg);margin:5px 0}
.body p.alt.gab{padding:6px 10px;margin:5px 0;border-radius:10px}
.r2{font-size:calc(13.5px*var(--fs,1))}
.fsz{display:inline-flex;gap:4px;align-items:center}
.fsz button{padding:3px 9px;font-weight:700;border-radius:8px;line-height:1.2}
.fsz .m{font-size:12px}.fsz .g{font-size:17px}
.row .fonte{font-size:11.5px;color:var(--mut);background:var(--bg);border-radius:6px;padding:0 7px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chip.gok{background:var(--okS);color:var(--ok);border-color:var(--ok);font-weight:700}
.chip.gcf{background:#fff4d6;color:#8a5a00;border-color:#f3c668;font-weight:700}
@media(prefers-color-scheme:dark){.chip.gcf{background:#3a2d10;color:#ffd27a;border-color:#7a5a20}}
#bqBar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:25;gap:8px;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);box-shadow:0 -6px 20px rgba(16,24,40,.14)}
#bqBar .n{flex:1;font-size:13.5px;line-height:1.2;color:var(--mut)}#bqBar .n b{display:block;font-size:17px;color:var(--ink)}
#bqBar button{border:0;border-radius:12px;padding:11px 14px;font-weight:700;font-size:14px;color:#fff;white-space:nowrap}
#bqBar .v{background:linear-gradient(135deg,#ff8a1f,#f25c05)}
#bqBar .l{background:var(--bg);color:var(--ink);border:1px solid var(--line)}
#bqBar .g{background:var(--pri)}
@media(max-width:820px){
 body.bar-on #bqBar{display:flex}
 body.bar-on #list{padding-bottom:84px}
 body.bar-on .toast{bottom:90px}
 .body{font-size:calc(17.5px*var(--fs,1))!important}
 .body p.alt:not(.gab){padding:10px 12px;margin:7px 0}
 .body p.alt.gab{padding:10px 12px;margin:7px 0}
 .row{padding:12px}
 .row .ck input{width:22px;height:22px}
 .chip{font-size:12px;padding:1px 9px}
 #pv{padding-bottom:30px}
}`;
const st=document.createElement('style');st.id='visualcss';st.textContent=css;document.head.appendChild(st);

/* A− / A+ dentro do cabeçalho de cada questão aberta */
function fszBox(){const d=document.createElement('span');d.className='fsz';d.innerHTML='<button type="button" class="m" title="Diminuir a letra">A−</button><button type="button" class="g" title="Aumentar a letra">A+</button>';
 const [m,g]=d.querySelectorAll('button');m.onclick=()=>{fs=Math.max(.8,+(fs-.1).toFixed(2));apply()};g.onclick=()=>{fs=Math.min(1.6,+(fs+.1).toFixed(2));apply()};return d}
/* marca alternativas e coloca a fonte nos cartões */
function altMark(){$$('#pvBox .body p').forEach(p=>{if(/^\s*[A-E]\)/.test(p.textContent))p.classList.add('alt')})}
function pvHead(){const h=$('#pvBox .pvh');if(h&&!h.querySelector('.fsz')){const sp=h.querySelector('.sp');h.insertBefore(fszBox(),sp||null)}}
function rows(){
 $$('#list .row').forEach(r=>{
  if(!r.dataset.fv){r.dataset.fv=1;
   let x=null;try{x=byId(r.dataset.id)}catch(e){}
   const r1=r.querySelector('.r1');
   let escola=false;try{const ii=window.instOf?window.instOf(x):'';escola=/^(Escola|Outras fontes)/i.test(ii)||/TESTE|EXERC[ÍI]CIO|PROGRESS[ÃA]O|AUL[ÃA]O|FICHA|SIMULADO|ATIVIDADE|AULA|RECUPERA|AVALIA|BIMESTRE|REVIS[ÃA]O|LISTA|QUEST[ÕO]ES DE |PAROQUIAL/i.test(String((x&&x.f)||'')+' '+String((x&&x.o)||''))}catch(e){}
   if(x&&r1&&(x.f||x.o)&&!escola){const f=document.createElement('span');f.className='fonte';f.textContent=String(x.f||x.o).replace(/\s+/g,' ').slice(0,46);f.title=String(x.f||'')+(x.o?' · '+x.o:'');r1.appendChild(f)}}
  {let x2=null,esc2=false;try{x2=byId(r.dataset.id);esc2=/^(Escola|Outras fontes)/i.test(window.instOf(x2))}catch(e){}
   r.querySelectorAll('.chip.b-cur').forEach(c=>{if(esc2){c.remove();return}if(!c.dataset.n){c.dataset.n=1;c.title=c.textContent.replace('🆕','').trim();c.textContent='🆕 NOVA'}})}
  r.querySelectorAll('.chip.b-g').forEach(c=>{const t=c.textContent;if(/^Gab\./.test(t)){c.classList.toggle('gcf',/conferir/.test(t));c.classList.toggle('gok',!/conferir/.test(t))}})});
}
/* barra fixa de seleção (celular) */
const bar=document.createElement('div');bar.id='bqBar';
bar.innerHTML='<button type="button" class="v" id="bqBarV">← Voltar</button><span class="n"><b id="bqBarN">0</b>selecionadas</span><button type="button" class="l" id="bqBarL">Limpar</button><button type="button" class="g" id="bqBarG">Gerar prova</button>';
document.body.appendChild(bar);
$('#bqBarV').onclick=()=>{const v=$('#bqVoltar');if(v)v.click()};
$('#bqBarL').onclick=()=>{const c=$('#bClr');if(c)c.click()};
$('#bqBarG').onclick=()=>{const g=$('#bExp');if(g&&!g.disabled)g.click()};
function barra(){
 const n=parseInt(($('#sSel')||{}).textContent)||0,pv=$('#pv'),pvOpen=pv&&pv.classList.contains('open'),tab=($('#tabs .tab.on')||{dataset:{tab:'fichas'}}).dataset.tab;
 $('#bqBarN').textContent=n;document.body.classList.toggle('bar-on',n>0&&!pvOpen&&tab==='fichas')}
let t=null;const geral=()=>{clearTimeout(t);t=setTimeout(()=>{rows();altMark();pvHead();barra()},40)};
['list','pvBox','pv','tabs'].forEach(id=>{const e=document.getElementById(id);if(e)new MutationObserver(geral).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})});
const ss=$('#sSel');if(ss)new MutationObserver(geral).observe(ss,{childList:true,characterData:true,subtree:true});
window.addEventListener('resize',geral);geral();setTimeout(geral,600);setTimeout(geral,2000);
})();

/* ===== Tema claro/escuro com botão ===== */
(function(){
 const LS=window.localStorage,R=document.documentElement;let th='';try{th=LS.getItem('bq_theme')||''}catch(e){}
 const mm=window.matchMedia?matchMedia('(prefers-color-scheme:dark)'):{matches:false};
 function reescreve(){
  const css=[];
  for(const sh of [...document.styleSheets]){let rs;try{rs=sh.cssRules}catch(e){continue}
   for(const r of [...rs]){
    if(r.type===4&&/prefers-color-scheme:\s*dark/.test(r.conditionText||r.media.mediaText)){
     const inner=[...r.cssRules].filter(x=>x.selectorText);
     const mk=(pref)=>inner.map(x=>x.selectorText.split(',').map(z=>{z=z.trim();return z===':root'?pref:pref+' '+z}).join(',')+'{'+x.style.cssText+'}').join('');
     css.push('@media(prefers-color-scheme:dark){'+mk('html:not([data-theme=light])')+'}');
     css.push(mk('html[data-theme=dark]'));
     r.media.mediaText='not all'}}}
  const e=document.createElement('style');e.id='themecss';e.textContent=css.join('\n');document.head.appendChild(e)}
 try{reescreve()}catch(e){}
 const efetivo=()=>R.dataset.theme||(mm.matches?'dark':'light');
 function aplica(){if(th)R.dataset.theme=th;else delete R.dataset.theme;
  const b=document.getElementById('bqTema');if(b){const d=efetivo()==='dark';b.textContent=d?'☀️':'🌙';b.title=d?'Mudar para o modo claro':'Mudar para o modo escuro'}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=efetivo()==='dark'?'#171e2d':'#2b5fb0'}
 const b=document.createElement('button');b.id='bqTema';b.type='button';b.style.cssText='padding:4px 10px;font-size:16px;line-height:1.2';
 b.onclick=()=>{th=efetivo()==='dark'?'light':'dark';try{LS.setItem('bq_theme',th)}catch(e){}aplica()};
 const h=document.querySelector('header.top'),sair=document.getElementById('bqSair2');
 if(h){sair?h.insertBefore(b,sair):h.appendChild(b)}
 aplica();if(mm.addEventListener)mm.addEventListener('change',aplica);
 new MutationObserver(()=>{if(!document.getElementById('bqTema')&&h){const s2=document.getElementById('bqSair2');s2?h.insertBefore(b,s2):h.appendChild(b);aplica()}}).observe(h||document.body,{childList:true});
})();

/* ===== Filtros em gaveta (telas estreitas) ===== */
(function(){
 const $=s=>document.querySelector(s);
 const st=document.createElement('style');st.textContent=`
 #bqFb{display:none;width:100%;margin-bottom:6px;font-weight:600}
 #bqFx{display:none}
 @media(max-width:1180px){
  #bqFb{display:block}
  aside.drawer{display:block!important;position:fixed;inset:0;z-index:40;overflow:auto;padding:14px 16px 90px;background:var(--card);width:auto;max-width:none}
  aside.drawer #bqFx{display:flex;position:sticky;top:-14px;margin:-14px -16px 12px;padding:12px 16px;gap:10px;align-items:center;background:var(--card);border-bottom:1px solid var(--line);z-index:2}
  aside.drawer #bqFx b{flex:1;font-size:16px}
  aside.drawer select,aside.drawer input{width:100%;margin-bottom:8px;font-size:16px}
 }`;document.head.appendChild(st);
 const as=$('aside'),mt=$('.mtop');if(!as||!mt)return;
 const x=document.createElement('div');x.id='bqFx';x.innerHTML='<b>Filtros</b><button type="button" id="bqFl">Limpar</button><button type="button" class="p" id="bqFo">Ver questões</button>';as.insertBefore(x,as.firstChild);
 const fb=document.createElement('button');fb.id='bqFb';fb.type='button';mt.insertBefore(fb,mt.firstChild);
 const abre=()=>{as.classList.add('drawer');as.scrollTop=0},fecha=()=>{as.classList.remove('drawer');conta()};
 function conta(){let n=0;const v=id=>{const e=document.getElementById(id);return e?e.value:''};
  if(v('q').trim())n++;if(v('st')&&v('st')!=='all')n++;if(v('fo'))n++;if(v('so')&&v('so')!=='rec')n++;
  const tp=document.querySelector('#tops .tp.on'),t0=document.querySelector('#tops .tp');if(tp&&tp!==t0)n++;
  fb.textContent='⚙ Filtros'+(n?' ('+n+' ativos)':'')}
 fb.onclick=abre;$('#bqFo').onclick=fecha;
 $('#bqFl').onclick=()=>{const set=(id,val)=>{const e=document.getElementById(id);if(e&&e.value!==val){e.value=val;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};set('q','');set('q2','');set('st','all');set('fo','');set('so','rec');
  const tp=document.querySelector('#tops .tp');if(tp&&document.querySelector('#tops .tp.on')!==tp)tp.click();conta()};
 as.addEventListener('change',()=>setTimeout(conta,50));as.addEventListener('input',()=>setTimeout(conta,50));
 as.addEventListener('click',e=>{if(e.target.closest('#tops')){setTimeout(()=>{fecha()},180)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&as.classList.contains('drawer'))fecha()});
 const lst=document.getElementById('list');if(lst)new MutationObserver(conta).observe(lst,{childList:true});
 conta();
})();
