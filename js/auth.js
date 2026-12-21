/*
 * auth.js — Inicio de sesión, registro, recuperar contraseña y cierre de sesión
 * - Botón de ojo para ver u ocultar la contraseña.
 * - "¿Olvidaste tu contraseña?" envía un correo con un enlace para cambiarla.
 * - Al abrir ese enlace, la app muestra el formulario de nueva contraseña.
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
  if(/should be different/i.test(msg)) return 'La nueva contraseña debe ser distinta a la anterior.';
  return msg;
}

/* Cambia entre "Entrar" y "Crear cuenta" y limpia el mensaje anterior */
function mode(m){
  authMode=m;
  $('a-msg').textContent='';
  $('a-msg').className='neg';
  $('a-name').classList.toggle('hide',m==='login');
  $('a-submit').textContent=m==='login'?'Entrar':'Crear cuenta';
  $('a-olvide').classList.toggle('hide',m!=='login');
  $('m-login').classList.toggle('on',m==='login');
  $('m-signup').classList.toggle('on',m==='signup');
}

/* Botón de ojo: muestra u oculta el texto de un campo de contraseña */
function togglePass(id,btn){
  const el=$(id), ver=el.type==='password';
  el.type=ver?'text':'password';
  btn.querySelector('.mi').textContent=ver?'visibility_off':'visibility';
}

/* Entrar o crear cuenta */
async function _authSubmit(ev){
  const email=$('a-email').value.trim(), password=$('a-pass').value, name=$('a-name').value.trim();
  $('a-msg').textContent='';

  if(authMode==='login'){
    const r=await sb.auth.signInWithPassword({email,password});
    if(r.error) return showMsg(traducir(r.error.message));
    return init();
  }

  const r=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname,data:{name:name||email.split('@')[0]}}});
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
function authSubmit(ev){
  ev.preventDefault();
  return conEspera(()=>_authSubmit(ev), authMode==='login'?'Entrando…':'Creando cuenta…');
}

/* Envía un correo para restablecer la contraseña */
async function olvidePass(){
  const email=$('a-email').value.trim();
  if(!email) return showMsg('Escribe tu correo y vuelve a tocar "¿Olvidaste tu contraseña?".','warn');
  const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  if(error) return showMsg(traducir(error.message));
  showMsg('Si el correo está registrado, te enviamos un enlace para cambiar tu contraseña.','warn');
}

/* Guarda la nueva contraseña después de abrir el enlace del correo */
async function _guardarNuevaPass(ev){
  const pass=$('n-pass').value;
  const{error}=await sb.auth.updateUser({password:pass});
  if(error){ $('n-msg').textContent=traducir(error.message); return; }
  history.replaceState(null,'',location.pathname);
  $('n-pass').value='';
  toast('Contraseña actualizada');
  init();
}
function guardarNuevaPass(ev){
  ev.preventDefault();
  return conEspera(()=>_guardarNuevaPass(ev),'Guardando contraseña…');
}

/* Si Supabase avisa que es una recuperación, muestra el formulario de nueva contraseña */
sb.auth.onAuthStateChange((evento)=>{
  if(evento==='PASSWORD_RECOVERY') show('s-nueva');
});

async function logout(){await sb.auth.signOut();location.reload()}
const displayName=()=>user.user_metadata?.name||user.email.split('@')[0];
