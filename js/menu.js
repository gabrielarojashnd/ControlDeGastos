/*
 * menu.js — Menú de perfil
 * Abre y cierra el menú del icono de usuario y permite generar un nuevo código de invitación.
 */

/* ===== MENÚ DE PERFIL ===== */
function toggleMenu(ev){ev.stopPropagation();$('menu').classList.toggle('hide')}
function closeMenu(){$('menu').classList.add('hide')}
document.addEventListener('click',e=>{if(!e.target.closest('#profile'))closeMenu()});

