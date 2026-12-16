# CHIQUIMAFIA TORNEO

Sitio estático listo para GitHub Pages. Lee siete hojas CSV publicadas desde Google Sheets, reconoce su función por los encabezados y conserva una copia local como respaldo.

## Publicar

1. Subir el contenido de esta carpeta a un repositorio de GitHub.
2. En **Settings → Pages**, elegir **Deploy from a branch**.
3. Seleccionar la rama principal y la carpeta raíz.

## Escudo oficial

Copiar el PNG transparente oficial como `assets/escudo.png`. Mientras ese archivo no exista, la web muestra un escudo alternativo limpio para que nunca quede una imagen rota.

## Fuentes detectadas

- `1656137437`: clasificación.
- `868657404`: partidos y equipos Blanco/Negro.
- `871809491`: estadísticas por jugador.
- `432034466`: puntos por fecha.
- `376531473`: historial por fechas.
- `1519685756`: lista de jugadores.
- `990740373`: cálculos derivados del archivo original.

La cantidad de fechas de fase regular se modifica en `js/config.js`.

La fase regular está configurada en 18 fechas. Administración permite anular cargas aprobadas, archivar y reiniciar datos web de una temporada y registrar resultados de cuartos, semifinales y final. El reinicio conserva un respaldo en la pestaña `Archivo Web`; la clasificación principal original continúa administrándose desde las hojas históricas del torneo.

## Declaración y aprobación de goles

La web incluye el flujo completo:

1. El jugador elige una fecha, su equipo y su nombre.
2. Declara sus goles.
3. La solicitud queda pendiente.
4. El administrador entra en **Admin** y acepta o rechaza.
5. Solo los goles aprobados aparecen en el ranking.

En el mismo envío, cada jugador vota el MVP del partido. No puede votarse a sí mismo y solo puede presentar una declaración por fecha. Los votos se contabilizan después de aprobar la declaración y el administrador ve el recuento separado por fecha.

Apps Script verifica la convocatoria directamente en la hoja de partidos: tanto quien vota como el candidato elegido deben figurar entre `Jugador 1` y `Jugador 16` en esa fecha. Un envío manipulado fuera de la web también será rechazado.

Sin configurar un servidor, el sistema funciona en modo de prueba y guarda las solicitudes únicamente en el navegador actual. Para compartirlas entre todos los celulares:

1. Abrir la planilla del torneo y entrar en **Extensiones → Apps Script**.
2. Copiar el contenido de `google-apps-script/Code.gs`.
3. En **Configuración del proyecto → Propiedades de la secuencia de comandos**, crear `ADMIN_PIN` con el PIN elegido.
4. Implementar como **Aplicación web**, ejecutada por el propietario y accesible para cualquiera.
5. Copiar su URL en `goalsApiUrl` dentro de `js/config.js`.

El PIN inicial para el modo de prueba local es `2026`. En producción, manda el PIN guardado en Apps Script y no el valor visible en la web.


## Desarrollo y comprobaciones

El sitio no necesita instalación ni compilación. Desde la raíz del repositorio, ejecutar
`python3 -m http.server 8000 --bind 127.0.0.1`.

Las pruebas de reutilización de datos se ejecutan con
`node --test tests/*.test.cjs`.
Con Playwright y Chromium disponibles, y el servidor local en marcha, ejecutar
`node tests/page-behavior.cjs` para comprobar los rankings, la próxima fecha y las
actualizaciones de administración. Esta prueba intercepta Apps Script con datos
simulados y no escribe en la planilla real.

La carga inicial reutiliza las listas de la respuesta de Apps Script durante
30 segundos. Las consultas repetidas comparten la misma solicitud y guardar un
cambio invalida esa copia. Recargar la página siempre consulta el estado del torneo.
Los rankings actuales incluyen únicamente a los jugadores activos; los invitados
se conservan en las convocatorias y los registros de cada partido. La sección
Fechas completa (partidos a disputar, fechas jugadas y todas las fechas) aparece
encima de Clasificación. Inicio conserva el último resultado y su resumen
original de próximo partido. Si aún no se guardó un próximo partido, la fecha de la tarjeta
pequeña se estima a partir del último partido y se identifica como estimada.

La consulta inicial permite hasta 45 segundos para una respuesta lenta de Apps
Script. El panel de error muestra el mensaje concreto de la carga fallida.

La carga consulta primero JSON con credenciales de Google omitidas. Si esa ruta
no funciona, utiliza JSONP con el tiempo restante del mismo limite de 45 segundos.

El generador permite cargar equipos guardados o generar equipos nuevos y exportar una imagen con fondo negro y rojo. El día se toma de la fecha guardada (incluidos los timestamps ISO de Apps Script); día, horario y lugar son editables antes de la vista previa o descarga. Horario y lugar se conservan por número de fecha en localStorage del dispositivo, con 18:00 y El Más Grande como valores iniciales. No se guardan en la hoja compartida. El fondo se carga únicamente al preparar la imagen.

La exportación prepara un File PNG con URL temporal blob para descargarlo desde un enlace real, abrirlo o guardar la vista previa como imagen. Compartir usa Web Share solo desde un clic del usuario sobre un archivo ya preparado; cancelar no inicia otra descarga. La disponibilidad de WhatsApp y del diálogo nativo depende del navegador/dispositivo.

El Admin usa un solo editor de equipos para fase regular y playoffs: fecha y día comunes, modo parejo/manual, carga guardada, una sola publicación y eliminación confirmada dentro de “Eliminar partido”. Cambiar de modo conserva los equipos, incluidos invitados y equipos de más de ocho jugadores cargados. El número inicial propone el primer partido pendiente o la siguiente fecha si no quedan pendientes. Las imágenes usan el mismo editor y un solo botón visible de descarga. Marcador del partido y avance del cuadro de playoffs son operaciones distintas y mantienen formularios independientes con textos aclaratorios; cierre y recuperación de temporadas se agrupan en un desplegable.

Marcador oficial, disciplina y caja se muestran juntos. La revisión de MVP y declaraciones usa un único selector de fecha: al ingresar propone una fecha jugada sin MVP confirmado, o la última jugada. Votos, pendientes y aprobadas se filtran por esa fecha; las aprobadas quedan plegadas con contador. Las otras fechas y sus declaraciones se conservan y se consultan desde “Partido / historial”. Cambiar de fecha reutiliza las declaraciones ya leídas; publicar un resultado dirige la revisión a esa fecha. Ejecutar `node tests/admin-voting.cjs` con el servidor local activo para comprobar el comportamiento con veinte fechas y 293 declaraciones, selección de historial, confirmación MVP y agrupación en celular.

Dentro de Marcador oficial, Disciplina y Caja del torneo son desplegables independientes, cerrados al entrar. Los formularios y sus datos se conservan. La prueba admin-voting comprueba apertura y cierre; permite cambiar la dirección del servidor con `CHIQUI_TEST_URL` si el puerto 8000 está ocupado.

Cruces de fase final también está dentro de Marcador oficial en un desplegable, junto a Disciplina y Caja. El formulario de avance del cuadro conserva su función independiente del marcador de equipos.

La portada usa `css/home.css`, con estilos limitados a Inicio, y la foto original facilitada por el usuario en `assets/home-messi.jpg` (aproximadamente 31 KB). Mantener los IDs de los datos de temporada, partido destacado, próxima fecha y caja al actualizar el diseño.

El Salón de la Fama usa `css/hall-of-fame.css`: cada temporada reúne campeón, podio y figuras en una tarjeta adaptable. Los premios explícitos del archivo se conservan; solo se deducen MVP/goleador cuando hay totales positivos. La mayor asistencia se calcula dentro de la misma temporada.

Para la revisión completa, ejecutar `node --test tests/*.test.cjs` y los scripts `tests/page-behavior.cjs`, `tests/admin-voting.cjs`, `tests/playoff-visibility.cjs`, `tests/playoff-flow.cjs` y `tests/site-review.cjs`. Todos los scripts de navegador permiten `CHIQUI_TEST_URL` (por defecto `http://127.0.0.1:8000/`), interceptan Apps Script con datos de prueba y no modifican la planilla real. La revisión cubre declaraciones, aprobación, MVP público, correcciones de resultados, sanciones, caja, archivo/recuperación, descarga/compartir equipos, playoffs y pantallas de 360 a 1440 píxeles.

## Marcador en vivo

En Admin → Marcador en vivo, elegir un partido con equipos guardados y tocar el nombre del goleador. Cada toque suma un gol al jugador y a su equipo. Se muestran todos los convocados, incluidos invitados; con ocho por lado, el listado se desplaza y conserva visibles el marcador y los botones de acción. Deshacer elimina el último gol; Gol sin identificar permite registrar el marcador sin recordar el autor.

Las anotaciones se guardan inmediatamente en localStorage de ese navegador, separadas por número de fecha y día. Se pueden retomar al cerrar y volver a abrir, y anotar sin conexión una vez cargada la página. No se sincronizan entre celulares y borrar los datos del navegador elimina ese registro. Revisar resultado completa el formulario oficial sin publicarlo; Publicar resultado confirma el marcador mediante Apps Script y requiere conexión. Las estadísticas de goles y los votos MVP conservan el flujo habitual de declaraciones y aprobación; las anotaciones sirven como referencia para revisarlas.

Un resultado publicado bloquea las anotaciones hasta confirmar Volver a editar. Empezar de cero pide confirmación y borra solo las anotaciones locales de ese partido. Si cambian los equipos o el resultado oficial, se conserva el registro y se muestra una advertencia. El marcador solicita mantener la pantalla encendida cuando el navegador lo permite.

Ejecutar `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/live-score.cjs` con Playwright, Chromium y el servidor local disponibles. La prueba usa un servidor simulado y verifica 8×8, anotación, desplazamiento, persistencia, recarga, desconexión, deshacer, separación por partido, revisión, publicación fallida/reintento, corrección, permisos, almacenamiento bloqueado/corrupto y cuatro tamaños de pantalla. No modifica la planilla real.

## Goles oficiales y votación automática de MVP (v2)

El nuevo flujo se habilita cuando el estado de Apps Script anuncia `capabilities.matchVotingV2`. Mientras la implementación de Google no se actualiza, la web conserva el flujo anterior y muestra al administrador el enlace `actualizar-votacion.html`; publicar archivos en GitHub no modifica el proyecto de Google ni crea sus temporizadores.

`google-apps-script/Code.gs` y `Code-Apps-Script.txt` contienen el mismo código completo, basado en el script aportado para la planilla actual, con Caja Web e Historial Torneos Web. La página de actualización permite copiarlo sin descargar archivos. Guardar en Apps Script, ejecutar una vez `setupTournamentAutomation` con autorización del propietario y actualizar la versión de la implementación existente. Conservar su URL y ADMIN_PIN. El temporizador del cierre y uno de respaldo cada cinco minutos funcionan en Google, aunque nadie abra la web. Google puede ejecutar los temporizadores con retraso; el servidor rechaza votos desde la hora exacta del cierre, y cualquier lectura posterior también procesa premios pendientes.

La votación queda visible en el apartado anterior, renombrado Votación de MVP. El cuadro de 560–600 px mantiene controles y confirmación fijos, con dos equipos desplazables dentro. Se elige la identidad entre los convocados y se toca el `+` del candidato; el voto se envía solo al confirmar. No se permite autovoto ni un segundo voto para el mismo nombre normalizado. Este flujo conserva la identificación por nombre del sistema anterior: no introduce cuentas ni verifica que quien elige un nombre sea su propietario. El admin ve el recuento y quién votó a quién mediante un endpoint protegido por PIN. El estado público publica únicamente `voteProgress`: proporciones agregadas por candidato respecto de todos los convocados únicos, sin las identidades de los votantes. Las tarjetas muestran ese avance mediante barras doradas que se desvanecen hacia el extremo, sin cifras. Se actualizan inmediatamente después de confirmar y cada 30 segundos mientras el cuadro esté visible; el MVP se publica al cierre. La vista previa usa exclusivamente datos ficticios, almacenamiento con prefijo propio y ninguna petición a Apps Script.

Las 48 horas corresponden al sábado de la semana lunes–domingo del día guardado del partido: sábado 19:00 a lunes 19:00, UTC−3 de Argentina. La publicación del partido crea la votación; si se publica después del cierre, no se abre un plazo nuevo. El MVP reparte 1 punto entre quienes empatan con más votos; sin votos no se inventa un ganador. El goleador reparte 0,5 puntos entre quienes empatan con más goles positivos; un 0–0 no entrega ese premio. Las fracciones se conservan sin redondear al guardar; la interfaz muestra hasta tres decimales. Los premios de fechas posteriores a la 18 no suman en la clasificación regular, preservando la separación con playoffs.

Publicar desde el marcador envía los goles por jugador junto con el resultado. El servidor valida pertenencia al equipo, enteros no negativos, ausencia de duplicados y que la suma coincida con el resultado de cada equipo. Los goles sin identificar se asignan desde Opciones del partido antes de publicar. `Registro Partido Web` guarda un registro reemplazable por fecha y `Votos MVP Web` los votos únicos. Reintentar una publicación o corregir un autor reemplaza el registro y recalcula el premio al goleador, sin acumular goles ni puntos. La votación cerrada conserva su resultado al corregir goles. Los equipos/día de un registro ya publicado no se editan para evitar trasladar votos o goles a otra convocatoria. Los MVP confirmados de partidos históricos se conservan si se agregan sus goleadores oficiales; las declaraciones antiguas siguen almacenadas, pero no se suman además del registro oficial de esa fecha. Las nuevas declaraciones de goles se rechazan también desde el servidor.

Pruebas: `node --test tests/*.test.cjs` incluye el servidor de Apps Script con Sheets, reloj y temporizadores simulados. `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/mvp-voting.cjs` combina ese mismo código del servidor y el navegador para comprobar votos, privacidad, plazos, empates, puntos, goles oficiales, correcciones, recarga y cuatro anchuras sin escribir en el torneo real. Las suites anteriores verifican la compatibilidad durante la actualización. La vista previa visual y los animaciones respetan `prefers-reduced-motion`.

La revisión completa se ejecuta con `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/tournament-lifecycle.cjs`: usa el código real de Apps Script con datos simulados y recorre 18 fechas, premios, todos los cruces y el archivo de temporada. El cierre espera que terminen las votaciones MVP pendientes. Con el servidor actual, el archivo completo lo guarda Apps Script; la web evita escribir por separado otro registro del campeón.

## Desafíos y reglamento (octubre de 2026)

En Admin → Armar y editar equipos → Desafío y capitanes se registra un duelo
aceptado en el grupo, antes de guardar los equipos. Ambos capitanes pertenecen
al plantel; el modo manual los coloca en lados opuestos y permite cargar los
jugadores que eligieron. La publicación de equipos y su PNG muestra ⚔️.
Guardar un duelo o equipos no suma asistencia. Publicar el resultado suma
asistencia (1) y puntos por resultado (ganar 2, empatar 1, perder 0), por separado.
El duelo transfiere 0,5 de asistencia: ganador 1,5, perdedor 0,5; empate 1 cada
uno. Su transferencia se deriva del resultado vigente, por lo que una corrección
no acumula premios ni cambia votos/deadlines MVP. La hoja Desafios Web se archiva
al cerrar la temporada y sus puntos se incluyen en el historial.

La capacidad `duelsV1` habilita este panel. Si Apps Script todavía usa una versión
anterior, el panel permanece deshabilitado con un enlace a
`actualizar-desafios.html`; los demás apartados siguen funcionando. Esa página
permite copiar `Code-Apps-Script.txt`, que debe ser idéntico a
`google-apps-script/Code.gs`, y actualizar la implementación existente sin
cambiar su URL ni reiniciar datos.

`reglamento.html` permite consultar y compartir las reglas desde el menú principal, en cualquier navegador. No se publica un archivo Word descargable. Los criterios de pases de gol distinguen las jugadas individuales y los registros pendientes de la asistencia al partido.


## Asistencias de gol y resumen del inicio

Apps Script `2026-10-13-pases-v1` expone `assistsV1`. El marcador oficial
guarda un evento por gol con goleador, equipo y asistidor opcional. Un toque
en el compañero guarda el pase; «Sin asistencia / Jugada individual» y
«Completar después» distinguen goles sin pase de datos pendientes. El registro
se guarda localmente sin conexión una vez abierto el marcador, y se publica
al confirmar el resultado. No existe un modo de prueba en el marcador oficial.

El servidor comprueba los eventos contra goleadores, marcador y equipos, impide
pases propios o rivales y asigna un premio total de 0,5 al máximo asistidor,
dividido en empates. Las correcciones sustituyen el registro y recalculan ambos
premios sin reabrir ni borrar el MVP. La presencia por jugar sigue valiendo 1.
Los partidos anteriores conservan sus datos sin inventar asistencias.

El archivo de temporada conserva cantidades de pases en una columna `assists`
y sus premios en puntos, además de copiar el registro completo de goles.
El inicio muestra una franja compacta de MVP, goleadores, asistencias y líder;
las estadísticas muestran Top 5 de pases de gol.

`actualizar-asistencias.html` permite copiar el código completo y actualizar la
implementación existente sin cambiar URL ni reiniciar la temporada. La captura
de pases se habilita solo al reconocer `assistsV1`; antes, los goles siguen
funcionando y el administrador ve la instrucción de actualización.

El inicio usa tarjetas claras fijas que enlazan a los rankings y a clasificación. Estadísticas muestra cuatro destacados Top 1 con el diseño deportivo animado en dos columnas: goles, MVP, asistencias y racha. Debajo se muestra el líder a todo el ancho, con acceso a la clasificación completa. Los cuatro listados Top 5 se conservan más abajo con desplazamiento interno para limitar la altura. El símbolo 🤝 identifica a todos los líderes de asistencias, sin marcar jugadores cuando el máximo es cero.

### Actualizar estilos

Después de editar un archivo fuente en `css/`, ejecutá `node scripts/build-styles.cjs`. El script genera `css/site.css` y una copia `css/site-<hash>.css`, y actualiza automáticamente el enlace de `index.html`. El nombre cambia con el contenido para evitar reutilizar estilos anteriores. Se conserva el orden de los estilos y sus rutas; las páginas secundarias pueden seguir usando `css/site.css`.


### Anotador compartido y modo horizontal

En celulares de costado, el marcador ocupa toda la pantalla y agranda jugadores y pases de gol. Los estilos fuente siguen compilándose con `node scripts/build-styles.cjs`.

El acceso compartido requiere implementar el código completo de `google-apps-script/Code.gs` (también disponible en `Code-Apps-Script.txt`). `actualizar-anotador-compartido.html` contiene los pasos para el organizador. Desde un partido sin publicar, el administrador crea un enlace que permite anotar solo ese partido, sin revelar el PIN. Los dos dispositivos pueden editar ambos equipos. El registro compartido se guarda separado de los resultados y de los votos, en `Marcador Compartido Web`.

Cada cambio tiene un identificador persistente y se aplica bajo bloqueo; reintentar una petición no vuelve a sumar el gol. Las ediciones de un mismo gol usan revisiones para detectar conflictos. Los pendientes se guardan en cada dispositivo y se combinan con el registro del servidor al reconectar. Antes de publicar, ambos anotadores deben terminar de sincronizar; el administrador revisa y confirma el resultado. Una publicación con anotaciones distintas de las compartidas se rechaza. Publicar cierra el acceso de escritura del enlace.

Pruebas específicas: `node --test tests/shared-score-backend.test.cjs`, `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/live-score-landscape.cjs` y `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/shared-score-flow.cjs`. Las pruebas usan Google simulado y no modifican el torneo real.

### Excepción de MVP y presencia: noviembre de 2026

`reabrir-votacion-mvp.html` explica cómo copiar `Reabrir-MVP-Viernes.txt` a un archivo nuevo del proyecto de Apps Script y ejecutar `aplicarCambiosMvpYPresencia`. Guardar y ejecutar la función en el proyecto existente alcanza para actualizar los registros; la página comprueba el resultado real por separado. La web no ejecuta estos cambios al abrir el enlace.

La reapertura conserva votos, registra la ventana anterior, retira temporalmente el premio cerrado y programa un temporizador para el viernes 20/11/2026 a las 19:00 de Argentina. Después de ese plazo no puede volver a abrirse con esta función. El objetivo queda fijado a la última fecha publicada de la primera ejecución, sin tocar partidos pendientes ni fechas futuras.

La presencia de Mati Billo corresponde solo a la fecha 7: se comprueba el jugador activo y el resultado publicado; si ya integra los equipos, su +1 ya está incluido. En otro caso se registra un único ajuste positivo de +1, con identificador estable y motivo de presencia. Se reutiliza el registro de ajustes compatible con la implementación existente; los valores positivos no se muestran como sanciones en la tabla. No se agregan goles, asistencias, votos, victorias ni otros premios.

Pruebas: `node --test tests/mvp-reopen.test.cjs tests/mvp-backend.test.cjs` y `CHIQUI_TEST_URL=http://127.0.0.1:8000/ node tests/mvp-reopen.cjs`. Los datos de prueba son simulados.

### Cumpleaños y ajustes confirmados

La carga de cumpleaños se realiza exclusivamente en Administrador → Cumpleaños. Agregar, editar, borrar y consultar fechas privadas requiere el PIN. La ruta antigua `saveBirthday` también valida PIN; los clientes antiguos sin credenciales reciben un rechazo y no modifican datos. La web pública muestra solo los saludos del día, sin formularios de registro. El MVP sigue independiente del cumpleaños.

Actualizar la implementación web existente con `Code-Apps-Script.txt`, según `actualizar-cumpleanos.html`. Las fechas existentes se conservan y no hace falta volver a importar la lista ni ejecutar una función para restringir la carga al admin. Si el proyecto no tenía cumpleaños activados, se pueden activar desde el editor o guardando la primera fecha como administrador. Publicar la web no actualiza por sí solo la implementación de Google.

Las fechas persisten al reiniciar temporadas. Pruebas de backend: `node --test tests/birthdays.test.cjs tests/birthday-admin.test.cjs`; interfaz: `CHIQUI_TEST_URL=http://127.0.0.1:8113/ node tests/birthdays.cjs`.

### Publicación con fallos de conexión

Si se pierde la respuesta al POST del resultado, la web consulta el estado público actualizado (JSON directo con respaldo JSONP) y confirma únicamente un marcador y un registro de goleadores/pases que coincidan con lo solicitado. No reenvía la escritura automáticamente. Si no puede comprobarlo, conserva las anotaciones y muestra una indicación de conexión/implementación. Un resultado confirmado se distingue de un fallo posterior al refrescar estadísticas: en ese caso el mensaje dice que está publicado y pide recargar la vista.

Prueba con fallos de transporte simulados, sin escribir en Google: `CHIQUI_TEST_URL=http://127.0.0.1:8106/ node tests/result-network.cjs`.

### Administrar cumpleaños y saludo con fuegos artificiales

Implementar la versión completa de Código.gs y activar los cumpleaños. Administrador → Cumpleaños permite elegir un jugador activo, agregar o corregir día/mes y borrar únicamente la fecha. Las tres rutas privadas requieren PIN; las fechas no se agregan al estado público. Eliminar a alguien desde Administrar jugadores detiene su saludo sin borrar su cumpleaños, por si vuelve. Los cambios de plantel actualizan el saludo y los formularios sin recargar.

El saludo del inicio es compacto, muestra varios nombres cuando corresponde y usa tres fuegos artificiales SVG con animación CSS. No descarga imágenes ni bibliotecas de efectos y respeta la preferencia de reducir movimiento. La página pública no permite registrar cumpleaños; los votos MVP no requieren ninguna fecha de nacimiento.

La lista privada del organizador se entrega en un archivo completo separado, fuera del repositorio público; contiene únicamente día/mes y una función de carga que no duplica registros y reporta nombres faltantes o ambiguos. Esa carga la ejecuta el propietario desde el editor de Apps Script; publicar la web no importa la lista en Google.

Pruebas: `node --test tests/birthday-admin.test.cjs tests/birthdays.test.cjs`, `CHIQUI_TEST_URL=http://127.0.0.1:8110/ node tests/birthday-admin.cjs` y `CHIQUI_TEST_URL=http://127.0.0.1:8110/ node tests/birthdays.cjs`.

### Vista previa profesional 3D

`demos/profesional-3d/` es una página independiente con datos de ejemplo. No importa la configuración del administrador ni consulta o modifica Google Apps Script. La portada, administración y estadísticas reales conservan su versión anterior. Los accesos al torneo real salen de la demo.

La Tierra utiliza una esfera WebGL local texturizada, iluminación, arrastre y flechas. Al desplazarse se orienta hacia Buenos Aires, amplía la esfera y funde hacia una recreación visual del festejo del Obelisco por la tercera Copa del Mundo. La escena del Obelisco es una imagen generada, identificada como recreación, no una ciudad 3D ni una fotografía documental. La textura geográfica deriva de `earth_atmos_2048.jpg` distribuida en los ejemplos de three.js (NASA/Blue Marble); fuente: https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_atmos_2048.jpg. No se incorpora la biblioteca three.js ni dependencias remotas. Los mapas e imágenes optimizados se sirven desde el mismo sitio.

La animación se limita a 30 fps y DPR 1,5, se detiene cuando la Tierra queda oculta o la pestaña pierde visibilidad y se reanuda al volver. Reducir movimiento sustituye el acercamiento por una presentación estática. Sin WebGL o sin textura, se utiliza una imagen local del planeta.

La votación ilustrativa tiene 16 candidatos, selección, confirmación, cancelación, bloqueo del voto propio y un voto por identidad de prueba; guarda y borra la simulación en localStorage, sin enviar votos reales. Esto no constituye autenticación: el sistema real conserva sus controles en la página principal. Incluye partidos desplegables con premios, estadísticas Top 5, resumen de temporada/caja, extracto de reglas y accesos al reglamento, historial, votación y administrador reales. Todos los resultados, nombres de premiados y saldos de la demo son ilustrativos.

Validación: `node --test tests/profesional-3d.test.cjs` y `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/profesional-3d.cjs`. Incluye geometría y UV, cinco anchos sin desborde, acercamiento reversible y pausa, votos locales y persistencia, partidos, categorías, reducir movimiento, alternativa sin WebGL, recursos sin errores y ausencia de escrituras o consultas al backend.

La clasificación de la demo utiliza una tabla compacta de 16 jugadores con posición, PJ y puntos; las variaciones acompañan al nombre y el listado tiene desplazamiento con encabezado fijo. La votación se explica en tres pasos: identidad, candidato y confirmación en una barra visible. La selección se destaca con una marca y el botón de confirmación incluye el nombre; cancelar devuelve el foco al candidato. La barra y el voto siguen siendo exclusivamente de prueba.

La vista previa recupera la organización visual de un panel de torneo: fondo azul uniforme, tarjetas blancas con bordes y separación, títulos directos e iconos por función. Próximo partido, último resultado y caja tienen cuadros propios; clasificación, figuras, votación y partidos se identifican por sus encabezados. Estadísticas, historial, reglamento y administrador mantienen tarjetas independientes. La navegación de cinco accesos cabe completa en celular y permanece disponible al recorrer el panel. La introducción Tierra–Obelisco conserva su recorrido 3D y todas las acciones siguen siendo de prueba o enlaces explícitos al torneo real.

### Posiciones en equipos manuales y desafíos

En Administrador → equipos → Editar jugadores y posiciones, cada fila ofrece la posición para la imagen. Se guarda por jugador en el navegador actual y se reutiliza al cargar equipos; los niveles siguen siendo privados. Un jugador sin posición configurada aparece sin subtítulo de posición en el PNG. Polifuncional se conserva como elección explícita, y los capitanes mantienen CAPITÁN y las espadas, con o sin posición definida. No se modifican partidos, puntos ni la implementación de Google. Prueba: `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/team-edit-flow.cjs`.

### Carga inicial y conexiones lentas a Google

La lectura pública intenta primero la última conexión que funcionó para esa URL (preferencia válida durante 24 horas). Si no responde en cuatro segundos, prueba la otra vía JSON/JSONP y toma la primera respuesta, cancelando la espera restante y conservando el límite total de 45 segundos. Los fallos de una vía prueban la otra inmediatamente; los errores de aplicación se conservan. No se cachean datos del torneo en esta preferencia, ni PIN, ni escrituras; los resultados se consultan de nuevo.

Los partidos, caja y estado de temporada se muestran antes de esperar declaraciones antiguas de goles y estadísticas. El premio del último partido utiliza el registro oficial cuando existe y evita consultar declaraciones antiguas para ese resumen. El indicador continúa en Actualizando estadísticas hasta terminar. Pruebas de transporte: `node --test tests/sheets-loading.test.cjs`; flujo con Google simulado: `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/loading-speed.cjs`. En esta simulación se verificó una conexión JSON detenida, respaldo alrededor de cuatro segundos y preferencia en la visita siguiente. No representa una medición del tiempo del servidor real de Google.

### Anotador: asistencia opcional y correcciones

“No sé quién asistió” elimina un pase seleccionado por error y deja el gol sin asistencia asignada. “Sin asistencia · Jugada individual” registra que no se acredita pase; “Volver sin cambiar el pase” cancela la edición conservando lo anterior. El historial permite corregir goleadores y eliminar un gol específico con su pase. Los goles sin pase identificado se pueden publicar; no otorgan asistencias. La sincronización compartida conserva el formato compatible de pase no registrado y sigue sin inventar un asistidor.

Verificación: `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/recorder-corrections.cjs`, `tests/assists-flow.cjs`, `tests/shared-score-flow.cjs` y `tests/live-score-landscape.cjs`. Incluye corrección sin conexión, persistencia, publicación, capitanes/MVP conservados por las reglas existentes y sincronización de dos celulares con el backend simulado.

La propuesta de producto móvil está en `docs/CMC-APP-PROPUESTA.md`; no implica que la app o las calificaciones ya estén implementadas.

### CMC: demo de calificaciones y alineaciones

`demos/cmc-calificaciones/` es una vista independiente inspirada en las referencias de alineaciones y tarjetas estadísticas. Usa únicamente fuentes y archivos locales; no importa la configuración de Google, no consulta el backend y no registra votos reales. La página principal conserva su funcionamiento.

En «Probar como jugador» se simula el perfil. El formato es siempre 16 titulares, 8 contra 8, en 1–3–2–2. Las posiciones, notas iniciales y estadísticas son ilustrativas. Las notas iniciales representan cinco valoraciones ficticias para mostrar los promedios; los votos locales válidos se añaden a esa base. La media se calcula de forma aritmética y se muestra con un decimal. Un suplente confirmado como participante se agrega a los titulares originales; no se elimina a quien también jugó durante esa fecha.

Cada identidad de prueba debe calificar de 1 a 10 a todos sus compañeros, excluyéndose y sin puntuar rivales. La demo admite pasos de 0,5; los decimales de la media no requieren cambiar esa escala. Luego se habilita el MVP entre participantes de ambos equipos, excluido el propio votante, y se confirma el paquete completo. Un voto por identidad de prueba; los borradores y votos se guardan localmente y pueden borrarse individualmente desde la pantalla de confirmación. Las tarjetas estadísticas muestran Top 3, «Ver todos» y filtros por posición.

Es una simulación de interfaz, no un sistema de identidad o autorización: el selector de jugador permite ensayar varios roles y el almacenamiento local es editable por su propietario. Antes de activarlo en el torneo se necesita validar identidad, pertenencia al equipo, notas completas, exclusiones, duplicados y plazo en servidor; la consulta pública debe devolver únicamente agregados y la consulta de votos individuales debe exigir rol admin. La demo no activa calificaciones, premios, MMR, cierres de votación ni cambios de puntuación en el torneo real.

Validación: `node --test tests/cmc-ratings.test.cjs` y `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/cmc-ratings.cjs`. Verifica formaciones, compañeros elegibles, medias, notas inválidas, ausencia de valoración propia/rival, MVP propio bloqueado, paquete completo, borradores y recarga, un voto por formato, reinicio individual, fichas con agregados, filtros, cinco anchos y ausencia de escrituras o llamadas externas.

### Demo CMC: capitanes, suplentes y fotos

La cinta C se asigna al azar a uno de cada equipo y se conserva al recargar. El modo de desafío usa los dos jugadores elegidos en lados opuestos y prevalece sobre el sorteo. La cinta no multiplica puntos. Los controles son de simulación; no crean un desafío real.

Los dos suplentes de ejemplo aparecen opcionalmente. «No jugó» no lo incluye entre votantes, candidatos ni compañeros evaluables y no anticipa presencia. Al marcar que jugó en Claro u Oscuro se conserva la formación inicial de 16 y se agrega ese participante, hasta 18 en total. Se ajustan automáticamente compañeros calificables, candidatos MVP, fichas y estadísticas. La presencia +1 se muestra como prevista para el momento de publicar, no se escribe ningún punto real. La participación se configura antes de los votos; cuando existe una votación se bloquea su cambio para no invalidar notas ya enviadas. El botón de reinicio afecta únicamente votos y borradores locales de la demo, y conserva fotos.

«Mi perfil» permite elegir una imagen propia, normalizada localmente a 256×256 y guardada como imagen rasterizada en el navegador. Se refleja en campo, capitanes, fichas, calificaciones, MVP y estadísticas. Puede quitarse; archivos inválidos conservan la foto anterior. Las URL guardadas se validan y no se aceptan direcciones remotas. La edición de otra ficha queda bloqueada en la interfaz; esto no sustituye autenticación, permisos de servidor ni almacenamiento remoto para la versión real. Los promedios y votos de la demo continúan siendo locales.

Prueba adicional: `CHIQUI_TEST_URL=http://127.0.0.1:8120/ node tests/cmc-profiles-captains.cjs`, que incluye sorteo persistente, desafío, perfil propio y ajeno, carga normalizada, errores de formato, recarga, eliminación, participantes adicionales, no participación, bloqueo tras votar, reinicio y cinco tamaños de pantalla. No se suben imágenes ni se consulta Google.

### Próximo paso: beta web conectada de CMC

La guía para el organizador está en `docs/CMC-SIGUIENTES-PASOS.md`. La fundación de Supabase en `backend/supabase/` incluye esquema, políticas de filas y funciones de votación con validación en servidor, más pruebas con PostgreSQL local/PGlite. No se ha creado ni conectado un proyecto externo, no se han importado datos reales y todavía falta la beta con autenticación y el flujo completo del torneo. Solo se requerirán URL y clave publicable para el cliente; no contraseñas de base ni claves secretas.

La demo contempla ambos casos del suplente: rotación (jugaron ambos) o reemplazo (el ausente no participa). En el segundo caso hereda el lugar en cancha y el ausente queda fuera de notas, presencia y MVP. Las pruebas permanecen locales.
