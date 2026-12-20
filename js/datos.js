/*
 * datos.js — Arranque y carga de datos
 * Al abrir la app revisa la sesión. Si la persona ya tiene hogar, entra directo.
 * Si no, intenta aceptar una invitación enviada a su correo.
 * Luego descarga los datos y escucha cambios en tiempo real.
 */
let subbed=false;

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
  $('who').textContent='Hola, '+displayName();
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
  $('hh-name').textContent=house.name||'Nuestro hogar';
  render();
}

function subscribe(){
  if(subbed) return;subbed=true;
  sb.channel('hogar-'+hh)
    .on('postgres_changes',{event:'*',schema:'public',table:'expenses',filter:`household_id=eq.${hh}`},()=>loadAll())
    .on('postgres_changes',{event:'*',schema:'public',table:'categories',filter:`household_id=eq.${hh}`},()=>loadAll())
    .subscribe();
}
