/*
 * resumen.js — Pantalla Resumen
 * Muestra el presupuesto general, las alertas y el avance de cada categoría.
 */

/* ===== RESUMEN ===== */
function catRow(c,isPast){
  const b=budget(c,month),s=spent(c.id,month),rem=b-s,p=pctOf(c,month);
  const desc=Math.max(0,spent(c.id,prevMonth(month))-budget(c,prevMonth(month)));
  const bal=rem>=0
    ?(isPast?`<span class="pos">Para ahorrar: ${fmt(rem)}</span>`:`<span class="pos">Disponible: ${fmt(rem)}</span>`)
    :`<span class="neg">Excedido ${fmt(-rem)}${isPast?', se descuenta del próximo mes':''}</span>`;
  return `<div class="cat">
    <div class="row" style="justify-content:space-between"><b>${mi(c.icon)} ${esc(c.name)}</b>
      <span style="display:flex;align-items:center;gap:2px;flex:0 0 auto">${s>0?`<button class="icon-btn" onclick="viewCat(${c.id})" title="Ver transacciones">${mi('visibility')}</button>`:''}</span></div>
    <div class="row" style="margin:8px 0;align-items:center"><div class="bar"><div style="width:${Math.min(p,100)}%;background:${barColor(p)}"></div></div>
      <b style="flex:0 0 auto;color:${p>=100?'#dc2626':p>=80?'#ca8a04':'inherit'}">${p.toFixed(0)}%</b></div>
    <div class="muted">${bal}</div>
    ${desc>0?`<div class="muted neg">Descuento del mes anterior: ${fmt(desc)}</div>`:''}
  </div>`;
}
function renderRes(){
  const isPast=month<curMonth();
  const tb=cats.reduce((a,c)=>a+budget(c,month),0), ts=cats.reduce((a,c)=>a+spent(c.id,month),0), tp=tb>0?ts/tb*100:0;
  let alerts='';
  cats.forEach(c=>{
    const p=pctOf(c,month), s=spent(c.id,month), b=budget(c,month);
    if(p>=100) alerts+=`<div class="alert a-bad">${esc(c.name)} superó el presupuesto por ${fmt(s-b)}</div>`;
    else if(p>=80) alerts+=`<div class="alert a-warn">${esc(c.name)} llegó al ${p.toFixed(0)}%</div>`;
    else if(p>=50) alerts+=`<div class="alert a-warn">${esc(c.name)} va por la mitad (${p.toFixed(0)}%)</div>`;
  });
  $('t-res').innerHTML=`
    <div class="section-title">Presupuesto general</div>
    <div class="card">
      <div class="row" style="justify-content:space-between"><b>Total del mes</b></div>
      <div class="bar" style="margin-top:10px"><div style="width:${Math.min(tp,100)}%;background:${barColor(tp)}"></div></div>
      <p class="muted">${tb-ts>=0?`<span class="pos">${fmt(tb-ts)} disponibles</span>`:`<span class="neg">Excedido por ${fmt(ts-tb)}</span>`}</p>
    </div>
    ${alerts?`<div class="card">${alerts}</div>`:''}
    <div class="section-title">Categorías</div>
    <div class="card">${cats.map(c=>catRow(c,isPast)).join('')}</div>`;
}

