/* Visual: ícones nos botões, filtros e cartões de questão */
(function(){
const P={
 lote:'<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16v5M16.500 18.500h5"/>',
 org:'<path d="M3 6h7M3 12h5M3 18h7"/><path d="m14 8 3-3 3 3M17 5v14M14 16l3 3 3-3"/>',
 ver:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11l2 2 4-4"/>',
 img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.500"/><path d="m21 15-5-5L5 21"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 add:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 load:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
 adapt:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 cap:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 check:'<path d="m5 12 5 5 9-10"/>',
 save:'<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
 out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
 cube:'<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>',
 shapes:'<path d="M12 3 7 11h10z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.500" cy="17.500" r="3.500"/>',
 axes:'<path d="M4 3v17h17M8 16 18 6"/><circle cx="10" cy="14" r="1"/><circle cx="16" cy="8" r="1"/>',
 tri:'<path d="M4 20h16L4 5z"/><path d="M4 15h5v5"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
 bars:'<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>',
 curve:'<path d="M4 3v17h17M7 17c3 0 4-11 7-11s3 6 6 6"/>',
 trend:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',
 money:'<circle cx="12" cy="12" r="9"/><path d="M15 9c-1-2-6-2-6 .5s6 2 6 4.500-5 3-6 1M12 6v12"/>',
 percent:'<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.500"/><circle cx="17" cy="17" r="2.500"/>',
 scale:'<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
 grid:'<path d="M7 3H4v18h3M17 3h3v18h-3M9 9h.01M15 9h.01M9 15h.01M15 15h.01"/>',
 venn:'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
 steps:'<path d="M3 21h5v-5h5v-5h5V6h3"/>',
 hash:'<path d="M9 4 7 20M17 4l-2 16M5 9h15M4 15h15"/>',
 vars:'<path d="m4 7 8 10M12 7 4 17M15 10h6M15 15h6"/>',
 power:'<path d="m3 14 3 6 4-14h11M15 10l4 6M19 10l-4 6"/>'
};
const svg=(n,w)=>'<svg viewBox="0 0 24 24" fill="none" stroke="'+(w||'currentColor')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+P[n]+'</svg>';
const url=n=>'url("data:image/svg+xml,'+encodeURIComponent(svg(n,'black').replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'))+'")';

/* botão -> [ícone, cor] */
const BT={'#bLote':['lote','#7c3aed'],'#bOrg':['org','#0d9488'],'#bVer':['ver','#2563eb'],'#bImg':['img','#db2777'],
 '#bSalvos':['folder','#d97706'],'#bIA':['add','#16a34a'],'#bAval':['load','#0891b2'],'#bAdapt':['adapt','#ea580c']};
const ic=(sel,n)=>sel+'::before{-webkit-mask:'+url(n)+' center/contain no-repeat;mask:'+url(n)+' center/contain no-repeat}';
let css='';
const ALL=[];
for(const s in BT){css+=ic('.tools '+s,BT[s][0])+'.tools '+s+'::before{background:'+BT[s][1]+'}';ALL.push('.tools '+s+'::before')}
[['.tab[data-tab=fichas]','doc'],['.tab[data-tab=plan]','cal'],['.tab[data-tab=aulas]','cap'],['#bExp','doc'],['#bAll','check'],['#bBk','save'],['#bRs','load'],['#bDif','bars'],['#bqSair','out']]
 .forEach(([s,n])=>{css+=ic(s,n)+s+'::before{background:currentColor}';ALL.push(s+'::before')});
css+=ALL.join(',')+'{content:"";display:inline-block;width:20px;height:20px;flex:none}';
css+=`
.tools button,.tab,.menu .pop button{display:inline-flex;align-items:center;justify-content:center;gap:8px}
.menu .pop button{justify-content:flex-start}
.tab::before{width:22px!important;height:22px!important}
#q,#q2{background:var(--card) ${url('search').replace('black','%23808aa0')} no-repeat 12px center/18px;padding-left:38px}
#q,#q2{background-image:${url('search').replace("stroke%3D%22black","stroke%3D%22%23808aa0")}}
.ti{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
.ti svg{width:17px;height:17px}
.row .r1{row-gap:4px}
.tp{justify-content:flex-start;align-items:center}.tp>span:last-child{margin-left:auto}.tp>.ti{margin:0;color:var(--c);opacity:1}.tp.on>.ti{color:#fff;background:#ffffff33}
aside #q{border:1px solid var(--line);border-radius:10px;font:inherit;padding-top:8px;padding-bottom:8px;color:var(--ink)}
@media(max-width:820px){
 header.top{gap:8px;padding:8px 12px;position:relative}
 header.top .sp{flex:1}
 .menu{order:2}.tabs{order:3;gap:4px;padding:4px}
 .tab{flex:1;flex-direction:column;gap:3px;padding:6px 4px;font-size:12px;line-height:1.2}
 .tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:8px 10px}
 .tools .stat,.tools .sp{display:none}
 .tools button{flex-direction:column;gap:4px;padding:8px 2px;font-size:11.5px;line-height:1.15;min-width:0}
 .tools button::before{width:24px!important;height:24px!important}
 .tools #bExp{grid-column:1/-1;order:9;margin:0;flex-direction:row;gap:8px;font-size:14px;padding:10px}
 .tools #bExp::before{width:20px!important;height:20px!important}
 .mtop{display:grid!important;gap:6px;padding:8px 10px 0}.mtop input,.mtop select{margin:0}
}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const TI=[[/espacial/,'cube','#7c3aed'],[/plana/,'shapes','#2563eb'],[/anal[ií]tica: reta/,'axes','#0891b2'],[/trigonometria/i,'tri','#ea580c'],
 [/probabilidade/i,'dice','#db2777'],[/combinat/i,'dice','#9333ea'],[/estat[ií]stica/i,'bars','#16a34a'],[/exponenc|logar/i,'trend','#4f46e5'],
 [/fun[çc]/i,'curve','#0d9488'],[/financeira/i,'money','#15803d'],[/porcentagem/i,'percent','#d97706'],[/raz[ãa]o|propor/i,'scale','#b45309'],
 [/matriz|sistemas/i,'grid','#475569'],[/conjunto/i,'venn','#c026d3'],[/progress|sequ[êe]ncia/i,'steps','#0284c7'],
 [/pot[êe]ncia/i,'power','#dc2626'],[/n[úu]mero/i,'hash','#64748b']];
function icon(t){const m=TI.find(x=>x[0].test(t))||[0,'vars','#2f5bea'];const s=document.createElement('span');s.className='ti';s.style.setProperty('--c',m[2]);s.innerHTML=svg(m[1]);return s}
function deco(){
 document.querySelectorAll('#list .rb > .r1:first-child').forEach(r=>{if(r.querySelector('.ti'))return;const t=r.querySelector('span');if(t)r.prepend(icon(t.textContent))});
 document.querySelectorAll('#tops .tp[data-t]').forEach(e=>{if(e.dataset.t&&!e.querySelector('.ti'))e.prepend(icon(e.dataset.t))});
}
['list','tops'].forEach(id=>{const e=document.getElementById(id);if(e)new MutationObserver(deco).observe(e,{childList:true,subtree:true})});
deco();
})();
