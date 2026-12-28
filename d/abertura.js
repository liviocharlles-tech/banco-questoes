/* Abertura do app: GIF animado em tela cheia (1x por dia por aparelho; ?abertura=1 força) */
(function(){
var hoje=new Date().toISOString().slice(0,10),force=/[?&]abertura=1/.test(location.search);
try{if(!force&&localStorage.getItem('bq_ab')===hoje)return}catch(e){}
if(window.__bqAb)return;window.__bqAb=1;
var css=document.createElement('style');css.textContent='#bqAb{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 25% 15%,#1aa6ff 0%,#1f4fe0 55%,#12307f 100%);opacity:0;transition:opacity .35s ease}#bqAb.on{opacity:1}#bqAb img{width:min(100vw,calc(100vh*1.7777));max-height:100vh;object-fit:contain;display:block}#bqAb button{position:absolute;right:16px;top:16px;left:auto!important;width:auto!important;margin:0!important;border:0;border-radius:999px;padding:9px 16px;font:600 14px system-ui,sans-serif;background:rgba(255,255,255,.92);color:#12307f;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.3)}#bqAb .bar{position:absolute;left:0;bottom:0;height:4px;background:#ffd400;width:0}@media(prefers-reduced-motion:reduce){#bqAb{display:none}}';
document.head.appendChild(css);
var im=new Image(),ov=document.createElement('div'),t;ov.id='bqAb';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Abertura');
function fecha(){clearTimeout(t);ov.classList.remove('on');setTimeout(function(){ov.remove();css.remove()},400)}
im.alt='Banco de Questões';
im.onload=function(){
 try{localStorage.setItem('bq_ab',hoje)}catch(e){}
 var b=document.createElement('button');b.type='button';b.textContent='Pular ›';b.onclick=fecha;
 var bar=document.createElement('div');bar.className='bar';
 ov.appendChild(im);ov.appendChild(b);ov.appendChild(bar);document.body.appendChild(ov);
 requestAnimationFrame(function(){ov.classList.add('on');bar.style.transition='width 8s linear';bar.style.width='100%'});
 t=setTimeout(fecha,8200);ov.addEventListener('click',function(e){if(e.target===ov)fecha()});
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'){fecha();document.removeEventListener('keydown',k)}});
};
im.src='abertura.gif?v=1';
})();
