/* Botão "Instalar aplicativo" + registro do service worker. */
(function(){
try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){})}catch(e){}
var standalone=window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(standalone)return;
var ev=null,ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var b=null;
function mk(){if(b||!document.body)return;b=document.createElement('button');b.id='bqInst';b.type='button';b.textContent='📲 Instalar aplicativo';
 b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:70;background:#1c8a4d;color:#fff;border:0;border-radius:999px;padding:11px 16px;font:600 14px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3);cursor:pointer';
 b.onclick=function(){
  if(ev){ev.prompt();ev.userChoice.then(function(){ev=null;b.remove();b=null})}
  else if(ios)alert('No iPhone/iPad (Safari):\n1) Toque no botão de compartilhar (quadrado com seta).\n2) Escolha "Adicionar à Tela de Início".\n3) Toque em Adicionar.');
  else alert('Para instalar:\n• Android (Chrome): toque nos três pontinhos (⋮) e escolha "Instalar app" ou "Adicionar à tela inicial".\n• Computador (Chrome/Edge): clique no ícone de instalar na barra de endereço.');};
 document.body.appendChild(b)}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;mk()});
window.addEventListener('appinstalled',function(){if(b){b.remove();b=null}});
if(document.readyState!=='loading')setTimeout(mk,1200);else document.addEventListener('DOMContentLoaded',function(){setTimeout(mk,1200)});
})();
