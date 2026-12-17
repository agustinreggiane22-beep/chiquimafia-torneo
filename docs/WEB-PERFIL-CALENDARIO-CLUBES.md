# Mi perfil separado, agenda de clubes y carga automática

## Interfaz

- `#mi-perfil` es una sección completa, accesible desde Más → Mi perfil y desde el menú superior. Incluye el selector de ficha, evolución, notas, temporadas archivadas y comparación. La ficha elegida se recuerda en este dispositivo y se muestra en la propia página. Las fichas públicas que se abren tocando nombres conservan su diálogo; ver otro jugador no cambia la elección propia. No se presenta esta elección local como una cuenta Google verificada.
- Clasificación conserva las pestañas Tabla general, Promedios y Calendario. Se retiraron de allí el selector de perfil y el botón del gráfico.
- La carga inicia el giro 3D por sí sola. Se retiró Activar/Pausar giro. El pedido explícito del usuario se aplica al escudo incluso con reducir movimiento; los otros efectos conservan esa preferencia. No hay una espera mínima añadida, ni confirmación para continuar, ni retención con el antiguo parámetro ver-carga. La salida ante conexión lenta y los tiempos máximos se conservan.

## Calendario profesional

La selección de hasta dos clubes es la misma que en Noticias y se puede cambiar desde el calendario. Se guarda localmente. No se consulta la agenda en la carga inicial: solo al abrir Calendario. Se consulta el mes visible, se cachea en el navegador y se vuelve a comprobar en primer plano cada cinco minutos, al cambiar de mes o clubes, o al volver tras cinco minutos. Una secuencia descarta respuestas tardías de otro mes. El botón Actualizar permite consultar de nuevo; el servidor mantiene caché de diez minutos para la fuente.

Los partidos profesionales aparecen en las celdas junto a CMC y en una lista separada con rival, competencia, fecha, estado, hora argentina y enlace de origen. Se distinguen de las fechas estimadas de CMC. No crean equipos ni partidos de CMC, ni alteran puntos, goles o caja.

`getClubFixtures` consulta exclusivamente `site.api.espn.com` usando una lista fija de ligas y clubes. Usa identificadores ESPN para evitar confundir clubes homónimos. Ligas y copas consultadas: Argentina, Copa Argentina, Libertadores, Sudamericana, LaLiga, Copa del Rey, Champions y Europa League, según el club. No se afirma cobertura de otros torneos ni que un fixture sin respuesta esté completo.

Las consultas de ligas independientes se hacen en una tanda, con caché por liga/mes. Se validan clubes, mes, tamaño y estructura del JSON. Se filtra por fecha de Argentina y se incluyen días limítrofes en la consulta para no perder un partido de madrugada UTC. Se deduplican los identificadores de evento entre competencias. Los horarios, fechas a confirmar y postergaciones se muestran como los publica el proveedor; no se inventa una hora. Si todas las fuentes fallan se informa que no se pudo comprobar la agenda, no que los clubes no jueguen. Las fuentes parciales también se indican.

## Activación

Actualizar el código completo de Apps Script con la guía `actualizar-calificaciones.html`, guardar, ejecutar `probarPartidosClubes` para autorizar y comprobar la fuente, y actualizar la implementación existente con Nueva versión. La capacidad pública es `clubFixturesV1`; la versión es `2026-12-perfil-calendario-clubes-v1`. Si el servidor aún no anuncia esa capacidad, la web ofrece las agendas de ESPN como enlaces externos y explica que la conexión está pendiente.

No hace falta una API key ni una nueva cuenta para esta conexión. La petición al proveedor fue bloqueada desde este entorno por el proxy (403); se probaron parser e integración con respuestas simuladas. Hay que comprobar el proveedor real desde el Apps Script de producción antes de afirmar que su agenda está operativa.

El ingreso Google, la foto compartida y las notificaciones push siguen fuera de esta entrega.

## Validación

- `tests/club-fixtures.test.cjs`: fecha argentina que cambia de día, frontera de mes, partido finalizado, puntuación estructurada, hora/fecha no confirmada, postergación, identificadores de club, lista permitida, consultas paralelas, caché, deduplicación, fuentes vacías frente a fallidas y ninguna alteración de planillas.
- `tests/web-profile-club-calendar.cjs`: perfil separado e inline, selección recordada tras recargar, ausencia de perfil/gráfico en la tabla, carga sin botón, preferencias comunes con Noticias, consultas solo al abrir calendario, celdas compartidas con CMC, horarios BA, caché y rechazo de respuestas atrasadas, cuatro anchos y ninguna escritura de resultados o votos.
- Se actualizan las pruebas del loader y las rutas anteriores para exigir el nuevo comportamiento, además de las reglas de votos y suplentes existentes.
