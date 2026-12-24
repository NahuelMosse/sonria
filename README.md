# Sonría

Página y marca de Sonría, un consultorio odontológico de barrio en Caballito (Buenos Aires). La idea sale del refrán: a caballo regalado no se le miran los dientes, acá sí. El caballo de la portada se ríe cuando lo tocás.

La página tiene la guardia por WhatsApp, los tratamientos con precio orientativo, el buscador de obras sociales y prepagas, el equipo y un pedido de turno que abre WhatsApp con el mensaje escrito. La marca, con sus usos, está en [`design/marca/`](https://nahuelmosse.github.io/sonria/design/marca/).

Es HTML, CSS y JavaScript sin build. Se abre con doble clic en `index.html` o desde cualquier servidor estático, también bajo un subpath: todas las rutas son relativas.

## Datos de ejemplo

El consultorio es inventado. Antes de usar la página hay que reemplazar estos datos por los reales:

- los nombres y las matrículas de las dos odontólogas y el ortodoncista;
- la dirección, Rosario 680, 1.º B, y los transportes cercanos;
- el WhatsApp, +54 9 11 5555-0142 (en `assets/js/booking.js` y en los enlaces de `index.html`);
- los horarios de atención y de guardia (en `index.html`, `assets/js/booking.js` y `assets/js/hours.js`);
- los precios orientativos de cada tratamiento y el de la consulta;
- la lista de obras sociales y prepagas (en `assets/js/coverage.js`).

El turno no guarda datos: solo arma el mensaje. La página no muestra reseñas ni cantidad de pacientes, porque no hay ninguna real.

## Fotos y letras

Las fotos están hechas con IA y nadie de los que aparecen existe; lo que se pidió para cada una está en `design/prompts/`. El origen y la licencia de cada archivo están en `CREDITS.md`.

## Tests

```sh
npm install
npx playwright install chromium
npm test
```
