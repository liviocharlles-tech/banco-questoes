/* Exportação para Word: nome do arquivo, cabeçalho da escola (editável / trocável), 2 colunas, numeração "1º)" e alternativas "a)" */
(function(){
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',M='http://schemas.openxmlformats.org/officeDocument/2006/math',RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const P=new DOMParser(),S=new XMLSerializer();
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const u8b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF={school:'ESCOLA PAROQUIAL NOSSA SENHORA DE FÁTIMA',serie:'2º ANO – MÉDIO',prof:'LÍVIO CHARLLES',t1:'AVALIAÇÃO DE MATEMÁTICA',t2:'',start:1,cols:2,used:true,sel:'padrao',tipo:'ficha',pag:true,vers:1,resp:false};
const CFG_KEY='bq_exp',HDR_KEY='bq_hdrs';
function loadCfg(){try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(CFG_KEY)||'{}'))}catch(e){return Object.assign({},DEF)}}
function saveCfg(c){try{localStorage.setItem(CFG_KEY,JSON.stringify(c))}catch(e){}}
function loadHdrs(){try{return JSON.parse(localStorage.getItem(HDR_KEY)||'[]')}catch(e){return[]}}
function saveHdrs(l){try{localStorage.setItem(HDR_KEY,JSON.stringify(l));return true}catch(e){return false}}

/* ---------- modelo (pacote docx só com cabeçalho/rodapé/estilos) ---------- */
const KEEP_REL=/\/(header|footer|styles|numbering|settings|webSettings|fontTable|theme|footnotes|endnotes)$/;
async function toTemplate(zip){
 const dx=P.parseFromString(await zip.file('word/document.xml').async('string'),'application/xml');
 const body=dx.getElementsByTagNameNS(W,'body')[0];
 const sps=[...body.getElementsByTagNameNS(W,'sectPr')];
 let sp=sps.find(s=>[...s.children].some(e=>/^(header|footer)Reference$/.test(e.localName)))||sps[sps.length-1];
 const sect1=sp?S.serializeToString(sp):'';
 [...body.childNodes].forEach(c=>body.removeChild(c));
 zip.file('word/document.xml',S.serializeToString(dx));
 const rx=P.parseFromString(await zip.file('word/_rels/document.xml.rels').async('string'),'application/xml');
 const keep=new Set(['word/document.xml','word/_rels/document.xml.rels','[Content_Types].xml','_rels/.rels']);
 for(const r of [...rx.documentElement.children]){
  if(!KEEP_REL.test(r.getAttribute('Type'))||r.getAttribute('TargetMode')==='External'){rx.documentElement.removeChild(r);continue}
  const t='word/'+r.getAttribute('Target').replace(/^\.?\//,'');keep.add(t);
  const rp=t.replace(/([^/]+)$/,'_rels/$1.rels');const rf=zip.file(rp);
  if(rf){keep.add(rp);const sx=P.parseFromString(await rf.async('string'),'application/xml');
   for(const q of [...sx.documentElement.children]){if(q.getAttribute('TargetMode')==='External')continue;
    const base=t.split('/').slice(0,-1).join('/');const tg=q.getAttribute('Target');
    const parts=(tg.startsWith('/')?tg.slice(1):base+'/'+tg).split('/');const out=[];for(const p of parts){if(p==='..')out.pop();else if(p!=='.')out.push(p)}keep.add(out.join('/'))}}}
 zip.file('word/_rels/document.xml.rels',S.serializeToString(rx));
 const root=await zip.file('_rels/.rels').async('string');
 for(const n of Object.keys(zip.files)){if(zip.files[n].dir)continue;if(!keep.has(n)&&!/^docProps\//.test(n))zip.remove(n)}
 const ct=P.parseFromString(await zip.file('[Content_Types].xml').async('string'),'application/xml');
 for(const e of [...ct.documentElement.children]){if(e.localName==='Override'&&!zip.file(e.getAttribute('PartName').slice(1)))ct.documentElement.removeChild(e)}
 zip.file('[Content_Types].xml',S.serializeToString(ct));
 return{sect1}}
async function loadTpl(sel){
 let zip,builtin=false;
 if(sel==='padrao'||sel==='nenhum'){zip=await JSZip.loadAsync(b64(window.MODELO_B64),{createFolders:false});builtin=true}
 else{const h=loadHdrs().find(x=>x.id===sel);if(!h){zip=await JSZip.loadAsync(b64(window.MODELO_B64),{createFolders:false});builtin=true;sel='padrao'}else{zip=await JSZip.loadAsync(b64(h.pkg),{createFolders:false});}}
 let sect1;
 if(builtin||!zip.file('bq_sect.txt')){const r=await toTemplate(zip);sect1=r.sect1;if(!builtin)zip.file('bq_sect.txt',sect1)}
 else sect1=await zip.file('bq_sect.txt').async('string');
 zip.remove('bq_sect.txt');
 return{zip,sect1,builtin,noHdr:sel==='nenhum'}}
async function importHeader(file){
 const z=await JSZip.loadAsync(await file.arrayBuffer());
 if(!z.file('word/document.xml'))throw new Error('Arquivo não é um .docx válido.');
 const r=await toTemplate(z);z.file('bq_sect.txt',r.sect1);
 const u=await z.generateAsync({type:'uint8array',compression:'DEFLATE'});
 if(u.length>2.5e6)throw new Error('O cabeçalho desse arquivo é muito grande.');
 return{pkg:u8b64(u),sect1:r.sect1}}

/* ---------- utilidades de XML ---------- */
const kids=(el,ln,ns=W)=>[...el.children].filter(c=>c.localName===ln&&c.namespaceURI===ns);
const first=(el,ln,ns=W)=>kids(el,ln,ns)[0];
function mk(doc,ln,attrs,ns=W){const e=doc.createElementNS(ns,(ns===W?'w:':'m:')+ln);if(attrs)for(const k in attrs)e.setAttributeNS(ns,(ns===W?'w:':'m:')+k,attrs[k]);return e}
const RPR_ORDER=['rStyle','rFonts','b','bCs','i','iCs','caps','smallCaps','strike','dstrike','outline','shadow','emboss','imprint','noProof','snapToGrid','vanish','webHidden','color','spacing','w','kern','position','sz','szCs','highlight','u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath'];
function putOrdered(rpr,el){const i=RPR_ORDER.indexOf(el.localName);let ref=null;for(const c of rpr.children){if(RPR_ORDER.indexOf(c.localName)>i){ref=c;break}}rpr.insertBefore(el,ref)}
function fixRpr(doc,rpr,size,font){
 const rf=first(rpr,'rFonts');
 if(rf&&/Cambria Math/i.test(rf.getAttributeNS(W,'ascii')||'')){}
 else if(font){if(rf)rpr.removeChild(rf);const f=mk(doc,'rFonts',{ascii:'Arial',hAnsi:'Arial',cs:'Arial'});putOrdered(rpr,f)}
 for(const n of ['sz','szCs']){const o=first(rpr,n);if(o)rpr.removeChild(o);putOrdered(rpr,mk(doc,n,{val:size}))}}
function normRuns(doc,node,size=20){
 for(const r of [...node.getElementsByTagNameNS(W,'r')]){if(!first(r,'rPr')){const p=mk(doc,'rPr');r.insertBefore(p,r.firstChild)}}
 for(const rpr of [...node.getElementsByTagNameNS(W,'rPr')])fixRpr(doc,rpr,size,true)}
const txt=el=>[...el.getElementsByTagName('*')].filter(t=>t.localName==='t'&&(t.namespaceURI===W||t.namespaceURI===M)).map(t=>t.textContent).join('');
const hasObj=p=>p.getElementsByTagNameNS(W,'drawing').length||p.getElementsByTagNameNS(W,'pict').length||p.getElementsByTagNameNS(W,'object').length||p.getElementsByTagNameNS(M,'oMath').length;
const isEmptyP=p=>p.localName==='p'&&!txt(p).trim()&&!hasObj(p);
function setPPr(doc,p,o){
 const old=first(p,'pPr');let rpr=old&&first(old,'rPr');if(old){if(rpr)old.removeChild(rpr);p.removeChild(old)}
 const n=mk(doc,'pPr');
 if(o.keep)n.appendChild(mk(doc,'keepNext'));n.appendChild(mk(doc,'keepLines'));
 n.appendChild(mk(doc,'spacing',{before:o.before||0,after:o.after||0,line:o.line||288,lineRule:'auto'}));
 if(o.left||o.hanging){const a={left:o.left||0};if(o.hanging)a.hanging=o.hanging;n.appendChild(mk(doc,'ind',a))}
 n.appendChild(mk(doc,'jc',{val:o.jc||'both'}));
 if(rpr)n.appendChild(rpr);
 p.insertBefore(n,p.firstChild)}
function stripLead(p,re){ // remove marker (regex) from the start of the paragraph text, spanning text nodes
 const ts=[...p.getElementsByTagName('*')].filter(t=>t.localName==='t'&&(t.namespaceURI===W||t.namespaceURI===M));
 const all=ts.map(t=>t.textContent).join('');const m=all.match(re);if(!m)return false;let n=m[0].length;
 for(const t of ts){if(n<=0)break;const s=t.textContent;const c=Math.min(n,s.length);t.textContent=s.slice(c);n-=c;
  if(!t.textContent){const par=t.parentNode;if(par.namespaceURI===M&&par.localName==='r')par.parentNode.removeChild(par);else if(par.localName==='r'){const only=[...par.children].every(x=>x.localName==='rPr'||x===t);if(only)par.parentNode.removeChild(par)}}}
 for(const o of [...p.getElementsByTagNameNS(M,'oMath')])if(!o.children.length)o.parentNode.removeChild(o);
 return true}
function trimLeadTabs(p){for(;;){const r=[...p.children].find(c=>c.localName==='r'||c.localName==='proofErr'||c.localName==='oMath'||c.namespaceURI===M);
  if(r&&r.localName==='r'&&r.namespaceURI===W&&![...r.children].some(x=>!['rPr','tab'].includes(x.localName))&&[...r.children].some(x=>x.localName==='tab'))p.removeChild(r);
  else if(r&&r.localName==='proofErr')p.removeChild(r);else break}}
function trimTailTabs(p){for(;;){const rs=[...p.children].filter(c=>c.localName!=='pPr');const l=rs[rs.length-1];
  if(l&&l.localName==='r'&&l.namespaceURI===W&&![...l.children].some(x=>!['rPr','tab'].includes(x.localName)))p.removeChild(l);else break}}
function labelRun(doc,text,tab=true,size=20){const r=mk(doc,'r');const rp=mk(doc,'rPr');rp.appendChild(mk(doc,'rFonts',{ascii:'Arial',hAnsi:'Arial',cs:'Arial'}));rp.appendChild(mk(doc,'sz',{val:size}));rp.appendChild(mk(doc,'szCs',{val:size}));r.appendChild(rp);
 const t=mk(doc,'t');t.textContent=text;r.appendChild(t);const out=[r];
 if(tab){const r2=mk(doc,'r');const rp2=rp.cloneNode(true);r2.appendChild(rp2);r2.appendChild(mk(doc,'tab'));out.push(r2)}return out}
function insertAfterPPr(p,nodes){const pp=first(p,'pPr');let ref=pp?pp.nextSibling:p.firstChild;for(const n of nodes)p.insertBefore(n,ref)}
const ALT=/^\s*\(?([A-Ea-e])\s*[\)\.]\s*/,STEM=/^\s*(Quest[ãa]o\s*\d+\s*[\.\):\-–]?|\(?\d{1,3}\s*(?:[º°o]\s*)?[\)\.\-–:])\s*/;
const MARKRUN=/^\s*\(?[A-Ea-e]\)\s*$/;
function splitInline(doc,p){ // várias alternativas na mesma linha -> um parágrafo por alternativa
 const runs=[...p.children].filter(c=>c.localName==='r');
 const marks=runs.filter(r=>MARKRUN.test(txt(r)));if(marks.length<2)return[p];
 const out=[];const pp=first(p,'pPr');let cur=null;
 for(const c of [...p.children]){if(c.localName==='pPr')continue;
  if(marks.includes(c)){cur=doc.createElementNS(W,'w:p');if(pp)cur.appendChild(pp.cloneNode(true));out.push(cur)}
  if(cur)cur.appendChild(c);else{if(!out.length){cur=doc.createElementNS(W,'w:p');if(pp)cur.appendChild(pp.cloneNode(true));out.push(cur)}cur.appendChild(c)}}
 out.forEach(trimTailTabs);return out}
/* separa pelo TEXTO (ex.: "c) 155   d) 140" com a marca partida em vários trechos); só é usada quando uma alternativa se perderia */
function splitTexto(doc,p){
 let full='';const mp=[];for(const c of [...p.children]){if(c.localName==='pPr')continue;
  if(c.localName!=='r'){mp.push({c,s:full.length});full+='\uFFFC';continue}
  for(const t of [...c.children].filter(x=>x.localName!=='rPr')){const v=t.localName==='t'?t.textContent:' ';mp.push({c,t,s:full.length,n:v.length});full+=v}}
 const cut=[];let exp=null;const re=/(^|[\s\u00a0\uFFFC.;,\d])(\(?([A-Ea-e])\s*\))/g;let m;
 while((m=re.exec(full))){const i=m.index+m[1].length,L=m[3].toUpperCase();if(exp===null){if(full.slice(0,i).trim())return[p];exp=L}
  if(L!==exp)continue;cut.push(i);exp=String.fromCharCode(L.charCodeAt(0)+1);re.lastIndex=i+m[2].length}
 if(cut.length<2)return[p];
 const pp=first(p,'pPr'),out=cut.map(()=>{const q=doc.createElementNS(W,'w:p');if(pp)q.appendChild(pp.cloneNode(true));return q});
 const seg=i=>{let k=0;while(k+1<cut.length&&cut[k+1]<=i)k++;return k};
 const runs=new Map();const alvo=(c,k)=>{const key=runs.get(c)||{};runs.set(c,key);if(!key[k]){const n=c.cloneNode(false);const rp=first(c,'rPr');if(rp)n.appendChild(rp.cloneNode(true));out[k].appendChild(n);key[k]=n}return key[k]};
 for(const e of mp){if(!e.t){out[seg(e.s)].appendChild(e.c);continue}
  if(e.t.localName!=='t'){alvo(e.c,seg(e.s)).appendChild(e.t);continue}
  const v=e.t.textContent;let a=0;while(a<v.length){const k=seg(e.s+a),fim=Math.min(v.length,k+1<cut.length?cut[k+1]-e.s:v.length);const t=mk(doc,'t');t.setAttribute('xml:space','preserve');t.textContent=v.slice(a,fim);alvo(e.c,k).appendChild(t);a=fim}}
 out.forEach(trimTailTabs);return out}
function altSeq(out,ult){let seq=[],cur=[],exp='A';const maior=()=>ult?cur.length>=seq.length:cur.length>seq.length;out.forEach((k,i)=>{if(i===0||k.localName!=='p')return;const m=txt(k).match(ALT);const L=m&&m[1].toUpperCase();
   if(L==='A'){cur=[i];exp='B'}else if(L&&L===exp&&cur.length){cur.push(i);exp=String.fromCharCode(exp.charCodeAt(0)+1)}else if(cur.length&&!m){/* texto no meio: encerra */ if(cur.length>=2&&maior())seq=cur.slice();cur=[];exp='A'}
   if(cur.length>seq.length||ult&&cur.length>1&&maior())seq=cur.slice()});if(cur.length>=seq.length)seq=cur.slice();return seq}
/* índice da última alternativa que ficaria de fora (0 = nenhuma) */
const RESP_INI=/^[\s.]*(?:resposta|gabarito|resp|gab)(?![a-zà-ú])(?!\s*\d+\s*:)/i;
function altPerdida(out,seq){if(seq.length<2||seq.length>4)return 0;const la=Math.max(...seq);let ult=0,L=64+seq.length;
 for(let i=la+1;i<out.length;i++){if(out[i].localName!=='p')continue;const t=txt(out[i]);if(RESP_INI.test(t)||/^\s*\d{1,3}\s*[º°o]?\s*[).]/.test(t))break;const m=t.match(ALT);if(!m)continue;const c=m[1].toUpperCase().charCodeAt(0);if(c<=L)break;ult=i;L=c}
 return ult}
/* tira do enunciado as respostas escritas nele (quando o professor escolhe não imprimir) */
function tiraResp(out,g,alts){
 const ps=k=>k.localName==='p'?[k]:[...k.getElementsByTagNameNS(W,'p')];
 const linha=k=>RESP_INI.test(txt(k))&&/^[\s.]*\w+\.?(?:\s+da\s+quest[ãa]o(?:\s*\d+)?)?\s*(?:[:.\[(\-–]|[A-E]\b|$)/i.test(txt(k));
 const nova=/^\s*(\(?[Aa]\s*[).]|\d{1,3}\s*[º°o]?\s*[).])/;
 const ehResp=(k,n)=>n>0&&k.localName==='p'&&!alts.has(k)&&linha(k);
 for(let i=out.findIndex(ehResp);i>0;i=out.findIndex(ehResp)){ // se depois vem outra questão, tira só a linha; senão, é a resolução: tira até o fim
  const outra=out.slice(i+1).some(k=>alts.has(k)||ps(k).some(q=>nova.test(txt(q))));out=outra?out.filter((k,n)=>n!==i):out.slice(0,i)}
 for(const k of out.flatMap(ps)){const t=txt(k);let m=/\s*(?:RESPOSTA|Resposta|RESP|Resp|GABARITO|Gabarito)\s*[.:]+\s*:?\s*[\[(]?[A-E][\])]?\.?\s*$/.exec(t);
  if(!m&&g&&/(^|\s)\(?e\s*[).]/i.test(t)){const u=/(,\d\d|%|[a-zà-ú\d]\.)\s*([A-E])\s*$/.exec(t);if(u&&u[2]===g)m={index:u.index+u[1].length}}
  if(!m)continue;let n=t.length-m.index;const ts=[...k.getElementsByTagName('*')].filter(e=>e.localName==='t');for(let j=ts.length-1;j>=0&&n>0;j--){const v=ts[j].textContent,q=Math.min(n,v.length);ts[j].textContent=v.slice(0,v.length-q);n-=q}}
 return out}
function colWidthTw(sect1,cols){try{const d=P.parseFromString('<r xmlns:w="'+W+'">'+sect1.replace(/^<\?xml[^>]*\?>/,'')+'</r>','application/xml');const sp=d.getElementsByTagNameNS(W,'sectPr')[0];
 const sz=first(sp,'pgSz'),mg=first(sp,'pgMar');const w=+sz.getAttributeNS(W,'w'),l=+mg.getAttributeNS(W,'left'),r=+mg.getAttributeNS(W,'right');return(w-l-r-(cols-1)*566)/cols}catch(e){return cols===2?4820:10200}}
function fitMedia(doc,node,colTw){
 const maxC=Math.round(colTw*635*0.98);
 for(const t of [...(node.localName==='tbl'?[node]:[]),...node.getElementsByTagNameNS(W,'tbl')]){const g=kids(t,'tblGrid')[0];if(!g)continue;const cs=kids(g,'gridCol');const sum=cs.reduce((a,c)=>a+(+c.getAttributeNS(W,'w')||0),0);
  if(sum>colTw*0.98){const f=colTw*0.98/sum;cs.forEach(c=>c.setAttributeNS(W,'w:w',Math.floor((+c.getAttributeNS(W,'w'))*f)));
   for(const tc of [...t.getElementsByTagNameNS(W,'tcW')]){if(tc.getAttributeNS(W,'type')==='dxa')tc.setAttributeNS(W,'w:w',Math.floor((+tc.getAttributeNS(W,'w'))*f))}
   const tw=first(first(t,'tblPr'),'tblW');if(tw&&tw.getAttributeNS(W,'type')==='dxa')tw.setAttributeNS(W,'w:w',Math.floor(colTw*0.98))}}
 const PT={pt:1,in:72,cm:28.3465,mm:2.83465,px:.75}; // figura em formato antigo: reduz para caber na coluna (ou na célula)
 for(const v of [...node.getElementsByTagName('v:shape'),...node.getElementsByTagName('v:group')]){if(!/^(pict|object)$/.test(v.parentNode.localName)||/position:absolute/.test(v.getAttribute('style')||''))continue;
  const st=v.getAttribute('style')||'',g=n=>{const m=new RegExp('(?:^|;)\\s*'+n+'\\s*:\\s*([\\d.]+)(pt|in|cm|mm|px)').exec(st);return m?+m[1]*PT[m[2]]:0},w=g('width'),h=g('height');if(!w||!h)continue;
  let max=maxC/12700,c=v;while(c&&c.localName!=='tc')c=c.parentNode;const tw=c&&first(first(c,'tcPr')||c,'tcW');if(tw&&tw.getAttributeNS(W,'type')==='dxa')max=Math.min(max,Math.max(47,(+tw.getAttributeNS(W,'w')-220)/20));
  if(w>max)v.setAttribute('style',st.replace(/(^|;)\s*width\s*:[^;]*/,'$1width:'+max.toFixed(1)+'pt').replace(/(^|;)\s*height\s*:[^;]*/,'$1height:'+(h*max/w).toFixed(1)+'pt'))}
 for(const d of [...node.getElementsByTagNameNS('*','drawing')]){let maxE=maxC;
  const ex=[...d.getElementsByTagName('*')].find(e=>e.localName==='extent'&&e.namespaceURI.includes('wordprocessingDrawing'));if(!ex)continue;
  const pr=[...d.getElementsByTagName('*')].find(e=>e.localName==='docPr');if(pr&&pr.getAttribute('name')==='Figura'){let c=d;while(c&&c.localName!=='tc')c=c.parentNode;const w=c&&first(first(c,'tcPr')||c,'tcW');if(w&&w.getAttributeNS(W,'type')==='dxa')maxE=Math.min(maxC,Math.max(600000,(+w.getAttributeNS(W,'w')-220)*635))}
  const cx=+ex.getAttribute('cx'),cy=+ex.getAttribute('cy');if(!cx||cx<=maxE){clampAnchor(d,cx,maxE);continue}
  const f=maxE/cx;ex.setAttribute('cx',Math.round(cx*f));ex.setAttribute('cy',Math.round(cy*f));
  for(const e of d.getElementsByTagName('*')){if(e.localName==='ext'&&e.namespaceURI.includes('drawingml/2006/main')&&e.getAttribute('cx')==String(cx)){e.setAttribute('cx',Math.round(cx*f));e.setAttribute('cy',Math.round(+e.getAttribute('cy')*f))}}
  clampAnchor(d,Math.round(cx*f),maxE)}}
function clampAnchor(d,cx,maxE){const a=d.localName==='anchor'?d:[...d.children].find(c=>c.localName==='anchor');if(!a)return;
 const ph=[...a.children].find(c=>c.localName==='positionH');if(!ph)return;const off=[...ph.children].find(c=>c.localName==='posOffset');
 if(off){const v=+off.textContent;if(v+cx>maxE)off.textContent=String(Math.max(0,maxE-cx))}}

/* ---------- uma questão -> parágrafos formatados ---------- */
/* realce amarelo na pergunta (última frase interrogativa/comando do enunciado) — prova adaptada */
function hlPergunta(doc,stemPs){
 const hasT=p=>txt(p).trim().length>0;let p=null;
 for(let i=stemPs.length-1;i>=0;i--){if(/\?/.test(txt(stemPs[i]))){p=stemPs[i];break}}
 if(!p){for(let i=stemPs.length-1;i>=0;i--){if(hasT(stemPs[i])){p=stemPs[i];break}}}
 if(!p)return;
 const runs=[...p.getElementsByTagName('*')].filter(r=>r.localName==='r'&&(r.namespaceURI===W||r.namespaceURI===M));
 const info=[];let full='';
 for(const r of runs){const ts=[...r.children].filter(c=>c.localName==='t');const t=ts.map(x=>x.textContent).join('');info.push({r,s:full.length,e:full.length+t.length,ts});full+=t}
 if(!full.trim())return;
 let end=full.lastIndexOf('?');end=end>=0?end+1:full.length;
 const before=full.slice(0,Math.max(0,end-1));let st=0;const re=/[.!?;:]\s+(?=\S)/g;let m;while((m=re.exec(before)))st=m.index+m[0].length;
 const mark=r=>{let rp=[...r.children].find(c=>c.localName==='rPr');if(!rp){if(r.namespaceURI===M)return;rp=mk(doc,'rPr');r.insertBefore(rp,r.firstChild)}
  if([...rp.children].some(c=>c.localName==='highlight'))return;putOrdered(rp,mk(doc,'highlight',{val:'yellow'}))};
 for(const it of info){
  if(it.e<=st&&it.e>it.s)continue;if(it.s>=end&&it.e>it.s)continue;
  if(it.e===it.s){ // execução sem texto (equação/imagem): realça se estiver dentro do trecho
   if(it.s>st&&it.s<end||it.s===st&&st===0||(it.s>=st&&it.s<end))mark(it.r);continue}
  if(it.s<st&&it.e>st&&it.r.namespaceURI===W&&it.ts.length===1){ // divide a execução no início da frase
   const t=it.ts[0].textContent,k=st-it.s;const c=it.r.cloneNode(true);const tc=[...c.children].find(x=>x.localName==='t');
   it.ts[0].textContent=t.slice(0,k);it.ts[0].setAttribute('xml:space','preserve');tc.textContent=t.slice(k);tc.setAttribute('xml:space','preserve');it.r.parentNode.insertBefore(c,it.r.nextSibling);mark(c);continue}
  mark(it.r)}}
function formatQuestion(doc,nodes,num,colTw,size=20,hl=false,semResp=false,gab='',figs=0){
 let ks=nodes.slice();
 while(ks.length>1&&ks[0].localName==='p'&&/^\s*(Quest[ãa]o\s*\d+\s*[—–-]|Prova oficial)/i.test(txt(ks[0]))){ks.shift()}
 // quebras de página e parágrafos vazios
 for(const br of [...ks.flatMap(k=>[...k.getElementsByTagNameNS(W,'br')])])if(/page|column/.test(br.getAttributeNS(W,'type')||''))br.parentNode.removeChild(br);
 let out=[];for(const k of ks){if(k.localName==='p'){const parts=splitInline(doc,k);out.push(...parts)}else out.push(k)}
 // parágrafo que começa em A) e traz B) (e outras) na mesma linha: um parágrafo por alternativa
 out=out.flatMap((k,i)=>k.localName==='p'&&i>0&&/^\s*\(?[Aa]\s*\)/.test(txt(k))&&/[^A-Za-zÀ-ú]\(?[Bb]\s*\)/.test(txt(k))?splitTexto(doc,k):[k]);
 out=out.filter(k=>!(k.localName==='p'&&isEmptyP(k)));
 if(!out.length)return[];
 if(out[0].localName!=='p'){const p=doc.createElementNS(W,'w:p');out.unshift(p)}
 // alternativas: última sequência A,B,C,D,E
 let seq=altSeq(out,figs);
 if(altPerdida(out,seq)){out=out.flatMap(k=>k.localName==='p'?splitTexto(doc,k):[k]).filter(k=>!(k.localName==='p'&&isEmptyP(k)));seq=altSeq(out,figs)}
 const resto=altPerdida(out,seq); // ainda sobrou alternativa fora da sequência: mantém como está
 const altIdx=new Set(seq.length>=2?seq:[]);
 if(altIdx.size){let la=Math.max(...altIdx,resto);if(figs)out.forEach((k,i)=>{if(i>la&&k.localName==='p'&&/^\s*\d{1,3}\s*(?:[º°o]\s*\)|\.\s*[A-Z(])/.test(txt(k)))la=out.length}); // vem outra questão no mesmo registro: não corta
  out=out.filter((k,i)=>i<=la)} // nada depois da alternativa e)
 if(semResp){const els=new Set([...altIdx].map(i=>out[i]));out=tiraResp(out,gab,els);altIdx.clear();out.forEach((k,i)=>{if(els.has(k))altIdx.add(i)})}
 let stem=out[0];
 stripLead(stem,STEM);trimLeadTabs(stem);
 if(isEmptyP(stem)&&out.length>1&&out[1].localName==='p'&&!altIdx.has(1)){out.shift();const sh=new Set([...altIdx].map(i=>i-1));altIdx.clear();sh.forEach(i=>altIdx.add(i));stem=out[0]}
 insertAfterPPr(stem,labelRun(doc,num+'º)',true,size));
 const firstAlt=altIdx.size?Math.min(...altIdx):-1;
 let ai=0;const lastAlt=altIdx.size?Math.max(...altIdx):-1;
 out.forEach((k,i)=>{
  if(k.localName!=='p')return;
  if(i===0){setPPr(doc,k,{left:426,hanging:426,keep:true});return}
  if(altIdx.has(i)){
   for(const op of [...k.getElementsByTagNameNS(M,'oMathPara')]){const ms=[...op.children].filter(c=>c.localName==='oMath');const par=op.parentNode;for(const m of ms)par.insertBefore(m,op);par.removeChild(op)}
   stripLead(k,ALT);trimLeadTabs(k);trimTailTabs(k);
   insertAfterPPr(k,labelRun(doc,String.fromCharCode(65+ai++)+')',true,size));
   setPPr(doc,k,{left:852,hanging:426,keep:i!==lastAlt||!semResp});return}
  const img=k.getElementsByTagNameNS(W,'drawing').length&&!txt(k).trim();
  setPPr(doc,k,{left:img?0:426,keep:true,jc:img?'center':'both'})});
 out.forEach((k,i)=>{if(k.localName!=='tbl')return;for(const tr of [...k.getElementsByTagNameNS(W,'tr')]){let tq=first(tr,'trPr');if(!tq){tq=mk(doc,'trPr');const th=first(tr,'tblPrEx');tr.insertBefore(tq,th?th.nextSibling:tr.firstChild)}if(!first(tq,'cantSplit'))tq.insertBefore(mk(doc,'cantSplit'),tq.firstChild)}for(const tp of [...k.getElementsByTagNameNS(W,'p')]){let pp=first(tp,'pPr');if(!pp){pp=mk(doc,'pPr');tp.insertBefore(pp,tp.firstChild)}if(!first(pp,'keepNext')){const ps=first(pp,'pStyle');pp.insertBefore(mk(doc,'keepNext'),ps?ps.nextSibling:pp.firstChild)}if(!first(pp,'keepLines')){const kn=first(pp,'keepNext');pp.insertBefore(mk(doc,'keepLines'),kn.nextSibling)}}});
 out.forEach(k=>{normRuns(doc,k,size);fitMedia(doc,k,colTw)});
 if(hl){const lim=altIdx.size?Math.min(...altIdx):out.length;hlPergunta(doc,out.slice(0,lim).filter(k=>k.localName==='p'))}
 // espaço entre questões
 const sp=doc.createElementNS(W,'w:p');const pp=mk(doc,'pPr');pp.appendChild(mk(doc,'spacing',{before:0,after:0,line:200,lineRule:'auto'}));const rp=mk(doc,'rPr');rp.appendChild(mk(doc,'sz',{val:16}));rp.appendChild(mk(doc,'szCs',{val:16}));pp.appendChild(rp);sp.appendChild(pp);out.push(sp);
 return out}

/* ---------- seções ---------- */
function deriveSect(doc,sect1,o){
 const d=P.parseFromString('<r xmlns:w="'+W+'" xmlns:r="'+RN+'">'+sect1.replace(/^<\?xml[^>]*\?>/,'')+'</r>','application/xml');
 const sp=doc.importNode(d.getElementsByTagNameNS(W,'sectPr')[0],true);
 for(const a of [...sp.attributes])if(/rsid/i.test(a.name))sp.removeAttributeNode(a);
 const rm=n=>kids(sp,n).forEach(e=>sp.removeChild(e));
 if(o.noRefs){rm('headerReference');rm('footerReference');rm('titlePg')}
 if(o.single||o.cont){rm('type')}
 rm('cols');
 const cols=mk(doc,'cols',o.cols>1?{num:o.cols,space:566}:{space:708});
 const after=['formProt','vAlign','noEndnote','titlePg','textDirection','bidi','rtlGutter','docGrid','printerSettings','sectPrChange'];
 const ref=[...sp.children].find(c=>after.includes(c.localName));sp.insertBefore(cols,ref||null);
 if(o.cont){const ty=mk(doc,'type',{val:'continuous'});const pg=first(sp,'pgSz');sp.insertBefore(ty,pg||sp.firstChild)}
 if(o.margins){const mg=first(sp,'pgMar');if(mg){if(o.margins.top!=null)mg.setAttributeNS(W,'w:top',o.margins.top);if(o.margins.bottom!=null)mg.setAttributeNS(W,'w:bottom',o.margins.bottom)}}
 return sp}
function sectPara(doc,sp,size){const p=doc.createElementNS(W,'w:p');const pp=mk(doc,'pPr');pp.appendChild(mk(doc,'spacing',{before:0,after:0,line:240,lineRule:'auto'}));const rp=mk(doc,'rPr');rp.appendChild(mk(doc,'sz',{val:size||2}));rp.appendChild(mk(doc,'szCs',{val:size||2}));pp.appendChild(rp);pp.appendChild(sp);p.appendChild(pp);return p}
function titlePara(doc,text){const p=doc.createElementNS(W,'w:p');const pp=mk(doc,'pPr');pp.appendChild(mk(doc,'spacing',{before:0,after:0,line:240,lineRule:'auto'}));pp.appendChild(mk(doc,'jc',{val:'center'}));p.appendChild(pp);
 const r=mk(doc,'r');const rp=mk(doc,'rPr');rp.appendChild(mk(doc,'b'));rp.appendChild(mk(doc,'bCs'));rp.appendChild(mk(doc,'sz',{val:32}));rp.appendChild(mk(doc,'szCs',{val:32}));r.appendChild(rp);const t=mk(doc,'t');t.textContent=text;r.appendChild(t);p.appendChild(r);return p}

/* ---------- campos do cabeçalho padrão ---------- */
async function applyFields(zip,f){
 for(const n of Object.keys(zip.files)){if(!/^word\/header\d*\.xml$/.test(n))continue;
  const dx=P.parseFromString(await zip.file(n).async('string'),'application/xml');let ch=false;
  for(const p of [...dx.getElementsByTagNameNS(W,'p')]){const t=txt(p);const runs=[...p.children].filter(c=>c.localName==='r');
   const setT=(r,v)=>{const tt=[...r.children].filter(c=>c.localName==='t');if(tt.length){tt[0].textContent=v;tt[0].setAttribute('xml:space','preserve');tt.slice(1).forEach(x=>r.removeChild(x))}};
   if(t==='ESCOLA PAROQUIAL NOSSA SENHORA DE FÁTIMA'){setT(runs[0],f.school);ch=true}
   else if(/^SÉRIE:/.test(t)){const b=runs.filter(r=>first(r,'rPr')&&first(first(r,'rPr'),'b')&&txt(r).trim());if(b.length){setT(b[0],f.serie);b.slice(1).forEach(r=>p.removeChild(r));ch=true}}
   else if(/^PROFESSOR:/.test(t)){const b=runs.find(r=>first(r,'rPr')&&first(first(r,'rPr'),'b')&&txt(r).trim());if(b){setT(b,f.prof);ch=true}}}
  if(ch)zip.file(n,S.serializeToString(dx))}}

/* ---------- rodapé com número de página ---------- */
const CTFT='application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml';
function footerXml(){const r=(x)=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>${x}</w:r>`;
 const fld=(c)=>r('<w:fldChar w:fldCharType="begin"/>')+r(`<w:instrText xml:space="preserve"> ${c} </w:instrText>`)+r('<w:fldChar w:fldCharType="separate"/>')+r('<w:t>1</w:t>')+r('<w:fldChar w:fldCharType="end"/>');
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="${W}" xmlns:r="${RN}"><w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr>${r('<w:t xml:space="preserve">Página </w:t>')}${fld('PAGE')}${r('<w:t xml:space="preserve"> de </w:t>')}${fld('NUMPAGES')}</w:p></w:ftr>`}
function addPageFooter(doc,s1,relDoc,ct,base){
 const relRoot=relDoc.documentElement;
 for(const [ty,id,nm] of [['default','rIdBQFd','footerBQd.xml'],['first','rIdBQFf','footerBQf.xml']]){
  base.file('word/'+nm,footerXml(),{createFolders:false});
  const nr=relDoc.createElementNS(relRoot.namespaceURI,'Relationship');nr.setAttribute('Id',id);nr.setAttribute('Type',RN+'/footer');nr.setAttribute('Target',nm);relRoot.appendChild(nr);
  const ov=ct.createElementNS(ct.documentElement.namespaceURI,'Override');ov.setAttribute('PartName','/word/'+nm);ov.setAttribute('ContentType',CTFT);ct.documentElement.appendChild(ov);
  kids(s1,'footerReference').filter(e=>e.getAttributeNS(W,'type')===ty).forEach(e=>s1.removeChild(e));
  const e=doc.createElementNS(W,'w:footerReference');e.setAttributeNS(W,'w:type',ty);e.setAttributeNS(RN,'r:id',id);
  const hs=kids(s1,'headerReference'),fs=kids(s1,'footerReference');const ref=fs.length?fs[fs.length-1].nextSibling:(hs.length?hs[hs.length-1].nextSibling:s1.firstChild);s1.insertBefore(e,ref)}}

/* ---------- montagem ---------- */
async function buildDocx(ids,o,getQ,IDX){
 const tpl=await loadTpl(o.sel);const base=tpl.zip;
 if(tpl.builtin&&!tpl.noHdr)await applyFields(base,o);
 const dx=P.parseFromString(await base.file('word/document.xml').async('string'),'application/xml');
 const body=dx.getElementsByTagNameNS(W,'body')[0];[...body.childNodes].forEach(c=>body.removeChild(c));
 const relDoc=P.parseFromString(await base.file('word/_rels/document.xml.rels').async('string'),'application/xml');const relRoot=relDoc.documentElement;
 const ct=P.parseFromString(await base.file('[Content_Types].xml').async('string'),'application/xml');
 const have=new Set([...ct.documentElement.children].filter(e=>e.localName==='Default').map(e=>e.getAttribute('Extension').toLowerCase()));
 const CTMAP={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',wmf:'image/x-wmf',emf:'image/x-emf',bin:'application/vnd.openxmlformats-officedocument.oleObject'};
 /* registra o tipo do arquivo copiado como está na questão; sem isso o Word recusa a prova inteira */
 const RESV={bmp:'image/bmp',tif:'image/tiff',tiff:'image/tiff',wdp:'image/vnd.ms-photo',pct:'image/pict',pict:'image/pict',svg:'image/svg+xml'};
 const tipoDe=(q,src,dst,ext)=>{const es=[...q.documentElement.children],ov=es.find(e=>e.localName==='Override'&&e.getAttribute('PartName').toLowerCase()==='/'+src.toLowerCase()),df=es.find(e=>e.localName==='Default'&&e.getAttribute('Extension').toLowerCase()===ext);
  const add=(n,a)=>{const d=ct.createElementNS(ct.documentElement.namespaceURI,n);for(const k in a)d.setAttribute(k,a[k]);if(n==='Default')ct.documentElement.insertBefore(d,ct.documentElement.firstChild);else ct.documentElement.appendChild(d)};
  if(ov){add('Override',{PartName:'/'+dst,ContentType:ov.getAttribute('ContentType')});return}
  if(have.has(ext)||CTMAP[ext])return;const t=df&&df.getAttribute('ContentType')||RESV[ext];if(t){add('Default',{Extension:ext,ContentType:t});have.add(ext)}};
 const later=tpl.builtin?{top:851,bottom:709}:null;
 const colTw=colWidthTw(tpl.sect1,o.cols);
 // seção 1 (cabeçalho) + títulos + seção 2 (1 coluna)
 const s1=deriveSect(dx,tpl.sect1,tpl.noHdr?{noRefs:1,cols:1,margins:later}:{cols:1,margins:tpl.builtin?{top:2800}:null});
 if(o.pag)addPageFooter(dx,s1,relDoc,ct,base);
 body.appendChild(sectPara(dx,s1,2));
 if(o.t1&&o.t1.trim())body.appendChild(titlePara(dx,o.t1.trim()));
 if(o.t2&&o.t2.trim())body.appendChild(titlePara(dx,o.t2.trim()));
 if(o.versao)body.appendChild(titlePara(dx,o.versao));
 body.appendChild(sectPara(dx,deriveSect(dx,tpl.sect1,{noRefs:1,cont:1,cols:1,margins:later}),(o.t1||o.t2||o.versao)?16:2));
 let num=Math.max(1,parseInt(o.start)||1),uid=0;
 for(let i=0;i<ids.length;i++){
  const x=IDX.find(y=>y.id===ids[i]);let q=null;try{q=x&&await getQ(x)}catch(e){}
  if(!q||!q.m){(window.__expFalt=window.__expFalt||[]).push(ids[i]);continue}
  const z=await JSZip.loadAsync(b64(q.m));const tag='q'+i+'_';
  let qx=await z.file('word/document.xml').async('string');if(window.FIGURAS)try{qx=await FIGURAS.formas(qx)}catch(e){}
  const qd=P.parseFromString(qx,'application/xml');
  let figs=0;if(window.FIGURAS){let nf=0;figs=FIGURAS.emLinha(qd,b=>{const nm=tag+'fig'+(nf++)+'.png',id='rIdF'+i+'_'+nf;base.file('word/media/'+nm,b64(b),{createFolders:false});
    if(!have.has('png')){const d=ct.createElementNS(ct.documentElement.namespaceURI,'Default');d.setAttribute('Extension','png');d.setAttribute('ContentType',CTMAP.png);ct.documentElement.insertBefore(d,ct.documentElement.firstChild);have.add('png')}
    const nr=relDoc.createElementNS(relRoot.namespaceURI,'Relationship');nr.setAttribute('Id',id);nr.setAttribute('Type',RN+'/image');nr.setAttribute('Target','media/'+nm);relRoot.appendChild(nr);return id},!o.resp)}
  const rx=P.parseFromString(await z.file('word/_rels/document.xml.rels').async('string'),'application/xml');
  const qct=P.parseFromString(await z.file('[Content_Types].xml').async('string'),'application/xml');
  const rels={};[...rx.documentElement.children].forEach(r=>rels[r.getAttribute('Id')]=r);const map={};const nodes=[];
  for(const kid of [...qd.getElementsByTagNameNS(W,'body')[0].children]){if(kid.localName==='sectPr')continue;
   const node=dx.importNode(kid,true);
   for(const el of [node,...node.getElementsByTagName('*')])for(const a of [...el.attributes]){if(a.namespaceURI===RN){const old=a.value,r=rels[old];if(!r)continue;
     if(!map[old]){const tgt=r.getAttribute('Target'),ty=r.getAttribute('Type'),nid='rIdQ'+i+'_'+old;
      if(r.getAttribute('TargetMode')==='External'){const nr=relDoc.createElementNS(relRoot.namespaceURI,'Relationship');nr.setAttribute('Id',nid);nr.setAttribute('Type',ty);nr.setAttribute('Target',tgt);nr.setAttribute('TargetMode','External');relRoot.appendChild(nr)}
      else{const src='word/'+tgt.replace(/^\.?\//,''),nm=tag+src.split('/').pop(),dst=src.split('/').slice(0,2).join('/')+'/'+nm,f=z.file(src);
       if(f){base.file(dst,await f.async('uint8array'),{createFolders:false});const ext=nm.split('.').pop().toLowerCase();tipoDe(qct,src,dst,ext);if(!have.has(ext)&&CTMAP[ext]){const d=ct.createElementNS(ct.documentElement.namespaceURI,'Default');d.setAttribute('Extension',ext);d.setAttribute('ContentType',CTMAP[ext]);ct.documentElement.insertBefore(d,ct.documentElement.firstChild);have.add(ext)}
        const nr=relDoc.createElementNS(relRoot.namespaceURI,'Relationship');nr.setAttribute('Id',nid);nr.setAttribute('Type',ty);nr.setAttribute('Target',dst.replace(/^word\//,''));relRoot.appendChild(nr)}}
      map[old]=nid}
     a.value=map[old]}}
   nodes.push(node)}
  for(const n of formatQuestion(dx,nodes,num,colTw,o.size,!!o.adapt,!o.resp,x.g||'',figs))body.appendChild(n);
  if(x.g&&o.resp){const ap=dx.createElementNS(W,'w:p');const pp=mk(dx,'pPr');pp.appendChild(mk(dx,'keepLines'));pp.appendChild(mk(dx,'spacing',{before:60,after:120}));pp.appendChild(mk(dx,'ind',{left:426}));ap.appendChild(pp);
   const rr=mk(dx,'r');const rp=mk(dx,'rPr');rp.appendChild(mk(dx,'b'));rp.appendChild(mk(dx,'color',{val:'C00000'}));rp.appendChild(mk(dx,'sz',{val:o.size}));rr.appendChild(rp);const tt=mk(dx,'t');tt.setAttribute('xml:space','preserve');tt.textContent='Resposta: ['+x.g+']';rr.appendChild(tt);ap.appendChild(rr);body.appendChild(ap)}
  num++}
 body.appendChild(deriveSect(dx,tpl.sect1,{noRefs:1,cont:1,cols:o.cols,margins:later}));
 let n=1000;for(const e of dx.getElementsByTagNameNS('*','docPr'))e.setAttribute('id',String(n++));
 let dxs=S.serializeToString(dx);
 dxs=dxs.replace(/<wp:wrap(?:Tight|Through|Polygon|Square)\b[^>]*?\/>/g,'<wp:wrapTopAndBottom/>').replace(/<wp:wrap(Tight|Through|Square)\b[^>]*?>[\s\S]*?<\/wp:wrap\1>/g,'<wp:wrapTopAndBottom/>').replace(/<wp:wrapNone\/>/g,'<wp:wrapTopAndBottom/>').replace(/(<wp:anchor\b[^>]*?)distT="\d+" distB="\d+"/g,'$1distT="45720" distB="91440"');
 base.file('word/document.xml',dxs);base.file('word/_rels/document.xml.rels',S.serializeToString(relDoc));base.file('[Content_Types].xml',S.serializeToString(ct));
 Object.keys(base.files).forEach(n=>{if(base.files[n].dir)delete base.files[n]});
 return base.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
window.buildDocx=buildDocx;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- janela de exportação ---------- */
const css=document.createElement('style');css.textContent=`#exM{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:20;display:flex;align-items:center;justify-content:center}#exM[hidden]{display:none}
#exM .bx{background:var(--bg,#fff);color:var(--ink,#111);border-radius:12px;padding:18px 20px;width:min(560px,94vw);max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4)}
#exM h2{margin:0 0 10px;font-size:18px}#exM label{display:block;font-size:13px;margin:10px 0 3px;color:var(--mut,#666)}#exM input[type=text],#exM input[type=number],#exM select{width:100%;padding:7px 9px;border:1px solid var(--line,#ccc);border-radius:8px;background:transparent;color:inherit;font:inherit;box-sizing:border-box}
#exM .r{display:flex;gap:8px;align-items:center}#exM .r>*{flex:1}#exM .r>button,#exM .r>span{flex:none}#exM .ft{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}#exM .hint{font-size:12px;color:var(--mut,#666);margin-top:3px}#exM fieldset{border:1px solid var(--line,#ccc);border-radius:8px;margin:10px 0 0;padding:4px 10px 10px}#exM legend{font-size:13px;padding:0 4px}`;
document.head.appendChild(css);
let DLG=null;
function ensureDlg(){if(DLG)return DLG;const d=document.createElement('div');d.id='exM';d.hidden=true;
 d.innerHTML=`<div class="bx"><h2>Exportar para Word</h2><div id="exInfo" class="hint"></div>
<label for="exName">Nome do arquivo</label><div class="r"><input type="text" id="exName"><span>.docx</span></div>
<fieldset><legend>Cabeçalho</legend>
<div class="r"><select id="exHdr"></select><button id="exImp" type="button">Importar de um .docx…</button><button id="exDel" type="button" hidden>Excluir</button></div><input type="file" id="exFile" accept=".docx" hidden>
<div class="hint" id="exHdrHint"></div>
<div id="exFields"><label for="exSchool">Nome da escola</label><input type="text" id="exSchool"><div class="r"><div><label for="exSerie">Série</label><input type="text" id="exSerie"></div><div><label for="exProf">Professor(a)</label><input type="text" id="exProf"></div></div></div>
<label for="exT1">Título (linha 1)</label><input type="text" id="exT1" placeholder="Ex.: FICHA DE RECUPERAÇÃO – 4º BIMESTRE – 2026">
<label for="exT2">Título (linha 2, opcional)</label><input type="text" id="exT2" placeholder="Ex.: PRISMAS E SISTEMAS LINEARES"></fieldset>
<div class="r"><div><label for="exStart">Numeração começa em</label><input type="number" id="exStart" min="1"></div><div><label for="exCols">Colunas</label><select id="exCols"><option value="2">2 colunas</option><option value="1">1 coluna</option></select></div></div>
<div class="r"><div><label for="exTipo">Tipo de documento</label><select id="exTipo"><option value="ficha">Ficha (Arial 10)</option><option value="avaliacao">Avaliação (Arial 11)</option><option value="adaptada">Prova adaptada (Arial 14, pergunta em amarelo)</option></select></div><div><label for="exVers">Versões da prova (questões embaralhadas)</label><select id="exVers"><option value="1">1 (ordem da lista)</option><option value="2">2 versões (A e B)</option><option value="3">3 versões (A, B e C)</option><option value="4">4 versões (A a D)</option><option value="5">5 versões (A a E)</option></select></div></div>
<div class="hint">Com 2 ou mais versões, a versão A mantém a ordem da lista, as demais trazem as mesmas questões em posições diferentes, e sai um arquivo por versão.</div>
<label style="display:flex;gap:6px;align-items:center;color:inherit"><input type="checkbox" id="exResp"> Imprimir as respostas (em vermelho, abaixo de cada questão)</label>
<label style="display:flex;gap:6px;align-items:center;color:inherit"><input type="checkbox" id="exPag"> Mostrar o número da página no rodapé (Página X de Y)</label>
<label style="display:flex;gap:6px;align-items:center;color:inherit"><input type="checkbox" id="exUsed"> Marcar as questões como “já usadas” depois de exportar</label>
<div class="ft"><button id="exCancel" type="button">Cancelar</button><button class="p" id="exGo" type="button">Exportar</button></div></div>`;
 document.body.appendChild(d);DLG=d;return d}
const clean=s=>(s||'').replace(/[\\\/:*?"<>|\r\n]+/g,' ').replace(/\s+/g,' ').trim().replace(/\.+$/,'');
function fillHdrSel(sel){const s=$('#exHdr');const l=loadHdrs();s.innerHTML='<option value="padrao">Cabeçalho da escola (padrão – editável)</option>'+l.map(h=>`<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')+'<option value="nenhum">Sem cabeçalho</option>';
 s.value=[...s.options].some(o=>o.value===sel)?sel:'padrao';onHdr()}
function onHdr(){const v=$('#exHdr').value;$('#exFields').hidden=v!=='padrao';$('#exDel').hidden=!(v!=='padrao'&&v!=='nenhum');
 $('#exHdrHint').textContent=v==='padrao'?'Logotipo e moldura do arquivo modelo; altere abaixo os textos.':v==='nenhum'?'O documento sai só com os títulos e as questões.':'Cabeçalho tirado do arquivo que você importou (editável depois no Word).'}
window.openExport=function(ids,getQ,IDX,done){
 const d=ensureDlg();const c=loadCfg();
 $('#exInfo').textContent=ids.length+' questão(ões) selecionada(s). A ordem é a da lista.';
 const dt=new Date();const stamp=dt.toLocaleDateString('pt-BR').replace(/\//g,'-');
 $('#exName').value=c.name||('Lista de questões - '+stamp);$('#exSchool').value=c.school;$('#exSerie').value=c.serie;$('#exProf').value=c.prof;$('#exT1').value=c.t1;$('#exT2').value=c.t2;$('#exStart').value=c.start;$('#exCols').value=String(c.cols);$('#exUsed').checked=c.used!==false;$('#exTipo').value=c.tipo;$('#exVers').value=String(c.vers);$('#exPag').checked=c.pag!==false;$('#exResp').checked=!!c.resp;
 if(ids.length&&ids.every(i=>{const q=IDX.find(y=>y.id===i);return q&&(/^Adaptada/i.test(q.o||'')||/Adaptada por IA/.test(q.f||''))})){$('#exTipo').value='adaptada';$('#exCols').value='1'}
 const tagAd=()=>{const n=$('#exName'),t=$('#exT1');if(!/adaptad/i.test(n.value))n.value=(n.value.trim()+' - ADAPTADA').trim();if(t.value.trim()&&!/adaptad/i.test(t.value))t.value=t.value.trim()+' – ADAPTADA'};
 $('#exTipo').onchange=()=>{if($('#exTipo').value==='adaptada'){$('#exCols').value='1';tagAd()}};
 if($('#exTipo').value==='adaptada')tagAd();
 fillHdrSel(c.sel);d.hidden=false;$('#exName').focus();$('#exName').select();
 $('#exHdr').onchange=onHdr;
 $('#exImp').onclick=()=>$('#exFile').click();
 $('#exFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const r=await importHeader(f);const l=loadHdrs();const id='h'+Date.now();const nm=(window.prompt('Nome para este cabeçalho:',f.name.replace(/\.docx$/i,''))||'').trim()||f.name;l.push({id,name:nm,pkg:r.pkg});
   if(!saveHdrs(l)){alert('Não foi possível guardar o cabeçalho (espaço do navegador cheio).');return}fillHdrSel(id)}catch(x){alert('Erro ao importar o cabeçalho: '+x.message)}};
 $('#exDel').onclick=()=>{const v=$('#exHdr').value;if(!confirm('Excluir este cabeçalho salvo?'))return;saveHdrs(loadHdrs().filter(h=>h.id!==v));fillHdrSel('padrao')};
 $('#exCancel').onclick=()=>{d.hidden=true};
 $('#exGo').onclick=async()=>{
  const o={name:clean($('#exName').value)||('Lista de questões - '+stamp),school:$('#exSchool').value.trim()||DEF.school,serie:$('#exSerie').value.trim()||DEF.serie,prof:$('#exProf').value.trim()||DEF.prof,t1:$('#exT1').value,t2:$('#exT2').value,start:parseInt($('#exStart').value)||1,cols:+$('#exCols').value||2,used:$('#exUsed').checked,sel:$('#exHdr').value,tipo:$('#exTipo').value,vers:+$('#exVers').value||1,pag:$('#exPag').checked,resp:$('#exResp').checked};if(o.tipo==='adaptada'){if(!/adaptad/i.test(o.name))o.name+=' - ADAPTADA';if(o.t1.trim()&&!/adaptad/i.test(o.t1))o.t1=o.t1.trim()+' – ADAPTADA'}
  o.size=o.tipo==='adaptada'?28:o.tipo==='avaliacao'?22:20;o.adapt=o.tipo==='adaptada';
  saveCfg(Object.assign({},o,{name:undefined,t1:o.adapt?o.t1.replace(/\s*[–-]\s*ADAPTADA\s*$/i,''):o.t1,tipo:o.adapt?'ficha':o.tipo}));const b=$('#exGo');b.disabled=true;b.textContent='Montando…';
  window.__expFalt=[];try{const files=[];const L='ABCDE';const seen=new Set([ids.join()]);
   for(let v=0;v<o.vers;v++){let order=ids.slice();
    if(v>0){for(let t=0;t<50;t++){order=shuffle(ids);if(!seen.has(order.join())||ids.length<3)break}seen.add(order.join())}
    const ov=Object.assign({},o,{versao:o.vers>1?'VERSÃO '+L[v]:''});
    files.push({blob:await buildDocx(order,ov,getQ,IDX),name:o.name+(o.vers>1?' - Versão '+L[v]:'')+'.docx'})}
   d.hidden=true;done(files,o);{const F=[...new Set(window.__expFalt||[])];if(F.length)setTimeout(()=>alert('Atenção: '+F.length+' questão(ões) não foi(ram) incluída(s) porque o arquivo dela não foi encontrado neste aparelho:\n'+F.map(i=>typeof window.qLabel==='function'?window.qLabel(i):i).join(', ')+'\n\nSe forem questões adicionadas por você, abra o app no aparelho onde você as adicionou e sincronize (ou adicione de novo).'),300)}}catch(e){console.error(e);alert('Erro ao montar o documento: '+e.message)}finally{b.disabled=false;b.textContent='Exportar'}};
};
})();
