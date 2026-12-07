# Arquitectura

Una página estática: `index.html` carga `js/main.js` como módulo ES y este importa el resto. No hay compilación; lo que hay en el repositorio es lo que se publica.

## Capas

```
main.js ──► game/ ──► engine/
   │           ▲
   └─► render/ ┘ (lee el estado del juego; nunca lo cambia)
```

| Capa | Hace | No hace |
|---|---|---|
| `engine/` | Carga, sonido, idiomas, entrada, física, autoactualización | Conocer las reglas del juego |
| `game/` | Estados, reglas, nivel, puntuación | Tocar el DOM o el canvas (se prueba en Node) |
| `render/` | Pintar el estado actual en el canvas | Cambiar el estado |
| `main.js` | Unir todo: tamaño del canvas, bucle, botones HTML | Reglas o dibujo |

## Bucle

Cada fotograma: `update(game, input, dt, viewW)` avanza el juego (con `dt` limitado a 1/30 s para que una pausa del móvil no lance al jugador al vacío), `document.body.dataset.state` refleja el estado para el CSS, y `render(ctx, game, viewW)` lo pinta.

## Coordenadas y pantalla

El mundo mide siempre `WORLD_H = 540` unidades de alto. En horizontal llena la altura y el ancho visible depende de la pantalla. En vertical el mundo conserva al menos 640 unidades de ancho y queda en una franja centrada; los controles táctiles caen debajo.

## Estados

```
title ─► playing ⇄ paused
            └─► win ─► title
```

## Recursos

- `assets/manifest.json`: `{ "nombre": "carpeta/archivo.png" }`. Todas las imágenes son opcionales; el código dibuja una alternativa si falta.
- Lo que encaja con `LOAD_LATER` (`js/engine/assets.js`) se descarga después de empezar a jugar, de una en una y con prioridad baja. `want(nombre)` adelanta una imagen.
- `npm run budget` limita lo que hay que descargar antes de poder jugar.

## Caché y versiones

Los móviles guardan archivos viejos con mucha insistencia. `tools/stamp_versions.py`:

1. pone `?v=<huella>` a cada imagen (`assets/versions.json`), a `style.css` y a cada módulo (con un *import map* en `index.html`, permitido en la CSP por su hash);
2. escribe una huella del conjunto en `build.json` y `<meta name="build">`. `engine/update.js` compara ambas al arrancar y al volver al primer plano, y recarga la página si hay una versión más nueva (nunca en mitad de un toque).

## Seguridad

Ver [SECURITY.md](../SECURITY.md).
