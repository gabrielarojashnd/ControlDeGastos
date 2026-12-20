/*
 * movimientos.js — Pantalla Movimientos
 * Lista los gastos del mes y permite filtrarlos por categoría con el icono de ojo.
 */

/* ===== MOVIMIENTOS ===== */
function renderMov(){
  const list=exps.filter(e=>e.spent_on.startsWith(month)&&(filterCat===null||e.category_id===filterCat));
  const fc=cats.find(x=>x.id===filterCat);
  const banner=fc?`<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span>${mi(fc.icon)} <b>${esc(fc.name)}</b></span><button class="icon-btn" onclick="tab('mov')" title="Ver todas">${mi('close')}</button></div>`:'';
  $('t-mov').innerHTML=`${banner}<div class="card">${list.map(e=>{
    const c=cats.find(x=>x.id===e.category_id)||{icon:'help',name:'—'};
    return `<div class="exp">
      <div style="min-width:0;flex:1"><b>${mi(c.icon)} ${esc(e.description||c.name)}</b><div class="muted">${esc(members[e.user_id]||'')} · ${e.spent_on}</div></div>
      <div class="row" style="flex:none;gap:4px;align-items:center">
        <div class="neg amt">−${fmt(e.amount)}</div>
        ${e.user_id===user.id?`<button class="icon-btn" onclick="delExp('${e.id}')" title="Eliminar">${mi('delete')}</button>`:''}
      </div></div>`;
  }).join('')||'<p class="muted">Sin gastos en este mes.</p>'}</div>`;
}

