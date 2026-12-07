# Cómo colaborar

## Ramas y pull requests

- Nunca se sube nada directamente a `main`. Se trabaja en `development` (o en una rama que salga de ella) y los cambios llegan a `main` con una pull request que fusiona el dueño del repositorio.
- Una pull request abierta cada vez; si ya se fusionó, se abre otra.
- Rellena la plantilla de la PR: qué cambia, por qué y cómo se ha probado.

## Commits

- Firmados solo por las personas de `.github/OWNER`, con su nombre y correo. Sin líneas de coautor ni firmas de herramientas: la CI los rechaza.
- Mensajes en presente y en castellano, que digan qué cambia para quien juega: «El botón de saltar responde en móvil apaisado».

## Antes de pedir revisión

```bash
npm run stamp
npm run check
npm run test:e2e
```

Y pruébalo en un móvil de verdad, en horizontal y en vertical, si toca la interfaz.

## Estilo de código

- Módulos ES sin compilar. Tipos con comentarios JSDoc: `tsc` los comprueba.
- `engine/` no sabe nada del juego; `game/` no toca el DOM; `render/` solo dibuja.
- Comentarios que expliquen el porqué, no el qué.
- 2 espacios, LF y UTF-8 (`.editorconfig`).

## Decisiones

Lo que sea difícil de deshacer (una dependencia, un formato de datos, un cambio de estructura) se anota en `docs/decisions/` copiando `_template.md`.
