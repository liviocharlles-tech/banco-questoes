/* Módulo "Adicionar questões com IA" + controle de repetição */
(function(){
const TOPICS=['Média, moda e mediana','Geometria espacial (volume e sólidos)','Geometria plana (polígonos, área e perímetro)','Razão, proporção e números reais','Funções (afim, quadrática e conceito)','Estatística: gráficos, tabelas e dispersão','Progressão aritmética (PA)','Expressões algébricas, equações e sistemas','Grandezas, medidas e notação científica','Funções exponenciais e logarítmicas','Análise combinatória e contagem','Progressão geométrica (PG)','Fatoração e produtos notáveis','Matrizes e determinantes','Porcentagem, taxas e índices','Sequências e progressões','Probabilidade','Matemática financeira','Trigonometria','Geometria analítica','Conjuntos e lógica','Outros (a classificar)'];
const NW='http://schemas.openxmlformats.org/wordprocessingml/2006/main',NR='http://schemas.openxmlformats.org/officeDocument/2006/relationships',NM='http://schemas.openxmlformats.org/officeDocument/2006/math';
const P=new DOMParser(),S=new XMLSerializer();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const b64u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const u8b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
window.EXTRA=window.EXTRA||{};
/* ---------- repetição (índice invertido de trigramas de palavras) ---------- */
function wordList(t){t=(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
 t=t.replace(/^\s*(questao\s*\d+\s*)?conteudo:[^|]*\|\s*aplicacao:[^|]*\|\s*[^,]*,\s*questao\s*\d+\s*/,'');
 t=t.replace(/^\s*(quest[a]o\s*\d+\s*[—\-–:.]?\s*)?\(?\d{1,3}\s*[ºo°]?\s*[\)\.\-–:]*\s*/,'').replace(/^\(\s*[^)]{2,45}\)\s*/,'');
 return t.replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w.length>1).slice(0,45)}
const words=t=>new Set(wordList(t));
function jac(a,b){if(!a.size||!b.size)return 0;let i=0;for(const w of a)if(b.has(w))i++;return i/(a.size+b.size-i)}
const TRI=new Map(),WS=new Map();
const tris=wl=>{const o=[];for(let i=0;i+2<wl.length;i++)o.push(wl[i]+' '+wl[i+1]+' '+wl[i+2]);return o};
const sim=(a,b)=>{const k=Math.min(a.length,b.length,45);if(k<6)return 0;return jac(new Set(a.slice(0,k)),new Set(b.slice(0,k)))};
function indexQ(x){if(WS.has(x.id))return;const wl=wordList(x.x);WS.set(x.id,wl);for(const t of tris(wl)){let a=TRI.get(t);if(!a)TRI.set(t,a=[]);a.push(x.id)}}
function ensureIndexed(){for(const x of window.QINDEX)indexQ(x)}
function findDup(text,pool,skipId){ensureIndexed();const wl=wordList(text),set=new Set(wl);const cnt=new Map();
 for(const t of tris(wl)){const a=TRI.get(t);if(a)for(const id of a)if(id!==skipId)cnt.set(id,(cnt.get(id)||0)+1)}
 let best=null;const c=[...cnt].sort((a,b)=>b[1]-a[1]).slice(0,40);
 for(const[id,n]of c){if(n<Math.min(2,Math.max(1,wl.length-2)))continue;const s=sim(wl,WS.get(id));if(s>=.8&&(!best||s>best.s))best={id,s}}return best}
window.computeDups=function(){ensureIndexed();const out={};for(const x of window.QINDEX){const wl=wordList(x.x),set=new Set(wl);const cnt=new Map();
 for(const t of tris(wl)){const a=TRI.get(t);if(a)for(const id of a)if(id!==x.id)cnt.set(id,(cnt.get(id)||0)+1)}
 for(const[id,n]of cnt){if(n<2||id<x.id)continue;if(sim(wl,WS.get(id))>=.8){(out[x.id]=out[x.id]||[]).push(id);(out[id]=out[id]||[]).push(x.id)}}}return out};
/* ---------- banco local (IndexedDB: 'meta' leve + 'q' conteúdo) ---------- */
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('bq_extra',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('q'))d.createObjectStore('q',{keyPath:'id'});if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const dbMeta=async()=>{const d=await idb();return new Promise(r=>{const q=d.transaction('meta').objectStore('meta').getAll();q.onsuccess=()=>r(q.result);q.onerror=()=>r([])})};
const dbGet=async id=>{const d=await idb();return new Promise(r=>{const q=d.transaction('q').objectStore('q').get(id);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})};
const dbPutMany=async recs=>{const d=await idb();return new Promise((r,j)=>{const t=d.transaction(['q','meta'],'readwrite');const q=t.objectStore('q'),m=t.objectStore('meta');for(const o of recs){q.put({id:o.id,h:o.h||null,m:o.m});m.put({id:o.id,t:o.t,o:o.o,f:o.f,x:o.x,g:o.g,e:o.e,added:o.added})}t.oncomplete=r;t.onerror=()=>j(t.error)})};
const dbDel=async id=>{const d=await idb();return new Promise(r=>{const t=d.transaction(['q','meta'],'readwrite');t.objectStore('q').delete(id);t.objectStore('meta').delete(id);t.oncomplete=r})};
function addToIndex(r){window.QINDEX.push({id:r.id,t:r.t,o:r.o,f:r.f,x:r.x,g:r.g,e:r.e?'ia':false,c:'x'})}
window.IAready=(async()=>{try{for(const r of await dbMeta())addToIndex(r)}catch(e){}})();
window.previewMini=previewMini;window.getExtra=async id=>{const r=await dbGet(id);if(!r)return{h:'<p>(não encontrada)</p>',m:''};if(!r.h&&r.m)r.h=await previewMini(r.m);return{h:r.h,m:r.m}};
window.removeExtra=async id=>{await dbDel(id);const I=window.QINDEX,i=I.findIndex(x=>x.id===id);if(i>=0)I.splice(i,1);WS.delete(id)};
/* ---------- LaTeX → MathML (KaTeX) → OMML ---------- */
function latexToMathEl(l){try{const h=katex.renderToString(l,{output:'mathml',throwOnError:false});const d=P.parseFromString(h,'text/html');return d.querySelector('math')}catch(e){return null}}
const run=(t,o='')=>t===''?'':`<m:r>${o}<m:t xml:space="preserve">${esc(t)}</m:t></m:r>`;
function kids(el){return[...el.children].map(m2o).join('')}
function m2o(el){const n=el.localName,c=[...el.children],A=i=>m2o(c[i]);
 switch(n){
 case 'annotation':return '';
 case 'semantics':return c.length?m2o(c[0]):'';
 case 'math':return kids(el);
 case 'mrow':{const f=c[0],l=c[c.length-1];
  if(c.length>=2&&f.localName==='mo'&&f.getAttribute('fence')==='true'&&l.localName==='mo'&&l.getAttribute('fence')==='true'){
   const b=f.textContent.trim(),e=l.textContent.trim();
   return `<m:d><m:dPr><m:begChr m:val="${esc(b==='.'?'':b)}"/><m:endChr m:val="${esc(e==='.'?'':e)}"/></m:dPr><m:e>${c.slice(1,-1).map(m2o).join('')}</m:e></m:d>`}
  return kids(el)}
 case 'mi':{const t=el.textContent;return run(t,t.length>1||el.getAttribute('mathvariant')==='normal'?'<m:rPr><m:sty m:val="p"/></m:rPr>':'')}
 case 'mn':case 'mo':return run(el.textContent);
 case 'mtext':return run(el.textContent,'<m:rPr><m:nor/></m:rPr>');
 case 'mspace':return run(' ');
 case 'mfrac':return `<m:f><m:num>${A(0)}</m:num><m:den>${A(1)}</m:den></m:f>`;
 case 'msqrt':return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${kids(el)}</m:e></m:rad>`;
 case 'mroot':return `<m:rad><m:deg>${A(1)}</m:deg><m:e>${A(0)}</m:e></m:rad>`;
 case 'msup':return `<m:sSup><m:e>${A(0)}</m:e><m:sup>${A(1)}</m:sup></m:sSup>`;
 case 'msub':return `<m:sSub><m:e>${A(0)}</m:e><m:sub>${A(1)}</m:sub></m:sSub>`;
 case 'msubsup':return `<m:sSubSup><m:e>${A(0)}</m:e><m:sub>${A(1)}</m:sub><m:sup>${A(2)}</m:sup></m:sSubSup>`;
 case 'mover':{const o=c[1];if(o&&o.localName==='mo'&&/^[\^¯‾→˙~ˆ¨̂̄⃗]$/.test(o.textContent.trim()))return `<m:acc><m:accPr><m:chr m:val="${esc(o.textContent.trim())}"/></m:accPr><m:e>${A(0)}</m:e></m:acc>`;return `<m:limUpp><m:e>${A(0)}</m:e><m:lim>${A(1)}</m:lim></m:limUpp>`}
 case 'munder':return `<m:limLow><m:e>${A(0)}</m:e><m:lim>${A(1)}</m:lim></m:limLow>`;
 case 'munderover':return `<m:limUpp><m:e><m:limLow><m:e>${A(0)}</m:e><m:lim>${A(1)}</m:lim></m:limLow></m:e><m:lim>${A(2)}</m:lim></m:limUpp>`;
 case 'mtable':return `<m:m>${c.map(r=>`<m:mr>${[...r.children].map(d=>`<m:e>${kids(d)}</m:e>`).join('')}</m:mr>`).join('')}</m:m>`;
 default:return kids(el)}}
const wr=t=>t?`<w:r><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`:'';
function segs(s){return String(s).replace(/\\\$/g,'\u0001').split(/(\$[^$]+\$)/).map(p=>p.replace(/\u0001/g,'$'))}
const isM=p=>/^\$[^$]+\$$/.test(p);
function richXml(s){return segs(s).map(p=>{if(isM(p)){const el=latexToMathEl(p.slice(1,-1));return el?`<m:oMath>${kids(el)}</m:oMath>`:wr(p.slice(1,-1))}return wr(p)}).join('')}
function richHtml(s){return segs(s).map(p=>{if(isM(p)){try{const h=katex.renderToString(p.slice(1,-1),{output:'mathml',throwOnError:false});return(h.match(/<math[\s\S]*<\/math>/)||[esc(p)])[0]}catch(e){return esc(p)}}return esc(p)}).join('')}
/* ---------- OMML → MathML (prévia do que veio de .docx) ---------- */
function o2m(node){const ch=[...node.children].filter(x=>!/Pr$/.test(x.localName));const K=()=>ch.map(o2m).join('');
 const by=n=>{const x=ch.find(y=>y.localName===n);return x?o2m(x):'<mrow/>'};const row=s=>`<mrow>${s}</mrow>`;
 switch(node.localName){
 case 'oMath':case 'e':case 'num':case 'den':case 'sub':case 'sup':case 'deg':case 'lim':case 'fName':return K();
 case 'r':{const t=[...node.getElementsByTagName('*')].filter(n=>n.localName==='t').map(n=>n.textContent).join('');
  if(/^[\d.,]+$/.test(t))return `<mn>${esc(t)}</mn>`;return [...t].map(c=>/\p{L}/u.test(c)?`<mi>${esc(c)}</mi>`:/\d/.test(c)?`<mn>${c}</mn>`:`<mo>${esc(c)}</mo>`).join('')}
 case 'f':return `<mfrac>${row(by('num'))}${row(by('den'))}</mfrac>`;
 case 'rad':{const dh=node.querySelector&&[...node.getElementsByTagName('*')].find(x=>x.localName==='degHide');const hide=dh&&dh.getAttribute('m:val')!=='0';const deg=ch.find(y=>y.localName==='deg');return(hide||!deg||!deg.textContent.trim())?`<msqrt>${by('e')}</msqrt>`:`<mroot>${row(by('e'))}${row(by('deg'))}</mroot>`}
 case 'sSup':return `<msup>${row(by('e'))}${row(by('sup'))}</msup>`;
 case 'sSub':return `<msub>${row(by('e'))}${row(by('sub'))}</msub>`;
 case 'sSubSup':return `<msubsup>${row(by('e'))}${row(by('sub'))}${row(by('sup'))}</msubsup>`;
 case 'd':{const pr=[...node.children].find(x=>x.localName==='dPr');const g=n=>{const x=pr&&[...pr.children].find(y=>y.localName===n);return x?(x.getAttribute('m:val')??x.getAttributeNS(NM,'val')??''):null};let b=g('begChr'),e=g('endChr');if(b===null)b='(';if(e===null)e=')';return `<mrow><mo>${esc(b)}</mo>${ch.filter(x=>x.localName==='e').map(o2m).join('<mo>,</mo>')}<mo>${esc(e)}</mo></mrow>`}
 case 'm':return `<mtable>${ch.filter(x=>x.localName==='mr').map(r=>`<mtr>${[...r.children].filter(x=>x.localName==='e').map(e=>`<mtd>${o2m(e)}</mtd>`).join('')}</mtr>`).join('')}</mtable>`;
 case 'eqArr':return `<mtable>${ch.map(e=>`<mtr><mtd>${o2m(e)}</mtd></mtr>`).join('')}</mtable>`;
 case 'func':return row(K());
 case 'acc':case 'bar':return `<mover>${row(by('e'))}<mo>¯</mo></mover>`;
 case 'limLow':return `<munder>${row(by('e'))}${row(by('lim'))}</munder>`;
 case 'limUpp':return `<mover>${row(by('e'))}${row(by('lim'))}</mover>`;
 case 'nary':{const pr=[...node.children].find(x=>x.localName==='naryPr');const c0=pr&&[...pr.children].find(y=>y.localName==='chr');const sym=c0?(c0.getAttribute('m:val')||'∫'):'∫';return `<mrow><munderover><mo>${esc(sym)}</mo>${row(by('sub'))}${row(by('sup'))}</munderover>${row(by('e'))}</mrow>`}
 default:return K()}}
/* ---------- .docx: separação determinística preservando o original ---------- */
const TXT=el=>[...el.getElementsByTagName('*')].filter(n=>n.localName==='t').map(n=>n.textContent).join('');
const wch=(el,n)=>[...el.children].find(c=>c.localName===n);
const pst=p=>{const pr=wch(p,'pPr');const s=pr&&wch(pr,'pStyle');return s?s.getAttribute('w:val')||'':''};
const START=/^\s*(?:Quest[ãa]o\s*\d+|\(?\d{1,3}\s*(?:[º°o]\s*)?[\)\.\-–:])/i,ALT=/^\s*\(?([A-Ea-e])\s*[\)\.]\s*\S/,INL=/(?:^|\s)\(?([A-E])\)\s/g;
function altsOf(els){const got=new Set();for(const el of els){const t=TXT(el);if(ALT.test(t)){const m=[...(' '+t).matchAll(INL)].map(x=>x[1]);(m.length?m:[t.trim().replace(/^\(/,'')[0].toUpperCase()]).forEach(l=>got.add(l.toUpperCase()))}else{const m=[...t.matchAll(INL)].map(x=>x[1]);if(m.length>=2&&/^\(?[Aa]\)/.test(t.trim()))m.forEach(l=>got.add(l))}}return[...got].sort().join('')}
function kwTopic(t){const R=[[/\bPA\b|progress[ãa]o aritm/i,TOPICS[6]],[/progress[ãa]o geom|\bPG\b/i,TOPICS[11]],[/m[ée]dia|moda|mediana/i,TOPICS[0]],[/matriz|determinante/i,TOPICS[13]],[/combinat|arranjo|permuta/i,TOPICS[10]],[/logaritm|exponenc/i,TOPICS[9]],[/volume|prisma|cilindro|cone|pir[âa]mide|esfera/i,TOPICS[1]],[/[áa]rea|per[íi]metro|tri[âa]ngulo|c[íi]rculo|pol[íi]gono/i,TOPICS[2]],[/probabilid/i,TOPICS[16]],[/porcent|juros/i,TOPICS[14]],[/raz[ãa]o|propor|regra de tr/i,TOPICS[3]],[/fatora|produto not/i,TOPICS[12]],[/fun[çc][ãa]o/i,TOPICS[4]],[/equa[çc]|sistema/i,TOPICS[7]],[/estat|gr[áa]fico/i,TOPICS[5]]];for(const[r,n]of R)if(r.test(t))return n;return TOPICS[TOPICS.length-1]}
async function splitDocx(file){
 const z=await JSZip.loadAsync(await file.arrayBuffer());const xml=await z.file('word/document.xml').async('string');
 const d=P.parseFromString(xml,'application/xml');const body=[...d.getElementsByTagName('*')].find(n=>n.localName==='body');
 const kidsL=[...body.children].filter(c=>c.localName==='p'||c.localName==='tbl');
 const blocks=[];let cur=null,topic=null;
 for(const c of kidsL){const t=c.localName==='p'?TXT(c):'',st=c.localName==='p'?pst(c):'';
  if(st==='Heading1'){topic=t.replace(/^\d+\.\s*/,'').replace(/\s*[—-]\s*\d+\s*quest.*$/i,'').trim();cur=null;continue}
  if(c.localName==='p'&&(st==='Heading2'||START.test(t))&&t.length<400){cur={topic,els:[c],head:t};blocks.push(cur);continue}
  if(cur)cur.els.push(c)}
 return{z,xml,blocks}}
function newP(inner,ppr=''){return P.parseFromString(`<w:p xmlns:w="${NW}" xmlns:m="${NM}"><w:pPr>${ppr}</w:pPr>${inner}</w:p>`,'application/xml').documentElement}
async function miniFromDocx(src,els,extraAlts,startLetter){
 const d=P.parseFromString(src.xml,'application/xml');const body=[...d.getElementsByTagName('*')].find(n=>n.localName==='body');
 const sect=[...body.children].find(c=>c.localName==='sectPr');[...body.children].forEach(c=>{if(c!==sect)body.removeChild(c)});
 const used=new Set();
 const add=e=>{const n=d.importNode(e,true);
  [n,...n.getElementsByTagName('*')].forEach(x=>{if(x.localName==='pStyle'||x.localName==='numPr')x.parentNode&&x.parentNode.removeChild(x)});
  body.insertBefore(n,sect||null);
  [n,...n.getElementsByTagName('*')].forEach(x=>[...x.attributes].forEach(a=>{if(a.namespaceURI===NR)used.add(a.value)}))};
 els.forEach(add);
 if(extraAlts&&extraAlts.length){let L=startLetter;for(const t of extraAlts){const p=newP(wr(String.fromCharCode(65+L)+') ')+richXml(t),'<w:spacing w:after="40"/><w:ind w:left="567" w:hanging="340"/>');body.insertBefore(d.importNode(p,true),sect||null);L++}}
 const rels=P.parseFromString(await src.z.file('word/_rels/document.xml.rels').async('string'),'application/xml');const keep=new Set();
 [...rels.documentElement.children].forEach(r=>{const ty=r.getAttribute('Type').split('/').pop();if(['image','oleObject','package','chart','hyperlink','diagram'].includes(ty)){if(!used.has(r.getAttribute('Id')))rels.documentElement.removeChild(r);else if(r.getAttribute('TargetMode')!=='External')keep.add('word/'+r.getAttribute('Target'))}});
 const out=new JSZip();
 for(const n of Object.keys(src.z.files)){const f=src.z.files[n];if(f.dir)continue;
  if(n==='word/document.xml')out.file(n,S.serializeToString(d));else if(n==='word/_rels/document.xml.rels')out.file(n,S.serializeToString(rels));
  else if(/^word\/(media|embeddings)\//.test(n)){if(keep.has(n))out.file(n,await f.async('uint8array'))}}
 const u8=await out.generateAsync({type:'uint8array',compression:'DEFLATE'});return{b64:u8b64(u8),relsDoc:rels,zip:src.z}}
async function previewDocxHtml(src,els,extraAlts,startLetter){
 const rels={};(P.parseFromString(await src.z.file('word/_rels/document.xml.rels').async('string'),'application/xml')).documentElement.childNodes.forEach(r=>{if(r.getAttribute)rels[r.getAttribute('Id')]=r.getAttribute('Target')});
 const imgs={};for(const id in rels){const t=rels[id];if(/\.(png|jpe?g|gif)$/i.test(t)){const f=src.z.file('word/'+t);if(f){const ext=t.split('.').pop().toLowerCase();imgs[id]='data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+u8b64(await f.async('uint8array'))}}}
 const walk=n=>{if(n.nodeType!==1)return '';const l=n.localName;
  if(l==='r'){const rp=[...n.children].find(c=>c.localName==='rPr'),vv=rp&&[...rp.children].find(c=>c.localName==='vertAlign'),av=vv&&(vv.getAttribute('w:val')||''),inn=[...n.children].map(walk).join('');return av==='subscript'?'<sub>'+inn+'</sub>':av==='superscript'?'<sup>'+inn+'</sup>':inn}
  if(l==='t')return esc(n.textContent);if(l==='tab')return ' ';if(l==='br')return '<br>';
  if(l==='oMathPara'||l==='oMath')return l==='oMath'?`<math>${o2m(n)}</math>`:[...n.children].map(walk).join('');
  if(l==='blip'){const id=n.getAttribute('r:embed');return imgs[id]?`<img src="${imgs[id]}">`:'<em>[figura]</em>'}
  if(l==='imagedata'){const id=n.getAttribute('r:id');return imgs[id]?`<img src="${imgs[id]}">`:'<em>[equação/objeto]</em>'}
  if(/^(pPr|rPr|tblPr|trPr|tcPr)$/.test(l))return '';
  if(l==='tr')return `<tr>${[...n.children].map(walk).join('')}</tr>`;if(l==='tc')return `<td>${[...n.children].map(walk).join('')}</td>`;if(l==='tbl')return `<table>${[...n.children].map(walk).join('')}</table>`;
  return [...n.children].map(walk).join('')};
 let h=els.map(e=>e.localName==='tbl'?walk(e):`<p>${walk(e)}</p>`).join('');
 if(extraAlts)extraAlts.forEach((t,i)=>{h+=`<p style="margin-left:18px">${String.fromCharCode(65+startLetter+i)}) ${richHtml(t)}</p>`});return h}
/* ---------- chamada à IA ---------- */
async function callAI(key,model,content,system){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:16000,system,messages:[{role:'user',content}]})});
 if(!r.ok){throw new Error('API '+r.status+': '+(await r.text()).slice(0,300))}
 const j=await r.json();return j.content.filter(b=>b.type==='text').map(b=>b.text).join('')}
function fixJson(s){
 s=s.replace(/\\(?=(frac|beta|bar|binom|begin|boldsymbol|times|text|theta|tan|to|triangle|tau|right|rho|neq|nu|nabla|ne|not|ni)(?![a-z]))/g,'\\\\')
  .replace(/\\(?!["\\\/bfnrtu])/g,'\\\\');
 let o='',ins=false,i=0;
 for(;i<s.length;i++){const c=s[i];
  if(!ins){if(c==='"')ins=true;o+=c;continue}
  if(c==='\\'){const n=s[i+1];if(n==='u'&&/^[0-9a-fA-F]{4}$/.test(s.slice(i+2,i+6))){o+=s.slice(i,i+6);i+=5}else{o+=c+(n===undefined?'':n);i++}continue}
  if(c==='\n'){o+='\\n';continue}if(c==='\r'||c==='\t'){o+=c==='\t'?'\\t':'';continue}
  if(c==='"'){const rest=s.slice(i+1).match(/^\s*(.)/);const nx=rest?rest[1]:'';if(nx===','||nx==='}'||nx===']'||nx===':'||nx===''){ins=false;o+=c}else o+='\\"';continue}
  o+=c}
 if(ins)o+='"';
 o=o.replace(/,\s*([}\]])/g,'$1');
 const st=[];let q=false;for(let k=0;k<o.length;k++){const c=o[k];if(q){if(c==='\\')k++;else if(c==='"')q=false;continue}if(c==='"')q=true;else if(c==='{'||c==='[')st.push(c);else if(c==='}'||c===']')st.pop()}
 o=o.replace(/,\s*$/,'');while(st.length)o+=st.pop()==='{'?'}':']';
 return o}
function parseJ(t){const a=t.indexOf('{');if(a<0)throw new Error('A IA não devolveu JSON.');const b=t.lastIndexOf('}');let s=t.slice(a,b>a?b+1:t.length);
 try{return JSON.parse(s)}catch(e1){try{return JSON.parse(fixJson(s))}catch(e2){try{return JSON.parse(fixJson(t.slice(a)))}catch(e3){throw new Error('A resposta da IA veio com formato inválido. Tente de novo.')}}}}
const SYS='Você extrai e organiza questões de Matemática para um banco de questões de escola brasileira. Só interessam questões de Matemática; descarte as de outras disciplinas. Responda SOMENTE com JSON válido, sem comentários e sem blocos de código. Fórmulas em LaTeX entre cifrões ($...$), com barras invertidas duplicadas no JSON. Para o símbolo de moeda use \\\\$ (ex.: R\\\\$ 10,00).';
const IMGPROMPT=()=>`Nas imagens a seguir há questões de Matemática. Extraia TODAS as questões de Matemática, transcrevendo fielmente o enunciado. IGNORE e NÃO inclua questões de outras disciplinas (Física, Química, Biologia, Português, História, Geografia, Inglês etc.), mesmo que estejam na mesma prova.\nJSON: {"aviso":"vazio, ou uma frase dizendo por que não há questões de Matemática nas imagens","questoes":[{"numero":número da questão como impresso na prova (inteiro) ou null,"origem":"banca/ano se constar, senão vazio","enunciado":"texto com $latex$","alternativas":["a1","a2","a3","a4","a5"],"geradas":[índices 0-4 das alternativas que VOCÊ criou],"gabarito":"A..E ou null","conteudo":"um de: ${TOPICS.join(' | ')}","figura":{"imagem":N,"caixa":[esquerda,topo,direita,base]}|null,"revisar":"motivo ou vazio"}]}\nRegras: alternativas sem a letra; devem ser exatamente 5 — se o original tiver menos, crie as faltantes (erros típicos de aluno) e liste os índices em "geradas"; se a questão for discursiva, resolva-a, transforme em múltipla escolha com 5 alternativas e explique em "revisar"; "figura" = retângulo normalizado (0 a 1) da figura/gráfico/tabela-imagem que pertence à questão na imagem número N (1,2,...), ou null se não houver; não invente questões que não estejam nas imagens.`;
/* ---------- interface ---------- */
const css=`#iaM{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:20;display:none;overflow:auto;padding:20px 12px}
#iaM .box{display:flex;flex-direction:column;max-height:calc(100vh - 40px);background:var(--bg);color:var(--ink);max-width:1060px;margin:0 auto;border-radius:16px;border:1px solid var(--line);box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}
#iaM .hd{display:flex;align-items:center;gap:10px;padding:14px 20px;background:var(--card);border-bottom:1px solid var(--line)}#iaM .hd h2{margin:0;font-size:18px;flex:1}
#iaM .bd{padding:14px 18px;display:grid;grid-template-columns:1.35fr 1fr;gap:14px;align-items:start;overflow:auto;flex:1;min-height:0}@media(max-width:760px){#iaM .bd{grid-template-columns:1fr}}
#iaM .opt{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;align-self:stretch}#iaM .opt h3{margin:0 0 4px;font-size:15.5px}
#iaM .drop{border:2px dashed var(--line);border-radius:12px;padding:16px 12px;text-align:center;cursor:pointer;margin-top:10px;transition:.15s}#iaM .drop:hover,#iaM .drop.over{border-color:var(--pri);background:var(--priS)}
#iaM .drop .big{font-size:16px;font-weight:600;margin:4px 0}#iaM .drop .ico{font-size:24px;line-height:1}
#iaM .iar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
#iaM input[type=text],#iaM input[type=password],#iaM select,#iaM textarea{padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
#iaM textarea{width:100%;min-height:70px}#iaM .cand{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;margin:0 0 10px}#iaM .cand.dup{border-color:var(--warn)}
#iaM .warn{color:var(--warn);font-size:13px}#iaM .hint{color:var(--mut);font-size:13px}#iaM img{max-width:100%;max-height:260px}#iaM #iaLog,#iaM #iaDirLog{font-size:13.5px;color:var(--mut);white-space:pre-wrap}
#iaM details.cfg{margin-top:10px;font-size:13.5px}#iaM details.cfg summary{cursor:pointer;color:var(--pri)}
#iaM .bd.one{display:block}#iaM .bd.one .opt.wide{max-width:720px;margin:0 auto 14px}#iaM button.lk{background:none;border:0;color:var(--pri);padding:4px 0;cursor:pointer;font:inherit;text-decoration:underline}#iaM .chip{background:var(--priS,#eef2ff);border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:13px}#iaM.rev .opt{display:none}#iaM .tb{position:sticky;top:-14px;z-index:3;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}#iaM .tb .fl button{padding:5px 11px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer;font:inherit;font-size:13px}#iaM .tb .fl button.on{background:var(--pri);border-color:var(--pri);color:#fff}#iaM h3.gp{margin:14px 0 8px;font-size:15px;color:var(--pri)}#iaM .cand .nn{font-weight:700;color:var(--mut)}#iaM .cand.off{opacity:.55}#iaM .chk{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px}#iaM .ck{font-size:12px;padding:2px 8px;border-radius:999px;border:1px solid var(--line)}#iaM .ck.y{background:#e3f6ea;color:#14663a;border-color:#b7e4c7}#iaM .ck.n{background:#fff3d6;color:#8a5a00;border-color:#f3d28a}#iaM [hidden]{display:none!important}#iaM .bar{position:sticky;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:12px 20px;display:flex;gap:10px;align-items:center}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const M=document.createElement('div');M.id='iaM';M.innerHTML=`<div class="box"><div class="hd"><h2>Adicionar questões</h2><button id="iaClose">Fechar ✕</button></div>
<div class="bd one">
<div class="opt wide">
<div class="drop" id="iaDrop"><div class="ico">📄</div><div class="big">Arraste aqui ou clique para escolher</div><div class="hint">Word, PDF ou foto — pode escolher vários. Se tiver o gabarito em PDF, escolha junto.</div></div>
<input type="file" id="iaFile" accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.webp" multiple hidden>
<div id="iaSel" hidden><div id="iaChips" class="iar"></div>
<div class="iar" id="iaPgRow"><label class="hint">Só algumas páginas do PDF? <input type="text" id="iaPg" size="12" placeholder="ex.: 26-31"></label><span class="hint">(vazio = o app procura a Matemática sozinho)</span></div>
<div class="iar"><button class="p" id="iaGo">Analisar</button><button id="iaClr" type="button">Limpar</button></div></div>
<div id="iaLog" style="margin-top:8px"></div>
<div class="iar" style="margin-top:10px"><button id="iaDirBtn" class="lk">📁 Importar uma pasta inteira de Word (sem IA)</button></div><input type="file" id="iaDir" webkitdirectory multiple hidden><button id="iaDirGo" hidden>Importar pasta</button><div id="iaDirLog"></div>
<details class="cfg" id="iaCfg"><summary>⚙️ IA: chave e modelo</summary><div class="iar"><input type="password" id="iaKey" placeholder="Chave de API (sk-ant-…)" size="34"><input type="text" id="iaModel" value="claude-sonnet-5-5" size="20"><label><input type="checkbox" id="iaSaveKey" checked> lembrar neste navegador</label></div><div class="iar"><span id="cvSt" class="hint"></span></div></details>
</div>
<div id="iaRes"></div>
</div><div class="bar" id="iaAddRow" hidden><button class="p" id="iaAdd">Adicionar selecionadas ao banco</button><span id="iaAddInfo" class="hint"></span></div></div>`;
document.body.appendChild(M);
const $=s=>M.querySelector(s);let CANDS=[],TPL=null,PDFJS=null;
try{$('#iaKey').value=localStorage.getItem('bq_key')||'';$('#iaModel').value=localStorage.getItem('bq_model')||'claude-sonnet-5-5'}catch(e){}
const log=t=>{$('#iaLog').textContent=t};

/* ---------- conversor .doc: automático (serviço local iniciado com o Windows) ---------- */
let cvTimer=null;
async function cvRefresh(){const on=await convOn();const st=$('#cvSt');
 if(on){st.textContent='● Conversor .doc ativo';st.style.color='#15803d'}else{st.innerHTML='○ Conversor .doc inativo — rode <b>InstalarConversor.bat</b> uma vez';st.style.color=''}return on}
window.openIA=()=>{M.style.display='block';M.scrollTop=0;cvRefresh();clearInterval(cvTimer);cvTimer=setInterval(cvRefresh,4000)};$('#iaClose').onclick=()=>{M.style.display='none';clearInterval(cvTimer)};
function loadScript(src){return new Promise((r,j)=>{const s=document.createElement('script');s.src=src;s.onload=r;s.onerror=()=>j(new Error('falha ao carregar '+src));document.head.appendChild(s)})}
async function lerGabarito(file){if(!window.pdfjsLib){await loadScript('d/pdf.min.js')}pdfjsLib.GlobalWorkerOptions.workerSrc='d/pdf.worker.min.js';
 const doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let tx='';
 for(let i=1;i<=doc.numPages;i++){const tc=await(await doc.getPage(i)).getTextContent();tx+=' '+tc.items.map(x=>x.str).join(' ')}
 const g={};for(const m of tx.matchAll(/(?:^|[\s(])(\d{1,3})\s*[.\-–)]\s*([A-E])(?=\s|$|[,;.)])/g))if(!g[+m[1]])g[+m[1]]=m[2];return g}
function pgSel(txt,n){const t=String(txt||'').trim();if(!t)return null;const set=new Set();for(const part of t.split(/[,;\s]+/)){const m=part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)continue;const a=+m[1],b=+(m[2]||m[1]);for(let i=Math.min(a,b);i<=Math.max(a,b);i++)if(i>=1&&i<=n)set.add(i)}return set.size?[...set].sort((x,y)=>x-y):null}
async function pdfPages(file,max){if(!window.pdfjsLib){await loadScript('d/pdf.min.js')}pdfjsLib.GlobalWorkerOptions.workerSrc='d/pdf.worker.min.js';
 const doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;const out=[];let R=pgSel(($('#iaPg')||{}).value,doc.numPages);
 if(!R){try{for(let i=1;i<=doc.numPages;i++){const tc=await(await doc.getPage(i)).getTextContent();const tx=tc.items.map(x=>x.str).join(' ');if(/MATEM[ÁA]TICA\s+Quest[õo]es/.test(tx)){if(i>1){R=Array.from({length:doc.numPages-i+1},(_,k)=>i+k);log('Detectei a prova de Matemática a partir da página '+i+' — leio só essas páginas (para outras, use “Páginas do PDF”).')}break}}}catch(e){}}
 const list=(R||Array.from({length:doc.numPages},(_,k)=>k+1)).slice(0,max);
 for(const i of list){const pg=await doc.getPage(i);const vp=pg.getViewport({scale:1.6});const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;out.push(cv)}
 return{pages:out,total:doc.numPages,usadas:list}}
async function imgCanvas(file){const u=URL.createObjectURL(file);const im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=u});const sc=Math.min(1,2000/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=im.width*sc;cv.height=im.height*sc;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);return cv}
const jpeg=cv=>cv.toDataURL('image/jpeg',.85).split(',')[1];
function crop(cv,b){const[x0,y0,x1,y1]=b.map(Number);if(!(x1>x0&&y1>y0))return null;const m=.01;const X0=Math.max(0,x0-m)*cv.width,Y0=Math.max(0,y0-m)*cv.height,X1=Math.min(1,x1+m)*cv.width,Y1=Math.min(1,y1+m)*cv.height;const w=X1-X0,h=Y1-Y0;if(w<20||h<20)return null;const sc=Math.min(1,900/w);const c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;c.getContext('2d').drawImage(cv,X0,Y0,w,h,0,0,c.width,c.height);return c.toDataURL('image/png')}
let DI={pag:0,av:[]};
async function fromImages(key,model,canvases,fname){const res=[];DI.pag+=canvases.length;
 for(let i=0;i<canvases.length;i+=3){const grp=canvases.slice(i,i+3);log(`Lendo ${fname}: páginas ${i+1}–${i+grp.length} de ${canvases.length}…`);
  const content=[];grp.forEach((cv,k)=>{content.push({type:'text',text:'Imagem '+(k+1)+':'});content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:jpeg(cv)}})});content.push({type:'text',text:IMGPROMPT()});
  let j;for(let tent=0;;tent++){try{j=parseJ(await callAI(key,model,content,SYS));break}catch(e){if(tent>=1||!/formato inv/.test(e.message))throw e;log('A IA respondeu fora do formato; tentando de novo…')}}
  if(j.aviso&&String(j.aviso).trim())DI.av.push('p.'+(i+1)+'–'+(i+grp.length)+': '+String(j.aviso).trim());
  for(const q of j.questoes||[]){let fig=null;if(q.figura&&q.figura.caixa&&grp[(q.figura.imagem||1)-1])fig=crop(grp[(q.figura.imagem||1)-1],q.figura.caixa);
   const alts=(q.alternativas||[]).slice(0,5);while(alts.length<5)alts.push('');
   res.push({src:'ai',file:fname,stem:q.enunciado||'',alts,gen:q.geradas||[],topic:TOPICS.includes(q.conteudo)?q.conteudo:TOPICS[TOPICS.length-1],num:parseInt(q.numero)||null,origin:q.origem||'',gab:/^[A-E]$/.test(q.gabarito||'')?q.gabarito:null,fig,note:q.revisar||'',inc:true})}}
 return res}
let DG={b:0,curto:0,nm:0,inc:0};
function blocksFrom(src,fname){const res=[];
 for(const b of src.blocks){DG.b++;let els=b.els,gab=null;
  for(let k=1;k<els.length;k++){if(/^(Resposta|Resolu[çc][ãa]o|Gabarito)\b/i.test(TXT(els[k]).trim())){const tail=els.slice(k,k+3).map(TXT).join(' ');const m=tail.match(/\[([A-E])\]|Resposta\s*:?\s*([A-E])\b/);if(m)gab=m[1]||m[2];els=els.slice(0,k);break}}
  els=els.filter((e,i)=>!(e.localName==='p'&&/^\s*Conte[úu]do:/.test(TXT(e))));
  const text=els.map(TXT).join(' ').replace(/\s+/g,' ').trim();if(text.length<30){DG.curto++;continue}
  if(window.nmScore&&window.nmScore(text)>=3){window.__nmSkip=(window.__nmSkip||0)+1;DG.nm++;continue}
  const letters=altsOf(els);const c={src:'docx',file:fname.replace(/\.docx$/i,''),els,srcz:src,text,nalt:letters.length,topic:b.topic?kwTopic(b.topic):kwTopic(text+' '+fname),origin:'',gab,inc:true,extra:[],gen:[],note:''};
  res.push(c)}
 return res}
async function fromDocx(key,model,file){DG={b:0,curto:0,nm:0,inc:0};const src=await splitDocx(file);const res=blocksFrom(src,file.name);const need=res.filter(c=>c.nalt<5);
 for(let i=0;i<need.length;i+=8){const grp=need.slice(i,i+8);log(`Completando alternativas (${i+1}–${i+grp.length} de ${need.length})…`);
  const items=grp.map((c,k)=>({i:k,texto:c.text,alternativas_existentes:c.nalt}));
  const p=`Cada item é uma questão de Matemática extraída de um documento (equações podem aparecer como texto desordenado ou faltar). "alternativas_existentes" é quantas alternativas (A, B, …) o item já tem no texto.\nResponda JSON: {"itens":[{"i":0,"novas":["texto da próxima alternativa",...],"gabarito":"A..E ou null","conteudo":"um de: ${TOPICS.join(' | ')}","revisar":"motivo ou vazio"}]}\n"novas" deve conter as alternativas que faltam para chegar a exatamente 5, na ordem (as seguintes às existentes; se a questão for discursiva e existentes=0, resolva-a e crie as 5 alternativas com UMA correta). Alternativas sem a letra, fórmulas em $latex$. Itens:\n${JSON.stringify(items)}`;
  try{const j=parseJ(await callAI(key,model,[{type:'text',text:p}],SYS));for(const it of j.itens||[]){const c=grp[it.i];if(!c)continue;c.extra=(it.novas||[]).slice(0,5-c.nalt);c.gen=c.extra.map((_,x)=>c.nalt+x);if(it.gabarito&&/^[A-E]$/.test(it.gabarito)&&!c.gab)c.gab=it.gabarito;if(TOPICS.includes(it.conteudo))c.topic=it.conteudo;c.note=it.revisar||''}}catch(e){grp.forEach(c=>c.note='Falha da IA: '+e.message)}}
 res.forEach(c=>{if(c.nalt+(c.extra||[]).length<5){DG.inc++;c.inc=false;c.note=(c.note?c.note+' · ':'')+'Alternativas incompletas ('+(c.nalt+(c.extra||[]).length)+' de 5): complete antes de incluir.'}});return res}
function aiText(c){return(c.stem+' '+c.alts.join(' ')).replace(/\$/g,'')}
function markDups(){const pool=window.QINDEX.slice();for(const c of CANDS){const t=c.src==='ai'?aiText(c):c.text;const d=findDup(t,pool);c.dup=d;if(d)c.inc=false}
 // repetição dentro do próprio envio
 const seen=[];for(const c of CANDS){const t=c.src==='ai'?aiText(c):c.text;const w=wordList(t);const hit=seen.find(s=>sim(w,s.w)>=.8);if(hit){c.dup=c.dup||{id:'(outra questão deste envio)',s:sim(w,hit.w)};c.inc=false}else seen.push({w})}}
function chk(c){const full=c.src==='ai'?(c.alts||[]).length>=5&&(c.alts||[]).slice(0,5).every(a=>String(a||'').trim()):(c.nalt+(c.extra||[]).length)>=5;
 const it=[[!c.dup,c.dup?'Possível repetida':'Nova no banco'],[full,full?'5 alternativas':'Alternativas incompletas'],[!!c.gab,c.gab?'Gabarito '+c.gab:'Sem gabarito'],[!(c.gen&&c.gen.length),(c.gen&&c.gen.length)?'IA criou alternativas':'Alternativas originais'],[!c.note,c.note?'Aviso da IA':'Sem avisos']];
 return{ok:it.every(x=>x[0]),it}}
function reChk(){let ok=0,att=0,dup=0;M.querySelectorAll('#iaRes .cand').forEach(d=>{const c=d._c;if(!c)return;const r=chk(c);d.dataset.k=c.dup?'dup':(r.ok?'ok':'att');
  const ck=d.querySelector('.chk');if(ck)ck.innerHTML=r.it.map(x=>`<span class="ck ${x[0]?'y':'n'}">${x[0]?'✓':'⚠'} ${esc(x[1])}</span>`).join('');
  if(c.dup)dup++;else if(r.ok)ok++;else att++});
 const b=M.querySelectorAll('#iaTb .fl button');if(b.length){const T={all:'Todas ('+CANDS.length+')',ok:'✅ Prontas ('+ok+')',att:'⚠ Atenção ('+att+')',dup:'Repetidas ('+dup+')'};b.forEach(x=>x.textContent=T[x.dataset.f])}
 const sm=M.querySelector('#iaSum');if(sm)sm.innerHTML='<b>'+ok+'</b> pronta(s) para incluir · <b>'+att+'</b> precisa(m) de conferência · <b>'+dup+'</b> repetida(s)';applyFilt()}
let FILT='all',GRP=false;
function renderCands(){const R=$('#iaRes');R.innerHTML='';M.classList.toggle('rev',CANDS.length>0);
 const ord=CANDS.map((c,i)=>i);if(GRP)ord.sort((a,b)=>String(CANDS[a].topic).localeCompare(String(CANDS[b].topic),'pt')||a-b);let lastT=null;
 ord.forEach(idx=>{const c=CANDS[idx];if(GRP&&c.topic!==lastT){lastT=c.topic;R.insertAdjacentHTML('beforeend','<h3 class="gp">'+esc(c.topic)+'</h3>')}const d=document.createElement('div');d.className='cand'+(c.dup?' dup':'')+(c.inc?'':' off');d._c=c;d.dataset.k=c.dup?'dup':'new';d.dataset.g=c.gab?'1':'0';
  const prev=document.createElement('div');prev.className='body';
  d.innerHTML=`<div class="iar"><span class="nn">${c.num?'Q'+c.num:'#'+(idx+1)}</span><label><input type="checkbox" class="ci" ${c.inc?'checked':''}> Incluir</label><select class="ct">${[...new Set([...(window.allTopics?window.allTopics():TOPICS),c.topic])].map(t=>`<option${t===c.topic?' selected':''}>${esc(t)}</option>`).join('')}</select><span class="hint">${esc(c.file)}${c.origin?' · '+esc(c.origin):''}</span><label class="hint">Gabarito <select class="cg"><option value="">—</option>${'ABCDE'.split('').map(l=>`<option${c.gab===l?' selected':''}>${l}</option>`).join('')}</select></label></div>`+
   (c.dup?`<div class="warn">Possível repetição: parecida com ${esc(c.dup.id)} (${Math.round(c.dup.s*100)}% de semelhança). Vem desmarcada; marque “Incluir” para adicionar mesmo assim.</div>`:'')+(c.note?`<div class="warn">IA: ${esc(c.note)}</div>`:'')+(c.gen&&c.gen.length?`<div class="warn">Alternativas criadas pela IA: ${c.gen.map(i=>String.fromCharCode(65+i)).join(', ')} — revise.</div>`:'');
  d.appendChild(prev);
  if(c.src==='ai'){const ta=document.createElement('textarea');ta.value=c.stem;const ta2=document.createElement('textarea');ta2.value=c.alts.join('\n');ta2.style.minHeight='100px';
   d.insertAdjacentHTML('beforeend','<div class="hint">Enunciado (fórmulas em $LaTeX$):</div>');d.appendChild(ta);d.insertAdjacentHTML('beforeend','<div class="hint">5 alternativas, uma por linha (sem a letra):</div>');d.appendChild(ta2);
   if(c.fig){d.insertAdjacentHTML('beforeend',`<label class="hint"><input type="checkbox" class="cf" checked> Incluir a figura recortada</label><div><img src="${c.fig}"></div>`)}
   const upd=()=>{c.stem=ta.value;c.alts=ta2.value.split('\n').slice(0,5);while(c.alts.length<5)c.alts.push('');prev.innerHTML=`<p>${richHtml(c.stem).replace(/\n/g,'<br>')}</p>`+c.alts.map((a,i)=>`<p style="margin-left:18px">${'ABCDE'[i]}) ${richHtml(a)}</p>`).join('')};ta.oninput=ta2.oninput=upd;upd();
   const cf=d.querySelector('.cf');if(cf)cf.onchange=()=>{c.noFig=!cf.checked}}
  else{prev.innerHTML='<em class="hint">carregando prévia…</em>';previewDocxHtml(c.srcz,c.els,c.extra,c.nalt).then(h=>{prev.innerHTML=h;c.html=h});
   if(c.extra&&c.extra.length){d.insertAdjacentHTML('beforeend','<div class="hint">Alternativas a acrescentar (uma por linha, sem a letra):</div>');const ta=document.createElement('textarea');ta.value=c.extra.join('\n');ta.oninput=()=>{c.extra=ta.value.split('\n').filter(x=>x.trim());previewDocxHtml(c.srcz,c.els,c.extra,c.nalt).then(h=>{prev.innerHTML=h;c.html=h})};d.appendChild(ta)}}
  d.querySelector('.ci').onchange=e=>{c.inc=e.target.checked;d.classList.toggle('off',!c.inc);updInfo()};d.querySelector('.ct').onchange=e=>{c.topic=e.target.value;if(GRP)renderCands()};d.querySelector('.cg').onchange=e=>{c.gab=e.target.value||null;d.dataset.g=c.gab?'1':'0';reChk()};d.insertBefore(Object.assign(document.createElement('div'),{className:'chk'}),d.children[1]);d.addEventListener('input',()=>setTimeout(reChk,0));R.appendChild(d)});
 if(CANDS.length)R.insertBefore(toolbar(),R.firstChild);reChk();
 $('#iaAddRow').hidden=!CANDS.length;updInfo()}
function updInfo(){const n=CANDS.filter(c=>c.inc).length;$('#iaAddInfo').textContent=CANDS.length+' questões encontradas · '+CANDS.filter(c=>c.dup).length+' possíveis repetidas · '+n+' marcada(s)';$('#iaAdd').textContent='Adicionar '+n+' selecionada'+(n===1?'':'s')+' ao banco';const t=M.querySelector('#iaTbN');if(t)t.textContent=n+' marcada(s)'}
function applyFilt(){M.querySelectorAll('#iaRes .cand').forEach(d=>{const k=d.dataset.k,g=d.dataset.g;d.hidden=!(FILT==='all'||FILT===k)});M.querySelectorAll('#iaTb .fl button').forEach(b=>b.classList.toggle('on',b.dataset.f===FILT))}
function toolbar(){const tb=document.createElement('div');tb.className='tb';tb.id='iaTb';const nd=CANDS.filter(c=>c.dup).length,ng=CANDS.filter(c=>!c.gab).length;
 tb.innerHTML=`<div id="iaSum" style="flex-basis:100%"></div><span class="fl"><button data-f="all">Todas</button> <button data-f="ok">✅ Prontas</button> <button data-f="att">⚠ Atenção</button> <button data-f="dup">Repetidas</button></span><span class="sp" style="flex:1"></span><b id="iaTbN"></b>
 <button id="tbOk" class="p">✔ Marcar só as prontas</button><button id="tbAll">Marcar visíveis</button><button id="tbNone">Desmarcar visíveis</button><label class="hint"><input type="checkbox" id="tbGrp" ${GRP?'checked':''}> Agrupar por conteúdo</label>
 <select id="tbT">${(window.allTopics?window.allTopics():TOPICS).map(t=>`<option>${esc(t)}</option>`).join('')}</select><button id="tbSet">Definir conteúdo das marcadas</button><button id="tbNew">＋ Outros arquivos</button>`;
 tb.querySelectorAll('.fl button').forEach(b=>b.onclick=()=>{FILT=b.dataset.f;applyFilt()});
 const vis=()=>[...M.querySelectorAll('#iaRes .cand')].filter(d=>!d.hidden);
 tb.querySelector('#tbAll').onclick=()=>{vis().forEach(d=>{const i=[...M.querySelectorAll('#iaRes .cand')].indexOf(d);d.querySelector('.ci').checked=true;d.querySelector('.ci').onchange({target:{checked:true}})})};
 tb.querySelector('#tbOk').onclick=()=>{M.querySelectorAll('#iaRes .cand').forEach(d=>{const c=d._c;const v=chk(c).ok&&!c.dup;d.querySelector('.ci').checked=v;d.querySelector('.ci').onchange({target:{checked:v}})})};
 tb.querySelector('#tbNone').onclick=()=>{vis().forEach(d=>{d.querySelector('.ci').checked=false;d.querySelector('.ci').onchange({target:{checked:false}})})};
 tb.querySelector('#tbGrp').onchange=e=>{GRP=e.target.checked;renderCands()};
 tb.querySelector('#tbSet').onclick=()=>{const t=tb.querySelector('#tbT').value;CANDS.filter(c=>c.inc).forEach(c=>c.topic=t);renderCands()};
 tb.querySelector('#tbNew').onclick=()=>{if(CANDS.some(c=>c.inc)&&!confirm('Descartar esta lista e enviar outros arquivos?'))return;CANDS=[];$('#iaRes').innerHTML='';$('#iaAddRow').hidden=true;M.classList.remove('rev');log('')};
 return tb}

$('#iaGo').onclick=async()=>{const key=$('#iaKey').value.trim(),model=$('#iaModel').value.trim();let files=[...$('#iaFile').files];const gabF=files.filter(f=>/gabarito/i.test(f.name)&&/\.pdf$/i.test(f.name));files=files.filter(f=>!gabF.includes(f));
 if(!key){$('#iaCfg').open=true;log('Informe a chave de API em “IA: chave e modelo” (abaixo) e clique em Analisar.');return}if(!files.length){log(gabF.length?'Escolha também o arquivo da prova (o gabarito sozinho não traz questões).':'Escolha ao menos um arquivo.');return}
 try{if(key)localStorage.setItem('bq_key',key);localStorage.setItem('bq_model',model)}catch(e){}
 CANDS=[];DI={pag:0,av:[]};$('#iaRes').innerHTML='';$('#iaGo').disabled=true;
 try{for(const f of files){const ext=f.name.split('.').pop().toLowerCase();
   if(ext==='docx')CANDS.push(...await fromDocx(key,model,f));
   else if(ext==='pdf'){const{pages,total}=await pdfPages(f,24);if(total>pages.length&&pages.length>=24)log('O PDF tem '+total+' páginas; leio '+pages.length+' por vez (use “Páginas do PDF” para escolher outras).');CANDS.push(...await fromImages(key,model,pages,f.name))}
   else if(/^(png|jpe?g|webp)$/.test(ext))CANDS.push(...await fromImages(key,model,[await imgCanvas(f)],f.name));
   else if(ext==='doc'){if(await convOn()){try{CANDS.push(...await fromDocx(key,model,await convDoc(f)))}catch(e){log(f.name+': erro na conversão — '+e.message)}}else log(f.name+': .doc antigo — rode InstalarConversor.bat (uma vez) e analise de novo. (Dica: salvar o arquivo como .docx também resolve.)')}
   else log(f.name+': formato não suportado.')}
  let GO={};for(const f of gabF){try{Object.assign(GO,await lerGabarito(f))}catch(e){}}let nGO=0;if(Object.keys(GO).length)CANDS.forEach(c=>{if(c.num&&GO[c.num]){c.gab=GO[c.num];nGO++}});
  markDups();CANDS.forEach(c=>{if(!chk(c).ok)c.inc=false});renderCands();log(CANDS.length?'Análise concluída: '+CANDS.length+' questão(ões). Revise e adicione.'+(gabF.length?(nGO?' Gabarito oficial aplicado a '+nGO+' questão(ões).':' (não consegui casar o gabarito oficial com as questões)'):'')+(DG.inc?' ('+DG.inc+' com alternativas incompletas, desmarcadas)':''):'Nenhuma questão encontrada. Blocos lidos no arquivo: '+DG.b+' · descartados por texto muito curto: '+DG.curto+' · por não parecerem de Matemática: '+DG.nm+'. '+(DI.pag?' Páginas enviadas à IA: '+DI.pag+'.'+(DI.av.length?' A IA disse: '+DI.av.join(' | '):' A IA não encontrou questões nelas — se a questão está em outras páginas, informe o intervalo em “Páginas do PDF” e clique em “Analisar de novo”.'):' Se o arquivo tem questões, me avise o nome dele para eu ajustar a leitura.'))}catch(e){log('Erro: '+e.message)}finally{$('#iaGo').disabled=false}};
async function tplMini(){if(TPL)return TPL;const x=window.QINDEX.find(q=>q.c!==undefined&&q.c!=='x');await loadChunk(x.c);TPL=QC[x.c][x.id].m;return TPL}
window.getTemplate=()=>tplMini();
async function buildAiMini(c){const z=await JSZip.loadAsync(b64u8(await tplMini()));let x=await z.file('word/document.xml').async('string');
 const stem=c.stem.split('\n').filter(s=>s.trim());let body=stem.map((s,i)=>`<w:p><w:pPr><w:spacing w:after="120"/><w:jc w:val="both"/></w:pPr>${i===0&&c.origin?wr('('+c.origin+') '):''}${richXml(s)}</w:p>`).join('');
 let rels=await z.file('word/_rels/document.xml.rels').async('string');rels=rels.replace(/<Relationship [^>]*\/(image|oleObject)"[^>]*\/>/g,'');
 Object.keys(z.files).forEach(n=>{if(/^word\/(media|embeddings)\//.test(n))z.remove(n)});
 if(c.fig&&!c.noFig){const bin=b64u8(c.fig.split(',')[1]);const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=c.fig});const w=Math.min(4200000,im.width*9525*0.75),h=w*im.height/im.width;
  z.file('word/media/fig1.png',bin);rels=rels.replace('</Relationships>','<Relationship Id="rIdFig1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig1.png"/></Relationships>');
  body+=`<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${Math.round(w)}" cy="${Math.round(h)}"/><wp:docPr id="1" name="Figura"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="fig1.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="${NR}" r:embed="rIdFig1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(w)}" cy="${Math.round(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`}
 body+=c.alts.map((a,i)=>`<w:p><w:pPr><w:spacing w:after="40"/><w:ind w:left="567" w:hanging="340"/></w:pPr>${wr('ABCDE'[i]+') ')}${richXml(a)}</w:p>`).join('');
 const bs=x.indexOf('<w:body>')+8;let se=x.lastIndexOf('<w:sectPr');if(se<bs)se=x.lastIndexOf('</w:body>');
 let tail=x.slice(se).replace(/<w:(header|footer)Reference[^>]*\/>/g,'');x=x.slice(0,bs)+body+tail;
 z.file('word/document.xml',x);z.file('word/_rels/document.xml.rels',rels);
 let ct=await z.file('[Content_Types].xml').async('string');if(!/Extension="png"/i.test(ct))ct=ct.replace('<Default ','<Default Extension="png" ContentType="image/png"/><Default ');z.file('[Content_Types].xml',ct);
 return u8b64(await z.generateAsync({type:'uint8array',compression:'DEFLATE'}))}
$('#iaAdd').onclick=async()=>{const sel=CANDS.filter(c=>c.inc);if(!sel.length){$('#iaAddInfo').textContent='Nenhuma questão marcada.';return}
 $('#iaAdd').disabled=true;let n=0;const pool=window.QINDEX;
 for(const c of sel){try{let m,h,x;
   if(c.src==='ai'){m=await buildAiMini(c);h=`<p>${(c.origin?'<b>('+esc(c.origin)+')</b> ':'')+richHtml(c.stem).replace(/\n/g,'<br>')}</p>`+(c.fig&&!c.noFig?`<p><img src="${c.fig}"></p>`:'')+c.alts.map((a,i)=>`<p style="margin-left:18px">${'ABCDE'[i]}) ${richHtml(a)}</p>`).join('');x=aiText(c)}
   else{const r=await miniFromDocx(c.srcz,c.els,c.extra,c.nalt);m=r.b64;h=null;x=c.text+' '+(c.extra||[]).join(' ')}
   x=x.replace(/\s+/g,' ').trim().slice(0,260);
   if(findDup(x,pool)&&!c.dup){c.dup=findDup(x,pool)}
   const id='x'+Date.now().toString(36)+(n++).toString(36);const rec={id,t:c.topic,o:c.origin||'',f:c.file+' (IA)',x,g:c.gab,e:!!(c.gen&&c.gen.length),h:c.src==='ai'?h:null,m,added:new Date().toLocaleDateString('pt-BR')};
   await dbPutMany([rec]);addToIndex(rec)}catch(e){$('#iaAddInfo').textContent='Erro ao adicionar: '+e.message}}
 $('#iaAdd').disabled=false;CANDS=CANDS.filter(c=>!c.inc);renderCands();if(window.refreshBank)window.refreshBank();$('#iaAddInfo').textContent=n+' questões adicionadas ao banco.'};

async function previewMini(b64){const z=await JSZip.loadAsync(b64u8(b64));const d=P.parseFromString(await z.file('word/document.xml').async('string'),'application/xml');const body=[...d.getElementsByTagName('*')].find(n=>n.localName==='body');return previewDocxHtml({z},[...body.children].filter(c=>c.localName!=='sectPr'),null,0)}
/* ---------- conversor .doc -> .docx via ajudante local (LigarConversor.bat) ---------- */
const CONV='http://localhost:8765';
async function convOn(){try{const r=await fetch(CONV+'/ping',{cache:'no-store'});return r.ok}catch(e){return false}}
async function convDoc(f){const r=await fetch(CONV+'/convert',{method:'POST',body:await f.arrayBuffer()});if(!r.ok)throw new Error(await r.text());
 const out=new File([await r.blob()],f.name.replace(/\.doc$/i,'.docx'),{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 try{Object.defineProperty(out,'webkitRelativePath',{value:(f.webkitRelativePath||f.name).replace(/\.doc$/i,'.docx')})}catch(e){}return out}
/* ---------- importar pasta inteira (sem IA, só .docx) ---------- */
M.querySelector('#iaDirGo').onclick=async()=>{const all=[...M.querySelector('#iaDir').files];const L=M.querySelector('#iaDirLog');
 const docx=all.filter(f=>/\.docx$/i.test(f.name)&&!f.name.startsWith('~$')),docL=all.filter(f=>/\.doc$/i.test(f.name)&&!f.name.startsWith('~$')),docs=docL.length;let convErr=0,convOk=0,semConv=false;
 M.querySelector('#iaDirGo').disabled=true;
 if(docs){if(await convOn()){const have=new Set(docx.map(f=>(f.webkitRelativePath||f.name).toLowerCase()));
   for(const f of docL){const rel=(f.webkitRelativePath||f.name).replace(/\.doc$/i,'.docx');if(have.has(rel.toLowerCase()))continue;
    L.textContent=`Convertendo .doc ${convOk+convErr+1}/${docs}: ${f.name}`;await new Promise(r=>setTimeout(r,0));
    try{docx.push(await convDoc(f));convOk++}catch(e){convErr++}}}else semConv=true}
 if(!docx.length){L.textContent='Nenhum .docx encontrado'+(docs?' ('+docs+' arquivos .doc: rode InstalarConversor.bat uma vez (pasta do sistema) e escolha a pasta de novo).':'.');M.querySelector('#iaDirGo').disabled=false;return}
 const st={files:0,found:0,added:0,dup:0,incompletas:0,erros:0};let buf=[];const pool=window.QINDEX;ensureIndexed();
 
 window.__nmSkip=0;
 for(const f of docx){st.files++;
  if(st.files%5===0){L.textContent=`Lendo ${st.files}/${docx.length}: ${f.name}\nQuestões novas: ${st.added} · repetidas ignoradas: ${st.dup} · sem 5 alternativas: ${st.incompletas}`;await new Promise(r=>setTimeout(r,0))}
  try{const src=await splitDocx(f);const rel=(f.webkitRelativePath||f.name).replace(/\.docx$/i,'');const cs=blocksFrom(src,rel);
   for(const c of cs){st.found++;if(c.nalt<5){st.incompletas++;continue}
    const x=c.text.replace(/\s+/g,' ').trim().slice(0,260);const d=findDup(x,pool);if(d){st.dup++;continue}
    const r=await miniFromDocx(c.srcz,c.els,[],c.nalt);
    const rec={id:'x'+Date.now().toString(36)+(st.added).toString(36)+Math.random().toString(36).slice(2,5),t:c.topic,o:'',f:c.file,x,g:c.gab,e:false,h:null,m:r.b64,added:new Date().toLocaleDateString('pt-BR')};
    // registra já no índice em memória para detectar repetição dentro da própria importação
    addToIndex(rec);indexQ(window.QINDEX[window.QINDEX.length-1]);buf.push(rec);st.added++;
    if(buf.length>=100){const keep=buf;buf=[];await dbPutMany(keep)}}
  }catch(e){st.erros++}}
 if(buf.length){await dbPutMany(buf);buf=[]}
 L.textContent=`Concluído: ${window.__nmSkip||0} questões de outras disciplinas ignoradas · ${st.files} arquivos .docx lidos · ${st.added} questões novas adicionadas · ${st.dup} repetidas ignoradas · ${st.incompletas} sem 5 alternativas (use “Adicionar com IA” para completá-las)`+(convOk?` · ${convOk} arquivos .doc convertidos automaticamente`:'')+(convErr?` · ${convErr} .doc não puderam ser convertidos`:'')+(semConv?` · ${docs} arquivos .doc não lidos: rode InstalarConversor.bat (uma vez) e escolha a pasta de novo`:'')+(st.erros?` · ${st.erros} arquivos com erro`:'');
 M.querySelector('#iaDirGo').disabled=false;if(window.refreshBank)window.refreshBank()};
/* ---------- atalhos de uso: clicar/arrastar para analisar ---------- */
$('#iaDrop').onclick=()=>$('#iaFile').click();
function showSel(){const fs=[...$('#iaFile').files];const box=$('#iaSel');if(!fs.length){box.hidden=true;return}
 $('#iaChips').innerHTML=fs.map(f=>`<span class="chip">${/gabarito/i.test(f.name)&&/\.pdf$/i.test(f.name)?'✅ gabarito: ':'📄 '}${esc(f.name.length>38?f.name.slice(0,35)+'…':f.name)}</span>`).join('');
 $('#iaPgRow').hidden=!fs.some(f=>/\.pdf$/i.test(f.name)&&!/gabarito/i.test(f.name));
 const n=fs.filter(f=>!(/gabarito/i.test(f.name)&&/\.pdf$/i.test(f.name))).length;$('#iaGo').textContent='Analisar '+(n===1?'o arquivo':n+' arquivos');box.hidden=false;log('')}
$('#iaClr').onclick=()=>{$('#iaFile').value='';$('#iaPg').value='';showSel();log('')};
$('#iaFile').onchange=showSel;
const dz=$('#iaDrop');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('over')}));['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,()=>dz.classList.remove('over')));
function takeFiles(fl){const dt=new DataTransfer();[...fl].forEach(f=>dt.items.add(f));$('#iaFile').files=dt.files;$('#iaFile').onchange()}
dz.addEventListener('drop',e=>{e.preventDefault();takeFiles(e.dataTransfer.files)});
window.addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files'))e.preventDefault()});
window.addEventListener('drop',e=>{if(M.contains(e.target))return;if(e.dataTransfer&&e.dataTransfer.files.length){e.preventDefault();window.openIA();takeFiles(e.dataTransfer.files)}});
$('#iaDirBtn').onclick=()=>$('#iaDir').click();
$('#iaDir').onchange=()=>{if($('#iaDir').files.length)$('#iaDirGo').click()};
M.addEventListener('mousedown',e=>{if(e.target===M)M.style.display='none'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M.style.display==='block')M.style.display='none'});
window.IAapi={callAI,parseJ,fromImages,buildAiMini,dbPutMany,addToIndex,richHtml,aiText};
})();
