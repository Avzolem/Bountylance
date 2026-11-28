# Bountylance

Bounties para clips que venden por tu negocio. Hackathon, track **SI for PyMEs** (Sin Azúcar).

Demo: https://bountylance.vercel.app

## El problema

Muchas PyMEs tienen un producto que gusta, pero no tienen vendedor ni tiempo y viven de pedidos sueltos.

## La solución

Un negocio publica un bounty semanal y creadores freelance suben clips de su producto. El presupuesto se reparte según resultados reales.

1. **La Super Intelligence arma la campaña.** El negocio describe lo que vende y la SI escribe el brief, tres ideas para abrir el clip, las reglas y el presupuesto sugerido.
2. **Los creadores pegan el enlace de su clip.** La plataforma lee las vistas reales de YouTube Shorts y TikTok desde la página pública, sin API ni llaves.
3. **La SI revisa cada clip.** Aprueba los que tratan del producto y explica el motivo cuando rechaza uno.
4. **El bounty se reparte solo.** 70 % por vistas y 30 % por pedidos registrados con el cupón de cada creador.
5. **La SI propone la campaña siguiente.** Al cerrar la semana, usa los resultados para armar la próxima.

## Cómo está hecho

- Next.js (App Router) con TypeScript y Tailwind, desplegado en Vercel.
- MongoDB Atlas para campañas y envíos.
- Claude, mediante el SDK oficial, como motor de la Super Intelligence.
- Vitest para las pruebas.

| Carpeta | Qué contiene |
|---|---|
| `lib/views` | Lectura de vistas reales de Shorts y TikTok |
| `lib/payouts.ts` | Cálculo del reparto 70/30 |
| `lib/si` | Campaña, revisión de clips y campaña siguiente |
| `lib/store.ts` | Operaciones sobre la base de datos |
| `app/api` | Rutas del servidor |
| `components` | Interfaz de negocio y de creador |

## Correrlo en local

Crea `.env.local` con estas variables:

```
MONGODB_URI=your_mongodb_uri_here
MONGODB_DB=bounty_si
ANTHROPIC_API_KEY=your-api-key-here
```

Luego:

```bash
npm install
npm run dev
npm test
```

Para cargar tres campañas de ejemplo en una base vacía: `curl -X POST http://localhost:3000/api/seed`.

## Alcance del demo

- Instagram Reels aparece como "próximamente": su conteo de vistas no es público sin iniciar sesión.
- No se mueve dinero real; el reparto se calcula y se muestra.
- Los pedidos por cupón se registran a mano desde el tablero del negocio.
- No hay cuentas ni contraseñas: el rol y el nombre se guardan en el navegador.
