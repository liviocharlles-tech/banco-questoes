/* Gerador de slides (.pptx) — monta o arquivo no navegador a partir do modelo (pptmodelo.js) e do JSZip */
(function(){
const NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const PNS='http://schemas.openxmlformats.org/presentationml/2006/main';
const clean=s=>String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g,'').replace(/\t/g,' ');
const esc=s=>clean(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* texto com ^{sobrescrito} e _{subscrito} */
function runs(text,o){return String(text).split(/(\^\{[^}]*\}|_\{[^}]*\})/).filter(Boolean).map(p=>{let base='';
 if(p.startsWith('^{')){p=p.slice(2,-1);base=' baseline="30000"'}else if(p.startsWith('_{')){p=p.slice(2,-1);base=' baseline="-25000"'}
 return '<a:r><a:rPr lang="pt-BR" sz="'+Math.round(o.sz*100)+'" b="'+(o.b?1:0)+'" i="'+(o.i?1:0)+'"'+base+'><a:solidFill><a:srgbClr val="'+(o.c||'000000')+'"/></a:solidFill><a:latin typeface="'+(o.f||'Calibri')+'"/></a:rPr><a:t>'+esc(p)+'</a:t></a:r>'}).join('')}
/* parts: [[texto,{sz,b,i,c,f}],...] */
function para(parts,algn,ln,marL,ind){return '<a:p><a:pPr marL="'+(marL||0)+'" indent="'+(ind||0)+'" algn="'+(algn||'l')+'"><a:lnSpc><a:spcPct val="'+((ln||110)*1000)+'"/></a:lnSpc></a:pPr>'+parts.map(p=>runs(p[0],p[1])).join('')+'</a:p>'}
function Sld(){this.id=1;this.sp=[];this.an=[];this.media=[]}
Sld.prototype.tb=function(x,y,w,h,paras,op){op=op||{};const id=++this.id;
 const fill=op.fill?'<a:solidFill><a:srgbClr val="'+op.fill+'"/></a:solidFill>':'<a:noFill/>';
 this.sp.push('<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+(op.name||'Texto')+' '+id+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'+fill+'</p:spPr><p:txBody><a:bodyPr wrap="square" lIns="'+(op.ins||91440)+'" anchor="'+(op.anchor||'t')+'"><a:spAutoFit/></a:bodyPr><a:lstStyle/>'+paras.join('')+'</p:txBody></p:sp>');
 if(op.anim)this.an.push({id,bg:!!op.fill});return id};
Sld.prototype.band=function(label,color,src){const id=++this.id;
 this.sp.push('<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Faixa"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="60000" y="800000"/><a:ext cx="12072000" cy="560000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 35000"/></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="260000" rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="pt-BR" sz="2200" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>'+esc(label)+'</a:t></a:r></a:p></p:txBody></p:sp>');
 if(src)this.tb(4500000,800000,7450000,560000,[para([[src,{sz:16,b:1,i:1,c:'FFFFFF',f:'Arial'}]],'r',100)],{name:'Fonte'})};
Sld.prototype.pic=function(bytes,x,y,w,h){const n=this.media.length+1,id=++this.id;this.media.push({bytes});
 this.sp.push('<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="Imagem '+id+'"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdM'+n+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>');return id};
Sld.prototype.timing=function(){if(!this.an.length)return'';let c=2;const nid=()=>++c;
 const mains=this.an.map(a=>{const o=nid(),m=nid(),e=nid(),s1=nid(),s2=nid();
  return '<p:par><p:cTn id="'+o+'" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="'+m+'" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="'+e+'" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="'+s1+'" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="'+a.id+'"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="'+s2+'" dur="500"/><p:tgtEl><p:spTgt spid="'+a.id+'"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'}).join('');
 const bld=this.an.map(a=>'<p:bldP spid="'+a.id+'" grpId="0"'+(a.bg?' animBg="1"':'')+'/>').join('');
 return '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'+mains+'</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>'+bld+'</p:bldLst></p:timing>'};
Sld.prototype.xml=function(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld '+NS+'><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'+this.sp.join('')+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'+this.timing()+'</p:sld>'};

const fit=(w,h,mw,mh)=>{const k=Math.min(mw/w,mh/h);return[Math.round(w*k),Math.round(h*k)]};
const EN='E50A7A',VE='C84B00',NAVY='1F4E9E';
const bandColor=o=>/enem/i.test(o||'')?EN:/vestib|uece|unicamp|fuvest|ime|ita|uerj|espm|famerp|uel|ufpe|ufpb|upe|ssa/i.test(o||'')?VE:NAVY;

/* ---- slides ---- */
function cover(o){const s=new Sld();
 s.tb(500000,2000000,11200000,1500000,[para([[o.title||'Aula de Matemática',{sz:40,b:1,c:'1F3A6E',f:'Arial'}]],'ctr',100)],{name:'Titulo'});
 const sub=[o.serie,o.volume].filter(Boolean).join(' · ');
 if(sub)s.tb(500000,3700000,11200000,600000,[para([[sub,{sz:24,c:'444444',f:'Arial'}]],'ctr',100)],{name:'Subtitulo'});
 const lines=[o.prof&&('Prof.: '+o.prof),o.escola].filter(Boolean);
 if(lines.length)s.tb(500000,4600000,11200000,900000,lines.map(t=>para([[t,{sz:20,c:'666666',f:'Arial'}]],'ctr',110)),{name:'Autor'});
 return[s]}
function bullets(title,items){const s=new Sld();
 s.tb(267793,840000,11656414,600000,[para([[title,{sz:30,b:1,f:'Arial'}]],'ctr',100)],{name:'Titulo'});
 const n=items.join('').length,sz=n>700?18:n>450?20:24;
 s.tb(500000,1600000,11200000,4300000,items.map(t=>para([['•  ',{sz,c:'1F4E9E',b:1,f:'Arial'}],[t,{sz,f:'Arial'}]],'l',120,342900,-342900)),{name:'Lista'});return[s]}
/* item: {n,label,src,color,mode:'text'|'img',paras:[{k:'stem'|'opt',t}],png:{bytes,w,h},gabTitle,gabLines,solLong:[..]} */
function question(it){const out=[];const s=new Sld();const col=it.color||NAVY;s.band(it.label,col,it.src);
 const hasGab=!!(it.gabTitle);const LW=hasGab?7700000:11760000;
 if(it.mode==='img'&&it.png){const[w,h]=fit(it.png.w,it.png.h,LW,5100000);s.pic(it.png.bytes,200000,1500000,w,h)}
 else{const ps=it.paras||[];const tot=ps.reduce((a,p)=>a+p.t.length,0);const sz=tot<520?20:tot<640?18:tot<900?16:14;
  const L=ps.map((p,i)=>{if(p.k==='opt')return para([[p.t,{sz,i:1,f:'Calibri'}]],'l',125,442913+120000,0);
   if(i===0)return para([[it.n+'.\t',{sz,b:1,i:1,c:'943734',f:'Arial'}],[p.t,{sz,i:1,f:'Calibri'}]],'just',110,442913,-442913);
   return para([[p.t,{sz,i:1,f:'Calibri'}]],'just',110,442913,0)});
  s.tb(200000,1450000,LW,500000,L,{name:'Questao'})}
 if(hasGab){const g=[para([[it.gabTitle,{sz:22,b:1,c:'C00000',f:'Arial'}]],'l',115)].concat((it.gabLines||[]).map(t=>para([[t,{sz:it.gabLines.join('').length>420?15:17,c:'C00000',f:'Arial'}]],'l',115)));
  s.tb(8100000,1500000,3850000,600000,g,{fill:'FDEFEF',name:'Resposta',anim:true})}
 out.push(s);
 if(it.solLong&&it.solLong.length){const r=new Sld();r.band('RESOLUÇÃO – QUESTÃO '+it.n,'C00000',it.src);
  const n=it.solLong.join('').length,sz=n>1500?16:n>900?18:n>500?20:22;
  r.tb(300000,1500000,11500000,600000,it.solLong.map(t=>para([[t,{sz,f:'Arial'}]],'l',125)),{name:'Resolucao'});out.push(r)}
 return out}
function thanks(){const s=new Sld();s.tb(500000,2800000,11200000,1200000,[para([['Bons estudos!',{sz:44,b:1,c:'1F3A6E',f:'Arial'}]],'ctr',100)],{name:'Fim'});return[s]}

async function build(slides,progress){
 const zip=await JSZip.loadAsync(window.PPT_TPL,{base64:true});
 let ct=await zip.file('[Content_Types].xml').async('string'),pr=await zip.file('ppt/presentation.xml').async('string'),rl=await zip.file('ppt/_rels/presentation.xml.rels').async('string');
 if(!/Extension="png"/i.test(ct))ct=ct.replace('<Override','<Default Extension="png" ContentType="image/png"/><Override');
 let ov='',ids='',rels='',mc=0;
 slides.forEach((s,i)=>{const k=i+1;let r='<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>';
  s.media.forEach((m,j)=>{const nm='bq'+(++mc)+'.png';zip.file('ppt/media/'+nm,m.bytes);r+='<Relationship Id="rIdM'+(j+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/'+nm+'"/>'});
  zip.file('ppt/slides/slide'+k+'.xml',s.xml());zip.file('ppt/slides/_rels/slide'+k+'.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+r+'</Relationships>');
  ov+='<Override PartName="/ppt/slides/slide'+k+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>';
  ids+='<p:sldId id="'+(255+k)+'" r:id="rIdS'+k+'"/>';rels+='<Relationship Id="rIdS'+k+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide'+k+'.xml"/>'});
 ct=ct.replace('</Types>',ov+'</Types>');
 pr=pr.replace('<p:sldIdLst/>','<p:sldIdLst>'+ids+'</p:sldIdLst>');
 rl=rl.replace('</Relationships>',rels+'</Relationships>');
 zip.file('[Content_Types].xml',ct);zip.file('ppt/presentation.xml',pr);zip.file('ppt/_rels/presentation.xml.rels',rl);
 try{zip.remove('docProps/thumbnail.jpeg');let rr=await zip.file('_rels/.rels').async('string');rr=rr.replace(/<Relationship [^>]*thumbnail[^>]*\/>/,'');zip.file('_rels/.rels',rr)}catch(e){}
 zip.forEach((p,f)=>{if(f.dir)delete zip.files[p]});
 return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation',compression:'DEFLATE'},m=>progress&&progress(m.percent))}
window.PPTGEN={cover,bullets,question,thanks,build,bandColor,fit};
})();
