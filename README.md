# Demo para spa: citas y sellos

Abre `index.html` con doble clic. Arriba cambias entre **Vista clienta** y **Vista dueña** (clave: 1234).

- `datos.js`: datos de ejemplo y reglas (horarios, sellos, QR). Aquí se conectará Firebase.
- `app.js`: pantallas y botones.
- `estilos.css`: colores y diseño. Los colores están al inicio del archivo.
- `manifest.json` y `sw.js`: permiten instalarla en el celular cuando esté publicada con https.

## Límites de la demo

Con `DEMO = true` (arriba en `datos.js`), los ajustes no se guardan, no se descarga la lista y los datos vuelven a los de ejemplo cada día.
Para cambiar el nombre del spa, servicios o precios, edita la función `ejemplo()` en `datos.js` y luego toca "Restaurar datos de ejemplo" en Ajustes.

## Antes de usarla con clientas reales

- Todo se guarda solo en el navegador de cada persona: los celulares no comparten datos.
- Falta inicio de sesión real para la dueña y verificación de la clienta. La clave 1234 está a la vista en el código.
- El QR de un solo uso tiene que validarse con las reglas de la base de datos.
