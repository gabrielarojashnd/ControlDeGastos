/*
 * hogar.js — Crear o unirse a un hogar
 * Crea el hogar con categorías de ejemplo o une a la pareja con el código de invitación.
 */

/* ===== HOGAR (setup) ===== */
async function createHouse(ev){
  ev.preventDefault();
  const{data,error}=await sb.rpc('create_household',{p_name:$('s-name').value.trim()||'Nuestro hogar',p_display:displayName()});
  if(error) return $('s-msg').textContent=error.message;
  await sb.from('categories').insert(CATS_DEFAULT.map(([name,icon,base_budget])=>({household_id:data,name,icon,base_budget})));
  init();
}
async function joinHouse(ev){
  ev.preventDefault();
  const{error}=await sb.rpc('join_household',{p_code:$('s-code').value,p_display:displayName()});
  if(error) return $('s-msg').textContent=error.message;
  init();
}
async function newCode(){
  closeMenu();
  if(!confirm('¿Generar un nuevo código? El anterior dejará de funcionar.')) return;
  const{data,error}=await sb.rpc('regenerate_invite_code');
  if(error) return toast(error.message,'#dc2626');
  house.invite_code=data;
  toast('Nuevo código: '+data,'#0f766e');
}

