# Compartir un marcador ya anotado

El resultado anotado localmente y el anotador compartido son registros separados hasta que se sincronizan. Antes, crear un enlace para una fecha que ya tenía un anotador devolvía ese anotador existente; si estaba vacío, abrirlo podía sustituir en pantalla las notas locales por un 0–0. El cliente conservaba una copia, pero no permitía comparar e incorporar esas notas en el flujo normal.

Ahora, si hay goles locales que no aparecen en el compartido, se presenta una comparación antes de activar el registro remoto. Se conserva una copia local y se ofrece descargarla. Cuando el compartido está vacío, los goles locales se preseleccionan y deben enviarse explícitamente. Si ya tiene goles, todos comienzan desmarcados: se seleccionan solamente los que faltan para evitar duplicar anotaciones con identificadores distintos. Cancelar mantiene intacto el marcador original. Elegir abrir el compartido conserva la copia local.

Esto también aplica al abrir un enlace en un dispositivo que contiene anotaciones locales independientes. Las anotaciones normales de una sesión compartida se identifican para que no se vuelvan a importar al recargar.

La copia del enlace espera a que terminen los envíos y una lectura confirmada del servidor. Un error de red no puede mostrar «Compartido · sincronizado» ni habilitar la publicación. El ayudante también puede copiar el enlace y devolverlo al organizador; no incluye el PIN. «Soy administrador · publicar» permite salir al acceso por PIN, y después volver al marcador con las notas compartidas para revisarlas y publicarlas.

Un enlace fallido muestra un error con reintento; no abre un marcador local vacío como si fuera el partido compartido. Las respuestas de una sincronización anterior se descartan si se cambió de sesión. El aviso general de novedades no interrumpe una entrada por enlace del anotador.

## Uso recomendado

1. El administrador guarda los equipos y abre el marcador oficial.
2. Toca Compartir anotador y envía el enlace de «Copiar enlace», no la dirección normal de la página.
3. La otra persona abre ese enlace antes de anotar; ambos usan la misma sesión y coordinan quién registra cada gol.
4. Al terminar, ambos deben ver «Compartido · sincronizado». El organizador entra con su PIN en su dispositivo, revisa el marcador y publica.
5. Si ya se anotaron goles antes de compartir, se revisa la comparación y se envían los que realmente falten. No se reinicia el marcador para sincronizar.

El cambio es exclusivamente del cliente web y usa las acciones existentes de Apps Script. No requiere modificar la planilla ni ejecutar funciones de recuperación. No recupera ni altera automáticamente partidos reales.

## Verificación

`tests/shared-score-handoff.cjs` reproduce el traspaso tardío de un 2–1 frente a un compartido 0–0, la conservación de copias, la apertura en otro navegador, el enlace devuelto por un ayudante y la publicación por PIN desde ese dispositivo. También cubre conexión fallida, copia bloqueada hasta confirmar, elección de goles sobre un compartido no vacío, cancelación, revisión de un borrador al abrir un enlace e imposibilidad de abrir un marcador vacío con un enlace inválido.

`tests/shared-score-flow.cjs` sigue verificando edición concurrente, asistencias, desconexión, recarga, reintentos sin duplicar, conflictos y cierre al publicar. Todas las pruebas escriben únicamente en un servidor simulado.

## Sin enlace previo: ayudante y archivo

En Más → Anotar como ayudante, otra persona puede registrar un partido desde la web sin PIN ni enlace de antemano. Necesita que el administrador haya cargado los equipos. El modo es local: no puede publicar resultados ni crear sesiones administrativas. Guarda goles y asistencias en su dispositivo.

Al tocar Enviar anotaciones se abre el menú del teléfono para compartir un archivo JSON, cuando el navegador permite enviar archivos. En caso contrario se descarga para enviarlo como documento por el medio que el usuario elija. Contiene fecha, equipos, goles, pases e identificadores; no contiene PIN, tokens ni secretos. No se envía automáticamente a terceros.

El organizador entra con su PIN, toca Recibir anotaciones de otro celular y elige el archivo. Se comprueban formato, tamaño, fecha, jugadores de ambos equipos, goles repetidos y validez de goleadores y pases. Se muestra el resultado recibido y el que tenía el dispositivo. La confirmación importa las notas, conservando copia de las anteriores; todavía no publica el resultado. Después se revisa el marcador y se publica desde el formulario oficial habitual.

Si ya se está trabajando en una sesión compartida de esa fecha, se utiliza la comparación de goles del anotador para incorporar solo los que falten. Los archivos de partidos ya publicados, de otra fecha o con equipos distintos se rechazan para revisión, sin alterar los resultados.

`tests/score-handoff.test.cjs` verifica la lista de campos exportados y las validaciones. `tests/helper-file-handoff.cjs` registra un 2–1 completo como ayudante sin PIN ni enlace, descarga el archivo y lo importa y publica desde otro navegador independiente. Verifica las asistencias y que no se haya creado una sesión compartida ni escrito resultados antes de la revisión administrativa.
