/* Botões Voltar (laranja) e Sair (vermelho) no cabeçalho + ajustes visuais para computador e celular */
(function(){
const ARROW='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const OUT='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>';
const css=`
header.top{position:relative}
#bqVoltar,#bqSair2,#pvClose{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:12px;padding:9px 16px;font-weight:700;font-size:14px;color:#fff;cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.18);transition:filter .12s,transform .08s}
#bqVoltar,#pvClose{background:linear-gradient(135deg,#ff8a1f,#f25c05)}
#bqSair2{background:linear-gradient(135deg,#ef4444,#c81e1e)}
#bqVoltar:hover:not(:disabled),#bqSair2:hover,#pvClose:hover{filter:brightness(1.08);background:inherit}
#bqVoltar:active,#bqSair2:active,#pvClose:active{transform:scale(.96)}
#bqVoltar:disabled{opacity:.38;box-shadow:none;cursor:default}
#bqVoltar:focus-visible,#bqSair2:focus-visible,#pvClose:focus-visible{outline:3px solid #ffd9a8;outline-offset:2px}
#pvClose{display:none;padding:7px 14px}
@media(max-width:820px){#pvClose{display:inline-flex}}
header.top{box-shadow:0 2px 12px rgba(16,24,40,.08)}
.tab{transition:background .15s,color .15s}
.row{transition:border-color .12s,box-shadow .12s}.row:hover{box-shadow:0 4px 14px rgba(47,91,234,.14)}
@media(max-width:900px){
 header.top{position:sticky;top:0;z-index:20;display:grid!important;grid-template-columns:auto 1fr auto auto;align-items:center;gap:8px 8px;padding:8px 10px}
 header.top .brand{grid-column:2;grid-row:1;min-width:0}
 header.top .brand h1{font-size:15px;white-space:normal;line-height:1.15}
 header.top .logo{width:32px;height:32px;border-radius:10px;font-size:19px}
 #bqVoltar{grid-column:1;grid-row:1;padding:9px 12px}
 header.top>.sp{display:none}
 header.top>.menu{grid-column:3;grid-row:1}
 #bqSair2{grid-column:4;grid-row:1;padding:9px 12px}
 header.top>.tabs{grid-column:1/-1;grid-row:2;width:100%}
 #bqVoltar span,#bqSair2 span{display:none}
 .toast{bottom:76px}
}
@media(min-width:901px){#bqVoltar{margin-right:2px}}
`;
const st=document.createElement('style');st.id='navcss';st.textContent=css;document.head.appendChild(st);

const hd=document.querySelector('header.top');if(!hd)return;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* Voltar */
const vb=document.createElement('button');vb.id='bqVoltar';vb.type='button';vb.title='Voltar';vb.innerHTML=ARROW+'<span>Voltar</span>';
hd.insertBefore(vb,hd.firstChild);
/* Sair (vermelho, sempre visível) */
const old=$('#bqSair');if(old)old.remove();
const sb=document.createElement('button');sb.id='bqSair2';sb.type='button';sb.title='Sair do banco';sb.innerHTML=OUT+'<span>Sair</span>';
sb.onclick=()=>{if(document.getElementById('bqSairM'))return;
 const st=document.createElement('style');st.id='bqSairCss';if(!document.getElementById('bqSairCss')){st.textContent='#bqSairM{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;padding:16px;animation:bqFi .15s ease}#bqSairM .bx{background:var(--card,#fff);color:var(--ink,#17233c);border-radius:18px;max-width:380px;width:100%;padding:22px 22px 18px;box-shadow:0 18px 50px rgba(0,0,0,.35);text-align:center;animation:bqPop .2s ease}#bqSairM .ic{font-size:34px;line-height:1}#bqSairM h3{margin:10px 0 6px;font-size:19px}#bqSairM p{margin:0 0 16px;color:var(--mut,#667);font-size:14.5px;line-height:1.45}#bqSairM .ac{display:flex;gap:10px}#bqSairM .ac button{flex:1;padding:11px 10px;border-radius:12px;font:inherit;font-weight:600;cursor:pointer;border:1px solid var(--line,#d5dbe8);background:var(--bg,#f3f5f9);color:inherit}#bqSairM .ac .sa{background:#d64545;border-color:#d64545;color:#fff}@keyframes bqFi{from{opacity:0}}@keyframes bqPop{from{opacity:0;transform:translateY(10px) scale(.97)}}';document.head.appendChild(st)}
 const m=document.createElement('div');m.id='bqSairM';m.innerHTML='<div class="bx" role="dialog" aria-modal="true" aria-labelledby="bqSairT"><div class="ic">👋</div><h3 id="bqSairT">Já vai embora?</h3><p>Você vai sair da sua conta neste aparelho. Para voltar, é só entrar de novo com seu e-mail e senha.</p><div class="ac"><button type="button" class="ct">Continuar aqui</button><button type="button" class="sa">Sair</button></div></div>';
 const fecha=()=>{m.remove();document.removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')fecha()};
 m.onclick=e=>{if(e.target===m)fecha()};m.querySelector('.ct').onclick=fecha;m.querySelector('.sa').onclick=()=>{fecha();BQAUTH.logout()};
 document.addEventListener('keydown',kd);document.body.appendChild(m);m.querySelector('.ct').focus()};
hd.appendChild(sb);

function tabAtiva(){const t=$('#tabs .tab.on');return t?t.dataset.tab:'fichas'}
function filtrosAtivos(){
 const q=$('#q'),q2=$('#q2'),st=$('#st'),fo=$('#fo'),so=$('#so');
 try{if(typeof TOP!=='undefined'&&TOP)return true}catch(e){}
 return !!((q&&q.value.trim())||(q2&&q2.value.trim())||(st&&st.value!=='all')||(fo&&fo.value));
}
function pvAberto(){const p=$('#pv');return !!(p&&p.classList.contains('open')&&getComputedStyle(p).position==='fixed')}
function atualiza(){
 const pode=pvAberto()||tabAtiva()!=='fichas'||filtrosAtivos();
 vb.disabled=!pode;
 vb.title=pvAberto()?'Voltar à lista':tabAtiva()!=='fichas'?'Voltar às questões':filtrosAtivos()?'Limpar busca e filtros':'Voltar';
}
vb.onclick=()=>{
 if(pvAberto()){$('#pv').classList.remove('open');atualiza();return}
 if(tabAtiva()!=='fichas'){const t=$('#tabs .tab[data-tab=fichas]');if(t)t.click();setTimeout(atualiza,50);return}
 if(filtrosAtivos()){
  ['#q','#q2'].forEach(s=>{const e=$(s);if(e&&e.value){e.value='';e.dispatchEvent(new Event('input',{bubbles:true}))}});
  const st=$('#st');if(st&&st.value!=='all'){st.value='all';st.dispatchEvent(new Event('change',{bubbles:true}))}
  const fo=$('#fo');if(fo&&fo.value){fo.value='';fo.dispatchEvent(new Event('change',{bubbles:true}))}
  try{if(typeof TOP!=='undefined'&&TOP){const t=$$('#tops .tp').find(e=>!e.dataset.t)||$$('#tops .tp')[0];if(t)t.click();if(typeof TOP!=='undefined'&&TOP){TOP='';PAGE=0;if(typeof render==='function')render()}}}catch(e){}
  const l=$('#list');if(l)l.scrollTop=0;
 }
 setTimeout(atualiza,80);
};
/* tecla Esc também volta */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!vb.disabled&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){vb.click()}});
['click','input','change'].forEach(ev=>document.addEventListener(ev,()=>setTimeout(atualiza,60),true));
new MutationObserver(atualiza).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
atualiza();
})();
