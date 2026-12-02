import { CONFIG } from './config.js';
import { dibujarMapa } from './mapa.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;

/** Efectos de Anime.js (js/animaciones.js). Mientras no carguen, todo cambia sin animación. */
let fx = null;

/* ---------- Enlaces a la app y a WhatsApp (una sola configuración) ---------- */
const app = CONFIG.appUrl.replace(/\/$/, '');
$$('[data-app]').forEach(a => { a.href = app + a.dataset.app; });
if (/^52\d{10}$/.test(CONFIG.whatsapp)) {
  $$('[data-wa]').forEach(a => {
    a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(a.dataset.wa)}`;
    a.target = '_blank'; a.rel = 'noopener';
    a.hidden = false;
  });
}
$('#anio').textContent = new Date().getFullYear();

/* ---------- Tema día / noche (el de la app publicada es el de noche) ---------- */
const btnTema = $('#btnTema');
function pintarTema() {
  const dia = raiz.dataset.tema === 'dia';
  btnTema.textContent = dia ? '🌙' : '☀️';
  btnTema.setAttribute('aria-label', dia ? 'Cambiar a modo noche' : 'Cambiar a modo día');
  $('meta[name=theme-color]').content = dia ? '#f7f3e8' : '#12160d';
}
btnTema.addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'dia' ? 'noche' : 'dia';
  try { localStorage.setItem('rc_tema', raiz.dataset.tema); } catch {}
  pintarTema();
  fx?.tema(btnTema);
});
pintarTema();

/* ---------- Barra y menú ---------- */
const barra = $('#barra'), menu = $('#menu'), hamburguesa = $('#hamburguesa');
const cerrarMenu = () => { menu.classList.remove('abierto'); hamburguesa.setAttribute('aria-expanded', 'false'); };
hamburguesa.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  hamburguesa.setAttribute('aria-expanded', String(abierto));
});
menu.addEventListener('click', e => { if (e.target.closest('a')) cerrarMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });
const alScroll = () => barra.classList.toggle('solida', scrollY > 30);
addEventListener('scroll', alScroll, { passive: true });
alScroll();

/* ---------- Funciones: pestañas que cambian la pantalla del teléfono ---------- */
const pestanas = $$('.pestanas [role=tab]');
let tocado = false;
function mostrar(boton) {
  pestanas.forEach(b => b.setAttribute('aria-selected', String(b === boton)));
  $$('.vista').forEach(v => {
    const activa = v.dataset.v === boton.dataset.p;
    if (activa && !v.classList.contains('activa')) fx?.vista(v);
    v.classList.toggle('activa', activa);
  });
}
pestanas.forEach((b, i) => {
  b.addEventListener('click', () => { tocado = true; mostrar(b); });
  b.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const sig = pestanas[(i + d + pestanas.length) % pestanas.length];
    tocado = true; mostrar(sig); sig.focus();
  });
});
// Recorre las funciones solo mientras se ven y hasta que la persona elige una.
let enVista = false;
new IntersectionObserver(([e]) => { enVista = e.isIntersecting; }).observe($('.funciones'));
if (raiz.classList.contains('anim')) setInterval(() => {
  if (tocado || !enVista || document.hidden) return;
  const i = pestanas.findIndex(b => b.getAttribute('aria-selected') === 'true');
  mostrar(pestanas[(i + 1) % pestanas.length]);
}, 5000);

// Pesaje de ejemplo: cada clic "pesa" al siguiente animal.
let pesados = 12;
$('#btnPesar').addEventListener('click', () => {
  pesados = pesados >= 28 ? 1 : pesados + 1;
  const peso = 340 + Math.round(Math.random() * 120), gdp = (0.6 + Math.random() * 0.5).toFixed(2);
  const pesoEl = $('#pesoVivo'), arete = `MX-31-0${5000 + Math.floor(Math.random() * 900)}`;
  if (fx) { fx.numero(pesoEl, +pesoEl.textContent, peso); fx.texto($('#areteVivo'), arete); fx.ancho($('.barra-prog span'), (pesados / 28) * 100); }
  else { pesoEl.textContent = peso; $('#areteVivo').textContent = arete; $('.barra-prog span').style.width = `${(pesados / 28) * 100}%`; }
  $('.resultado-peso').innerHTML = `<b>+${gdp} kg/día</b> desde el último pesaje`;
  $('.vista[data-v=pesaje] .sub').textContent = `Lote: Engorda · ${pesados} de 28 pesados`;
});

/* ---------- Calculadora de carga animal ---------- */
const calc = { cabezas: $('#cabezas'), peso: $('#pesoProm'), ha: $('#hectareas') };
let uaPrevia = 0;
function calcular() {
  const cab = +calc.cabezas.value, peso = +calc.peso.value, ha = +calc.ha.value;
  $('#oCabezas').textContent = cab;
  $('#oPeso').textContent = peso;
  $('#oHa').textContent = ha;
  const ua = cargaAnimal(cab, peso, ha), grados = Math.min(ua / 3, 1) * 180 - 90;
  if (fx) { fx.numero($('#rUa'), uaPrevia, ua, 2); fx.aguja($('#aguja'), grados); }
  else { $('#rUa').textContent = ua.toFixed(2); $('#aguja').style.transform = `rotate(${grados}deg)`; }
  uaPrevia = ua;
  $('#rTexto').textContent = ua < 1 ? '🟢 Carga ligera: hay margen en el potrero.'
    : ua <= 2 ? '🟡 Carga media: vigila el pasto en secas.'
    : '🔴 Carga alta: considera rotar o suplementar.';
}
/** UA/ha con 1 UA = 450 kg de peso vivo. */
export const cargaAnimal = (cabezas, pesoKg, hectareas) => (cabezas * pesoKg / 450) / hectareas;
console.assert(Math.abs(cargaAnimal(45, 450, 30) - 1.5) < 1e-9, 'cargaAnimal: 45 cabezas de 450 kg en 30 ha = 1.5 UA/ha');
Object.values(calc).forEach(i => i.addEventListener('input', calcular));
calcular();

/* ---------- Planes: mensual / anual ---------- */
$$('.ciclo button').forEach(b => b.addEventListener('click', () => {
  const ciclo = b.dataset.ciclo;
  $$('.ciclo button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  $$('[data-mes]').forEach(el => {
    const texto = el.dataset[ciclo];
    if (fx && el.tagName === 'B') fx.texto(el, texto); else el.textContent = texto;
  });
}));

/* ---------- Modo juego: ejemplos de nivel ---------- */
$$('.juego-ejemplos button').forEach(b => b.addEventListener('click', () => {
  $$('.juego-ejemplos button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  const n = +b.dataset.nivel;
  if (fx) fx.nivel(n);
  else { $('#juegoNum').textContent = n; $('#juegoNivel').style.setProperty('--p', n); }
}));

/* ---------- Mapa de la base ganadera de Yucatán ---------- */
const dato = $('#mapaDato');
const mapa = dibujarMapa($('#mapa'), (nombre, distrito, central) => {
  dato.innerHTML = central ? '<b>Mérida</b> · aquí se junta la base central del estado'
    : `<b>${nombre}</b> · distrito de desarrollo rural ${distrito}`;
  const c = document.activeElement?.closest?.('.mun');
  if (c && fx) fx.tocarMunicipio(c);
});

/* ---------- Rancho 3D ---------- */
const contenedor = $('#rancho3d'), ayuda = $('#ayuda3d'), ficha = $('#ficha');
const ocultarAyuda = () => ayuda.classList.add('oculta');
contenedor.addEventListener('pointerdown', ocultarAyuda, { once: true });
setTimeout(ocultarAyuda, 9000);

function hayWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
function sinTresD() {
  $('.respaldo-3d').hidden = false;
  $('.controles-3d').hidden = true;
  ayuda.hidden = true;
}

if (!hayWebGL()) sinTresD();
else import('./rancho3d.js').then(({ crearRancho }) => {
  const rancho = crearRancho(contenedor, {
    alElegir(f) {
      $('#fEspecie').textContent = f.especie;
      $('#fArete').textContent = f.arete;
      $('#fLote').textContent = f.lote;
      $('#fPeso').textContent = `${f.peso} kg`;
      $('#fNota').textContent = f.nota;
      ficha.hidden = false;
      fx?.vista(ficha);
      ocultarAyuda();
    },
    alSoltar() { ficha.hidden = true; },
  });
  $('#fichaCerrar').addEventListener('click', () => rancho.soltar());
  $('#btnAzar').addEventListener('click', () => rancho.animalAlAzar());
  $('#btnNoche').addEventListener('click', e => {
    const noche = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(noche));
    e.currentTarget.textContent = noche ? '☀️ Día' : '🌙 Noche';
    rancho.setNoche(noche);
  });
}).catch(err => { console.error('Rancho 3D:', err); sinTresD(); });

/* ---------- Anime.js ---------- */
// Si la librería no llega en 5 s (sin red o CDN caído), se muestra todo quieto.
const sinAnimar = () => raiz.classList.remove('anim');
if (raiz.classList.contains('anim')) {
  const espera = setTimeout(sinAnimar, 5000);
  import('./animaciones.js').then(m => {
    if (!raiz.classList.contains('anim')) return;
    clearTimeout(espera);
    fx = m.iniciar();
    fx.mapa(mapa);
  }).catch(err => { console.error('Animaciones:', err); clearTimeout(espera); sinAnimar(); });
}
