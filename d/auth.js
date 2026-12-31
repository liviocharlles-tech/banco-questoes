/* Login do Banco de Questões (Supabase Auth + Storage privado). Só a chave pública (anon) fica aqui. */
(function(){
const URL='https://wzfstallegpihgihiefg.supabase.co';
const KEY='sb_publishable_TcrH8oRXCNM3x_AMbK9MPA_p9Mt4nRn';
const SK='bq_sess';
/* login vale por 30 min de inatividade (renovado enquanto você usa o app); passou disso, pede e-mail e senha */
var MAXI=30*60*1000;function alive(){try{var t=+localStorage.getItem('bq_ult');if(t&&Date.now()-t<MAXI)return true;return sessionStorage.getItem('bq_vivo')==='1'&&!!t}catch(e){return true}}
function toca(){try{if(localStorage.getItem(SK)&&alive())localStorage.setItem('bq_ult',String(Date.now()))}catch(e){}}
function get(){let s=null;try{s=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){return null}
 if(s&&!alive()){try{localStorage.removeItem(SK)}catch(e){}return null}return s}
function put(s){try{if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)}catch(e){}}
function norm(j){return{access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,email:(j.user&&j.user.email)||''}}
async function login(email,senha){
 const r=await fetch(URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:email,password:senha})});
 const j=await r.json();if(!r.ok)throw new Error(j.error_description||j.msg||'Falha no login');
 const s=norm(j);put(s);try{localStorage.setItem('bq_ult',String(Date.now()));sessionStorage.setItem('bq_vivo','1')}catch(e){}return s}
function refreshSync(s){
 try{const x=new XMLHttpRequest();x.open('POST',URL+'/auth/v1/token?grant_type=refresh_token',false);x.setRequestHeader('apikey',KEY);x.setRequestHeader('Content-Type','application/json');x.send(JSON.stringify({refresh_token:s.refresh}));
  if(x.status===200){const n=norm(JSON.parse(x.responseText));if(!n.email)n.email=s.email;put(n);return n}}catch(e){}
 put(null);return null}
function session(){let s=get();if(!s)return null;if(s.exp-Date.now()<90000)s=refreshSync(s);return s}
function token(){const s=session();return s?s.access:null}
function headers(){const t=token();return{apikey:KEY,Authorization:'Bearer '+(t||KEY)}}
function objUrl(nome){return URL+'/storage/v1/object/banco-questoes/'+nome}
function getTextSync(nome){const x=new XMLHttpRequest();x.open('GET',objUrl(nome),false);x.setRequestHeader('Cache-Control','no-cache');const h=headers();for(const k in h)x.setRequestHeader(k,h[k]);x.send();return{status:x.status,text:x.responseText}}
async function getText(nome){const r=await fetch(objUrl(nome),{headers:headers(),cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status+' em '+nome);return r.text()}
async function putFile(nome,blob,tipo){const r=await fetch(objUrl(nome),{method:'POST',headers:Object.assign({'x-upsert':'true','Content-Type':tipo||'application/javascript'},headers()),body:blob});if(!r.ok)throw new Error('HTTP '+r.status+' '+(await r.text()).slice(0,120));return true}
async function rpc(fn,args){const t=token();const r=await fetch(URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+(t||KEY),'Content-Type':'application/json'},body:JSON.stringify(args||{})});
 const tx=await r.text();let j=null;try{j=tx?JSON.parse(tx):null}catch(e){}
 if(!r.ok)throw new Error((j&&(j.message||j.msg))||('HTTP '+r.status));return j}
async function eu(){const a=await rpc('bq_eu',{});return a&&a[0]?a[0]:null}
async function signup(email,senha,nome){
 const r=await fetch(URL+'/auth/v1/signup?redirect_to='+encodeURIComponent('https://liviocharlles-tech.github.io/banco-questoes/'),{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email:email,password:senha,data:{nome:nome||''}})});
 const j=await r.json();if(!r.ok)throw new Error(j.msg||j.error_description||j.message||'Falha ao criar a conta');return j}
function logout(){put(null);try{localStorage.removeItem('bq_ult')}catch(e){}try{window.close()}catch(e){}setTimeout(function(){location.replace('index.html?saiu=1')},300)}
var _tk=0;['click','keydown','touchstart','scroll'].forEach(function(e){addEventListener(e,function(){var n=Date.now();if(n-_tk>20000){_tk=n;toca()}},{passive:true,capture:true})});
setInterval(function(){if(!document.hidden)toca()},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&localStorage.getItem(SK)&&!alive()){try{localStorage.removeItem(SK)}catch(e){}if(!/(^|\/)(index\.html)?$/.test(location.pathname))location.replace('index.html')}else if(!document.hidden)toca()});
toca();
window.BQAUTH={login,session,token,logged:()=>!!get(),email:()=>(get()||{}).email||'',getTextSync,getText,putFile,logout,rpc,eu,signup};
})();
