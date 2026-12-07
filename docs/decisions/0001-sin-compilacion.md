# 0001. JavaScript sin compilar

- Fecha: 2026-12-07
- Estado: aceptada

## Contexto
Juegos pequeños, publicados en GitHub Pages y retocados a menudo desde cualquier sitio. Cada paso de compilación es algo más que mantener y que puede romperse.

## Opciones
1. Vite + TypeScript.
2. Módulos ES tal cual, con tipos en JSDoc comprobados por `tsc`.

## Challenge
| Objeción | Respuesta |
|---|---|
| Sin bundler hay más peticiones | HTTP/2 las sirve en paralelo; el presupuesto de peso vigila el total |
| Sin TypeScript no hay tipos | `tsc --checkJs` revisa el JSDoc sin compilar nada |
| La caché de módulos es un problema | `stamp_versions.py` versiona cada módulo con un import map |

## Decisión
Opción 2: lo que está en el repositorio es exactamente lo que se publica.

## Consecuencias
Cero dependencias en producción y despliegue inmediato. Si un juego crece mucho, pasar a Vite es directo porque ya son módulos ES.
