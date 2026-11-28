# Guion del video (1 minuto)

URL del demo: https://bountylance.vercel.app

Regla de vocabulario: en voz y en pantalla solo se dice **Super Intelligence** o **SI**.

## Demo con Sabuezo (recomendado)

El negocio es Sabuezo y el clip principal es el video real de Sabuezo en TikTok. No hay que grabar un clip nuevo.

### Estado listo para grabar

Ya cargado en https://bountylance.vercel.app:

- Campaña **«¿Ya filtraron tus datos? Revísalo con Sabuezo»**, recompensa de $3,000.
- **Andrés Aguilar** (TikTok de Sabuezo): 4,977 vistas, las cuatro reglas en verde con frases citadas del video.
- **Mariana Tech** (clip de ejemplo de un tercero): 8,445 vistas, aprobado por tema, reglas sin verificar, así que cuenta al 50 % y queda en segundo lugar.

Para pegar en vivo durante la grabación (clip de ejemplo de un tercero): `https://www.youtube.com/shorts/BqYlGRpCRzQ`, con el nombre `Luis Seguro`.

Texto para la toma de "Armar campaña con SI":

```
Sabuezo (sabuezo.com) es una plataforma gratuita de ciberseguridad para PyMEs de Latinoamérica. Escribes tu correo, número o contraseña y te dice si apareció en alguna filtración pública, sin registrarte. También tiene un bot de WhatsApp que detecta estafas.
```

### Tomas (1 minuto)

| # | Tiempo | En pantalla | Voz |
|---|---|---|---|
| 1 | 0:00–0:08 | Portada | "Hice Sabuezo, una herramienta gratis de ciberseguridad. Como muchas PyMEs, no tengo vendedor ni presupuesto de agencia." |
| 2 | 0:08–0:20 | Entrar como negocio `Sabuezo` → Nueva campaña → pegar el texto → "Armar campaña con SI" → aparece la propuesta (no publicar) | "En Bountylance describo mi producto y la Super Intelligence arma la campaña: brief, ideas para el clip, reglas y presupuesto." |
| 3 | 0:20–0:28 | Ir a "Mis campañas" → abrir la campaña ya publicada | "Publico el bounty y los creadores suben sus clips." |
| 4 | 0:28–0:42 | "Cambiar a creador" (entra como `Luis Seguro`) → abrir el bounty → pegar el enlace en vivo → "Enviar clip" → aparece con vistas y la revisión del agente | "Un creador pega su enlace. Leemos las vistas reales y el agente de la SI lee el clip y revisa cada regla." |
| 5 | 0:42–0:52 | "Cambiar a negocio" → tablero → abrir la revisión de Andrés: las cuatro reglas en verde con sus frases → "Registrar pedido" dos veces | "Aquí el agente encontró en mi video que digo Sabuezo, que es gratis y que invito a entrar. Cada revisión que llega con mi código suma." |
| 6 | 0:52–1:00 | El reparto moviéndose → "Cerrar campaña" | "El bounty se reparte solo, y solo cobra completo quien cumple mis reglas: por eso mi clip va primero aunque tenga menos vistas. Bountylance: tu equipo de ventas ya existe." |

### Cuidados

- **No presiones "Actualizar vistas"** en este tablero: TikTok solo sirve el video de Sabuezo dentro de México y Vercel consulta desde Estados Unidos. Conserva el conteo, pero muestra un aviso.
- **Si necesitas repetir desde cero:** con la app local encendida (`npm run dev`), corre `DEMO_URL=http://localhost:3000 npm run demo:sabuezo -- "Andrés Aguilar=https://www.tiktok.com/@avsolem/video/7643294791165332744"` y luego `npm run demo:clips -- "Mariana Tech=https://www.youtube.com/shorts/TWKvYnz6mL0"`. El primero se corre desde tu máquina para que tu video se lea desde México.
- **La toma 2 no se publica:** si la publicas, aparece una segunda campaña de Sabuezo vacía en la lista.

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
