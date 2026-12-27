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
sb.onclick=()=>{if(confirm('Sair do Banco de Questões?'))BQAUTH.logout()};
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
