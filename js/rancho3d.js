/* Rancho 3D de la portada: un rancho yucateco flotante (diorama) con albarrada,
   papalote, ceiba, henequén, casa maya, corral, ganado cebú, borregos pelibuey,
   gallinas y x'kau (zanates). Clic en un animal → salta, muge y muestra su ficha,
   como en la app. Todo es geometría simple: no se descarga ningún modelo. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const COLORES = {
  pasto: 0x86a94f, pastoOscuro: 0x5f8a3a, tierra: 0x8a5f3a, tierraOscura: 0x5e3f25, roca: 0xd9d2bf,
  madera: 0x7a5a3a, cal: 0xf3ede0, huano: 0xb38b4d, agua: 0x4f9fc7, hoja: 0x4f7d34, henequen: 0x7f9c86,
};
const RADIO = 13;

// Fichas de ejemplo: los mismos datos que se capturan en RanchoControl.
const FICHAS = [
  { especie: 'Vaca cebú', arete: 'MX-31-04572', lote: 'Vientres', peso: 452, nota: 'Desparasitación en 3 días' },
  { especie: 'Toro brahman', arete: 'MX-31-01988', lote: 'Sementales', peso: 780, nota: 'Revisión veterinaria: al día' },
  { especie: 'Vaquilla', arete: 'MX-31-05110', lote: 'Reemplazos', peso: 318, nota: 'Ganó 0.82 kg/día este mes' },
  { especie: 'Novillo', arete: 'MX-31-05023', lote: 'Engorda', peso: 405, nota: 'Listo para venta en ~40 días' },
  { especie: 'Vaca suiza × cebú', arete: 'MX-31-03341', lote: 'Vientres', peso: 498, nota: 'Parto esperado: 12 de diciembre' },
  { especie: 'Borrego pelibuey', arete: 'MX-31-20417', lote: 'Ovinos', peso: 38, nota: 'Vacuna clostridial pendiente' },
  { especie: 'Borrega pelibuey', arete: 'MX-31-20430', lote: 'Ovinos', peso: 41, nota: 'Gestante: 96 días' },
  { especie: 'Borrego pelibuey', arete: 'MX-31-20455', lote: 'Corderos', peso: 22, nota: 'Destete la próxima semana' },
];

/* manual: sin bucle propio ni controles; quien lo usa llama paso(dt) y mueve la cámara (lo usa el video de Remotion). */
export function crearRancho(contenedor, { alElegir, alSoltar, manual = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: manual });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.prepend(renderer.domElement); // primero: la ficha y los botones quedan encima

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  camara.position.set(22, 15, 24);

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controles = new OrbitControls(camara, renderer.domElement);
  Object.assign(controles, {
    enableDamping: true, enablePan: false, autoRotate: !quieto, autoRotateSpeed: 0.6,
    minDistance: 18, maxDistance: 52, maxPolarAngle: Math.PI * 0.46, minPolarAngle: Math.PI * 0.18,
  });
  controles.target.set(0, 0.5, 0);
  // En el celular: arrastre horizontal gira la isla, vertical deja hacer scroll a la página.
  renderer.domElement.style.touchAction = 'pan-y';
  // La rueda no debe secuestrar el scroll de la página: solo hace zoom con Ctrl.
  controles.enableZoom = false;
  renderer.domElement.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    camara.position.sub(controles.target).multiplyScalar(e.deltaY > 0 ? 1.06 : 0.94).add(controles.target);
    camara.position.sub(controles.target).clampLength(18, 52).add(controles.target);
  }, { passive: false });

  /* ---------- Luz (día/noche) ---------- */
  const cielo = new THREE.HemisphereLight(0xfff4d6, 0x5a7a3a, 1.4);
  const sol = new THREE.DirectionalLight(0xfff0d0, 2.4);
  sol.position.set(14, 22, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
  sol.shadow.bias = -0.0005;
  escena.add(cielo, sol);

  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true });
  const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const malla = (geo, c, x = 0, y = 0, z = 0, padre = escena) => {
    const m = sombra(new THREE.Mesh(geo, typeof c === 'number' ? mat(c) : c));
    m.position.set(x, y, z);
    padre.add(m);
    return m;
  };

  /* ---------- Isla: pasto arriba, capas de tierra y laja abajo ---------- */
  const isla = new THREE.Group();
  escena.add(isla);
  const geoPasto = new THREE.CylinderGeometry(RADIO, RADIO - 0.4, 0.8, 48, 1);
  malla(geoPasto, COLORES.pasto, 0, -0.4, 0, isla).receiveShadow = true;
  malla(new THREE.CylinderGeometry(RADIO - 0.4, RADIO - 1.6, 1.6, 48), COLORES.tierra, 0, -1.6, 0, isla);
  malla(new THREE.CylinderGeometry(RADIO - 1.6, 4, 3.4, 24), COLORES.tierraOscura, 0, -4.1, 0, isla);
  // Laja (piedra caliza) asomando por los lados, como el suelo de Yucatán
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2, r = RADIO - 1 - Math.random() * 1.5;
    const p = malla(new THREE.DodecahedronGeometry(0.4 + Math.random() * 0.5, 0), COLORES.roca, Math.cos(a) * r, -1.4 - Math.random() * 1.6, Math.sin(a) * r, isla);
    p.rotation.set(Math.random() * 3, Math.random() * 3, 0);
  }
  // Manchas de pasto oscuro (potreros)
  for (let i = 0; i < 9; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * (RADIO - 3);
    const m = malla(new THREE.CircleGeometry(1.2 + Math.random() * 2, 9), COLORES.pastoOscuro, Math.cos(a) * r, 0.01, Math.sin(a) * r, isla);
    m.rotation.x = -Math.PI / 2;
    m.castShadow = false;
  }

  /* ---------- Albarrada: muro de piedra seca alrededor (con entrada) ---------- */
  {
    const geo = new THREE.DodecahedronGeometry(0.32, 0);
    const piedras = [];
    for (let fila = 0; fila < 3; fila++) {
      for (let a = 0; a < Math.PI * 2; a += 0.085) {
        if (a > 0.15 && a < 0.55) continue; // entrada del rancho
        piedras.push([a + fila * 0.04, fila]);
      }
    }
    const inst = sombra(new THREE.InstancedMesh(geo, mat(COLORES.roca), piedras.length));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    piedras.forEach(([a, fila], i) => {
      const r = RADIO - 0.7 + (Math.random() - 0.5) * 0.15;
      p.set(Math.cos(a) * r, 0.22 + fila * 0.36, Math.sin(a) * r);
      q.setFromEuler(e.set(Math.random() * 3, Math.random() * 3, Math.random() * 3));
      s.setScalar(0.85 + Math.random() * 0.4);
      inst.setMatrixAt(i, m4.compose(p, q, s));
      inst.setColorAt(i, c.setHSL(0.11, 0.12, 0.72 + Math.random() * 0.14));
    });
    isla.add(inst);
  }

  /* ---------- Papalote (molino de viento) y pila de agua ---------- */
  const papalote = new THREE.Group();
  papalote.position.set(-6.5, 0, -4.5);
  isla.add(papalote);
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3a8, metalness: 0.6, roughness: 0.4 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
    const pata = malla(new THREE.CylinderGeometry(0.05, 0.07, 7.2, 5), metal, x * 0.55, 3.5, z * 0.55, papalote);
    pata.rotation.set(z * -0.075, 0, x * 0.075);
  });
  for (let y = 1.4; y < 7; y += 1.6) malla(new THREE.BoxGeometry(1.1 - y * 0.12, 0.05, 1.1 - y * 0.12), metal, 0, y, 0, papalote);
  const cabeza = new THREE.Group();
  cabeza.position.y = 7.2;
  papalote.add(cabeza);
  const rotor = new THREE.Group();
  rotor.position.z = 0.4;
  cabeza.add(rotor);
  for (let i = 0; i < 14; i++) {
    const aspa = malla(new THREE.BoxGeometry(0.28, 1.5, 0.03), 0xc9372c, 0, 0, 0, rotor);
    aspa.geometry.translate(0, 1.0, 0);
    aspa.rotation.set(0, 0.35, (i / 14) * Math.PI * 2, 'ZYX');
    if (i % 2) aspa.material = mat(0xf3ede0);
  }
  malla(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 8), metal, 0, 0, 0.35, cabeza).rotation.x = Math.PI / 2;
  const cola = malla(new THREE.BoxGeometry(0.04, 0.7, 1.2), 0xf3ede0, 0, 0.1, -1.1, cabeza);
  malla(new THREE.BoxGeometry(0.05, 0.05, 1.2), metal, 0, 0, -0.5, cabeza);
  cola.position.z = -1.5;
  const pila = new THREE.Group();
  pila.position.set(-3.8, 0, -5.8);
  isla.add(pila);
  malla(new THREE.CylinderGeometry(1.4, 1.5, 0.9, 20, 1, true), new THREE.MeshStandardMaterial({ color: COLORES.cal, side: THREE.DoubleSide, flatShading: true }), 0, 0.45, 0, pila);
  const agua = malla(new THREE.CircleGeometry(1.38, 20), new THREE.MeshStandardMaterial({ color: COLORES.agua, roughness: 0.15, metalness: 0.2 }), 0, 0.75, 0, pila);
  agua.rotation.x = -Math.PI / 2;
  // Bebedero alargado junto a la pila
  malla(new THREE.BoxGeometry(2.6, 0.45, 0.7), COLORES.cal, -1.2, 0.22, 1.9, pila);
  malla(new THREE.BoxGeometry(2.4, 0.05, 0.5), new THREE.MeshStandardMaterial({ color: COLORES.agua, roughness: 0.15 }), -1.2, 0.44, 1.9, pila);

  /* ---------- Ceiba (el árbol sagrado maya) ---------- */
  const ceiba = new THREE.Group();
  ceiba.position.set(5.5, 0, -6);
  isla.add(ceiba);
  malla(new THREE.CylinderGeometry(0.55, 1.0, 5.5, 8), 0x9a8c74, 0, 2.75, 0, ceiba);
  for (let i = 0; i < 5; i++) { // contrafuertes
    const c = malla(new THREE.ConeGeometry(0.5, 1.6, 4), 0x9a8c74, Math.cos(i * 1.26) * 0.8, 0.6, Math.sin(i * 1.26) * 0.8, ceiba);
    c.rotation.set(Math.sin(i * 1.26) * 0.5, 0, -Math.cos(i * 1.26) * 0.5);
  }
  const copa = mat(COLORES.hoja);
  [[0, 6.2, 0, 3.4], [2.2, 5.8, 0.8, 2.2], [-2.3, 5.9, -0.4, 2.3], [0.4, 6.0, 2.3, 2.1], [-0.6, 6.1, -2.3, 2.2], [0.3, 7.0, 0.2, 2.2]].forEach(([x, y, z, r]) => {
    const h = malla(new THREE.IcosahedronGeometry(r, 0), copa, x, y, z, ceiba);
    h.scale.y = 0.42;
  });

  /* ---------- Henequén (agave) ---------- */
  const geoHoja = new THREE.ConeGeometry(0.09, 1.5, 4);
  geoHoja.translate(0, 0.75, 0);
  const matHenequen = mat(COLORES.henequen);
  const agave = (x, z, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    for (let i = 0; i < 18; i++) {
      const h = malla(geoHoja, matHenequen, 0, 0.1, 0, g);
      const anillo = i < 8 ? 1.1 : i < 14 ? 0.6 : 0.2;
      h.rotation.set(anillo, (i * 2.4) % (Math.PI * 2), 0, 'YXZ');
    }
    isla.add(g);
  };
  [[8.5, 3], [9.6, 1.4], [10.2, 4.6], [8.2, 5.2], [9.2, 6.4], [7.2, 6.8], [-9.5, 4], [-8.8, 5.6], [2.5, 9.6], [4.2, 9.2]].forEach(([x, z], i) => agave(x, z, 0.8 + (i % 3) * 0.15));

  /* ---------- Casa maya: muros de cal y techo de huano ---------- */
  const casa = new THREE.Group();
  casa.position.set(-7.5, 0, 3.5);
  casa.rotation.y = 0.9;
  isla.add(casa);
  const muros = malla(new THREE.CylinderGeometry(1.6, 1.6, 1.8, 20), COLORES.cal, 0, 0.9, 0, casa);
  muros.scale.x = 1.6;
  const techo = malla(new THREE.ConeGeometry(2.2, 2.6, 20), COLORES.huano, 0, 3.0, 0, casa);
  techo.scale.x = 1.55;
  malla(new THREE.BoxGeometry(0.7, 1.3, 0.1), COLORES.madera, 0, 0.65, 1.62, casa);
  const matVentana = new THREE.MeshStandardMaterial({ color: 0x3a2a18, emissive: 0xffb347, emissiveIntensity: 0 });
  malla(new THREE.BoxGeometry(0.5, 0.45, 0.08), matVentana, 2.13, 1.1, 0.92, casa).rotation.y = 0.74;
  const foco = new THREE.PointLight(0xffb347, 0, 9, 1.5);
  foco.position.set(0, 1.4, 2.2);
  casa.add(foco);

  /* ---------- Corral de madera ---------- */
  const corral = new THREE.Group();
  corral.position.set(3, 0, 3);
  isla.add(corral);
  const [cw, cf] = [7, 5];
  const matMadera = mat(COLORES.madera);
  const poste = new THREE.CylinderGeometry(0.08, 0.1, 1.3, 5);
  const lados = [[[-cw / 2, -cf / 2], [cw / 2, -cf / 2]], [[cw / 2, -cf / 2], [cw / 2, cf / 2]], [[cw / 2, cf / 2], [-cw / 2, cf / 2]], [[-cw / 2, cf / 2], [-cw / 2, -cf / 2]]];
  lados.forEach(([[x1, z1], [x2, z2]], lado) => {
    const largo = Math.hypot(x2 - x1, z2 - z1), n = Math.round(largo / 1.2);
    for (let i = 0; i <= n; i++) malla(poste, matMadera, x1 + (x2 - x1) * i / n, 0.65, z1 + (z2 - z1) * i / n, corral);
    [0.45, 0.95].forEach(y => {
      if (lado === 2 && y === 0.45) return; // puerta abierta abajo
      const t = malla(new THREE.BoxGeometry(largo, 0.08, 0.06), matMadera, (x1 + x2) / 2, y, (z1 + z2) / 2, corral);
      t.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    });
  });

  /* ---------- Animales ---------- */
  const animales = [];
  const clicables = [];
  const ojo = new THREE.SphereGeometry(0.05, 6, 4), matOjo = new THREE.MeshBasicMaterial({ color: 0x1a1410 });

  function vaca(color, { toro = false, escala = 1 } = {}) {
    const g = new THREE.Group(), cuerpo = new THREE.Group();
    g.add(cuerpo);
    const m = mat(color), oscuro = mat(new THREE.Color(color).multiplyScalar(0.6).getHex());
    const tronco = malla(new THREE.CapsuleGeometry(0.55, 1.3, 4, 10), m, 0, 1.15, 0, cuerpo);
    tronco.rotation.x = Math.PI / 2;
    malla(new THREE.SphereGeometry(toro ? 0.5 : 0.36, 8, 6), m, 0, 1.68, 0.45, cuerpo).scale.set(0.8, 0.9, 1); // giba del cebú
    const papada = malla(new THREE.BoxGeometry(0.12, 0.6, 0.7), m, 0, 0.75, 0.75, cuerpo);
    papada.rotation.x = 0.3;
    const cuello = new THREE.Group();
    cuello.position.set(0, 1.35, 1.0);
    cuerpo.add(cuello);
    const cab = malla(new THREE.BoxGeometry(0.42, 0.45, 0.8), m, 0, 0, 0.35, cuello);
    cab.rotation.x = 0.35;
    malla(new THREE.BoxGeometry(0.36, 0.28, 0.2), mat(0x3a2c24), 0, -0.2, 0.72, cuello);
    [-1, 1].forEach(l => {
      const oreja = malla(new THREE.BoxGeometry(0.14, 0.42, 0.06), oscuro, l * 0.27, -0.1, 0.25, cuello);
      oreja.rotation.z = l * 0.4;
      if (toro || Math.random() > 0.5) malla(new THREE.ConeGeometry(0.05, 0.25, 5), mat(0xe8dcc0), l * 0.16, 0.3, 0.15, cuello).rotation.z = -l * 0.5;
      const o = new THREE.Mesh(ojo, matOjo); o.position.set(l * 0.2, 0.08, 0.5); cuello.add(o);
    });
    const arete = malla(new THREE.BoxGeometry(0.1, 0.12, 0.02), mat(0xf2c230), 0.33, -0.25, 0.25, cuello); // arete amarillo
    arete.rotation.z = 0.4;
    const patas = [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]].map(([x, z]) => {
      const p = malla(new THREE.CylinderGeometry(0.11, 0.08, 0.9, 6), m, x, 0.45, z, cuerpo);
      p.geometry = p.geometry.clone().translate(0, -0.45, 0); p.position.y = 0.9;
      return p;
    });
    const colaG = new THREE.Group();
    colaG.position.set(0, 1.3, -1.15);
    cuerpo.add(colaG);
    malla(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4), m, 0, -0.45, 0, colaG);
    malla(new THREE.SphereGeometry(0.09, 5, 4), oscuro, 0, -0.9, 0, colaG);
    g.scale.setScalar(escala * (toro ? 1.15 : 1) * 0.8);
    return { g, cuerpo, cuello, patas, cola: colaG, voz: toro ? 95 : 130 };
  }

  function borrego(color) {
    const g = new THREE.Group(), cuerpo = new THREE.Group();
    g.add(cuerpo);
    const m = mat(color);
    malla(new THREE.CapsuleGeometry(0.32, 0.55, 4, 8), m, 0, 0.62, 0, cuerpo).rotation.x = Math.PI / 2;
    const cuello = new THREE.Group();
    cuello.position.set(0, 0.78, 0.5);
    cuerpo.add(cuello);
    malla(new THREE.BoxGeometry(0.24, 0.26, 0.42), mat(0x3a2a20), 0, 0, 0.18, cuello).rotation.x = 0.4;
    [-1, 1].forEach(l => {
      malla(new THREE.BoxGeometry(0.2, 0.06, 0.1), mat(0x3a2a20), l * 0.17, 0.05, 0.05, cuello).rotation.z = l * -0.3;
      const o = new THREE.Mesh(ojo, matOjo); o.position.set(l * 0.11, 0.06, 0.3); o.scale.setScalar(0.7); cuello.add(o);
    });
    malla(new THREE.BoxGeometry(0.06, 0.08, 0.02), mat(0xf2c230), 0.22, -0.02, 0.05, cuello);
    const patas = [[-0.15, 0.3], [0.15, 0.3], [-0.15, -0.3], [0.15, -0.3]].map(([x, z]) => {
      const p = malla(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 5), mat(0x3a2a20), x, 0, z, cuerpo);
      p.geometry = p.geometry.clone().translate(0, -0.225, 0); p.position.y = 0.45;
      return p;
    });
    const colaG = new THREE.Group();
    colaG.position.set(0, 0.7, -0.6);
    cuerpo.add(colaG);
    malla(new THREE.CylinderGeometry(0.04, 0.02, 0.35, 4), m, 0, -0.17, 0, colaG);
    return { g, cuerpo, cuello, patas, cola: colaG, voz: 0 };
  }

  function gallina() {
    const g = new THREE.Group(), cuerpo = new THREE.Group();
    g.add(cuerpo);
    const c = Math.random() > 0.5 ? 0xf3ede0 : 0x9b4a22;
    malla(new THREE.SphereGeometry(0.2, 6, 5), c, 0, 0.3, 0, cuerpo).scale.set(0.8, 0.9, 1.2);
    const cuello = new THREE.Group();
    cuello.position.set(0, 0.45, 0.15);
    cuerpo.add(cuello);
    malla(new THREE.SphereGeometry(0.11, 6, 5), c, 0, 0, 0, cuello);
    malla(new THREE.ConeGeometry(0.04, 0.1, 4), 0xf2b630, 0, 0, 0.12, cuello).rotation.x = Math.PI / 2;
    malla(new THREE.BoxGeometry(0.03, 0.08, 0.1), 0xc0392b, 0, 0.1, 0, cuello);
    return { g, cuerpo, cuello, patas: [], cola: null, voz: -1 };
  }

  const dentroDeCorral = (x, z) => Math.abs(x - 3) < 3.1 && Math.abs(z - 3) < 2.1;
  const libre = (x, z) => Math.hypot(x, z) < RADIO - 2 && Math.hypot(x + 6.5, z + 4.5) > 1.5 && Math.hypot(x - 5.5, z + 6) > 1.6 && Math.hypot(x + 7.5, z - 3.5) > 3 && Math.hypot(x + 3.8, z + 5.8) > 2;
  const puntoAzar = zona => {
    for (let i = 0; i < 40; i++) {
      const x = zona ? 3 + (Math.random() - 0.5) * 5.6 : (Math.random() - 0.5) * 2 * (RADIO - 2);
      const z = zona ? 3 + (Math.random() - 0.5) * 3.6 : (Math.random() - 0.5) * 2 * (RADIO - 2);
      if (zona ? dentroDeCorral(x, z) : libre(x, z) && !dentroDeCorral(x, z)) return new THREE.Vector2(x, z);
    }
    return new THREE.Vector2(0, 0);
  };

  function agregar(a, { ficha = null, corralito = false, velocidad = 0.9 } = {}) {
    const p = puntoAzar(corralito);
    a.g.position.set(p.x, 0, p.y);
    a.g.rotation.y = Math.random() * Math.PI * 2;
    Object.assign(a, { ficha, corralito, velocidad, destino: puntoAzar(corralito), espera: Math.random() * 3, salto: 0, fase: Math.random() * 10 });
    isla.add(a.g);
    animales.push(a);
    if (ficha) a.g.traverse(o => { if (o.isMesh) { o.userData.animal = a; clicables.push(o); } });
  }

  [[0xb5653a, {}], [0xd9d4c7, { toro: true }], [0xc98a5a, { escala: 0.8 }], [0xe2ddd0, {}], [0x8a5236, {}]]
    .forEach(([c, o], i) => agregar(vaca(c, o), { ficha: FICHAS[i], corralito: i === 1, velocidad: 0.7 }));
  [0xa0643a, 0xc28a55, 0x6e4128].forEach((c, i) => agregar(borrego(c), { ficha: FICHAS[5 + i], velocidad: 0.8 }));
  for (let i = 0; i < 5; i++) agregar(gallina(), { velocidad: 1.4 });

  /* ---------- X'kau (zanates) volando y nubes ---------- */
  const aves = new THREE.Group();
  isla.add(aves);
  const matAve = new THREE.MeshBasicMaterial({ color: 0x15151c, side: THREE.DoubleSide });
  const geoAla = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.25, 0, 0, -0.15, 0.55, 0, 0], 3));
  const bandada = Array.from({ length: 6 }, (_, i) => {
    const ave = new THREE.Group();
    const alas = [1, -1].map(l => { const a = new THREE.Mesh(geoAla, matAve); a.scale.x = l; ave.add(a); return a; });
    aves.add(ave);
    return { ave, alas, r: 8 + i * 0.9, h: 8 + (i % 3) * 0.8, v: 0.25 + i * 0.02, f: i * 0.7 };
  });

  const nubes = new THREE.Group();
  escena.add(nubes);
  const matNube = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9a9a9a, roughness: 1, flatShading: true, transparent: true, opacity: 0.95 });
  for (let i = 0; i < 5; i++) {
    const n = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + Math.random() * 0.45, 0), matNube);
      b.position.set(j * 0.65 - 1, Math.random() * 0.3, Math.random() * 0.4);
      n.add(b);
    }
    n.position.set(Math.cos(i * 1.3) * 12, 9 + Math.random() * 2, Math.sin(i * 1.3) * 12);
    n.userData.v = 0.02 + Math.random() * 0.02;
    nubes.add(n);
  }

  /* ---------- Luciérnagas (de noche) ---------- */
  const nLuz = 60, posLuz = new Float32Array(nLuz * 3);
  for (let i = 0; i < nLuz; i++) posLuz.set([(Math.random() - 0.5) * 22, 0.4 + Math.random() * 2.5, (Math.random() - 0.5) * 22], i * 3);
  const luciernagas = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(posLuz, 3)),
    new THREE.PointsMaterial({ color: 0xd8ff7a, size: 0.18, transparent: true, opacity: 0, depthWrite: false }));
  isla.add(luciernagas);

  /* ---------- Interacción: elegir animal ---------- */
  const rayo = new THREE.Raycaster(), puntero = new THREE.Vector2();
  let sobre = null, elegido = null;
  const tomarPuntero = e => {
    const r = renderer.domElement.getBoundingClientRect();
    puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(puntero, camara);
    return rayo.intersectObjects(clicables, false)[0]?.object.userData.animal ?? null;
  };
  renderer.domElement.addEventListener('pointermove', e => {
    sobre = tomarPuntero(e);
    renderer.domElement.style.cursor = sobre ? 'pointer' : 'grab';
  });
  let inicio = null;
  renderer.domElement.addEventListener('pointerdown', e => { inicio = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!inicio || Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 6) return; // fue arrastre, no clic
    const a = tomarPuntero(e);
    if (a) elegir(a); else soltar();
  });

  function elegir(a) {
    elegido = a;
    a.salto = 1;
    a.espera = 2.5;
    controles.autoRotate = false;
    mugir(a.voz);
    alElegir?.(a.ficha);
  }
  function soltar() {
    if (!elegido) return;
    elegido = null;
    controles.autoRotate = !quieto;
    alSoltar?.();
  }

  /* ---------- Sonido sintetizado (sin archivos), adaptado del modo granja de Ranchito ---------- */
  let audio = null;
  function mugir(tono) {
    if (tono < 0) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime, o = audio.createOscillator(), env = audio.createGain(), lp = audio.createBiquadFilter();
      const balido = tono === 0, base = balido ? 320 : tono, largo = balido ? 0.7 : 1.4;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(base * 0.85, t);
      o.frequency.linearRampToValueAtTime(base * 1.12, t + largo * 0.35);
      o.frequency.linearRampToValueAtTime(base * 0.78, t + largo);
      if (balido) { // trémolo del balido
        const lfo = audio.createOscillator(), prof = audio.createGain();
        lfo.frequency.value = 22; prof.gain.value = 25;
        lfo.connect(prof).connect(o.frequency); lfo.start(t); lfo.stop(t + largo);
      }
      lp.type = 'lowpass'; lp.Q.value = 6;
      lp.frequency.setValueAtTime(balido ? 900 : 300, t);
      lp.frequency.linearRampToValueAtTime(balido ? 1800 : 700, t + largo * 0.4);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.18, t + 0.12);
      env.gain.setValueAtTime(0.18, t + largo * 0.7);
      env.gain.linearRampToValueAtTime(0, t + largo);
      o.connect(lp).connect(env).connect(audio.destination);
      o.start(t); o.stop(t + largo + 0.05);
    } catch { /* sin audio: no pasa nada */ }
  }

  /* ---------- Día / noche ---------- */
  let noche = 0, nocheMeta = 0;
  const colorDia = new THREE.Color(0xfff4d6), colorNoche = new THREE.Color(0x6f86c9);
  function aplicarNoche(f) {
    cielo.intensity = 1.4 - f * 1.0;
    cielo.color.copy(colorDia).lerp(colorNoche, f);
    sol.intensity = 2.4 - f * 1.9;
    sol.color.copy(colorDia).lerp(colorNoche, f);
    matVentana.emissiveIntensity = f * 2.5;
    foco.intensity = f * 6;
    luciernagas.material.opacity = f;
    matNube.opacity = 0.95 - f * 0.55;
  }

  /* ---------- Bucle ---------- */
  const reloj = new THREE.Clock();
  const tmp = new THREE.Vector2();
  let visible = true;
  let tManual = 0;
  function paso(dtFijo) {
    const dt = manual ? dtFijo : Math.min(reloj.getDelta(), 0.05), t = manual ? (tManual += dtFijo) : reloj.elapsedTime;
    if (!manual) controles.update();
    rotor.rotation.z -= dt * 2.2;
    cabeza.rotation.y = Math.sin(t * 0.2) * 0.3;

    if (Math.abs(noche - nocheMeta) > 0.001) { noche += (nocheMeta - noche) * Math.min(1, dt * 3); aplicarNoche(noche); }

    for (const a of animales) {
      const pos = a.g.position;
      if (a.salto > 0) { a.salto = Math.max(0, a.salto - dt * 1.6); pos.y = Math.sin(a.salto * Math.PI) * 0.9; }
      const brillo = a === sobre || a === elegido;
      a.g.traverse(o => { if (o.isMesh && o.material.emissive) o.material.emissive.setHex(brillo ? 0x332200 : 0); });
      if (a.cola) a.cola.rotation.z = Math.sin(t * 3 + a.fase) * 0.25;
      if (a === elegido) { // mira a la cámara mientras se ve su ficha
        const ang = Math.atan2(camara.position.x - pos.x, camara.position.z - pos.z);
        a.g.rotation.y += Math.atan2(Math.sin(ang - a.g.rotation.y), Math.cos(ang - a.g.rotation.y)) * dt * 3;
        a.cuello.rotation.x = 0;
        continue;
      }
      if (a.espera > 0) { // pastando
        a.espera -= dt;
        a.cuello.rotation.x = 0.6 + Math.sin(t * 2 + a.fase) * 0.15;
        a.patas.forEach(p => { p.rotation.x = 0; });
        continue;
      }
      tmp.set(a.destino.x - pos.x, a.destino.y - pos.z);
      const d = tmp.length();
      if (d < 0.2) { a.destino = puntoAzar(a.corralito); a.espera = 2 + Math.random() * 5; continue; }
      const ang = Math.atan2(tmp.x, tmp.y);
      a.g.rotation.y += Math.atan2(Math.sin(ang - a.g.rotation.y), Math.cos(ang - a.g.rotation.y)) * Math.min(1, dt * 2.5);
      const v = a.velocidad * dt;
      pos.x += Math.sin(a.g.rotation.y) * v;
      pos.z += Math.cos(a.g.rotation.y) * v;
      a.cuello.rotation.x = Math.sin(t * 6 + a.fase) * 0.05;
      a.patas.forEach((p, i) => { p.rotation.x = Math.sin(t * 7 * a.velocidad + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.4; });
      if (a.voz === -1) a.cuello.position.z = 0.15 + Math.max(0, Math.sin(t * 9 + a.fase)) * 0.08; // la gallina picotea
    }

    bandada.forEach(b => {
      const ang = t * b.v + b.f;
      b.ave.position.set(Math.cos(ang) * b.r, b.h + Math.sin(t + b.f) * 0.4, Math.sin(ang) * b.r);
      b.ave.rotation.y = -ang;
      const aleteo = Math.sin(t * 12 + b.f) * 0.6;
      b.alas[0].rotation.z = aleteo; b.alas[1].rotation.z = -aleteo;
    });
    nubes.children.forEach(n => { n.position.applyAxisAngle(THREE.Object3D.DEFAULT_UP, n.userData.v * dt); });
    luciernagas.position.y = Math.sin(t) * 0.15;

    if (!manual) renderer.render(escena, camara);
  }
  const bucle = () => paso();
  if (manual) controles.enabled = false;
  else {
    renderer.setAnimationLoop(bucle);
    // Solo dibuja cuando la escena está en pantalla (ahorra batería en el celular).
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return;
      visible = e.isIntersecting;
      renderer.setAnimationLoop(visible ? bucle : null);
      if (visible) reloj.getDelta();
    }).observe(contenedor);
  }

  const ajustar = () => {
    const { clientWidth: w, clientHeight: h } = contenedor;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // En pantallas angostas aleja la cámara para que quepa toda la isla.
    camara.fov = w < h ? 52 : 38;
    camara.updateProjectionMatrix();
  };
  new ResizeObserver(ajustar).observe(contenedor);
  ajustar();

  return {
    setNoche(on) { nocheMeta = on ? 1 : 0; },
    soltar,
    animalAlAzar() { elegir(animales.filter(a => a.ficha)[Math.floor(Math.random() * FICHAS.length)]); },
    // Solo para el modo manual (video):
    paso,
    camara,
    animales,
    dibujar() { renderer.render(escena, camara); },
    nocheYa(f) { noche = nocheMeta = f; aplicarNoche(f); },
    elegir,
    tamano(w, h) { renderer.setSize(w, h, false); Object.assign(renderer.domElement.style, { width: '100%', height: '100%' }); camara.aspect = w / h; camara.updateProjectionMatrix(); },
    destruir() { renderer.setAnimationLoop(null); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}
