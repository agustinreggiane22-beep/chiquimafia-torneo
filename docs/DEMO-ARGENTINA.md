# Demo de paleta Argentina

`demo-argentina.html` usa los datos de ejemplo aislados de calificaciones. Fuerza el modo de prueba antes de cargar la aplicación; no consulta ni modifica Apps Script. El fondo de Argentina se extiende a todas las secciones con una capa azul para mantener la lectura. Las tarjetas usan blanco, celeste y dorado.

Los controles de la demo permiten alternar resultado de Claro/Oscuro y momento del partido (equipos confirmados, votación o equipo de la fecha confirmado). Para Claro se usa un patrón abstracto celeste/blanco; para Oscuro, azul profundo/violeta y dorado. Las tarjetas de resultado no usan dibujos o imágenes de camisetas. El fondo y la paleta nueva se cargan únicamente en esta demo; no reemplazan el diseño vigente del sitio.

La eliminación del botón Menú superior duplicado sí se aplica a la web cuando funciona la navegación inferior; sin JavaScript se conserva la navegación original.

`tests/argentina-palette-demo.cjs` comprueba que no haya consultas a Google, el modo aislado, tres secciones, cuatro anchos, ambos patrones, cambio de marcador y equipo confirmado.
