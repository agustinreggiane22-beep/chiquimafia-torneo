# Posiciones compartidas sin registro

Los jugadores eligen su nombre en Mi perfil y guardan posición principal y secundaria opcional. No se agregan cuentas, Google OAuth, contraseñas ni cambios de foto. La elección de nombre no autentica al jugador: cualquiera que lo seleccione puede editar esa posición. El formulario público no acepta campos de edad, cumpleaños, foto, puntos ni resultados.

`Posiciones Jugadores Web` almacena jugador, posiciones, versión y actualización. El guardado usa bloqueo del servidor y exige la versión que el formulario abrió; si otro dispositivo guardó después, se debe actualizar antes de volver a guardar. Un error de conexión no se presenta como un guardado compartido exitoso. Las preferencias locales anteriores se muestran hasta que se guarden explícitamente; nunca se importan en silencio sobre la planilla.

El estado inicial incorpora las posiciones en una única consulta. Se usan en las fichas, el generador y los equipos del inicio. El servidor antiguo conserva el guardado local y muestra que falta actualizar Apps Script. El modo de demostración continúa aislado.

## Alta de jugadores desde el celular

Administración → Administrar jugadores conserva el PIN. Con el servidor actualizado permite nombre, posición, secundaria y nacimiento opcional. El nacimiento completo se guarda en `Datos Jugadores Web`, calcula la edad en el perfil y registra día/mes en `Cumpleanos Web`. No se inventa la edad si falta el nacimiento. Se rechazan nombres duplicados, fechas futuras/imposibles y posiciones inválidas; un fallo de escritura revierte el alta y sus datos asociados. Los jugadores anteriores y sus cumpleaños se conservan.

## Activación

El propietario debe abrir `actualizar-posiciones-compartidas.html`, copiar el código completo a su proyecto Apps Script y actualizar la implementación existente con una versión nueva. No se necesita Google Cloud, ID OAuth, facturación, cambiar de planilla ni ejecutar otra función. La publicación del sitio no actualiza por sí sola el servidor del propietario.

Al guardar correctamente desde Mi perfil debe decir: «Posición guardada para todos los dispositivos». Se prueba abriendo el mismo jugador desde otro navegador sin compartir almacenamiento local.

## Verificación

`tests/shared-positions.test.cjs`: posiciones anónimas, límites de los campos públicos, conflictos, alta administrativa, fechas, reversión y edad.

`tests/shared-positions-ui.cjs`: dos navegadores independientes, conflictos y actualización, recarga, alta por PIN desde celular, edad y posición compartidas, ausencia de controles de fotos, servidor antiguo y cuatro anchos. Todas las escrituras de pruebas usan el servidor simulado.

También se vuelven a comprobar las calificaciones, suplentes publicados y el recorrido general de la web. Esta implementación reemplaza el pendiente de cuentas Google mencionado en la revisión funcional anterior, según la decisión de usar solamente posiciones compartidas sin registro.
