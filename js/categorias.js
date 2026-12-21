/*
 * categorias.js — Pantalla Presupuestos
 * - Crear categorías: nombre (lista rápida u "Otra"), icono y presupuesto.
 * - Editar nombre, icono y presupuesto con el lápiz.
 * - Eliminar categorías (siempre debe quedar al menos una).
 * El selector de icono es un acordeón: se muestra "Seleccionar icono" y al tocarlo se despliega la cuadrícula.
 */

/* Iconos disponibles (nombres de Material Symbols) */
const ICON_GRID=['restaurant','local_cafe','shopping_cart','celebration','movie','directions_car','home','lightbulb','water_drop','bolt','tv','smartphone','checkroom','medication','flight','redeem','school','pets','fitness_center','child_care','local_gas_station','savings','sports_esports','music_note','local_hospital','build','wifi','category'];
let iconoSel='restaurant';   // icono elegido al crear una categoría
let editIcon='category';     // icono elegido mientras se edita

/* Acordeón de iconos. prefix 'n' = nueva categoría, 'e' = edición */
function iconPicker(prefix,sel){
  return `<button type="button" class="icon-toggle" onclick="toggleIcons('${prefix}')">
      <span class="prev" id="prev-${prefix}">${mi(sel)}</span>
      <span>Seleccionar icono</span>
      <span class="mi" id="chev-${prefix}">expand_more</span>
    </button>
    <div id="grid-${prefix}" class="icon-grid hide">${ICON_GRID.map(i=>
      `<button type="button" class="icon-opt${i===sel?' on':''}" title="${i}" onclick="pickIcon('${prefix}','${i}',this)">${mi(i)}</button>`
    ).join('')}</div>`;
}

/* Abre o cierra la cuadrícula de iconos */
function toggleIcons(prefix){
  const oculto=$('grid-'+prefix).classList.toggle('hide');
  $('chev-'+prefix).textContent=oculto?'expand_more':'expand_less';
}

/* Marca el icono elegido, actualiza la vista previa y cierra el acordeón */
function pickIcon(prefix,icon,btn){
  if(prefix==='n') iconoSel=icon; else editIcon=icon;
  markIcon(prefix,icon);
  $('prev-'+prefix).innerHTML=mi(icon);
  $('grid-'+prefix).classList.add('hide');
  $('chev-'+prefix).textContent='expand_more';
}
function markIcon(prefix,icon){
  $('grid-'+prefix).querySelectorAll('.icon-opt').forEach(b=>b.classList.toggle('on',b.title===icon));
}

/* Al elegir un nombre de la lista rápida, usa su icono por defecto */
function presetChange(){
  const v=$('nc-type').value;
  $('nc-other').classList.toggle('hide',v!=='other');
  if(v!=='other'){
    iconoSel=v;
    $('prev-n').innerHTML=mi(v);
    markIcon('n',v);
  }
}

/* Fila de una categoría (solo lectura) */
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

/* Fila en modo edición: nombre, presupuesto, icono y botones con texto */
function editRow(c){
  return `<div class="cat">
    <div class="row" style="align-items:center">
      <input id="e-name" maxlength="40" value="${esc(c.name)}" style="flex:2">
      <input id="e-budget" type="number" min="0" step="0.01" value="${c.base_budget}" style="flex:1">
    </div>
    <div style="margin-top:10px">${iconPicker('e',editIcon)}</div>
    <div class="acts" style="margin-top:12px;gap:8px">
      <button class="ghost btn-sm" onclick="cancelEdit()"><span class="mi">close</span>Cancelar</button>
      <button class="btn-sm" onclick="saveBudget('${c.id}')"><span class="mi">save</span>Guardar</button>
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
      <div style="margin-top:10px">${iconPicker('n',iconoSel)}</div>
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
