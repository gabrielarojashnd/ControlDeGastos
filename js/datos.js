/*
 * datos.js — Arranque y carga de datos
 * Al abrir la app revisa la sesión. Si la persona ya tiene hogar, entra directo.
 * Si no, intenta aceptar una invitación enviada a su correo.
 * Muestra el saludo (sol de 6:00 a 17:59, luna en la noche) y el nombre del hogar con icono de casa.
 */
let subbed=false;

/* Icono según la hora: sol de día y luna de noche */
function iconoSaludo(){
  const h=new Date().getHours();
  return h>=6&&h<18?'light_mode':'bedtime';
}

async function init(){
  const{data:{session}}=await sb.auth.getSession();
  if(!session) return show('s-auth');
  user=session.user;

  let{data}=await sb.from('household_members').select('household_id').eq('user_id',user.id).maybeSingle();
  if(!data){
    const{data:joined,error}=await sb.rpc('accept_invitation');
    if(error){show('s-setup');return $('s-msg').textContent=error.message}
    if(joined) data={household_id:joined};
  }
  if(!data) return show('s-setup');

  hh=data.household_id;
  show('s-app');
  $('who').innerHTML=`${mi(iconoSaludo())} Hola, ${esc(displayName())}`;
  $('m-name').textContent=displayName();$('m-email').textContent=user.email;
  await loadAll();
  subscribe();
  if(today().endsWith('-01')&&shownMonthMsg!==curMonth()){shownMonthMsg=curMonth();showMonthMsg()}
}

async function loadAll(){
  const[c,e,m,h]=await Promise.all([
    sb.from('categories').select('*').eq('household_id',hh).order('created_at'),
    sb.from('expenses').select('*').eq('household_id',hh).order('spent_on',{ascending:false}),
    sb.from('household_members').select('user_id,display_name').eq('household_id',hh),
    sb.from('households').select('*').eq('id',hh).single()
  ]);
  cats=c.data||[];exps=e.data||[];
  members=Object.fromEntries((m.data||[]).map(x=>[x.user_id,x.display_name]));
  house=h.data||{};
  $('hh-name').innerHTML=`${mi('home')} ${esc(house.name||'Nuestro hogar')}`;
  render();
}

function subscribe(){
  if(subbed) return;subbed=true;
  sb.channel('hogar-'+hh)
    .on('postgres_changes',{event:'*',schema:'public',table:'expenses',filter:`household_id=eq.${hh}`},()=>loadAll())
    .on('postgres_changes',{event:'*',schema:'public',table:'categories',filter:`household_id=eq.${hh}`},()=>loadAll())
    .subscribe();
}
