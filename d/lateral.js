/* Barra lateral: conteúdos em destaque e filtros recolhidos */
(function(){
var css=document.createElement('style');css.textContent=`
aside #fil{margin:2px 0 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:0}
aside #fil>summary{list-style:none;cursor:pointer;padding:9px 12px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:8px;user-select:none}
aside #fil>summary::-webkit-details-marker{display:none}
aside #fil>summary:after{content:"▾";margin-left:auto;color:var(--mut)}
aside #fil[open]>summary:after{content:"▴"}
aside #fil .fb{background:var(--pri);color:#fff;border-radius:999px;font-size:11px;padding:1px 8px;font-weight:700}
aside #fil .fi{padding:2px 10px 6px}
aside #fil select{margin-bottom:8px}
aside #fil .rs{font-size:12px;color:var(--pri);cursor:pointer;background:none;border:0;padding:0 2px 8px;text-decoration:underline}
aside h3.cth{margin:6px 0 8px;font-size:13px;color:var(--ink,inherit);letter-spacing:.04em}
aside #tops{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px}
aside #tops .tp{font-size:14px;padding:8px 10px;margin:2px 0;font-weight:500}
aside #tops .tp>span:last-child{background:var(--bg);border-radius:999px;padding:1px 9px;font-weight:700;color:var(--ink,inherit);font-size:12px}
aside #tops .tp:first-child{font-weight:700;font-size:14.5px}
aside #tops .tp.on{box-shadow:0 2px 8px #0003;font-weight:700}
aside #tops .tp.on>span:last-child{background:#ffffff33;color:#fff}`;
document.head.appendChild(css);

/* Celular: topo compacto (cabeçalho, abas, ações e busca em poucas linhas) */
var mc=document.createElement('style');mc.id='bqMobCss';mc.textContent=`@media(max-width:820px){
 header.top{display:grid!important;grid-template-columns:auto 1fr auto auto auto!important;gap:6px!important;padding:6px 10px!important;align-items:center}
 header.top #bqTema{grid-column:3!important;grid-row:1!important}header.top>.menu{grid-column:4!important;grid-row:1!important}header.top #bqSair2{grid-column:5!important;grid-row:1!important}
 header.top .brand{order:1;flex:1 1 0!important;min-width:0!important;overflow:hidden;gap:8px}header.top .brand h1{font-size:15px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 header.top .brand .logo{width:28px!important;height:28px!important;font-size:16px!important;border-radius:8px!important}
 header.top #bqVoltar{order:0;padding:0 10px!important;min-height:34px!important;height:34px!important}
 header.top #bqTema{order:2;height:34px!important;min-height:34px!important;padding:0 10px!important}
 header.top .menu{order:3}header.top .menu>summary{height:34px!important;min-height:34px!important;padding:0 12px!important}
 header.top #bqSair2{order:4;height:34px!important;min-height:34px!important;padding:0 10px!important}
 header.top #bqSair2 *{font-size:0}
 header.top .sp{display:none!important}
 .tabs{grid-column:1/-1!important;grid-row:2!important;width:100%!important;gap:4px!important;padding:3px!important;border-radius:12px!important}
 .tab{flex-direction:row!important;gap:0!important;padding:7px 2px!important;font-size:12px!important;white-space:nowrap;line-height:1.15!important;justify-content:center;text-align:center;border-radius:9px!important}
 .tab::before,.tab>svg,.tab>i{display:none!important}
 #fsub{flex-wrap:nowrap!important;overflow-x:auto;gap:6px!important;padding:6px 10px 0!important}
 #fsub button{padding:5px 11px!important;font-size:12.5px!important;white-space:nowrap;flex:none}
 .tools{display:flex!important;gap:6px!important;padding:6px 10px!important;flex-wrap:nowrap}
 .tools button{flex:1 1 0!important;flex-direction:row!important;gap:6px!important;padding:7px 8px!important;font-size:12.5px!important;white-space:nowrap;justify-content:center;min-height:0}
 .tools button::before{width:16px!important;height:16px!important}
 .tools #bExp{display:none!important}
 .mtop{display:grid!important;grid-template-columns:auto 1fr;gap:6px!important;padding:6px 10px 0!important}
 .mtop #bqFb{height:38px;padding:0 12px;white-space:nowrap}
 .mtop #q2{height:38px}.mtop #topSel{grid-column:1/-1;height:38px}
 .mtop select,.mtop input{margin:0!important}
}`;
document.head.appendChild(mc);
/* botão flutuante de instalar: sobe acima da paginação no celular */
var ic=document.createElement('style');ic.textContent='@media(max-width:820px){#bqInst,button[id*=nstal]{bottom:76px!important;right:8px!important;padding:7px 12px!important;font-size:12.5px!important;opacity:.95}}';document.head.appendChild(ic);
var DEF={so:'rec',st:'all',fo:'',fd:''};
function build(){
 var a=document.querySelector('aside');if(!a||document.getElementById('fil'))return true;
 var so=document.getElementById('so'),st=document.getElementById('st'),fo=document.getElementById('fo'),fd=document.getElementById('fd');
 if(!so||!st||!fo||!fd)return false;
 var hs=[...a.querySelectorAll('h3')],hF=hs.find(h=>/filtros/i.test(h.textContent)),hC=hs.find(h=>/conte[úu]do/i.test(h.textContent)),q=document.getElementById('q'),tops=document.getElementById('tops');
 if(!hF||!hC||!tops)return false;
 var d=document.createElement('details');d.id='fil';
 d.innerHTML='<summary>⚙ Filtros <span class="fb" hidden></span></summary><div class="fi"></div>';
 var box=d.querySelector('.fi');
 [['Ordem',so],['Situação',st],['Instituição',fo],['Dificuldade',fd]].forEach(function(x){box.appendChild(x[1])});
 var rs=document.createElement('button');rs.className='rs';rs.type='button';rs.textContent='Limpar filtros';box.appendChild(rs);
 hF.remove();hC.className='cth';hC.textContent='Conteúdos';
 q.insertAdjacentElement('afterend',d);
 function upd(){var n=0;for(var k in DEF){var e=document.getElementById(k);if(e&&e.value!==DEF[k])n++}var b=d.querySelector('.fb');b.hidden=!n;b.textContent=n+' ativo'+(n>1?'s':'')}
 d.addEventListener('change',function(){setTimeout(upd,0)});
 rs.onclick=function(){for(var k in DEF){var e=document.getElementById(k);if(e&&e.value!==DEF[k]){e.value=DEF[k];e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}}setTimeout(upd,50)};
 upd();return true}
var n=0,t=setInterval(function(){if(build()||++n>60)clearInterval(t)},250);
})();
