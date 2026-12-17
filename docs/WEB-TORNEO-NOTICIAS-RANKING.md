# Web oficial: equipo ideal, calendario, ranking y noticias

Se conserva la web oficial; la demo de aplicación sigue pausada.

## Disponible en el frontend

- Estadísticas: destacados, equipo de la fecha grande con selector de fecha, Top 5 y detalle de notas. Ocho mejores entre los dos equipos; desempate por promedio general, luego nombre. Sin arquero fijo. Provisorio hasta el cierre; sin ocho calificados no se inventa un equipo.
- Torneo: pestañas Tabla general, Promedios completos y Calendario. Los puntos oficiales conservan sus reglas. La tabla conserva cambios de puesto y agrega la media identificada y reconocimientos del último partido. Los trofeos y temporadas archivadas, si existen, se pueden consultar en la ficha pública.
- Gráfico y comparación (ahora dentro de Mi perfil, fuera de Clasificación): dos jugadores, puntos acumulados, posición por puntos o nota de partido; selector de fecha, flechas y puntos seleccionables. Usa el historial registrado. Los empates en puntos comparten posición en ese gráfico; no se presenta como una reconstrucción del desempate histórico por victorias o ajustes sin fecha.
- Calendario: fechas realmente cargadas y planificación estimada de sábados posteriores a la última fecha cargada. Son 18 fechas y ocho partidos de playoffs: cuatro cuartos en sábados distintos, dos semifinales, tercer puesto y final. Cada fecha oficial prevalece; la proyección no guarda partidos, ni equipos, ni premios, ni modifica el próximo partido oficial de Inicio. Los feriados o suspensiones se resuelven cargando su fecha real. Una estimación lleva asterisco y no enlaza un partido inexistente.
- Inicio: tarjeta compacta Noticias, también accesible desde Más. Sección con crónica determinista de datos reales del último partido: marcador, mejor nota, MVP, goles y asistencias solo cuando existen. No inventa declaraciones ni confunde el mejor promedio con el premio MVP.
- Mis equipos: hasta dos clubes recordados en este dispositivo. Noticias externas solo al pedirlas; no demoran el arranque. Fuentes externas se abren en enlaces y no se inventan imágenes de acontecimientos.
- Generador: promedio real, estimación manual explícita si no hay notas, posiciones y capitanes de desafío en lados opuestos. Penaliza parejas que compartieron equipo en las últimas dos fechas efectivamente jugadas anteriores al partido que se genera. Es una optimización suave: se busca reducir repetición manteniendo el equilibrio, sin prometer una condición imposible para todas las parejas de 16 personas.

## Backend preparado, actualización necesaria

El código completo de Apps Script agrega `footballNewsV1` y la lectura pública `getFootballNews`, que consulta RSS de Google Noticias con lista cerrada de clubes. Limita y valida entradas, URLs HTTPS, fechas y tamaño; cachea 15 minutos y deduplica noticias. Una fuente fallida se informa como no disponible. No altera planillas del torneo. No requiere una API de pago ni una cuenta de terceros adicional. La interfaz anterior muestra enlaces a fuentes si el servidor no anuncia esa capacidad.

Copiar código completo, guardar, ejecutar `probarNoticias` para autorizar y comprobar las fuentes, y actualizar la implementación existente habilita la capacidad de noticias. Para las notas, además se ejecuta `activarCalificaciones`; no se ejecuta doPost. Código de `Code-Apps-Script.txt` y `google-apps-script/Code.gs` idéntico. Guía `actualizar-calificaciones.html`.

Las solicitudes a fuentes RSS fueron bloqueadas desde este entorno por el proxy (403). El parser, caché, fallos y la UI se probaron con RSS simulado; no se afirma haber comprobado el feed en el Apps Script desplegado. Hay que validar esa respuesta después de actualizarlo.

## Pendiente para completar lo acordado

- Ingreso real Google: falta el ID público del cliente web. La guía `conectar-google-calificaciones.html` explica cómo crearlo. Aún no hay cuentas vinculadas ni protección de identidad por Google.
- Edición compartida de foto/perfil, foto en alineación y calificación, y posición compartida: completar la vinculación segura y almacenamiento. Los perfiles actuales son fichas públicas; la posición que usa el admin para imágenes se recuerda en su dispositivo.
- Agenda de clubes: la conexión ESPN quedó preparada en la siguiente entrega (`WEB-PERFIL-CALENDARIO-CLUBES.md`); requiere actualizar y comprobar Apps Script. Los avisos/push siguen pendientes de permisos/suscripciones. No se deducen fixtures de titulares.
- Confirmar activación real de las notas y probar noticias en el Apps Script de producción antes de pedir votos a los jugadores.

## Verificación

`tests/tournament-extras.test.cjs`: sábados, cuatro cuartos separados, terceros/final, fechas reales prioritarias, historial con empates, parejas repetidas, crónica de datos, RSS realista, caché, URLs/fechas, lista permitida y fallos sin modificar planillas.

`tests/web-tournament-extras.cjs`: orden ideal/Top 5, ranking completo, pestañas, estimados y confirmados, comparación y flechas, perfil archivado, noticias reales de la fixture, elección máxima de dos clubes, consulta bajo demanda, cuatro anchos y ninguna escritura de partidos/votos. Se usan backend y RSS simulados.

También se verifican el flujo oficial de notas/MVP y suplentes, el menú y las 125 pruebas unitarias de reglas.
