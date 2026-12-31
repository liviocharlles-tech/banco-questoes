/* Abertura: toda vez que a tela de login abre; no app, 1x por sessão */
(function(){
var hoje=new Date().toISOString().slice(0,10),force=/[?&]abertura=1/.test(location.search);
var login=/(^|\/)(index\.html)?$/.test(location.pathname);
if(!force&&/[?&]saiu=1/.test(location.search))return;
try{if(!force&&!login&&sessionStorage.getItem('bq_ab3'))return}catch(e){}
if(window.__bqAb)return;window.__bqAb=1;
var css=document.createElement('style');css.textContent='#bqAb{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#0d2a78;opacity:0;transition:opacity .35s ease}#bqAb.on{opacity:1}#bqAb video{width:min(100vw,calc(100vh*1.7777));max-height:100vh;object-fit:contain;display:block;background:#0d2a78}#bqAb button{position:absolute;top:14px;left:auto!important;width:auto!important;margin:0!important;border:0;border-radius:999px;padding:9px 16px;font:600 14px system-ui,sans-serif;background:rgba(255,255,255,.92);color:#12307f;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.3)}#bqAb .sk{right:14px}#bqAb .so{left:14px!important}#bqAb .bar{position:absolute;left:0;bottom:0;height:4px;background:#ffd400;width:0}@media(prefers-reduced-motion:reduce){#bqAb{display:none}}';
document.head.appendChild(css);
var v=document.createElement('video'),ov=document.createElement('div'),t,ok=false;ov.id='bqAb';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Abertura');
v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.src='abertura.mp4?v=1';
function fecha(){clearTimeout(t);if(fim){var f=fim;fim=null;setTimeout(f,350)}try{v.pause()}catch(e){}ov.classList.remove('on');setTimeout(function(){ov.remove();css.remove()},400)}
function mostra(){if(ok)return;ok=true;
 try{sessionStorage.setItem('bq_ab3','1')}catch(e){}
 var sk=document.createElement('button');sk.type='button';sk.className='sk';sk.textContent='Pular ›';sk.onclick=fecha;
 var so=document.createElement('button');so.type='button';so.className='so';so.textContent='🔊 Ligar som';
 so.onclick=function(){v.muted=!v.muted;so.textContent=v.muted?'🔊 Ligar som':'🔇 Desligar som';if(v.paused)v.play().catch(function(){})};
 var bar=document.createElement('div');bar.className='bar';
 ov.appendChild(v);ov.appendChild(sk);ov.appendChild(so);ov.appendChild(bar);document.body.appendChild(ov);
 requestAnimationFrame(function(){ov.classList.add('on')});
 var d=v.duration&&isFinite(v.duration)?v.duration:10;bar.style.transition='width '+d+'s linear';requestAnimationFrame(function(){bar.style.width='100%'});
 v.play().catch(function(){});
 t=setTimeout(fecha,(d+4)*1000);v.addEventListener('ended',fecha);
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'){fecha();document.removeEventListener('keydown',k)}});
}
var fim=null;window.__bqAbWait=function(){return ok&&document.getElementById('bqAb')?new Promise(function(r){fim=r}):Promise.resolve()};
v.addEventListener('error',function(){fecha()});
mostra();v.load();
})();
