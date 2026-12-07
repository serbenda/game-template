# Seguridad

El juego es una página estática: sin servidor, sin cuentas y sin datos personales. El progreso y las preferencias se guardan solo en el `localStorage` del navegador.

Controles incluidos:

- Política de contenido estricta en `index.html`: solo recursos del propio sitio y ningún script en línea salvo el *import map*, permitido por su hash.
- Sin dependencias en el juego publicado; las de desarrollo están fijadas y Dependabot propone las actualizaciones.
- La CI busca secretos en cada commit (gitleaks) y comprueba la autoría.

Si encuentras un problema de seguridad, escribe a serbenda@gmail.com en vez de abrir una *issue* pública.
