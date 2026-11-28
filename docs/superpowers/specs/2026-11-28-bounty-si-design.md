# Bounty SI — diseño

Hackathon, track "SI for PyMEs" (Sin Azúcar). Nombre de trabajo: **Bounty SI**.

## Regla de vocabulario

En toda la app, el código visible, el pitch y el video se escribe **Super Intelligence** o **SI**. Las otras formas de nombrar la tecnología no se usan en ninguna parte del proyecto.

## Problema y resultado

Una PyME con buen producto no tiene vendedor ni tiempo y vive de pedidos sueltos. Bounty SI le da un equipo de ventas hecho de creadores: el negocio pone un presupuesto, los creadores publican videos cortos, y el presupuesto se reparte según resultados reales. La SI arma la campaña, revisa los videos y propone la campaña de la semana siguiente, para que el negocio venda cada semana sin equipo.

Éxito del demo: en una URL pública, un negocio crea una campaña con la SI, un creador pega un enlace real, se leen sus vistas reales y el tablero muestra el reparto.

## Roles y acceso

Dos roles: **negocio** y **creador**. Sin contraseñas: selector de rol y un nombre, guardados en una cookie. Hay datos de ejemplo precargados para que el demo no empiece vacío.

## Flujo del negocio

1. Describe su producto en un texto corto.
2. La SI genera la campaña: título, brief, 3 ganchos sugeridos, reglas, presupuesto y duración recomendados.
3. El negocio ajusta los campos y publica.
4. Tablero de campaña: videos participantes, vistas reales, pedidos por cupón, reparto proyectado.
5. Botón **Registrar pedido** por cupón (no hay tienda conectada).
6. Botón **Cerrar campaña**: congela el reparto final.
7. Botón **Generar campaña de la próxima semana**: la SI propone la siguiente usando los resultados de la cerrada.

## Flujo del creador

1. Lista de bounties abiertos con presupuesto, cierre y brief.
2. Pega el enlace de su YouTube Short o TikTok.
3. La plataforma lee las vistas reales y los datos públicos del video.
4. La SI revisa si el video cumple el brief y devuelve aprobado o rechazado con una razón corta.
5. Si se aprueba, recibe un cupón propio y ve su posición y su pago estimado.

## Lectura de vistas

Un solo módulo, `lib/views`, con la interfaz `fetchVideoStats(url) → { platform, videoId, views, likes, title, description, author }`.

- **YouTube Shorts:** leer la página pública y extraer `viewCount`.
- **TikTok:** leer la página pública y extraer `playCount` del bloque `__UNIVERSAL_DATA_FOR_REHYDRATION__`.
- **Instagram Reels:** no soportado; la interfaz lo muestra como "próximamente" y el envío se rechaza con un mensaje claro.

Las vistas se leen al enviar el video y se actualizan con un botón **Actualizar vistas** en el tablero y al cerrar la campaña. Todo corre en Vercel; no se usa el OptiPlex. La lectura desde Vercel se prueba con un despliegue mínimo al inicio de la construcción. Si TikTok bloquea las IP de Vercel, TikTok pasa a "próximamente" junto con Instagram y el demo sale con YouTube Shorts.

Errores: enlace inválido, plataforma no soportada, video privado o lectura fallida devuelven un mensaje legible y no crean la participación.

## Reparto

- 70 % del presupuesto en proporción a las vistas de cada video aprobado.
- 30 % en proporción a los pedidos registrados por cupón.
- Si no hay pedidos, el 100 % se reparte por vistas.
- Se usa el total de vistas del video. Contar solo las vistas ganadas desde el envío queda para después del hackathon.
- No se mueve dinero real: se muestra el cálculo.

Función pura `computePayouts(budget, submissions) → pagos`, con pruebas unitarias.

## Super Intelligence

Claude vía API, con salida estructurada en JSON. Tres llamadas:

1. `generateCampaign(descripcionDelProducto)`.
2. `reviewSubmission(brief, datosDelVideo)` → `{ aprobado, razon }`, usando título, descripción y autor.
3. `generateNextCampaign(campañaCerrada, resultados)`.

Si la llamada falla, se muestra el error y el negocio puede llenar la campaña a mano; una revisión fallida deja el video como "pendiente de revisión".

## Datos (MongoDB Atlas, base propia)

- `campaigns`: negocio, producto, título, brief, ganchos, reglas, presupuesto, cierre, estado (`abierta` | `cerrada`), reparto final.
- `submissions`: campaña, creador, url, plataforma, videoId, vistas, likes, título, estado de revisión, razón, cupón, pedidos, fecha de última lectura.

## Técnica

Next.js (App Router) con TypeScript y Tailwind, rutas API en el mismo proyecto, desplegado en Vercel. Secretos solo en variables de entorno.

## Pruebas

- Unitarias: `computePayouts` y los extractores de vistas con HTML guardado.
- Manual antes de grabar: flujo completo en la URL pública con un Short y un TikTok reales.

## Fuera de alcance

Pagos reales, Instagram, registro con correo, panel de administración, notificaciones.
