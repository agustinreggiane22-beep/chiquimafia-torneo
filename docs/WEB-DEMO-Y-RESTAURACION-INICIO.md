# Restauración de Inicio y demo aislada

El usuario pidió revertir el rediseño de Inicio: «era solo sacar las noticias». Se restaura el bloque de Inicio y sus renderizadores de la versión 7e1b646, retirando únicamente su acceso a Noticias. Vuelven título, fondo, acciones, póster principal y distribución anterior de las dos tarjetas de resumen. La sección de Noticias y sus consultas siguen eliminadas. Los otros ajustes, fuera de Inicio, se conservan: dos pestañas en Torneo, destacados pequeños alineados, Mi perfil separado y primero en Más, sin Caja en ese menú.

La hoja adicional de estilos ya no altera Inicio: solo compacta los paneles de Estadísticas y Mi perfil. Se elimina el componente que se había agregado para mostrar el equipo ideal en Inicio. El equipo de la fecha sigue en Estadísticas.

## Demo

`/?prueba=calificaciones#webTeamOfWeekCard` abre el ejemplo del equipo elegido en Estadísticas. `/?prueba=calificaciones#cargar-goles` abre la prueba del voto. Dentro de la misma pestaña, la barra permite recorrer todo el proceso:

1. Fecha 1: partido cerrado de ejemplo con 16 jugadores calificados. El ideal de ocho combina ambos equipos; Joaco tiene la mejor nota, y Loria es el MVP. Las notas son agregados de ejemplo, nunca datos reales.
2. Fecha 2: votación abierta. Hay que elegir identidad, calificar a sus siete compañeros sin calificarse, y elegir otro jugador como MVP. No se permiten notas incompletas, duplicados, rivales o autovoto.
3. Simular cierre: disponible después de probar un voto. Agrega votos de ejemplo del resto, conserva las notas que eligió el usuario, calcula los promedios y el MVP resultante y muestra el nuevo equipo de la fecha en Estadísticas.
4. Reiniciar: recarga y vuelve al estado inicial. Las identidades y borradores de prueba usan un prefijo y sesión separados de los oficiales.

Todo vive en memoria de esa pestaña. No hay peticiones a Apps Script ni escrituras en la planilla. Si falla el script de prueba, la consulta de datos y los POST fallan sin pasar al backend real. No requiere actualizar Apps Script ni configurar Google para usar la demo.

## Verificación

`tests/home-restored.cjs`: encabezado/fondo/acciones anteriores, póster próximo o resultado principal según el estado, dos tarjetas de resumen, noticias ausentes, cuatro anchos y ninguna escritura.

`tests/ratings-preview.cjs`: ejemplo de ocho desde el primer ingreso, siete notas antes del MVP, exclusión propia, cierre simulado y conservación matemática de la nota del usuario, nuevo equipo de la fecha, reinicio, identidad y sesión admin oficiales intactas, y cero peticiones a Google aun si el archivo de prueba no carga.
