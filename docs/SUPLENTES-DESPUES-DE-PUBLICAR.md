# Suplentes que jugaron una fecha publicada

En Administración → Marcador oficial → Suplentes de un partido publicado se elige entre dos situaciones: **Jugaron ambos**, que conserva a quien salió después de jugar, y **El titular no jugó**, que cambia al participante sin dar presencia al ausente.

El servidor exige PIN, fecha y marcador coincidentes, un jugador activo y un compañero del mismo equipo. Permite hasta dos suplentes participantes y dieciocho jugadores. Reintentar no duplica la participación. Se conservan resultado, goles, asistencias, votos y plazos de votación. No se inventan calificaciones ni se reabre una votación cerrada.

## Activación del servidor

El ingreso que conserva a ambos requiere `publishedSubstitutesV1`; corregir un ausente requiere `publishedReplacementV1`. Ambas capacidades se publican en el Apps Script completo actualizado. Si falta, bloquea el guardado y enlaza `actualizar-correccion-participantes.html`, que permite copiar el código completo de `Code-Apps-Script.txt`. Actualizar la implementación existente con una versión nueva conserva la URL configurada.

Para el caso puntual de Lucho y Mati Billo, el propietario puede ejecutar `previsualizarIngresoMatiBilloUltimoPartido`, revisar fecha, marcador y equipo en el registro y después ejecutar `registrarIngresoMatiBilloUltimoPartido`. La previsualización vence en veinticuatro horas y el registro rechaza otra fecha o un marcador cambiado. Ambos conservan su participación; la presencia y el resultado se calculan desde el plantel real de esa fecha.

El enlace `?ingreso=matibillo-lucho#publishedSubstituteTool` preselecciona ambos nombres en el formulario, pero exige revisar y confirmar antes de guardar. Abrir la guía o el enlace no modifica la planilla.

La publicación del sitio no actualiza el proyecto Apps Script del propietario ni corrige por sí sola datos reales. Los perfiles compartidos con Google son una conexión independiente que sigue pendiente; no se elimina el aviso de almacenamiento local hasta que funcione esa sincronización.

## Verificación

`node --test tests/*.test.cjs` comprueba validación, preservación de datos, límites, reintentos y el procedimiento del propietario. `tests/published-substitutes-ui.cjs` comprueba el formulario, confirmación, recarga de posiciones y bloqueo con servidor antiguo usando datos simulados. `tests/web-ratings-flow.cjs` verifica que se conserve el flujo de calificaciones y participación anterior a publicar.

## Corrección de un ausente después de publicar

El formulario exige fecha, marcador, ausente y reemplazante activo que aún no figure en los equipos. Pide confirmar que el titular no jugó. Si hay goles a nombre del ausente, se elige explícitamente un autor real del mismo equipo; no se atribuyen al reemplazante por defecto. Se muestran las correcciones guardadas. Tras confirmar, la página se recarga para calcular tabla y presencias desde la alineación corregida.

`replacePublishedParticipant` exige PIN y controles de fecha, marcador y conteos de goleadores. Reutiliza la corrección oficial con bloqueo del servidor. Rechaza fechas eliminadas y conflictos de MVP, asistencias o capitanes. Los votos existentes se conservan; las notas del ausente dejan de contribuir al promedio porque ya no integra el plantel real, sin copiarse al entrante. La votación cerrada mantiene su plazo y premios. Un reintento no duplica la operación.

Los anotadores compartidos abiertos que correspondan a la alineación anterior migran con el mismo enlace e identificadores de jugadas; se valida su contenido antes de escribir. Si falla una escritura, se restauran tanto los registros oficiales como las alineaciones y los anotadores.

`tests/published-replacement.test.cjs` verifica estos controles y la reversión. `tests/published-replacement-ui.cjs` prueba desde celular la corrección real de asistencia y puntos con datos simulados, los goles con autor explícito, conflictos, bloqueo de servidor anterior y cuatro tamaños. Se conservan las pruebas de quienes jugaron ambos y de posiciones compartidas.
