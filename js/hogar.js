/*
 * hogar.js — Crear hogar
 * Cada correo puede crear un solo hogar. La base de datos crea el hogar,
 * registra a la persona y copia las categorías por defecto (tabla default_categories).
 * La pareja entra sola cuando su correo fue invitado (ver datos.js).
 */
async function _createHouse(ev){
  ev.preventDefault();
  const{error}=await sb.rpc('create_household',{p_name:$('s-name').value.trim()||'Nuestro hogar',p_display:displayName()});
  if(error) return $('s-msg').textContent=error.message;
  init();
}

/* Envoltorio con pantalla de espera */
function createHouse(ev){ev.preventDefault();return conEspera(()=>_createHouse(ev),'Creando hogar…')}
