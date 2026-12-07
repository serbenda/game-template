# Ilustraciones

El juego dibuja todo con código. Una imagen con el nombre adecuado en `assets/manifest.json` sustituye a su dibujo:

| Nombre | Qué es | Dónde se usa |
|---|---|---|
| `player` | Protagonista, de lado mirando a la derecha | `render/draw.js` → `player()` |
| `bg-level-1` | Fondo panorámico del nivel | `render/draw.js` → `background()` |

## Añadir una imagen generada

```bash
pip install pillow numpy
python3 tools/prepare_assets.py ruta/imagen.png player
npm run stamp
```

El nombre decide el tratamiento:

| Prefijo | Resultado |
|---|---|
| `bg-*`, `scene-*`, `cover` | JPEG de hasta 1080 px de alto en `assets/bg/` |
| `tex-*` | Textura JPEG de 512×512 en `assets/tiles/` |
| `wide-*` | Tira larga (setos, nubes) en PNG |
| cualquier otro | Sprite PNG: quita el fondo verde (#00FF00) o magenta (#FF00FF), limpia los bordes y recorta |

Para generar sprites, pide **fondo liso verde puro** (o magenta si el objeto tiene mucho verde), vista lateral, cuerpo entero y sin texto. Para varias poses en una sola imagen: `--sheet nombre1,nombre2,…`.

Las imágenes grandes que no hacen falta para empezar (fondos de niveles posteriores, escenas) deben encajar con `LOAD_LATER` para no pasarse del presupuesto de peso.
