/* Papéis: administrador vê "Usuários e permissões"; estudante é enviado para a área do estudante. */
(function(){
if(!window.BQAUTH||!BQAUTH.logged())return;
BQAUTH.eu().then(e=>{
 if(!e)return;
 if(e.papel==='aluno'){location.replace('aluno.html');return}
 try{localStorage.setItem('bq_papel',e.papel)}catch(x){}
 if(e.papel!=='admin')return;
 const add=()=>{const p=document.querySelector('.menu .pop');if(!p||document.getElementById('bqUsr'))return;
  const b=document.createElement('button');b.id='bqUsr';b.textContent='👥 Usuários e permissões';b.onclick=()=>location.href='usuarios.html';p.insertBefore(b,p.firstChild)};
 add();document.addEventListener('DOMContentLoaded',add);setTimeout(add,800);setTimeout(add,2500)
}).catch(()=>{})})();
