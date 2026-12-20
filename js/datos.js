/*
 * datos.js — Arranque y datos
 * Revisa la sesión al abrir la app y descarga categorías, gastos y miembros desde Supabase.
 * Escucha cambios en tiempo real para que la pareja vea los gastos al instante.
 */

/* ===== ARRANQUE Y DATOS ===== */
async function init(){
  const{data:{session}}=await sb.auth.getSession();
  if(!session) return show('s-auth');
  user=session.user;
  const{data}=await sb.from('household_members').select('household_id').eq('user_id',user.id).maybeSingle();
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
let subbed=false;
function subscribe(){
  if(subbed) return;subbed=true;
  sb.channel('hogar-'+hh)
    .on('postgres_changes',{event:'*',schema:'public',table:'expenses',filter:`household_id=eq.${hh}`},()=>loadAll())
    .on('postgres_changes',{event:'*',schema:'public',table:'categories',filter:`household_id=eq.${hh}`},()=>loadAll())
    .subscribe();
}

