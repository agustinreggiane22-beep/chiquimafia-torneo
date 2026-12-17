# Prueba separada de las notas y MVP

`/?prueba=calificaciones#cargar-goles` abre la interfaz oficial con 16 jugadores de ejemplo. Hay un cartel permanente de prueba, un botón para reiniciar y un enlace para salir. No activa funciones ni cambia resultados o votos reales.

`js/ratings-preview.js` mantiene el partido y los votos en memoria. `ChiquiSheets.readState` y `ChiquiGoals.sendRequest` detectan el parámetro antes de consultar la red: con ese modo sirven los datos locales, o fallan si falta el simulador. No hay fallback al servidor real. Solo se admite el voto simulado después de siete notas válidas de compañeros, sin calificarse ni elegirse MVP; los demás cambios están bloqueados y la autenticación administrativa devuelve falso. Una sesión admin previa no abre automáticamente el panel en este modo. Las claves de borrador son distintas de las oficiales e incluyen un identificador nuevo por carga. Recargar reinicia el ejemplo.

La tarjeta Mejor promedio se agrega arriba en Estadísticas y se actualiza con el evento de agregados públicos, sin esperar el cierre del MVP. Usa la media general de los partidos, no los puntos de clasificación. Sin notas reales muestra Sin registrar. El Top 5 existente se conserva.

Para activar los votos reales se mantiene el procedimiento de `actualizar-calificaciones.html`: código completo, Guardar, ejecutar `activarCalificaciones`, y editar la implementación existente con Nueva versión. No se ejecuta `doPost`. Las votaciones ya cerradas no se reabren con esto.

Validación: `tests/ratings-preview.cjs` comprueba siete notas, MVP separado, promedios, tarjeta y Top 5, reinicio, aislamiento de identidad y sesión admin, y ausencia de peticiones a Google aun si falla el archivo de prueba. `tests/web-ratings-flow.cjs` sigue usando el backend Apps Script simulado para comprobar que el recorrido oficial funciona. `tests/boot-loader.cjs` comprueba el cambio real de matriz de giro, tamaño, pausa y activación con movimiento reducido.
