/*
 * presupuesto.js — Cálculo del presupuesto
 * Calcula cuánto se gastó por categoría y cuánto queda, incluyendo el descuento del exceso del mes anterior.
 * Lo que se ahorra se muestra como 'para ahorrar', pero no se arrastra al siguiente mes.
 */

/* ===== PRESUPUESTO ===== */
const spent=(cid,m)=>exps.filter(e=>e.category_id===cid&&e.spent_on.startsWith(m)).reduce((s,e)=>s+Number(e.amount),0);
function budget(c,m,d=0){
  if(d>24) return Number(c.base_budget);
  const p=prevMonth(m);
  const over=Math.max(0,spent(c.id,p)-budget(c,p,d+1));
  return Math.max(0,Number(c.base_budget)-over);
}
const pctOf=(c,m)=>{const b=budget(c,m),s=spent(c.id,m);return b>0?s/b*100:(s>0?100:0)};

