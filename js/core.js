/*
 * core.js — Base de la app
 * Utilidades ($, esc, fmt, fechas), constantes (iconos y categorías iniciales) y estado global.
 * toast() muestra avisos; show() cambia entre las pantallas de login, hogar y app.
 */

const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true}});

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mi=(n,c='')=>`<span class="mi ${c}">${esc(n)}</span>`;
const fmt=n=>'L '+Number(n||0).toLocaleString('es-HN',{minimumFractionDigits:2,maximumFractionDigits:2});
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const curMonth=()=>today().slice(0,7);
const prevMonth=m=>{let[y,mo]=m.split('-').map(Number);mo--;if(!mo){mo=12;y--}return y+'-'+String(mo).padStart(2,'0')};
const monthName=m=>['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][Number(m.slice(5))-1];
const barColor=p=>p>100?'#dc2626':p>50?'#eab308':'#16a34a';
const ICONS=[['restaurant','Comida'],['local_cafe','Café'],['shopping_cart','Supermercado'],['celebration','Ocio'],['movie','Cine'],['directions_car','Transporte'],['home','Hogar'],['lightbulb','Servicios'],['checkroom','Ropa'],['medication','Salud'],['flight','Viajes'],['redeem','Regalos'],['school','Educación'],['pets','Mascotas']];
const CATS_DEFAULT=[['Restaurantes','restaurant',1500],['Ocio','celebration',800],['Supermercado','shopping_cart',4000],['Café y snacks','local_cafe',300]];

let user=null, hh=null, house={}, members={}, cats=[], exps=[], month=curMonth(), tabName='res', editCat=null, filterCat=null, shownMonthMsg=null, authMode='login';

function toast(msg,color='#16a34a'){
  const t=document.createElement('div');t.className='toast';t.style.background=color;t.textContent=msg;
  document.body.appendChild(t);setTimeout(()=>t.remove(),3200);
}
function show(id){['s-auth','s-setup','s-app'].forEach(s=>$(s).classList.toggle('hide',s!==id));$('fab').classList.toggle('hide',id!=='s-app')}


/* ===== ESPERA: bloquea la pantalla mientras se guarda algo ===== */
let ocupado=0;
function mostrarEspera(texto){const el=$('espera');el.querySelector('span').textContent=texto;el.classList.remove('hide')}
function ocultarEspera(){$('espera').classList.add('hide')}
/* Ejecuta una acción con pantalla de espera. Si ya hay una en curso, ignora el clic. */
async function conEspera(fn,texto='Guardando…'){
  if(ocupado) return;
  ocupado++;
  mostrarEspera(texto);
  try{ return await fn(); }
  finally{ ocupado--; if(!ocupado) ocultarEspera(); }
}
