/*
 * gastos.js — Agregar gasto
 * Abre el formulario flotante, guarda el gasto y avisa si se cruzó el 50%, 80% o 100%.
 */

/* ===== AGREGAR GASTO ===== */
function openAdd(){fillCats();$('f-date').value=today();$('sheet-bg').classList.remove('hide')}
function closeAdd(){$('sheet-bg').classList.add('hide')}
async function _addExp(ev){
  ev.preventDefault();
  const cid=$('f-cat').value, amount=Number($('f-amt').value), date=$('f-date').value||today();
  if(!(amount>0)) return toast('Revisa el monto','#ca8a04');
  const c=cats.find(x=>x.id===cid), m=date.slice(0,7), before=pctOf(c,m);
  const{error}=await sb.from('expenses').insert({household_id:hh,category_id:cid,user_id:user.id,amount,description:$('f-desc').value.trim()||null,spent_on:date});
  if(error) return toast(error.message,'#dc2626');
  $('f-amt').value='';$('f-desc').value='';
  await loadAll();
  const after=pctOf(c,m);
  const hit=[100,80,50].find(t=>before<t&&after>=t);
  if(hit===100) toast('¡Llegaste al 100% de '+c.name+'!','#dc2626');
  else if(hit) toast(`${c.name} va al ${hit}%`,'#ca8a04');
  else toast('Gasto registrado');
  if(m!==month){month=m;$('month').value=m}
  closeAdd();
  tab('res');
}
async function _delExp(id){
  if(!confirm('¿Eliminar este gasto?')) return;
  await sb.from('expenses').delete().eq('id',id);
  loadAll();
}


/* Envoltorios con pantalla de espera */
function addExp(ev){ev.preventDefault();return conEspera(()=>_addExp(ev),'Guardando gasto…')}
function delExp(id){return conEspera(()=>_delExp(id),'Eliminando gasto…')}
