# Calificaciones, secciones y participación

La web conserva sus secciones y materiales visuales, pero muestra una pantalla a la vez. Todos los enlaces internos, menú superior, barra inferior, accesos desde tarjetas y botón Atrás activan la sección correspondiente. Las secciones se ocultan por clase y mantienen sus formularios y borradores; `hidden` sigue reservado para disponibilidad de playoffs y permisos de administración. El menú funciona sin depender del estado de Apps Script.

## Activación

El frontend detecta `requiresRatings` en cada registro de partido. Hasta actualizar Apps Script, la votación anterior sigue funcionando: no se envían notas que el servidor antiguo descartaría. El admin muestra un enlace a `actualizar-calificaciones.html`, con el código completo, función `activarCalificaciones` y pasos para actualizar la implementación existente.

La activación conserva votos anteriores y ventanas cerradas; exige notas para los nuevos envíos de votaciones abiertas y próximos encuentros. No se reabre un plazo ni se permite volver a votar. Google login continúa pendiente; la identidad todavía es la selección de nombre de la web existente.

## Notas y privacidad

Cada participante califica una vez a todos sus compañeros reales, excluyéndose y sin puntuar rivales. Con ocho por equipo son siete notas; si hubo rotación, el número se ajusta a quienes participaron. Se usan notas del 1 al 10 en pasos de 0,5. El MVP se elige en un segundo paso, distinto del propio jugador. El servidor rechaza el envío si faltan notas, hay duplicados, notas inválidas, rivales o autocalificación.

Notas y candidato MVP se guardan en una sola fila con bloqueo. Las nuevas columnas se añaden al final sin mover registros antiguos. El estado público muestra únicamente promedios por jugador; el detalle de notas y quién votó a quién requiere el PIN existente. Las notas no modifican los puntos de clasificación. Al borrar una fecha o archivar una temporada, se usa la misma hoja de votos que ya se elimina/archiva con el resto del partido.

Estadísticas muestra las calificaciones por fecha y un solo equipo de las ocho mejores notas de ambos equipos, con formación 3–3–2 orientativa y arco rotativo. Se necesita que al menos ocho jugadores tengan notas. Se indica que es provisional hasta el cierre; el desempate del último cupo usa orden alfabético. No se inventan notas de partidos ni de personas sin votos. Las fichas se abren con el mecanismo de perfiles que ya existía.

## Suplentes

Admin → Marcador oficial → Suplentes: quién jugó distingue hasta dos suplentes: disponible que no jugó, entró y jugaron ambos, o reemplazó a un titular que finalmente no jugó. El servidor deriva las listas reales a partir de los ocho titulares iniciales de cada lado y conserva esa base para editar sin duplicar entradas. El disponible queda fuera de presencia, notas, goles y MVP. El que entró recibe presencia al publicar, igual que el titular si ambos jugaron; si hubo reemplazo, el ausente queda fuera.

Se guardan las participaciones antes de publicar. Los anotadores compartidos conservan los mismos enlaces y eventos y reciben los nuevos participantes. No se permite quitar a un autor de goles/pases registrados sin corregirlos. Los borradores locales también conservan los goles cuando se agregan participantes; una incompatibilidad se informa sin borrar el borrador. Los equipos con participación marcada se ajustan desde este panel, para que el generador no elimine silenciosamente un suplente que jugó. Después de publicar sigue siendo necesario usar la corrección administrativa existente para una ausencia.

## Verificación

- Suite de unidades y regresiones de reglas: 114 pruebas.
- `tests/web-ratings-flow.cjs`: secciones, siete notas obligatorias, borrador tras recargar, MVP conjunto, promedios públicos, equipo de ocho, panel de suplentes, rotación, ausencia de puntos antes del resultado y conservación de goles locales.
- `tests/web-ratings-backend.test.cjs`: rechazos del servidor, privacidad, votos viejos, reparto del MVP, archivo de notas, suplentes que no juegan, rotación, reemplazo, enlaces compartidos y bloqueo al quitar un autor de goles.
- `tests/app-navigation.cjs`: cinco tamaños, enlaces, una sola sección visible, Atrás, Escape y playoffs.

Las pruebas usan un backend simulado con el código real de Apps Script y no escriben datos en el torneo del usuario. La implementación real de Apps Script no se puede actualizar desde el repositorio: el organizador debe pegar el código y publicar la nueva versión.

También pasó la regresión de anotador compartido en dos dispositivos: goles simultáneos, trabajo sin conexión, reintento sin duplicados, publicación por admin y cierre.
