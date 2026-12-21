/*
 * menu.js — Menú de perfil
 * Abre y cierra el menú del icono de usuario, e invita a la pareja por correo.
 */
function toggleMenu(ev){ev.stopPropagation();$('menu').classList.toggle('hide')}
function closeMenu(){$('menu').classList.add('hide')}
document.addEventListener('click',e=>{if(!e.target.closest('#profile'))closeMenu()});

/* Guarda la invitación. Cuando esa persona entre con su correo, se une al hogar. */
async function _invitePartner(){
  closeMenu();
  const email=(prompt('Correo de tu pareja (con el que creará su cuenta):')||'').trim();
  if(!email) return;
  const{error}=await sb.rpc('invite_partner',{p_email:email});
  if(error) return toast(error.message,'#dc2626');
  toast('Invitación guardada. Cuando tu pareja entre con ese correo, se unirá al hogar.');
}

/* Envoltorio con pantalla de espera */
function invitePartner(){return conEspera(()=>_invitePartner(),'Enviando invitación…')}
