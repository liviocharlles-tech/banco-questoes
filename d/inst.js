(function(){
const KN=[[/etepam/i,'ETEPAM'],[/senai/i,'SENAI'],[/prevupe|\bupe\b|\bupe[- ]|covest/i,'UPE / COVEST'],[/olimp[íi]ada|\bobm|obmep|^1fase|primeirafase|1fase_nivel/i,'OBM / OBMEP e olimpíadas'],[/professor(es)?\b|sele[çc][ãa]o de prof|concurso/i,'Concursos públicos'],[/enem/i,'ENEM'],[/\bssa\d?\b|upe-?ssa/i,'SSA (UPE)'],[/mack/i,'Mackenzie'],[/espm/i,'ESPM'],[/\bcovest\b|\bupe\b|\bupe[- ]/i,'UPE / COVEST'],[/unicap/i,'UNICAP'],[/\besa\b/i,'ESA'],[/esp\s?cex|\baman\b/i,'EsPCEx / AMAN'],[/\beear\b/i,'EEAR'],[/\bepcar\b|\bafa\b/i,'EPCAR / AFA'],[/\bifpe\b|cefet|\bifal\b|\bifsc\b|\bif[a-z]{2,4}\b/i,'Institutos Federais'],[/fundatec/i,'FUNDATEC'],[/consulplan/i,'Instituto Consulplan'],[/\bpuc/i,'PUC'],[/unicamp/i,'UNICAMP'],[/fuvest/i,'FUVEST'],[/\bufpe\b/i,'UFPE'],[/\bufpa\b/i,'UFPA'],[/\buern\b/i,'UERN'],[/\buel\b/i,'UEL'],[/\bufrj\b/i,'UFRJ'],[/\buerj\b/i,'UERJ'],[/\bufmg\b/i,'UFMG'],[/\bufc\b/i,'UFC'],[/\bunesp\b/i,'UNESP'],[/\bufrgs\b/i,'UFRGS'],[/facig/i,'FACIG'],[/\bmarinha\b|colégio naval|\bcn\b/i,'Marinha'],[/\bibmec\b|\bfgv\b/i,'FGV / IBMEC'],[/\bcesgranrio\b/i,'CESGRANRIO'],[/\bcespe\b|\bcebraspe\b/i,'CESPE / CEBRASPE'],[/\bfcc\b/i,'FCC'],[/\bvunesp\b/i,'VUNESP'],[/\bidecan\b|\bimparh\b|\bms concursos\b|\bconcursos?\b/i,'Concursos públicos']];
const ESC=/TESTE|EXERC[ÍI]CIOS?|QUESTAO_|PROGRESS[ÃA]O PARCIAL|AUL[ÃA]O|^Prof[A-Z]|ANGULOS|LOGARIT|^Area_de|ANALISE|RACIOCINIO|PAROQUIAL|^FICHA|FICHA DE|SIMULADO|ATIVIDADE|AULA|RECUPERA|AVALIA|BIMESTRE|REVIS[ÃA]O|LISTA|QUEST[ÕO]ES DE /i;
function hit(s){for(const[r,n]of KN)if(r.test(s))return n;return null}
window.instOf=function(x){if(x._in!==undefined)return x._in;let r=null;const f=x.f||'',o=x.o||'',t=x.x||'';
 const m=/^\s*(?:(?:quest[ãa]o\s*)?\d{1,3}\s*[ºo°.\-–)]*\s*[-–]?\s*)?\(([^)]{0,80}(?:\([^)]{0,30}\)[^)]{0,20})?)\)/.exec(t);
 if(m){r=hit(m[1]);if(!r&&!hit(o)&&!hit(f)&&!ESC.test(f)){const w=m[1].replace(/\b(19|20)\d\d\b/g,'').replace(/[–—\-,;|].*$/,'').replace(/\(adaptada\)/i,'').trim();if(w&&!/^\d/.test(w)&&w.length<28&&!/adaptada/i.test(m[1]))r=w.replace(/\b\w+/g,s=>s.length<=5&&s===s.toUpperCase()?s:s[0].toUpperCase()+s.slice(1).toLowerCase())}}
 if(!r)r=hit(o)||hit(f);
 if(!r&&ESC.test(f))r='Escola (fichas, listas e simulados)';
 if(!r&&/vestibulares/i.test(m&&m[1]||''))r='Vestibulares (adaptadas)';
 return x._in=r||'Outras fontes'};

window.instBuild=function(IDX){const cnt={};for(const x of IDX){delete x._in;const b=window.instOf(x),k=b.toLowerCase().replace(/[^a-z0-9]/g,'');(cnt[k]=cnt[k]||{n:0,nm:{}});cnt[k].n++;cnt[k].nm[b]=(cnt[k].nm[b]||0)+1}
 const MAP={},FIX=/^(escola|ssa|upe|enem|outras)/i;
 for(const k in cnt){let best=Object.entries(cnt[k].nm).sort((a,b)=>b[1]-a[1])[0][0];if(k.length<=6&&!/[ (\/]/.test(best))best=best.toUpperCase();
  MAP[k]=((cnt[k].n<8&&!FIX.test(best))||k.length<=2||k==='g1')?'Outras instituições':(best==='Outras fontes'?'Outras instituições':best)}
 window.INSTMAP=MAP;window.instFinal=x=>MAP[window.instOf(x).toLowerCase().replace(/[^a-z0-9]/g,'')]||'Outras instituições';
 const L=[...new Set(IDX.map(window.instFinal))];const fix=['ENEM','SSA (UPE)','UPE / COVEST','UNICAP','ESA'];
 return L.sort((a,b)=>{const ia=fix.indexOf(a),ib=fix.indexOf(b),la=/^(Outras|Escola)/.test(a),lb=/^(Outras|Escola)/.test(b);if(ia>=0||ib>=0)return(ia<0?99:ia)-(ib<0?99:ib);if(la!==lb)return la?1:-1;return a.localeCompare(b,'pt')})};
})();
