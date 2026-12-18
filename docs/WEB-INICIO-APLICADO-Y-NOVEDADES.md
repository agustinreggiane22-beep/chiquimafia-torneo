# Inicio aprobado, insignias unificadas y aviso de novedades

El diseño compacto aprobado está disponible en la web normal, sin parámetros de demo. Durante la votación, el resultado está en la tarjeta grande y el cuadrito junto a Caja muestra el Top 3 del MVP con barras relativas sin porcentajes ni cantidades, además de la mejor nota del partido. Se actualiza mediante el refresco público existente. Si todavía no hay notas, lo indica; no inventa calificaciones.

Al cerrar y contar con ocho jugadores calificados, el equipo de la fecha queda inmediatamente debajo de Estado de temporada. Conserva sus premios de la misma fecha y destaca la mejor nota. El resultado vuelve a la tarjeta pequeña junto a Caja. Una nueva convocatoria confirmada tiene prioridad cuando no queda una votación pendiente; no se antepone el equipo de la fecha anterior.

La convocatoria muestra las posiciones disponibles en los perfiles locales. Si falta una posición, dice «Sin posición cargada». Los capitanes de un duelo tienen prioridad. Sin duelo, se elige un capitán por lado de forma reproducible a partir de la fecha y el número del partido, para que no cambie con cada recarga. Esto no crea desafíos ni puntos.

En Clasificación se unifican los iconos del liderazgo del torneo y los del último partido: cada jugador muestra una sola estrella, pelota o asistencia. Si el mismo jugador cumple ambas condiciones, el título y la etiqueta accesible explican las dos. Se conservan posición, movimiento, promedio, títulos y puntos. Las actualizaciones repetidas no vuelven a agregar iconos.

El aviso «Actualizamos la página» invita a completar la posición mediante «Completar mi posición». Es un cartel centrado con resumen de novedades; puede cerrarse con «Más tarde», la cruz o Escape. El cierre se recuerda para esta versión en ese navegador. Puede volver a abrirse con «Ver novedades» desde Mi perfil. Completar el perfil sigue siendo voluntario y no se agrega ninguna condición al envío del MVP. Para otro anuncio futuro, cambiar el identificador de versión `release` y el contenido. La demo no muestra el aviso automáticamente.

Las posiciones siguen guardándose en el navegador; compartirlas entre dispositivos y sincronizar fotos requiere las cuentas Google pendientes. No se añadió un endpoint público para editar perfiles ajenos. Este cambio no requiere actualizar Apps Script ni modifica votos, resultados o puntos.

Verificación: ruta normal sin demo con API simulada, tres estados de Inicio, Top 3 y mejor nota actualizados, tarjetas compactas, posiciones locales y capitanes de duelo, iconos únicos tras tres refrescos, aviso opcional y recordado, enlace al perfil editable y votación permitida sin posición. Cuatro anchos, demos anteriores, flujo de siete calificaciones y MVP, suplentes y perfiles. Pruebas unitarias: 126 aprobadas. Ningún voto real enviado.

Corrección del perfil y del aviso: se retiró el campo de edad y no se vuelve a pedir el cumpleaños. El formulario conserva posición principal y secundaria opcional. Los cumpleaños administrados siguen en su planilla y no se modificaron. El cliente actual muestra el saludo en Inicio únicamente el día que indica el servidor; no publica todavía una tarjeta de próximos cumpleaños. La foto compartida permanece pendiente de conectar cuentas. El aviso de esta versión se muestra centrado, enumera las novedades y lleva al formulario de posición; cerrarlo no requiere completar datos.

Las edades automáticas y el nuevo período de repetición del aviso se describen en WEB-EDADES-Y-AVISO-MES.md; reemplazan el comportamiento anterior de recordar el cierre entre visitas.
