/*
 * auth.js — Inicio de sesión, registro y cierre de sesión
 * Cambiar entre "Entrar" y "Crear cuenta" limpia los mensajes anteriores.
 * Si el correo ya tiene cuenta, la app avisa y cambia a "Entrar".
 */

/* Muestra un mensaje bajo el formulario. kind: 'error' (rojo) o 'warn' (amarillo) */
function showMsg(text,kind='error'){
  const el=$('a-msg');
  el.textContent=text;
  el.className=kind==='warn'?'alert a-warn':'neg';
}

/* Traduce los errores más comunes de Supabase a un texto claro */
function traducir(msg){
  if(/Invalid login credentials/i.test(msg)) return 'Correo o contraseña incorrectos.';
  if(/Email not confirmed/i.test(msg)) return 'Confirma tu correo antes de entrar. Revisa tu bandeja de entrada.';
  if(/Password should be at least/i.test(msg)) return 'La contraseña debe tener al menos 8 caracteres.';
  return msg;
}

/* Cambia entre "Entrar" y "Crear cuenta" y limpia el mensaje anterior */
function mode(m){
  authMode=m;
  $('a-msg').textContent='';
  $('a-msg').className='neg';
  $('a-name').classList.toggle('hide',m==='login');
  $('a-submit').textContent=m==='login'?'Entrar':'Crear cuenta';
  $('m-login').classList.toggle('on',m==='login');
  $('m-signup').classList.toggle('on',m==='signup');
}

async function _authSubmit(ev){
  ev.preventDefault();
  const email=$('a-email').value.trim(), password=$('a-pass').value, name=$('a-name').value.trim();
  $('a-msg').textContent='';

  /* Entrar */
  if(authMode==='login'){
    const r=await sb.auth.signInWithPassword({email,password});
    if(r.error) return showMsg(traducir(r.error.message));
    return init();
  }

  /* Crear cuenta */
  const r=await sb.auth.signUp({email,password,options:{data:{name:name||email.split('@')[0]}}});

  // Supabase puede responder con error, o sin error y sin identidades si el correo ya existe
  const yaExiste=r.error
    ? /already|registered/i.test(r.error.message)
    : (r.data.user&&(r.data.user.identities||[]).length===0);
  if(yaExiste){
    mode('login');
    return showMsg('Ya existe una cuenta con este correo. Inicia sesión con tu contraseña.','warn');
  }

  if(r.error) return showMsg(traducir(r.error.message));
  if(!r.data.session) return showMsg('Te enviamos un correo para confirmar tu cuenta. Confírmala y luego inicia sesión.','warn');
  init();
}

async function logout(){await sb.auth.signOut();location.reload()}
const displayName=()=>user.user_metadata?.name||user.email.split('@')[0];

/* Envoltorio con pantalla de espera */
function authSubmit(ev){ev.preventDefault();return conEspera(()=>_authSubmit(ev),'Entrando…')}
