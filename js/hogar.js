/*
 * hogar.js — Crear hogar
 * Cada correo puede crear un solo hogar. La pareja no necesita código:
 * entra sola cuando su correo fue invitado (ver datos.js).
 */
async function createHouse(ev){
  ev.preventDefault();
  const{data,error}=await sb.rpc('create_household',{p_name:$('s-name').value.trim()||'Nuestro hogar',p_display:displayName()});
  if(error) return $('s-msg').textContent=error.message;
  await sb.from('categories').insert(CATS_DEFAULT.map(([name,icon,base_budget])=>({household_id:data,name,icon,base_budget})));
  init();
}
