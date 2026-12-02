/* Animaciones del sitio con Anime.js 4 (https://animejs.com).
   main.js importa este módulo de forma diferida; si no carga, la página se ve completa sin movimiento.
   iniciar() arranca lo automático y devuelve "fx": efectos que main.js usa cuando el visitante hace algo. */
import {
  animate, createTimeline, stagger, onScroll, splitText, scrambleText,
  createDrawable, createMotionPath, createDraggable, createScope, spring, utils,
} from 'animejs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Se reproduce una vez cuando el objetivo asoma por abajo de la pantalla. */
const alEntrar = (target, margen = 60) => onScroll({ target, enter: `end-=${margen} start`, sync: 'play', repeat: false });

/** Al terminar una entrada, se queda visible por CSS y suelta los estilos en línea (para que funcione el :hover). */
const soltar = els => () => els.forEach(el => { el.classList.add('visto'); el.style.removeProperty('opacity'); el.style.removeProperty('transform'); });

/** Cuenta de un número a otro escribiéndolo en el elemento. */
function contar(el, hasta, { desde = 0, decimales = 0, duracion = 1400, retraso = 0, autoplay = true } = {}) {
  const o = { v: desde };
  return animate(o, {
    v: hasta, duration: duracion, delay: retraso, ease: 'out(4)', autoplay,
    onUpdate: () => { el.textContent = o.v.toFixed(decimales); },
  });
}

/* ---------- Portada ---------- */
function portada() {
  const barra = $('#barra');
  animate(barra, { opacity: [0, 1], y: [-30, 0], duration: 700, ease: 'out(3)', onComplete: soltar([barra]) });

  const titulo = $('#tituloPortada');
  const { chars } = splitText(titulo, { words: { wrap: 'clip' }, chars: true });
  titulo.classList.add('visto');
  const entra = $$('.portada .entra');
  const tl = createTimeline({ defaults: { ease: 'out(4)' } })
    .add(chars, { y: ['110%', '0%'], rotate: [8, 0], duration: 900, delay: stagger(22) }, 150)
    .add(entra, { opacity: [0, 1], y: [24, 0], duration: 800, delay: stagger(110), onComplete: soltar(entra) }, '-=650');
  $$('.portada-datos [data-cuenta]').forEach((b, i) => tl.sync(contar(b, +b.dataset.cuenta, { autoplay: false, duracion: 1600 }), `<<+=${i * 120}`));

  // Cielo: estrellas que titilan y la luna (o el sol) que flota.
  const cielo = $('#estrellas');
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('i');
    s.style.left = `${utils.random(0, 100, 2)}%`;
    s.style.top = `${utils.random(0, 100, 2)}%`;
    cielo.append(s);
  }
  animate(cielo.children, {
    opacity: () => [utils.random(.05, .3, 2), utils.random(.6, 1, 2)], scale: [.6, 1.3],
    duration: () => utils.random(1200, 3400), delay: () => utils.random(0, 3000),
    loop: true, alternate: true, ease: 'inOutSine',
  });
  animate('.astro', { y: [0, -14], duration: 4000, loop: true, alternate: true, ease: 'inOutSine' });

  // X'kau cruzando el cielo con aleteo.
  $$('.ave-vuela').forEach((ave, i) => {
    animate(ave, { x: ['-8vw', '108vw'], y: [0, -40, 12, -24, 0], duration: 22000 + i * 6000, delay: -i * 9000, loop: true, ease: 'linear' });
    animate(ave, { scaleY: [1, .45], duration: 280, loop: true, alternate: true, ease: 'inOutSine' });
  });

  // Destello en los botones principales.
  animate('.brillo', { '--brillo': ['-120%', '120%'], duration: 1100, delay: 2400, loop: true, loopDelay: 3800, ease: 'inOut(2)' });
}

/* ---------- Entradas al hacer scroll ---------- */
function entradas() {
  // Títulos: palabra por palabra, saliendo de abajo.
  $$('.partir').forEach(h => {
    const { words } = splitText(h, { words: { wrap: 'clip' } });
    animate(words, { y: ['105%', '0%'], duration: 900, delay: stagger(45), ease: 'out(4)', autoplay: alEntrar(h, 40) });
  });
  // Bloques: los hermanos de un mismo contenedor entran escalonados.
  const grupos = new Map();
  $$('.revelar').forEach(el => { const p = el.parentElement; grupos.set(p, [...(grupos.get(p) || []), el]); });
  for (const [padre, els] of grupos) {
    animate(els, {
      opacity: [0, 1], y: [34, 0], scale: [.97, 1], duration: 850, delay: stagger(90), ease: 'out(3)',
      autoplay: alEntrar(padre), onComplete: soltar(els),
    });
  }
  // Paralaje de agaves, maíz y fotos de fondo, amarrado al scroll.
  $$('[data-parallax]').forEach(el => {
    const d = +el.dataset.parallax;
    animate(el, { y: [-d, d], ease: 'linear', autoplay: onScroll({ target: el.parentElement, enter: 'end start', leave: 'start end', sync: .6 }) });
  });
  // Cinta de especies sin fin.
  animate('#cinta', { x: ['0%', '-50%'], duration: 32000, ease: 'linear', loop: true });
}

/* ---------- Teléfono ---------- */
function vista(v) {
  const piezas = $$(':scope > :not(.lista), .lista li', v);
  animate(piezas, { opacity: [0, 1], x: [18, 0], duration: 480, delay: stagger(45), ease: 'out(3)' });
  const barras = $$('.barras span', v);
  if (barras.length) animate(barras, { scaleY: [0, 1], duration: 700, delay: stagger(60, { start: 200 }), ease: spring({ bounce: .4, duration: 500 }) });
  const medidores = $$('.medidor span', v);
  if (medidores.length) animate(medidores, { scaleX: [0, 1], duration: 900, delay: stagger(110, { start: 200 }), ease: 'out(3)' });
  const trazos = $$('.grafica-linea path', v);
  if (trazos.length) animate(createDrawable(trazos), { draw: ['0 0', '0 1'], duration: 1300, delay: stagger(250, { start: 250 }), ease: 'inOut(2)' });
}

/* ---------- Granja 3D: escenita, personajes y modo juego ---------- */
const PENSAMIENTOS = ['💤 Zzz', '❤️ ¡Mamá!', '🌿 ñam ñam', '💉 ¿Me toca?', '💰 ¡Ya estoy listo!', '🥵 ¡Qué calor!', '🌧️ ¡Brrr!'];
function granja() {
  const escena = $('#escenita');
  const animales = $$('.animalito', escena);
  animales.forEach((a, i) => {
    animate(a, { x: [-utils.random(4, 14), utils.random(4, 14)], duration: utils.random(2200, 3600), loop: true, alternate: true, ease: 'inOutSine', delay: i * 300 });
    animate(a, { y: [0, -7, 0], rotate: [0, -6, 0], duration: 520, delay: 900 + i * 380, loop: true, loopDelay: 2600, ease: 'out(2)' });
  });
  const globo = document.createElement('span');
  globo.className = 'pensamiento';
  escena.append(globo);
  let visible = false;
  onScroll({ target: escena, onEnter: () => { visible = true; }, onLeave: () => { visible = false; } });
  const pensar = () => {
    if (visible && !document.hidden) {
      const a = animales[utils.random(0, animales.length - 1)];
      globo.textContent = utils.randomPick(PENSAMIENTOS);
      globo.style.left = `calc(${a.style.left} - 10px)`;
      globo.style.top = '30px';
      animate(globo, { opacity: [0, 1, 1, 0], y: [12, -4, -8, -18], scale: [.6, 1.05, 1, .9], duration: 2400, ease: 'out(2)' });
    }
    setTimeout(pensar, 2600);
  };
  pensar();

  // Los personajes cambian de consejo mientras se ven.
  $$('.bocadillo').forEach((p, i) => {
    const consejos = p.dataset.consejos.split('|');
    let n = 0, enVista = false;
    onScroll({ target: p, onEnter: () => { enVista = true; }, onLeave: () => { enVista = false; } });
    setInterval(() => {
      if (!enVista || document.hidden) return;
      n = (n + 1) % consejos.length;
      animate(p, {
        opacity: 0, duration: 260, ease: 'in(2)',
        onComplete: () => {
          p.textContent = consejos[n];
          const { words } = splitText(p, { words: true });
          p.style.opacity = 1;
          animate(words, { opacity: [0, 1], y: [8, 0], duration: 420, delay: stagger(24), ease: 'out(3)' });
        },
      });
    }, 7200 + i * 1100);
  });

  // Nivel del modo juego: aro y número al entrar en pantalla.
  const juego = $('#juegoNivel');
  animate(juego, { '--p': [0, 11], duration: 1600, ease: 'out(3)', autoplay: alEntrar(juego) });
  contar($('#juegoNum'), 11, { desde: 1, duracion: 1600, autoplay: alEntrar(juego) });
}
function nivel(n) {
  const juego = $('#juegoNivel'), num = $('#juegoNum');
  animate(juego, { '--p': n, duration: 1300, ease: 'out(3)' });
  contar(num, n, { desde: +num.textContent, duracion: 1300 });
  animate(juego, { scale: [1, 1.08, 1], duration: 500, ease: 'out(2)' });
}

/* ---------- Sin señal: se guarda en el celular y se sube al volver la señal ---------- */
function sinSenal() {
  const cola = $('#cola'), estado = $('#colaEstado'), barras = $$('#senal i'), items = $$('#cola li');
  const etiqueta = li => li.lastElementChild;
  const tl = createTimeline({ loop: true, loopDelay: 2600, autoplay: onScroll({ target: cola }) })
    .call(() => {
      estado.textContent = 'Sin señal · 0 guardados'; estado.classList.remove('ok');
      items.forEach(li => { li.classList.remove('subido'); etiqueta(li).textContent = 'En el celular'; });
    }, 0)
    .add(barras, { opacity: [1, .15], duration: 400, delay: stagger(60, { from: 'last' }) }, 0)
    .add(items, { opacity: [0, 1], x: [-20, 0], duration: 450, delay: stagger(650), ease: 'out(3)' }, 500);
  items.forEach((_, i) => tl.call(() => { estado.textContent = `Sin señal · ${i + 1} guardado${i ? 's' : ''}`; }, 600 + i * 650));
  tl.add(barras, { opacity: [.15, 1], duration: 350, delay: stagger(140) }, '+=900')
    .call(() => { estado.textContent = 'Señal de vuelta · subiendo…'; }, '<<');
  items.forEach((li, i) => tl.call(() => { li.classList.add('subido'); etiqueta(li).textContent = '✓ Subido'; }, `<<+=${400 + i * 300}`));
  tl.add(items, { scale: [1, 1.03, 1], duration: 300, delay: stagger(300) }, '<<')
    .call(() => { estado.textContent = '✓ Todo al día'; estado.classList.add('ok'); }, '+=200');
}

/* ---------- Base ganadera de Yucatán ---------- */
function yucatan(mapa) {
  const caja = $('.mapa-caja');
  utils.set(mapa.puntos, { r: 0 });
  animate(createDrawable(mapa.lineas), {
    draw: ['0 0', '0 1'], delay: stagger(6), ease: 'linear',
    autoplay: onScroll({ target: caja, enter: 'end start', leave: 'center center', sync: .5 }),
  });
  animate(mapa.puntos, { r: [0, 5], duration: 700, delay: stagger(9, { start: 200 }), ease: spring({ bounce: .55, duration: 450 }), autoplay: alEntrar(caja, 120) });
  animate(mapa.ondas, { r: [9, 46], opacity: [.9, 0], duration: 2400, delay: stagger(1200), loop: true, ease: 'out(2)' });
  $$('#distritos [data-cuenta]').forEach((b, i) => contar(b, +b.dataset.cuenta, { duracion: 1500, retraso: i * 120, autoplay: alEntrar(caja, 120) }));

  // Paquetes de datos que viajan de los municipios a la base central mientras el mapa se ve.
  let enVista = false;
  onScroll({ target: caja, onEnter: () => { enVista = true; }, onLeave: () => { enVista = false; } });
  const NS = 'http://www.w3.org/2000/svg';
  const enviar = () => {
    if (enVista && !document.hidden) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', 2.6);
      c.setAttribute('fill', '#f1d58a');
      mapa.gPaquetes.append(c);
      animate(c, { ...createMotionPath(utils.randomPick(mapa.lineas)), duration: utils.random(1100, 1900), ease: 'in(2)', onComplete: () => c.remove() });
    }
    setTimeout(enviar, 260);
  };
  enviar();
}
function tocarMunicipio(c) {
  animate(c, { r: [5, 9, 6], duration: 600, ease: spring({ bounce: .6, duration: 400 }) });
}

/* ---------- Tubería de datos y paralaje según el ancho ---------- */
function tuberia() {
  createScope({ mediaQueries: { ancho: '(min-width: 861px)' } }).add(({ matches }) => {
    if (!matches.ancho) return;
    const tubo = $('#tuberia');
    animate(createDrawable('#tuboFlujo'), { draw: ['0 0', '0 1'], ease: 'linear', autoplay: onScroll({ target: tubo, enter: 'end start', leave: 'center center', sync: .5 }) });
    animate('.tuberia-svg circle', { ...createMotionPath('#tuboFlujo'), duration: 4200, delay: stagger(1400), loop: true, ease: 'inOut(2)' });
  });
}

/* ---------- Animalitos decorativos: se arrastran, brincan y hablan ---------- */
function bichos() {
  const globo = $('#globo');
  let temporizador;
  $$('.bicho').forEach(b => {
    let arrastrado = false;
    createDraggable(b, {
      container: b.closest('section'), releaseEase: spring({ bounce: .55 }),
      onGrab: () => { arrastrado = false; }, onDrag: () => { arrastrado = true; },
    });
    b.addEventListener('click', e => {
      if (arrastrado) return;
      animate(b.firstElementChild, { y: [0, -18, 0], rotate: [0, -10, 4, 0], duration: 600, ease: 'out(2)' });
      globo.textContent = b.dataset.dice;
      globo.style.left = `${e.clientX}px`;
      globo.style.top = `${e.clientY}px`;
      globo.hidden = false;
      animate(globo, { scale: [.5, 1], opacity: [0, 1], duration: 400, ease: spring({ bounce: .5, duration: 300 }) });
      clearTimeout(temporizador);
      temporizador = setTimeout(() => { globo.hidden = true; }, 1400);
    });
  });

  // La vaca de los planes cruza de ida y vuelta.
  // shortcut: la distancia se calcula al cargar; si la ventana cambia mucho de ancho, la vaca no llega justo a la orilla.
  const w = innerWidth + 240;
  animate('#vaca', {
    keyframes: [{ x: w, duration: 20000 }, { scaleX: -1, duration: 1 }, { x: 0, duration: 20000 }, { scaleX: 1, duration: 1 }],
    loop: true, ease: 'linear',
  });
  animate('#vaca', { y: [0, -3], duration: 380, loop: true, alternate: true, ease: 'inOutSine' });

  // Latido del botón final y huellas que aparecen una tras otra.
  animate('#btnFinal', { scale: [1, 1.05, 1], duration: 1500, loop: true, loopDelay: 700, ease: 'inOut(2)' });
  animate('.huellas svg', { opacity: [0, 1], scale: [.4, 1], duration: 400, delay: stagger(260), ease: 'out(3)', autoplay: alEntrar('.huellas') });
}

export function iniciar() {
  portada();
  entradas();
  granja();
  sinSenal();
  tuberia();
  bichos();
  return {
    vista,
    nivel,
    tocarMunicipio,
    mapa: yucatan,
    numero: (el, desde, hasta, decimales = 0) => contar(el, hasta, { desde, decimales, duracion: 650 }),
    ancho: (el, pct) => animate(el, { width: `${pct}%`, duration: 500, ease: 'out(3)' }),
    texto: (el, text) => animate(el, { innerHTML: scrambleText({ text, chars: '0-9' }), duration: 700 }),
    aguja: (el, grados) => animate(el, { rotate: grados, ease: spring({ bounce: .45, duration: 600 }) }),
    tema: btn => animate(btn, { rotate: '+=360', scale: [.7, 1], duration: 700, ease: spring({ bounce: .5, duration: 500 }) }),
  };
}
