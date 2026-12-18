# Suplentes que jugaron una fecha publicada

En Administración → Marcador oficial → Suplentes de un partido publicado se puede agregar a quien entró durante el partido, conservando a quien salió después de jugar. No sirve para eliminar a un ausente.

El servidor exige PIN, fecha y marcador coincidentes, un jugador activo y un compañero del mismo equipo. Permite hasta dos suplentes participantes y dieciocho jugadores. Reintentar no duplica la participación. Se conservan resultado, goles, asistencias, votos y plazos de votación. No se inventan calificaciones ni se reabre una votación cerrada.

## Activación del servidor

La interfaz requiere `publishedSubstitutesV1` del Apps Script actualizado. Si falta, bloquea el guardado y enlaza `actualizar-suplentes-publicados.html`, que permite copiar el código completo de `Code-Apps-Script.txt`. Actualizar la implementación existente con una versión nueva conserva la URL configurada.

Para el caso puntual de Lucho y Mati Billo, el propietario puede ejecutar `previsualizarIngresoMatiBilloUltimoPartido`, revisar fecha, marcador y equipo en el registro y después ejecutar `registrarIngresoMatiBilloUltimoPartido`. La previsualización vence en veinticuatro horas y el registro rechaza otra fecha o un marcador cambiado. Ambos conservan su participación; la presencia y el resultado se calculan desde el plantel real de esa fecha.

El enlace `?ingreso=matibillo-lucho#publishedSubstituteTool` preselecciona ambos nombres en el formulario, pero exige revisar y confirmar antes de guardar. Abrir la guía o el enlace no modifica la planilla.

La publicación del sitio no actualiza el proyecto Apps Script del propietario ni corrige por sí sola datos reales. Los perfiles compartidos con Google son una conexión independiente que sigue pendiente; no se elimina el aviso de almacenamiento local hasta que funcione esa sincronización.

## Verificación

`node --test tests/*.test.cjs` comprueba validación, preservación de datos, límites, reintentos y el procedimiento del propietario. `tests/published-substitutes-ui.cjs` comprueba el formulario, confirmación, recarga de posiciones y bloqueo con servidor antiguo usando datos simulados. `tests/web-ratings-flow.cjs` verifica que se conserve el flujo de calificaciones y participación anterior a publicar.
