# Guion del video (1 minuto)

URL del demo: https://bountylance.vercel.app

Regla de vocabulario: en voz y en pantalla solo se dice **Super Intelligence** o **SI**.

## Demo con Sabuezo (recomendado)

El clip del creador es un video real ya publicado: el de Sabuezo en TikTok. No hay que grabar un clip nuevo.

1. Corre `npm run demo:sabuezo` con la app local encendida (`npm run dev`) y `DEMO_URL=http://localhost:3000`, pasando el enlace del video. Se envía desde tu conexión en México porque TikTok solo sirve ese video dentro de México; los datos quedan en la misma base y se ven en la URL pública.
2. Entra en https://bountylance.vercel.app como negocio con el nombre `Sabuezo`.
3. En el tablero se ve el clip con sus vistas reales y la revisión del agente SI, que cita las frases del video para cada regla.

En la URL pública no presiones "Actualizar vistas" con ese video: Vercel no puede leerlo desde Estados Unidos, conserva el último conteo y avisa que un clip no se pudo leer.

## Kit del demo (alternativo)

Todo lo que se pega durante la grabación. Los enlaces están verificados en producción: se leen sus vistas y la SI los aprueba para una campaña de salsa macha.

**Negocio:** `Salsas Doña Mary`

**Texto del producto** (para "¿Qué vendes?"):

```
Salsa macha artesanal de cacahuate y chile de árbol, hecha en casa en Toluca. Frasco de 250 g a $120. Vendo por WhatsApp e Instagram con envío a todo México.
```

**Clips para enviar como creador** (son videos públicos de terceros, usados como ejemplo):

| Creador que escribes | Plataforma | Vistas aprox. | Enlace |
|---|---|---|---|
| Ana López | YouTube Shorts | 25 mil | `https://www.youtube.com/shorts/ksVu-ZclwqY` |
| Luis Antojos | TikTok | 30 mil | `https://www.tiktok.com/@saltycocina/video/7569277477223238967` |
| Mafer Foodie | TikTok | 15 mil | `https://www.tiktok.com/@patijinich/video/7106540169255341355` |

De reserva: `https://www.youtube.com/shorts/9cOiPsu5hkE` (3 mil vistas) y `https://www.tiktok.com/@alexafuelednaturally/video/7002826706327309574` (399 mil).

## Preparación (10 minutos antes)

1. Corre `npm run demo:reset` en la carpeta del proyecto para dejar la base limpia con las tres campañas de ejemplo.
2. Abre dos ventanas del navegador: una normal para el negocio y una de incógnito para el creador.
3. En la ventana del negocio entra como `Salsas Doña Mary` y deja abierta "Nueva campaña", con el texto del producto ya pegado.
4. Ten los tres enlaces en un bloc de notas.
5. Graba a 1080p. Cada respuesta de la SI tarda de 5 a 10 segundos: graba de corrido y corta las esperas en edición.

## Tomas

Graba cada toma por separado; es más fácil de editar.

| # | Tiempo | En pantalla | Voz |
|---|---|---|---|
| 1 | 0:00–0:08 | Portada, con los tres clips y sus recompensas moviéndose | "Doña Mary hace la mejor salsa macha de Toluca, pero no tiene vendedor ni tiempo. Vive de pedidos sueltos." |
| 2 | 0:08–0:22 | Negocio: clic en "Armar campaña con SI" → aparece la campaña → "Publicar bounty" | "En Bountylance solo describe lo que vende. La Super Intelligence arma la campaña: brief, ideas, reglas y presupuesto. Publica su bounty." |
| 3 | 0:22–0:38 | Creador: abrir el bounty → pegar un enlace → "Enviar clip" → aparece aprobado, con vistas y cupón. Repetir con otro nombre, acelerado | "Los creadores suben su clip y pegan el enlace. Leemos las vistas reales, la SI revisa que hable del producto y cada uno recibe su cupón." |
| 4 | 0:38–0:48 | Negocio: tablero con los tres clips → "Registrar pedido" dos o tres veces → el reparto se mueve | "Cada pedido con cupón cuenta. El bounty se reparte solo: setenta por ciento por vistas, treinta por pedidos." |
| 5 | 0:48–0:57 | "Cerrar campaña" → "Generar campaña de la próxima semana" → aparece la propuesta | "Al cierre, la SI ve qué vendió más y deja lista la campaña siguiente. El negocio vende cada semana, sin equipo de ventas." |
| 6 | 0:57–1:00 | Portada con el logotipo | "Bountylance. Tu equipo de ventas ya existe." |

## Si algo falla durante la grabación

- **"TikTok está limitando las lecturas"**: espera un minuto y vuelve a enviar, o usa el Short de reserva.
- **La SI rechaza un clip**: pasa cuando el video no trata del producto. Usa los enlaces del kit.
- **Quieres repetir todo desde cero**: `npm run demo:reset`.
