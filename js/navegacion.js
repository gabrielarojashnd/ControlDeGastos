/*
 * navegacion.js — Pestañas, mes y render
 * Cambia entre Resumen, Movimientos y Presupuestos, y controla el selector de mes.
 * render() vuelve a dibujar la pantalla activa cada vez que cambian los datos.
 */

/* ===== NAVEGACIÓN ===== */
function tab(t,fc=null){
  tabName=t;filterCat=fc;
  ['res','mov','cat'].forEach(x=>{$('t-'+x).classList.toggle('hide',x!==t);$('tb-'+x).classList.toggle('on',x===t)});
  render();
}
function viewCat(id){tab('mov',id)}
function openMonth(){const el=$('month');el.showPicker?el.showPicker():el.focus()}
$('month').addEventListener('change',e=>{month=e.target.value||curMonth();render()});
function render(){
  $('mlabel').textContent=monthName(month).slice(0,3)+' '+month.slice(0,4);
  $('month').value=month;
  if(tabName==='res') renderRes();
  if(tabName==='mov') renderMov();
  if(tabName==='cat') renderCat();
  fillCats();
}

