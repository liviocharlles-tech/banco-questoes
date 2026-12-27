/* Converte equações antigas (MathType/OLE) dentro do .docx de uma questão em equações editáveis do Word (OMML). */
(function(){
const U8=b=>b instanceof Uint8Array?b:new Uint8Array(b);
/* ---------- leitor mínimo de OLE (CFB) ---------- */
function cfbStream(buf,want){buf=U8(buf);const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
 if(dv.getUint32(0,true)!==0xE011CFD0)throw new Error('ole');
 const ss=1<<dv.getUint16(30,true),ms=1<<dv.getUint16(32,true),nfat=dv.getUint32(44,true),dir0=dv.getUint32(48,true),cut=dv.getUint32(56,true),mf0=dv.getUint32(60,true),nmf=dv.getUint32(64,true),dif0=dv.getUint32(68,true),ndif=dv.getUint32(72,true);
 const sec=i=>buf.subarray(512+i*ss,512+(i+1)*ss);const END=0xFFFFFFFE;
 let fatSecs=[];for(let i=0;i<109&&fatSecs.length<nfat;i++){const v=dv.getUint32(76+i*4,true);if(v<0xFFFFFFFA)fatSecs.push(v)}
 let d=dif0;for(let k=0;k<ndif&&d<0xFFFFFFFA;k++){const s=sec(d),sv=new DataView(s.buffer,s.byteOffset,s.byteLength);for(let i=0;i<ss/4-1&&fatSecs.length<nfat;i++){const v=sv.getUint32(i*4,true);if(v<0xFFFFFFFA)fatSecs.push(v)}d=sv.getUint32(ss-4,true)}
 const fat=[];for(const f of fatSecs){const s=sec(f),sv=new DataView(s.buffer,s.byteOffset,s.byteLength);for(let i=0;i<ss/4;i++)fat.push(sv.getUint32(i*4,true))}
 const chain=(st,tab)=>{const o=[];let n=0;while(st<0xFFFFFFFA&&n++<100000){o.push(st);st=tab[st]}return o};
 const read=(st,size)=>{const c=chain(st,fat);const out=new Uint8Array(c.length*ss);c.forEach((s,i)=>out.set(sec(s),i*ss));return size==null?out:out.subarray(0,size)};
 const dirb=read(dir0);const ents=[];for(let o=0;o+128<=dirb.length;o+=128){const e=new DataView(dirb.buffer,dirb.byteOffset+o,128);const nl=e.getUint16(64,true);let nm='';for(let i=0;i<(nl>>1)-1;i++)nm+=String.fromCharCode(e.getUint16(i*2,true));ents.push({nm,type:dirb[o+66],start:e.getUint32(116,true),size:e.getUint32(120,true)})}
 const ent=ents.find(e=>e.nm===want&&e.type===2);if(!ent)return null;
 if(ent.size>=cut)return read(ent.start,ent.size);
 const root=ents[0];const mini=read(root.start,root.size);const mfat=[];{const mfb=read(mf0);const mv=new DataView(mfb.buffer,mfb.byteOffset,mfb.byteLength);for(let i=0;i<mfb.length/4;i++)mfat.push(mv.getUint32(i*4,true))}
 const c=chain(ent.start,mfat);const out=new Uint8Array(c.length*ms);c.forEach((s,i)=>out.set(mini.subarray(s*ms,(s+1)*ms),i*ms));return out.subarray(0,ent.size)}
/* ---------- leitor MTEF ---------- */
class Un extends Error{}
class Rd{constructor(b,i){this.b=b;this.i=i||0}u8(){if(this.i>=this.b.length)throw new Un('eof');return this.b[this.i++]}u16(){const a=this.u8();return a|(this.u8()<<8)}done(){return this.i>=this.b.length}}
const nudge=r=>{if(r.u8()===128){r.u16();r.u16()}else r.u8()};
const ruler=r=>{const n=r.u8();for(let i=0;i<n;i++){r.u8();r.u16()}};
function objs(r,v,top){const out=[];
 for(;;){if(r.done()){if(top)return out;throw new Un('eof objs')}
  const tag=r.u8();if(tag===0)return out;
  let t,f;
  if(v===3){t=tag&15;f=tag&0xf0}else{t=tag;f=0}
  if(t===1){let o=0;if(v===3){if(f&0x80)nudge(r);if(f&0x40)r.u16();if(f&0x20)ruler(r);if(f&0x10){out.push({k:'line',c:null});continue}}else{o=r.u8();if(o&8)nudge(r);if(o&4)r.u16();if(o&2)ruler(r);if(o&1){out.push({k:'line',c:null});continue}}
   out.push({k:'line',c:objs(r,v)})}
  else if(t===2){let tf,ch=null,emb=[];
   if(v===3){if(f&0x80)nudge(r);tf=r.u8();ch=r.u16();if(f&0x20)emb=objs(r,v)}
   else{const o=r.u8();if(o&8)nudge(r);tf=r.u8();if(!(o&0x20))ch=r.u16();if(o&4){const c8=r.u8();if(ch===null)ch=c8}if(o&0x10){const c16=r.u16();if(ch===null)ch=c16}if(o&1)emb=objs(r,v)}
   out.push({k:'char',tf,ch,emb})}
  else if(t===3){if(v===3){if(f&0x80)nudge(r)}else{const o=r.u8();if(o&8)nudge(r)}
   const sel=r.u8();let vr=r.u8();if(v===5&&(vr&0x80))vr=((vr&0x7f)<<8)|r.u8();r.u8();out.push({k:'tmpl',sel,vr,c:objs(r,v)})}
  else if(t===4){if(v===3){if(f&0x80)nudge(r);r.u8();r.u8();if(f&0x20)ruler(r)}else{const o=r.u8();if(o&8)nudge(r);r.u8();r.u8();if(o&2)ruler(r)}out.push({k:'pile',c:objs(r,v)})}
  else if(t===5){if(v===3){if(f&0x80)nudge(r)}else{const o=r.u8();if(o&8)nudge(r)}
   r.u8();r.u8();r.u8();const rows=r.u8(),cols=r.u8();for(let i=0;i<Math.ceil((rows+1)*2/8);i++)r.u8();for(let i=0;i<Math.ceil((cols+1)*2/8);i++)r.u8();out.push({k:'matrix',rows,cols,c:objs(r,v)})}
  else if(t===6){if(v===3){if(f&0x80)nudge(r)}else{const o=r.u8();if(o&8)nudge(r)}r.u8();out.push({k:'emb'})}
  else if(t===7)ruler(r);
  else if(t===8){if(v===3){r.u8();while(r.u8());}else{r.u8();r.u8()}}
  else if(t===9){const a=r.u8();if(a===101)r.u16();else r.u8()}
  else if(t>=10&&t<=14){}
  else if(v===5&&t===15)r.u8();
  else if(v===5&&t===16){const o=r.u8();for(let i=0;i<(o&1?4:3);i++)r.u16();if(o&4)while(r.u8());}
  else if(v===5&&t===17){r.u8();while(r.u8());}
  else if(v===5&&t===19){while(r.u8());}
  else throw new Un('tag '+tag)}}
function parseMtef(data){data=U8(data);const cb=data[0]|(data[1]<<8);const b=data.subarray(cb);const v=b[0];
 if(v===3)return[3,objs(new Rd(b,5),3,true)];
 if(v!==5)throw new Un('ver');
 const r=new Rd(b,5);while(r.u8());r.u8();
 for(;;){const t=b[r.i];if(t===19){r.i++;while(r.u8());}else if(t===17){r.i+=2;while(r.u8());}else if(t===18){r.i++;break}else break}
 const st=r.i;
 for(let k=st;k<Math.min(st+80,b.length);k++){try{const rr=new Rd(b,k);const n=rr.u8();if(n>60)continue;for(let i=0;i<n;i++){if(rr.u8())rr.u8()}const res=objs(rr,5,true);if(rr.done())return[5,res]}catch(e){if(!(e instanceof Un))throw e}}
 throw new Un('prefs')}
/* ---------- MTEF -> OMML ---------- */
const ITAL={3:[129,131],5:[131,132]};const FENCE={0:['⟨','⟩'],1:['(',')'],2:['{','}'],3:['[',']'],4:['|','|'],5:['‖','‖'],6:['⌊','⌋'],7:['⌈','⌉']};
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const run=(it,t)=>'<m:r>'+(it?'':'<m:rPr><m:sty m:val="p"/></m:rPr>')+'<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">'+esc(t)+'</m:t></m:r>';
function flush(at){const out=[];let cur=null;for(const a of at){if(a[0]==='r'){if(cur&&cur[1]===a[1])cur[2]+=a[2];else{if(cur)out.push(cur);cur=['r',a[1],a[2]]}}else{if(cur){out.push(cur);cur=null}out.push(a)}}if(cur)out.push(cur);return out.map(a=>a[0]==='r'?run(a[1],a[2]):a[1]).join('')}
function mchar(v,e){const c=e.ch;if(c==null)throw new Un('nochar');if(e.emb&&e.emb.length)throw new Un('embell');
 if(c>=0xE000&&c<=0xF8FF){if(e.tf===152||(c>=0xEF00&&c<=0xEF0F)||(c>=0xEB00&&c<=0xEB0F))return['r',false,' '];throw new Un('pua')}
 const ch=String.fromCharCode(c===0xA0?0x20:c);const ital=ITAL[v].includes(e.tf)&&/\p{L}/u.test(ch);return['r',ital,ch]}
const isNull=l=>!l||l.c==null||l.c.length===0;
function seq(items,v,at){at=at||[];
 for(const e of items){
  if(e.k==='char')at.push(mchar(v,e));
  else if(e.k==='line'){if(e.c)seq(e.c,v,at)}
  else if(e.k==='pile'){const ls=e.c.filter(x=>x.k==='line');if(ls.length<=1){ls.forEach(l=>seq([l],v,at))}else at.push(['x','<m:eqArr><m:eqArrPr><m:baseJc m:val="center"/></m:eqArrPr>'+ls.map(l=>'<m:e>'+flush(seq(l.c||[],v))+'</m:e>').join('')+'</m:eqArr>'])}
  else if(e.k==='matrix'){const cells=e.c.filter(x=>x.k==='line');if(cells.length!==e.rows*e.cols)throw new Un('mx');let rs='';for(let i=0;i<e.rows;i++){rs+='<m:mr>';for(let j=0;j<e.cols;j++)rs+='<m:e>'+flush(seq(cells[i*e.cols+j].c||[],v))+'</m:e>';rs+='</m:mr>'}
   at.push(['x','<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="'+e.cols+'"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>'+rs+'</m:m>'])}
  else if(e.k==='tmpl')tmpl(e,v,at);
  else throw new Un('emb')}
 return at}
const body=(o,v)=>flush(seq(o.filter(x=>x.k!=='char'),v));
function tmpl(e,v,at){const{sel,vr}=e,ls=e.c.filter(x=>x.k==='line');
 const root=v===5?10:13,fr=v===5?11:14,scr=v===5?[27,28,29]:[15],obar=v===5?13:-1,ubar=v===5?12:-1;
 if(FENCE[sel]){let[l,r]=FENCE[sel];if((vr&3)===1)r='';else if((vr&3)===2)l='';at.push(['x','<m:d><m:dPr><m:begChr m:val="'+l+'"/><m:endChr m:val="'+r+'"/></m:dPr><m:e>'+body(e.c,v)+'</m:e></m:d>'])}
 else if(sel===root){if(!ls.length)throw new Un('root');const deg=ls.length>1&&!isNull(ls[1])?ls[1]:null;
  at.push(['x',deg?'<m:rad><m:radPr/><m:deg>'+flush(seq(deg.c,v))+'</m:deg><m:e>'+flush(seq(ls[0].c||[],v))+'</m:e></m:rad>':'<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>'+flush(seq(ls[0].c||[],v))+'</m:e></m:rad>'])}
 else if(sel===fr){if(ls.length<2)throw new Un('fr');at.push(['x','<m:f><m:num>'+flush(seq(ls[0].c||[],v))+'</m:num><m:den>'+flush(seq(ls[1].c||[],v))+'</m:den></m:f>'])}
 else if(scr.includes(sel)){if(ls.length<2)throw new Un('scr');const a=ls[0],b=ls[1];let base;
  if(at.length){const last=at.pop();if(last[0]==='r'&&last[2].length>1){at.push(['r',last[1],last[2].slice(0,-1)]);base=flush([['r',last[1],last[2].slice(-1)]])}else base=flush([last])}else base=run(true,'');
  const sub=isNull(a)?null:flush(seq(a.c,v)),sup=isNull(b)?null:flush(seq(b.c,v));
  at.push(['x',sub!==null&&sup!==null?'<m:sSubSup><m:sSubSupPr/><m:e>'+base+'</m:e><m:sub>'+sub+'</m:sub><m:sup>'+sup+'</m:sup></m:sSubSup>':sup!==null?'<m:sSup><m:sSupPr/><m:e>'+base+'</m:e><m:sup>'+sup+'</m:sup></m:sSup>':sub!==null?'<m:sSub><m:sSubPr/><m:e>'+base+'</m:e><m:sub>'+sub+'</m:sub></m:sSub>':base])}
 else if((sel===obar||sel===ubar)&&ls.length){at.push(['x','<m:bar><m:barPr><m:pos m:val="'+(sel===obar?'top':'bot')+'"/></m:barPr><m:e>'+flush(seq(ls[0].c||[],v))+'</m:e></m:bar>'])}
 else throw new Un('tmpl '+sel+'.'+vr+' v'+v)}
function oleToOmml(bytes){const d=cfbStream(bytes,'Equation Native');if(!d)throw new Un('noeq');const[v,t]=parseMtef(d);return'<m:oMath>'+flush(seq(t,v))+'</m:oMath>'}
/* ---------- aplica no .docx (base64) ---------- */
const RUN=/<w:r(?: [^>]*)?>(?:(?!<\/w:r>)[\s\S])*?<w:object[ >][\s\S]*?<\/w:object>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g;
async function fixDocxEq(b64){
 const z=await JSZip.loadAsync(b64,{base64:true});const f=z.file('word/document.xml');if(!f)return null;
 let doc=await f.async('string');if(doc.indexOf('ProgID="Equation')<0)return null;
 const relx=await z.file('word/_rels/document.xml.rels').async('string');const rm={};
 for(const m of relx.matchAll(/<Relationship [^>]*>/g)){const i=/Id="([^"]+)"/.exec(m[0]),g=/Target="([^"]+)"/.exec(m[0]);if(i&&g)rm[i[1]]=g[1]}
 const reps=[];doc.replace(RUN,s=>{if(s.indexOf('ProgID="Equation')>=0)reps.push(s);return s});
 let ok=0,fail=0;const map=new Map();
 for(const s of reps){const rid=/<o:OLEObject[^>]*r:id="([^"]+)"/.exec(s);let x=null;
  try{if(rid&&rm[rid[1]]){const bin=await z.file('word/'+rm[rid[1]]).async('uint8array');x=oleToOmml(bin);ok++}}catch(e){fail++}
  if(x)map.set(s,x)}
 if(!ok)return null;
 doc=doc.replace(RUN,s=>map.has(s)?map.get(s):s);
 if(doc.slice(0,4000).indexOf('xmlns:m=')<0)doc=doc.replace('<w:document ','<w:document xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" ');
 z.file('word/document.xml',doc);
 return{b64:await z.generateAsync({type:'base64',compression:'DEFLATE'}),ok,fail}}
/* ---------- alternativas no padrão A) B) C) D) E) ---------- */
function fixAlt(doc){
 /* percorre o texto do documento inteiro (w:t) e acha o último conjunto a) b) c) d) [e)] em sequência */
 const items=[];let stream='';const re=/<\/w:p>|<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g;let m;
 while((m=re.exec(doc))){if(m[1]===undefined){stream+='\n';continue}
  const at=m.index+m[0].indexOf('>')+1;items.push({s:stream.length,d:at,n:m[1].length});stream+=m[1]}
 let best=null;
 for(const strict of[true,false]){
  const cand=[],LR=strict?/(?<![A-Za-z])(\()?([a-eA-E])\)/g:/(\()?([a-eA-E])\)/g;let c;
  while((c=LR.exec(stream))){const open=c[1]?c.index:-1;cand.push({o:open,l:c.index+(c[1]?1:0),c:c[2].toLowerCase().charCodeAt(0)-97})}
  for(let i=cand.length-1;i>=0&&!best;i--){if(cand[i].c!==0)continue;const seq=[cand[i]];let need=1;
   for(let j=i+1;j<cand.length&&need<5;j++)if(cand[j].c===need){seq.push(cand[j]);need++}
   if(seq.length>=4)best=seq}
  if(best)break
  if(strict)continue
  /* conjunto incompleto ou fora de ordem (ex.: 3 alternativas, ou em colunas): usa o que vem depois do último "a)" */
  for(let i=cand.length-1;i>=0;i--){if(cand[i].c!==0)continue;const t=cand.slice(i);const seen=new Set(t.map(x=>x.c));if(seen.size>=3){best=t;break}}}
 if(!best)return doc;
 const loc=x=>{let lo=0,hi=items.length-1;while(lo<hi){const mid=(lo+hi+1)>>1;if(items[mid].s<=x)lo=mid;else hi=mid-1}const it=items[lo];return x<it.s+it.n?it.d+(x-it.s):-1};
 const ed=[];
 for(const q of best){const pl=loc(q.l);if(pl<0)continue;const ch=doc[pl];
  if(ch!==ch.toUpperCase())ed.push({p:pl,r:ch.toUpperCase()});
  if(q.o>=0){const po=loc(q.o);if(po>=0&&doc[po]==='(')ed.push({p:po,r:''})}}
 if(!ed.length)return doc;
 ed.sort((x,y)=>y.p-x.p);let out=doc;for(const e of ed)out=out.slice(0,e.p)+e.r+out.slice(e.p+1);
 return out}
async function fixDocxAlt(b64){
 const z=await JSZip.loadAsync(b64,{base64:true});const f=z.file('word/document.xml');if(!f)return null;
 const doc=await f.async('string');let n;try{n=fixAlt(doc)}catch(e){return null}
 if(n===doc)return null;z.file('word/document.xml',n);
 return{b64:await z.generateAsync({type:'base64',compression:'DEFLATE'}),ok:0,fail:0}}
async function fixDocxGab(b64){
 const z=await JSZip.loadAsync(b64,{base64:true});const f=z.file('word/document.xml');if(!f)return null;
 const doc=await f.async('string');let n=0;
 const out=doc.replace(/<w:p[ >][\s\S]*?<\/w:p>/g,p=>{if(p.slice(3).search(/<w:p[ >]/)>=0||/<w:drawing|<w:pict|<m:oMath|<w:object|<w:tab\/?>.*<w:br/.test(p))return p;
  const t=(p.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g)||[]).map(x=>x.replace(/<[^>]+>/g,'')).join('');
  if(/^\s*(resposta|gabarito)\s*(correta)?\s*:?\s*[\[\(]?\s*[A-E]\s*[\]\)]?\s*\.?\s*$/i.test(t)){n++;return''}return p});
 if(!n)return null;z.file('word/document.xml',out);
 return{b64:await z.generateAsync({type:'base64',compression:'DEFLATE'}),ok:0,fail:0}}
async function fixDocx(b64){const r0=await fixDocxGab(b64);const a=r0?r0.b64:b64;const r1=await fixDocxAlt(a);const r2=await fixDocxEq(r1?r1.b64:a);return r2||r1||r0}
window.EQFIX={fixDocxGab,fixDocx,fixAlt,oleToOmml,cfbStream,parseMtef};
})();
