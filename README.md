# game-template

Plantilla para juegos web: **HTML, CSS y JavaScript sin compilar**, que funcionan en móvil, tableta y ordenador y se publican en GitHub Pages. Viene con un juego de ejemplo jugable, tests, CI/CD y las lecciones aprendidas en juegos reales (caché en móviles, joystick que no se atasca, carga por prioridad).

[![CI](https://github.com/serbenda/game-template/actions/workflows/ci.yml/badge.svg)](https://github.com/serbenda/game-template/actions/workflows/ci.yml)

## Empezar un juego nuevo

1. En GitHub, **Use this template → Create a new repository**.
2. Clónalo y crea la rama de trabajo:
   ```bash
   git clone https://github.com/serbenda/<juego>.git && cd <juego>
   git switch -c development && git push -u origin development
   npm install                 # herramientas de desarrollo; sube el package-lock.json que se genera
   npx playwright install chromium
   ```
3. Cambia el nombre en `index.html`, `manifest.webmanifest`, `package.json` y los textos de `js/engine/i18n.js`. Pon tus iconos en `icons/`.
4. En GitHub:
   - **Settings → Pages → Source: GitHub Actions** (publicación).
   - **Settings → Rules → Rulesets**: en `main`, exigir PR y que pasen *Tipos, tests, versiones y peso*, *Jugar en el navegador* y *Autoría y secretos*.
   - Si usas dominio propio, añade un archivo `CNAME`.
5. Revisa `.github/OWNER` (quién puede firmar commits) y `LICENSE`.

## Día a día

```bash
npm start              # http://localhost:8000  (añade ?debug para tener window.__game en la consola)
npm run check          # tipos + tests + huellas + peso: lo mismo que la CI
npm run test:e2e       # juega en Chromium: ordenador, móvil horizontal y vertical
npm run stamp          # tras cambiar imágenes, scripts o estilos
```

Flujo: trabajo en `development` → pull request a `main` → la CI lo revisa → merge → se publica solo.

## Qué comprueba la CI

| Revisión | Cómo | Bloquea |
|---|---|---|
| Tipos y errores | `tsc` sobre el JavaScript con JSDoc | Sí |
| Lógica | Tests unitarios (`node:test`): física, nivel jugable de principio a fin, textos | Sí |
| El juego funciona | Playwright en ordenador y móvil: carga sin errores ni 404, anda, salta, pausa; el botón de saltar no está tapado | Sí |
| Caché | `stamp_versions.py --check` | Sí |
| Peso inicial | `check_budget.mjs` frente a `budget.initialKB` | Sí |
| Autoría | Solo los autores de `.github/OWNER`, sin coautores | Sí |
| Secretos | gitleaks | Sí |
| Rendimiento y accesibilidad | Lighthouse | Solo avisa |

Las capturas de cada ejecución quedan como artefacto del workflow.

## CD

| Cuándo | Qué pasa |
|---|---|
| Merge en `main` | Se publica en GitHub Pages solo lo que el juego necesita |
| Etiqueta `vX.Y.Z` | Se crea una release con su sección del CHANGELOG |
| Cada semana | Dependabot propone actualizar Actions y herramientas, contra `development` |
| El jugador abre el juego | Si hay una versión publicada más nueva, la página se recarga sola |

## Estructura

```
index.html · style.css · manifest.webmanifest · build.json
icons/                  icono SVG y PNG para la pantalla de inicio
js/
├── main.js             arranque: canvas, bucle y conexiones
├── engine/             genérico, sin reglas del juego
│   ├── assets.js         imágenes de assets/manifest.json, por prioridad
│   ├── audio.js          sonido sintetizado (Web Audio)
│   ├── i18n.js           español e inglés
│   ├── input.js          teclado, joystick táctil y botones
│   ├── physics.js        cajas, gravedad y plataformas de un sentido
│   └── update.js         autoactualización
├── game/               las reglas: estados, nivel, puntuación
└── render/             el dibujo en canvas
assets/                 manifest.json (nombre → archivo) y versions.json (generado)
tests/unit/ · tests/e2e/
tools/                  stamp_versions.py · check_budget.mjs · check_commits.sh · prepare_assets.py
docs/                   ARCHITECTURE.md · ART.md · decisions/
```

Detalle en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Cómo añadir ilustraciones: [docs/ART.md](docs/ART.md). Cómo colaborar: [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

Código de la plantilla bajo [MIT](LICENSE). Cada juego decide la suya: si lleva arte o historias personales, cámbiala por «todos los derechos reservados».
