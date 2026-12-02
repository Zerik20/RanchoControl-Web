# RanchoControl · Sitio de promoción

Página pública para dar a conocer RanchoControl a ganaderos: qué hace, la granja 3D, el modo sin conexión, la base ganadera de Yucatán, para quién es, precios, sistemas cerrados y a medida, y un botón para entrar al demo en segundos.

La app (Next.js + Supabase) vive en otro repositorio: `../RanchoControl`. Este sitio solo **enlaza** a ella (`/demo`, `/registro`, `/entrar`, `/contacto`, `/terminos`, `/privacidad`).

## Cómo verlo

Es un sitio estático (HTML, CSS y JavaScript sin compilar). Cualquier servidor sirve:

```bash
python -m http.server 5500
```

Abre http://localhost:5500. Los botones apuntan a la app publicada (https://rancho-control.vercel.app); para probar contra la app local, cambia `appUrl` a `http://localhost:3000` y corre `npm run dev` en `../RanchoControl`.

> Abrir `index.html` con doble clic no carga el 3D: los módulos de JavaScript necesitan un servidor.

## Lo único que hay que configurar

`js/config.js`:

| Clave | Qué es | Ejemplo |
|---|---|---|
| `appUrl` | Dirección de la app (hoy la publicada en Vercel) | `https://rancho-control.vercel.app` |
| `whatsapp` | 52 + 10 dígitos. Vacío = no se muestran botones de WhatsApp | `529991234567` |

Todos los enlaces con `data-app="/ruta"` se completan con `appUrl`; los que tienen `data-wa` se convierten en enlaces de WhatsApp con mensaje prellenado.

## Archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Todo el contenido: portada 3D, funciones con teléfono de muestra (8 pantallas), granja 3D y modo juego, sin conexión, región, base ganadera de Yucatán (mapa de 106 municipios), pasos, usos, calculadora, planes, a medida, privacidad, preguntas, demo y pie con créditos |
| `css/estilos.css` | Estilos con los tokens de la app (`src/app/globals.css`): tema de noche por defecto, como la portada publicada, y tema de día (`data-tema="dia"`, se guarda en `localStorage rc_tema`) |
| `js/main.js` | Lógica: enlaces, tema, menú, pestañas del teléfono, pesaje de ejemplo, calculadora, mensual/anual, modo juego, mapa y arranque del 3D. Carga `animaciones.js` de forma diferida |
| `js/animaciones.js` | Todo el movimiento con **Anime.js 4.5** (ver abajo) |
| `js/mapa.js` | Dibuja el mapa SVG de Yucatán: municipios por distrito unidos a Mérida |
| `js/municipios.js` | Los 106 municipios con distrito y coordenadas, copiados del catálogo de la app (migraciones `080900` y `081200`) |
| `js/rancho3d.js` | Escena Three.js del rancho (ver abajo) |
| `js/config.js` | Dirección de la app y WhatsApp |
| `video/` | Video explicativo (MP4 para web, portada y subtítulos VTT). Fuentes y licencias en `ESTADO-ACTUAL.md` |

## Animaciones (Anime.js)

Anime.js 4.5.0 desde jsDelivr (`"animejs"` en el mapa de importación). Si no carga en 5 s o el sistema pide "reducir movimiento", la página se ve completa y quieta (la clase `anim` en `<html>` es la que oculta lo que va a entrar).

- `splitText`: título de la portada letra por letra y títulos de sección palabra por palabra; consejos de los personajes.
- `onScroll`: entradas escalonadas (`stagger`) al aparecer cada bloque (`sync: 'play'`, una vez), paralaje y trazos amarrados al scroll (`sync` numérico).
- `createTimeline`: entrada de la portada y la historia "sin señal → guardado en el celular → subido".
- `createDrawable` + `createMotionPath`: líneas del mapa que se dibujan con el scroll, paquetes de datos que viajan de cada municipio a Mérida, tubería de la base y gráfica del teléfono.
- `scrambleText`: precios al cambiar mensual/anual y arete del pesaje.
- `spring`: aguja de la calculadora, puntos del mapa y barras.
- `createDraggable`: la gallina y el borrego se pueden arrastrar; al tocarlos brincan y hablan.
- `createScope` con media query: la tubería animada solo en pantallas anchas.

## El rancho 3D

Three.js 0.170 desde jsDelivr (mapa de importación en `index.html`); no se descarga ningún modelo, todo es geometría simple:

- Isla flotante con capas de tierra y laja, potreros, **albarrada** (muro de piedra seca) con entrada.
- **Papalote** que gira, pila y bebedero; **ceiba**; **henequén**; **casa maya** con techo de huano; corral de madera.
- Ganado **cebú** (con giba, papada y arete amarillo), borregos **pelibuey**, gallinas y **x'kau** volando; nubes.
- **Toca un animal**: salta, muge o bala (sonido sintetizado con Web Audio, adaptado del modo granja de Ranchito) y aparece su ficha con arete, lote, peso y una nota, como en la app.
- Botón **Noche**: luces cálidas en la casa y luciérnagas. Botón **Ver un animal** elige uno al azar.
- **Modo manual** (`crearRancho(caja, { manual: true })`): sin bucle propio ni controles; quien lo usa llama `paso(dt)`, mueve `camara` y llama `dibujar()`. Lo usa el video de Remotion (`D:\Videos\ProgramaciónParaTontos\motion\src\ranchocontrol\`, que tiene una copia del archivo).
- Cuidados: deja de dibujar cuando no está en pantalla; la rueda del ratón no hace zoom (para no estorbar el scroll; Ctrl + rueda sí); en el celular el arrastre vertical hace scroll y el horizontal gira; sin animación automática si el sistema pide "reducir movimiento"; si no hay WebGL se muestra una foto.

## Fotos

Se cargan directamente de Wikimedia Commons (no están copiadas en el repositorio). Todas exigen atribución, que está en el pie de la página:

| Foto | Autor | Licencia |
|---|---|---|
| [Ganadería en Tizimín](https://commons.wikimedia.org/wiki/File:Ganader%C3%ADa_en_Tizim%C3%ADn.jpg) | Addicted04 | CC BY-SA 4.0 |
| [Cow portrait, Balancán, Tabasco](https://commons.wikimedia.org/wiki/File:Cow_portrait,_Bal%C3%A1ncan,_Tabasco,_Mexico.jpg) | Cvmontuy | CC BY-SA 4.0 |
| [Plantío de henequén cerca de Aké](https://commons.wikimedia.org/wiki/File:Plant%C3%ADo_de_henequ%C3%A9n_en_las_cercan%C3%ADas_de_Ake,_Yucat%C3%A1n,_M%C3%A9xico.jpg) | ZuyuaT | CC BY-SA 4.0 |
| [Hacienda San Lorenzo Oxman](https://commons.wikimedia.org/wiki/File:Hacienda_San_Lorenzo_Oxman,_Yucatan.jpg) | Bernard Dupont | CC BY-SA 2.0 |
| [Vaquería en Acanceh](https://commons.wikimedia.org/wiki/File:Vaqueria_en_Acanceh,_Yucat%C3%A1n_4.jpg) | Escalante-Pasos | CC BY-SA 4.0 |

Para usar fotos propias del rancho, reemplaza las URL en `index.html` (busca `upload.wikimedia.org`) y quita la línea correspondiente de los créditos.

## Publicar

Cualquier hosting estático (Vercel, Netlify, Cloudflare Pages, GitHub Pages) sin compilación: la carpeta tal cual. Antes:

1. Revisar `appUrl` (hoy la app publicada en Vercel; cambiarla si se usa un dominio propio) y poner `whatsapp` en `js/config.js`.
2. Confirmar precios y textos con `../RanchoControl/supabase/migrations/*catalogos_datos.sql` (tabla `planes`) si cambian.
3. Revisar que `/terminos` y `/privacidad` de la app ya no digan "BORRADOR".

Más contexto en `DECISIONES.md` y `ESTADO.md`.
