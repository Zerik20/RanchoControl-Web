import { MUNICIPIOS } from './municipios.js';

export const COLORES = { 'Mérida': '#6fa85f', 'Ticul': '#d4a73a', 'Tizimín': '#6aa7c8', 'Valladolid': '#b08a62' };
const NS = 'http://www.w3.org/2000/svg';
const ANCHO = 600, PAD = 26, COS = Math.cos(21 * Math.PI / 180); // corrección de longitud a la latitud de Yucatán

const nodo = (tipo, attrs, padre) => {
  const n = document.createElementNS(NS, tipo);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  padre.append(n);
  return n;
};

/**
 * Dibuja los 106 municipios (color por distrito) unidos con una línea curva a Mérida, donde vive la base central.
 * Los municipios quedan ordenados del más cercano a Mérida al más lejano, para que un stagger salga en ondas.
 */
export function dibujarMapa(svg, alTocar) {
  const lons = MUNICIPIOS.map(m => m[3]), lats = MUNICIPIOS.map(m => m[2]);
  const lon0 = Math.min(...lons), lat0 = Math.max(...lats);
  const k = ANCHO / ((Math.max(...lons) - lon0) * COS);
  const xy = (lat, lon) => [PAD + (lon - lon0) * COS * k, PAD + (lat0 - lat) * k];
  svg.setAttribute('viewBox', `0 0 ${ANCHO + PAD * 2} ${Math.round((lat0 - Math.min(...lats)) * k + PAD * 2)}`);

  const merida = MUNICIPIOS.find(m => m[0] === 'Mérida');
  const [cx, cy] = xy(merida[2], merida[3]);
  const lista = MUNICIPIOS.filter(m => m !== merida)
    .map(m => { const [x, y] = xy(m[2], m[3]); return { m, x, y, d: Math.hypot(x - cx, y - cy) }; })
    .sort((a, b) => a.d - b.d);

  const gLineas = nodo('g', {}, svg), gPaquetes = nodo('g', {}, svg), gPuntos = nodo('g', {}, svg);
  const lineas = lista.map(({ x, y }) => {
    // Curva suave hacia Mérida: el punto de control se separa un poco de la recta.
    const mx = (x + cx) / 2 + (y - cy) * .18, my = (y + cy) / 2 - (x - cx) * .18;
    return nodo('path', { class: 'linea', d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}` }, gLineas);
  });
  const puntos = lista.map(({ m, x, y }) => {
    const c = nodo('circle', { class: 'mun', cx: x.toFixed(1), cy: y.toFixed(1), r: 5, fill: COLORES[m[1]], tabindex: 0, role: 'button', 'aria-label': `${m[0]}, distrito ${m[1]}` }, gPuntos);
    const tocar = () => alTocar?.(m[0], m[1]);
    c.addEventListener('click', tocar);
    c.addEventListener('focus', tocar);
    return c;
  });
  const ondas = [0, 1].map(() => nodo('circle', { class: 'onda', cx, cy, r: 9, opacity: 0 }, gPuntos));
  const centro = nodo('circle', { class: 'centro', cx, cy, r: 9, tabindex: 0, role: 'button', 'aria-label': 'Mérida: base central de Yucatán' }, gPuntos);
  centro.addEventListener('click', () => alTocar?.('Mérida', 'Mérida', true));
  const t = nodo('text', { x: cx + 14, y: cy - 12 }, gPuntos);
  t.textContent = 'Base central · Mérida';
  return { lineas, puntos, centro, ondas, gPaquetes };
}

console.assert(MUNICIPIOS.length === 106 && MUNICIPIOS.every(m => COLORES[m[1]]), 'mapa: 106 municipios, todos con distrito conocido');
