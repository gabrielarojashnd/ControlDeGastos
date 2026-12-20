/*
 * auth.js — Inicio de sesión
 * Registro, inicio de sesión y cierre de sesión con Supabase Auth.
 * La sesión se guarda en el navegador, así que no hay que volver a entrar cada vez.
 */

/* ===== AUTH ===== */
function mode(m){
  authMode=m;
  $('a-name').classList.toggle('hide',m==='login');
  $('a-submit').textContent=m==='login'?'Entrar':'Crear cuenta';
  $('m-login').classList.toggle('on',m==='login');$('m-signup').classList.toggle('on',m==='signup');
}
async function authSubmit(ev){
  ev.preventDefault();
  const email=$('a-email').value.trim(), password=$('a-pass').value, name=$('a-name').value.trim();
  $('a-msg').textContent='';
  const r=authMode==='login'
    ? await sb.auth.signInWithPassword({email,password})
    : await sb.auth.signUp({email,password,options:{data:{name:name||email.split('@')[0]}}});
  if(r.error) return $('a-msg').textContent=r.error.message;
  if(authMode==='signup'&&!r.data.session) return $('a-msg').textContent='Revisa tu correo para confirmar la cuenta y luego entra.';
  init();
}
async function logout(){await sb.auth.signOut();location.reload()}
const displayName=()=>user.user_metadata?.name||user.email.split('@')[0];

