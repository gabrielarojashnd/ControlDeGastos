/*
 * mensaje-mes.js — Mensaje de inicio de mes
 * El día 1 de cada mes muestra felicitación o consejo según lo que se pasó en el mes anterior.
 */

/* ===== MENSAJE DE INICIO DE MES ===== */
function showMonthMsg(){
  const prev=prevMonth(curMonth());
  const over=cats.filter(c=>spent(c.id,prev)>budget(c,prev));
  if(over.length===0){
    $('msg-icon').textContent='celebration';$('msg-icon').style.color='#16a34a';
    $('msg-title').textContent='¡Felicidades!';
    $('msg-text').textContent=`En ${monthName(prev)} no sobrepasaron ningún presupuesto. ¡Sigan así este mes!`;
  } else {
    const names=over.map(c=>c.name);
    const lista=names.length===1?names[0]:names.slice(0,-1).join(', ')+' y '+names[names.length-1];
    $('msg-icon').textContent='tips_and_updates';$('msg-icon').style.color='#ca8a04';
    $('msg-title').textContent='Consejo para este mes';
    $('msg-text').textContent=`En ${monthName(prev)} se pasaron en ${lista}. Pongan atención a ${names.length===1?'esa categoría':'esas categorías'} este mes para no excederse otra vez.`;
  }
  $('msg-bg').classList.remove('hide');
}
function closeMonthMsg(){$('msg-bg').classList.add('hide')}
function previewMonth(){closeMenu();showMonthMsg()}

