# CMC: propuesta de aplicación del torneo

Estado: propuesta funcional para revisar. La app móvil y las calificaciones todavía no están implementadas. La web actual conserva el torneo y sus datos.

## Producto

Aplicación para iOS y Android, publicada mediante las cuentas del organizador en App Store y Google Play. Interfaz de fútbol con navegación inferior, partido y formación como protagonistas, tarjetas legibles y operaciones rápidas. El diseño toma los videos como referencia; no se ha podido recorrer Fichazos directamente porque la conexión del entorno bloquea su dominio.

La entidad principal es el torneo: temporada → fechas → participantes → equipos de esa fecha. Cada jugador pertenece al torneo, no a un equipo Claro/Oscuro permanente. Cada fecha comienza con 16 jugadores, 8 por lado. Puede haber hasta dos suplentes: si entran durante el partido, se agregan a los participantes de la fecha sin quitar a quienes también jugaron. Estar disponible sin entrar no otorga presencia ni habilita valoraciones. La cancha muestra la formación inicial y los suplentes participantes se identifican aparte.

## Pantallas

- Inicio: próximo partido, último marcador, premios recientes, estado de votación y accesos a acciones pendientes.
- Partidos: calendario, historial y detalle por fecha con las dos formaciones, resultados, goles, asistencias, MVP y notas promedio publicadas.
- Clasificación: puntos oficiales del torneo y acceso diferenciado a estadísticas, valoraciones de rendimiento y evolución.
- Jugadores: fichas consultables con estadísticas, notas por partido, historial mensual y cantidad de partidos evaluados.
- Mi perfil: datos del jugador y sus tareas pendientes. Administración accesible solo con el rol del organizador.

## Calificaciones

El participante autenticado puede calificar una vez a cada otro participante de la fecha y elegir un MVP. La escala, los límites negativos, los incrementos, el plazo y la posibilidad de corregir un voto antes del cierre deben acordarse antes de implementar la regla definitiva. El MVP conserva su regla vigente de 48 horas mientras no se acuerde otra.

Los demás jugadores ven promedios publicados y cantidad de evaluaciones, no votos individuales ni sus autores. El admin puede revisar las valoraciones individuales para resolver incidencias. El aviso debe decirlo claramente: privado para otros jugadores, revisable por el administrador.

Propuesta: publicar el promedio al cierre y con un mínimo de tres valoraciones. Las notas se ven junto al nombre/camiseta en las formaciones de cada partido. No se asigna cero cuando faltan votos.

La clasificación oficial de puntos se conserva; una modificación que integre las notas en esos puntos necesita un acuerdo expreso y actualización del reglamento. No se trasladan automáticamente las reglas de Fichazos.

## Progreso y MMR

Mostrar promedio por fecha y mes, cantidad de partidos, tendencia y mejor/peor mes con datos suficientes. Meses sin registros se muestran sin datos. Las notas antiguas no se pueden recuperar a partir de los goles: las calificaciones empiezan a acumularse al activar el sistema.

MMR significa índice de habilidad, no porcentaje. Su fórmula y escala deben definirse y mostrarse; no se llamará MMR a un promedio multiplicado por un número. Primero se puede trabajar con promedio de rendimiento y volumen de evaluaciones; luego validar un índice útil para equilibrar equipos. Separar siempre resultado deportivo, valoración de compañeros y puntos oficiales.

## Anotador

Un gol es un evento con identificador estable, equipo, goleador y asistencia opcional. Debe aceptar pase asignado, jugada individual y pase desconocido; corregir un goleador, quitar una asistencia errónea y eliminar un gol específico. Registrar y corregir no exige inventar una asistencia. Deben conservarse el trabajo sin conexión, la cola de sincronización y los controles contra operaciones duplicadas entre dos celulares.

Corrección aplicada a la web: “No sé quién asistió” borra una asistencia seleccionada por error; “Volver sin cambiar” conserva el pase; el historial permite cambiar goleador y eliminar eventos particulares. Sin nuevas funciones de servidor. En el anotador compartido, una asistencia despejada se sincroniza con el formato compatible de pase no registrado; no otorga asistencia a ningún jugador.

## Base técnica propuesta

- React Native con Expo para una aplicación móvil común a iOS y Android.
- Supabase para autenticación, base de datos y sincronización. El servicio debe crearse bajo una cuenta controlada por el organizador.
- Permisos en el servidor: los usuarios no pueden leer las valoraciones individuales recibidas por otros ni asignarse el rol admin. Las notas públicas salen de una vista/función de promedios, con el mínimo de publicación validado en servidor.
- Identidad de usuario vinculada al jugador del torneo; controles de pertenencia, participación, duplicados y fecha de cierre en el servidor.
- Cargar solo datos necesarios para cada pantalla, conservar una copia local claramente marcada cuando corresponda y revalidar antes de decisiones sensibles.
- Copia verificable de la información actual antes de migrar. Comprobar igualdad de jugadores, partidos, goles, asistencias, premios, sanciones, desafíos y archivo de temporadas.

No se ha creado una cuenta externa, migrado datos reales ni publicado una app móvil con esta propuesta.

## Entrega por etapas

1. Prototipo de CMC con las pantallas y roles, usando datos de ejemplo.
2. Backend, autenticación y prueba de permisos de votos, promedios y administración.
3. Partido piloto con anotación, correcciones, calificaciones y cierre; comparar estadísticas y probar desconexión/sincronización.
4. Migración validada y pruebas móviles mediante TestFlight y pruebas internas de Google Play.
5. Preparar nombre/ícono, capturas, ficha, política de privacidad y gestión de cuenta; publicar desde las cuentas de desarrollador Apple y Google del organizador. Ambas tiendas revisan la aplicación.

Las cuentas de desarrollador y del backend serán necesarias para la distribución real. Las condiciones y cargos vigentes se verifican al crear esas cuentas; no hacen falta para revisar primero el prototipo.

## Ajustes de la demo confirmados

Capitanes al azar sin beneficio de puntos, o los dos rivales cuando hay duelo. El sorteo queda guardado; no se vuelve a sortear al recargar. Perfil propio con foto elegida por el usuario; en la demo se normaliza y conserva localmente y solo ese perfil ofrece edición. La versión real requiere vincular la identidad con el jugador y proteger el almacenamiento. El aspecto de cancha y votación incorpora fotos, cintas y acentos de color. La presencia de quienes ingresan como suplentes se calculará al publicar el resultado, aplicando las reglas oficiales también a su participación; la demo no crea ajustes de puntos reales.
