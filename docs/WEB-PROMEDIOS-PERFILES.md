# Calificaciones, reparto y perfiles

La web oficial conserva su diseño y navegación por secciones. No se modifica la demo pausada ni se escriben datos oficiales al abrir los nuevos paneles.

- Estadísticas muestra Top 5 de promedio, calificaciones por fecha y el equipo ideal de ocho jugadores de ambos equipos. El desempate del ideal usa el promedio general, luego el nombre si persiste la igualdad. No usa los puntos de clasificación.
- `js/rating-metrics.js` calcula la media de los promedios de partido: cada partido tiene un peso, independientemente de cuántos compañeros calificaron. Requiere notas válidas y votos recibidos; ignora partidos repetidos y duplicados de jugador. No rellena fechas anteriores. El ranking muestra una decimal y comparte puesto cuando esa nota coincide. Menos de tres partidos con notas, o alguna votación abierta, se marca provisorio.
- El generador usa esa misma media y mantiene el reparto de posiciones y de capitanes de desafíos en lados opuestos. Sin notas usa una estimación de 5/7/9 para los niveles manuales 1/3/5. Las estimaciones se identifican, solo sirven para repartir y nunca se suman a los rankings. Los cambios manuales y el guardado de equipos siguen disponibles. La penalización de compañeros repetidos de fechas anteriores sigue pendiente.
- Mi perfil es una sección propia, accesible desde Más; recuerda en el dispositivo la ficha elegida. La ficha pública muestra promedio, notas por fecha, puntos registrados y posición por puntos del historial. Los empates en puntos comparten puesto en ese gráfico, que lo aclara; no se presenta como reconstrucción del desempate histórico por victorias. Los valores también tienen una lista accesible. No se muestran votos individuales.
- El calendario integrado en Torneo muestra todos los meses de los años de las fechas cargadas y destaca sábados. Solo marca partidos realmente cargados; no inventa fechas para completar los 18 partidos o los playoffs. Cada partido enlaza su ficha. Los sábados sin partido cargado no se anuncian como confirmados.
- La entrada usa el escudo a 200 px, sin sombra, y mantiene los límites de espera, movimiento reducido y salida rápida del anotador.

## Activación y límites

Para recibir las notas reales sigue siendo necesario copiar el código completo, ejecutar `activarCalificaciones` y actualizar la implementación existente de Apps Script, como indica `actualizar-calificaciones.html`. La interfaz muestra explícitamente el estado pendiente si el servidor todavía no habilitó esa función. Conserva el MVP anterior; no solicita ni manda notas a un servidor que las descartaría. Este cambio no reabre votaciones ni carga notas ficticias.

Los perfiles de esta entrega son fichas públicas consultables, no cuentas autenticadas. Google, edición compartida de foto y vinculación segura de cada jugador siguen pendientes de configuración; no se afirma que estén implementados.

## Validación

`tests/rating-metrics.test.cjs`: media por partido, normalización, empates, notas inválidas y duplicadas, estimación manual y desempate del ideal por media general.

`tests/web-rating-progress.cjs`: Top 5, ideal ocho, fichas y sus tres gráficos, todos los meses, sábados y enlaces, reparto 8v8 por notas con estimación identificada, cuatro anchos y backend anterior con aviso de activación.

También se verifican el flujo de siete notas y voto conjunto en `tests/web-ratings-flow.cjs`, la navegación y la pantalla de carga. Todas las escrituras de esas pruebas usan backend simulado.
