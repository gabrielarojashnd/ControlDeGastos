/*
 * categorias.js — Pantalla Presupuestos
 * Edita el presupuesto de cada categoría, crea categorías nuevas y elimina las que sobran.
 */

/* ===== PRESUPUESTOS ===== */
function renderCat(){
  const solo=cats.length<=1;
  $('t-cat').innerHTML=`
    <div class="card">
      <h2>Presupuesto por categoría</h2>
      <p class="muted">Toca el lápiz para editar el monto mensual. Siempre debe quedar al menos una categoría.</p>
      ${cats.map(c=>{
        const ed=editCat===c.id;
        return `<div class="row cat" style="align-items:center">
          <span style="flex:0 0 36px">${mi(c.icon,'lg')}</span>
          <span style="flex:2"><b>${esc(c.name)}</b>${ed?'':`<div class="muted">${fmt(c.base_budget)}</div>`}</span>
          ${ed
            ?`<input type="number" min="0" step="0.01" value="${c.base_budget}" id="b-${c.id}" style="flex:1.2">
               <div class="acts"><button class="icon-btn" onclick="saveBudget('${c.id}')" title="Guardar">${mi('save')}</button></div>`
            :`<div class="acts">
                <button class="icon-btn" onclick="startEdit('${c.id}')" title="Editar">${mi('edit')}</button>
                <button class="icon-btn" ${solo?'disabled':''} onclick="delCat('${c.id}')" title="Eliminar">${mi('delete')}</button>
              </div>`}
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <h2>Nueva categoría</h2>
      <div class="row"><select id="nc-type" onchange="toggleOther()">
        ${ICONS.map(i=>`<option value="${i[0]}">${i[1]}</option>`).join('')}
        <option value="other">Otra</option></select></div>
      <div class="row" style="margin-top:8px"><input id="nc-other" maxlength="40" placeholder="Nombre de la categoría" class="hide"><input id="nc-budget" type="number" min="0" step="0.01" placeholder="Presupuesto mensual"><button onclick="addCat()" style="flex:0 0 auto;width:auto;padding:12px 22px">Agregar</button></div>
    </div>`;
}
function toggleOther(){$('nc-other').classList.toggle('hide',$('nc-type').value!=='other')}
function fillCats(){
  const sel=$('f-cat'),v=sel.value;
  sel.innerHTML=cats.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
  if(cats.some(c=>c.id===v)) sel.value=v;
}
function startEdit(id){editCat=id;renderCat()}
async function _saveBudget(id){
  const c=cats.find(x=>x.id===id), v=Number($('b-'+id).value);
  if(!(v>=0)) return toast('Monto inválido','#dc2626');
  editCat=null;
  if(v===Number(c.base_budget)){toast('Sin cambios por el momento','#6b7280');render();return}
  const{error}=await sb.from('categories').update({base_budget:v}).eq('id',id);
  if(error) return toast(error.message,'#dc2626');
  toast('Presupuesto actualizado');
  loadAll();
}
async function _addCat(){
  const isOther=$('nc-type').value==='other';
  const name=(isOther?$('nc-other').value:$('nc-type').selectedOptions[0].textContent).trim();
  const icon=isOther?'category':$('nc-type').value;
  const base=Number($('nc-budget').value||0);
  if(!name) return toast('Escribe un nombre','#ca8a04');
  if(cats.some(c=>c.name.toLowerCase()===name.toLowerCase())) return toast('Ya existe una categoría con ese nombre','#ca8a04');
  if(!(base>=0)) return toast('Monto inválido','#dc2626');
  const{error}=await sb.from('categories').insert({household_id:hh,name,icon,base_budget:base});
  if(error) return toast(error.message,'#dc2626');
  toast('Categoría creada');
  loadAll();
}
async function _delCat(id){
  if(cats.length<=1) return toast('Debe quedar al menos una categoría','#ca8a04');
  const c=cats.find(x=>x.id===id);
  if(!confirm(`¿Eliminar "${c.name}" y todos sus gastos?`)) return;
  await sb.from('categories').delete().eq('id',id);
  if(editCat===id) editCat=null;
  toast('Categoría eliminada');
  loadAll();
}


/* Envoltorios con pantalla de espera */
function saveBudget(id){return conEspera(()=>_saveBudget(id),'Guardando presupuesto…')}
function addCat(){return conEspera(()=>_addCat(),'Creando categoría…')}
function delCat(id){return conEspera(()=>_delCat(id),'Eliminando categoría…')}
