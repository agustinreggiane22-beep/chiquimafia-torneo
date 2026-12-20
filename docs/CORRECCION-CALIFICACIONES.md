# Corrección administrativa de una nota

Administración → Marcador oficial → Sanciones y calificaciones → Corregir calificaciones permite elegir partido, votante y compañero calificado y cambiar una sola nota del 1 al 10 en pasos de 0,5. Exige confirmación, sin pedir un motivo; no preselecciona una nota nueva. Sirve con siete compañeros o con el número real de compañeros que participaron, incluidos suplentes.

El servidor exige PIN y verifica partido publicado vigente, día exacto, participación de ambos en el mismo equipo, voto único con fecha verificable y existencia de una única nota del compañero. No agrega calificaciones a votos antiguos que no las tenían. La nota anterior debe seguir siendo la que abrió el formulario: si cambió, se rechaza la operación para actualizar y revisar.

Se modifica solamente el campo de esa nota dentro de la fila del voto. El candidato MVP, las otras notas, la creación del voto, los plazos, el estado de cierre, los premios y el registro oficial permanecen iguales. Los promedios públicos y el equipo de la fecha se recalculan al leer las notas corregidas. También se permite corregir después de cerrar, sin reabrir la votación.

`Correcciones Notas Web` conserva por cada operación un identificador, fecha del partido, votante, compañero, nota anterior y nueva, hora del servidor y el detalle opcional de clientes anteriores. La aplicación agrega registros; no ofrece borrar el historial. El administrador de la planilla conserva sus permisos propios sobre ella. El historial se mantiene separado de los datos públicos y del reinicio de temporada; se filtra por el día del partido para no mezclar fechas de temporadas distintas. El detalle opcional se almacena dentro de JSON para que no se interprete como fórmula de planilla.

Cada envío tiene un identificador para que reintentarlo no duplique la corrección. Si falla el historial, se restaura la fila del voto y se quita cualquier registro parcial. La corrección y el historial se guardan bajo bloqueo del servidor.

El endpoint de historial exige PIN. El estado público no expone contadores ni historial de correcciones. No aparecen avisos de ajustes en Estadísticas. No se publican votantes, detalles ni pares de notas individuales. Al cerrar la sesión administrativa se limpian los campos y el historial de la herramienta.

## Activación

La interfaz requiere `ratingModerationV2` del servidor actualizado. Con una implementación anterior se pueden revisar notas, pero el guardado se deshabilita y se enlaza `actualizar-moderacion-calificaciones.html`, que carga el código completo actual. El propietario debe reemplazar Código.gs y actualizar la implementación existente con una versión nueva. No se requiere ejecutar una función de activación, cambiar URL, configurar Google Cloud o crear cuentas.

## Pruebas

`tests/rating-moderation.test.cjs` cubre corrección única, otras seis notas y MVP intactos, ideal ocho y promedio de una fecha cerrada, privacidad, controles de fecha y valores, reintentos y concurrencia, casos antiguos/duplicados/eliminados y reversión ante un fallo de historial.

`tests/rating-moderation-ui.cjs` usa el panel real con un servidor simulado, siete compañeros reales en el selector, sin campo de motivo y con confirmación obligatoria, recarga con promedio y equipo actualizado, ausencia de avisos públicos, historial, cierre de sesión, servidor antiguo y cuatro anchos de pantalla. No se modifica ninguna calificación real durante las pruebas.
