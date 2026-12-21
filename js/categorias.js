/*
 * categorias.js — Pantalla Presupuestos
 * - Crear categorías eligiendo nombre (de la lista rápida u "Otra"), icono y presupuesto.
 * - Editar nombre, icono y presupuesto de cualquier categoría con el lápiz.
 * - Eliminar categorías (siempre debe quedar al menos una).
 */

/* Iconos disponibles para elegir (nombres de Material Symbols) */
const ICON_GRID=['restaurant','local_cafe','shopping_cart','celebration','movie','directions_car','home','lightbulb','water_drop','bolt','tv','smartphone','checkroom','medication','flight','redeem','school','pets','fitness_center','child_care','local_gas_station','savings','sports_esports','music_note','local_hospital','build','wifi','category'];
let iconoSel='restaurant';   // icono elegido al crear una categoría
let editIcon='category';     // icono elegido mientras se edita una categoría

/* Cuadrícula de iconos. prefix 'n' = nueva categoría, 'e' = edición */
function iconGrid(prefix,sel){
  return `<div class="icon-grid" id="grid-${prefix}">${ICON_GRID.map(i=>
    `<button type="button" class="icon-opt${i===sel?' on':''}" title="${i}" onclick="pickIcon('${prefix}','${i}',this)">${mi(i)}</button>`
  ).join('')}</div>`;
}

/* Marca el icono seleccionado sin volver a dibujar la pantalla (así no se borran los campos) */
function pickIcon(prefix,icon,btn){
  if(prefix==='n') iconoSel=icon; else editIcon=icon;
  $('grid-'+prefix).querySelectorAll('.icon-opt').forEach(b=>b.classList.toggle('on',b===btn));
  if(prefix==='e') $('e-prev').innerHTML=mi(icon,'lg');
}

/* Al elegir un nombre de la lista rápida, usa su icono por defecto */
function presetChange(){
  const v=$('nc-type').value;
  $('nc-other').classList.toggle('hide',v!=='other');
  if(v!=='other') iconoSel=v;
  $('grid-n').querySelectorAll('.icon-opt').forEach(b=>b.classList.toggle('on',b.title===iconoSel));
}

/* Fila normal de una categoría (solo lectura) */
function viewRow(c,solo){
  return `<div class="row cat" style="align-items:center">
    <span style="flex:0 0 36px">${mi(c.icon,'lg')}</span>
    <span style="flex:2;min-width:0"><b>${esc(c.name)}</b><div class="muted">${fmt(c.base_budget)}</div></span>
    <div class="acts">
      <button class="icon-btn" onclick="startEdit('${c.id}')" title="Editar">${mi('edit')}</button>
      <button class="icon-btn" ${solo?'disabled':''} onclick="delCat('${c.id}')" title="Eliminar">${mi('delete')}</button>
    </div>
  </div>`;
}

/* Fila en modo edición: nombre, presupuesto e icono */
function editRow(c){
  return `<div class="cat">
    <div class="row" style="align-items:center">
      <span id="e-prev" style="flex:0 0 36px">${mi(editIcon,'lg')}</span>
      <input id="e-name" maxlength="40" value="${esc(c.name)}" style="flex:2">
      <input id="e-budget" type="number" min="0" step="0.01" value="${c.base_budget}" style="flex:1">
    </div>
    ${iconGrid('e',editIcon)}
    <div class="acts" style="margin-top:8px">
      <button class="icon-btn" onclick="cancelEdit()" title="Cancelar">${mi('close')}</button>
      <button class="icon-btn" onclick="saveBudget('${c.id}')" title="Guardar">${mi('save')}</button>
    </div>
  </div>`;
}

function renderCat(){
  const solo=cats.length<=1;
  const filas=cats.map(c=>editCat===c.id?editRow(c):viewRow(c,solo)).join('');
  $('t-cat').innerHTML=`
    <div class="card">
      <h2>Presupuesto por categoría</h2>
      <p class="muted">Toca el lápiz para editar nombre, icono y monto. Siempre debe quedar al menos una categoría.</p>
      ${filas}
    </div>
    <div class="card">
      <h2>Nueva categoría</h2>
      <div class="row"><select id="nc-type" onchange="presetChange()">
        ${ICONS.map(i=>`<option value="${i[0]}">${i[1]}</option>`).join('')}
        <option value="other">Otra</option></select></div>
      <div class="row" style="margin-top:8px"><input id="nc-other" maxlength="40" placeholder="Nombre de la categoría" class="hide"></div>
      <p class="muted" style="margin:10px 0 0">Icono</p>
      ${iconGrid('n',iconoSel)}
      <div class="row" style="margin-top:10px"><input id="nc-budget" type="number" min="0" step="0.01" placeholder="Presupuesto mensual"><button onclick="addCat()" style="flex:0 0 auto;width:auto;padding:12px 22px">Agregar</button></div>
    </div>`;
}

function fillCats(){
  const sel=$('f-cat'),v=sel.value;
  sel.innerHTML=cats.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('');
  if(cats.some(c=>c.id===v)) sel.value=v;
}

function startEdit(id){
  editCat=id;
  editIcon=cats.find(c=>c.id===id).icon;
  renderCat();
}
function cancelEdit(){editCat=null;renderCat()}

async function _saveBudget(id){
  const c=cats.find(x=>x.id===id);
  const name=$('e-name').value.trim(), base=Number($('e-budget').value), icon=editIcon;
  if(!name) return toast('Escribe un nombre','#ca8a04');
  if(!(base>=0)) return toast('Monto inválido','#dc2626');
  if(cats.some(x=>x.id!==id&&x.name.toLowerCase()===name.toLowerCase())) return toast('Ya existe una categoría con ese nombre','#ca8a04');
  if(name===c.name&&icon===c.icon&&base===Number(c.base_budget)){
    editCat=null;toast('Sin cambios por el momento','#6b7280');render();return;
  }
  const{error}=await sb.from('categories').update({name,icon,base_budget:base}).eq('id',id);
  if(error) return toast(error.message,'#dc2626');
  editCat=null;
  toast('Categoría actualizada');
  loadAll();
}

async function _addCat(){
  const isOther=$('nc-type').value==='other';
  const name=(isOther?$('nc-other').value:$('nc-type').selectedOptions[0].textContent).trim();
  const base=Number($('nc-budget').value||0);
  if(!name) return toast('Escribe un nombre','#ca8a04');
  if(cats.some(c=>c.name.toLowerCase()===name.toLowerCase())) return toast('Ya existe una categoría con ese nombre','#ca8a04');
  if(!(base>=0)) return toast('Monto inválido','#dc2626');
  const{error}=await sb.from('categories').insert({household_id:hh,name,icon:iconoSel,base_budget:base});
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
function saveBudget(id){return conEspera(()=>_saveBudget(id),'Guardando categoría…')}
function addCat(){return conEspera(()=>_addCat(),'Creando categoría…')}
function delCat(id){return conEspera(()=>_delCat(id),'Eliminando categoría…')}
