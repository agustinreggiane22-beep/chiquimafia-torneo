# Cómo seguimos con CMC

La demo ya permite probar la cancha, las calificaciones y el MVP. El paso siguiente es una **beta web conectada**, con cuentas reales y datos compartidos entre celulares. La base está preparada y probada localmente; la beta conectada todavía no está implementada.

## Lo que hace el organizador ahora

1. Entrar a https://supabase.com/ y crear una cuenta propia con correo o GitHub.
2. Crear un proyecto nuevo, por ejemplo **cmc-pruebas**.
3. Elegir una región cercana a Argentina; São Paulo/Brasil, si está disponible.
4. Guardar en privado la contraseña de la base de datos y esperar a que el proyecto esté listo.
5. Avisar que ya está creado. A continuación conectaremos la URL del proyecto y su clave **publicable**, con la configuración de cuentas y permisos.

No hace falta compartir la contraseña de la base, contraseñas personales ni claves `service_role`/`secret`. Esas claves tienen privilegios distintos a la clave publicable que usa una web con autenticación.

El SQL preparado está en [001_cmc_core.sql](../backend/supabase/001_cmc_core.sql). Primero se revisará y ejecutará sobre el proyecto nuevo de prueba; no apunta a la planilla ni al proyecto actual.

## Trabajo siguiente en la beta

- Registro, inicio y recuperación de cuenta.
- Vinculación autorizada entre la cuenta y el jugador; una persona no podrá elegir otra identidad para votar como sí permite el simulador.
- Perfil propio y foto compartida entre dispositivos mediante almacenamiento con permisos.
- Partidos, equipos, capitanes y participantes reales: 16 lugares en cancha, hasta dos suplentes, con rotación o reemplazo.
- Calificaciones completas y MVP enviados juntos, con validación del servidor.
- Promedios visibles y revisión individual solo por admin.
- Anotador y sincronización, publicación del resultado y reglas de puntos verificadas.
- Evolución por fecha/mes; el MMR requiere su fórmula acordada antes de usarlo para equilibrar equipos.

La fundación SQL cubre identidades vinculadas, pertenencia al torneo, roles, participantes y votación. Aún faltan la interfaz conectada, el almacenamiento de fotos, el flujo completo del resultado, premios, auditoría de correcciones y migración del historial. Un esquema de base de datos por sí solo no es la aplicación terminada.

## Cómo hacemos la transición

Primero se usa un partido de prueba con algunas cuentas, comprobando acceso, privacidad, entradas simultáneas y cierre. Luego se importa una copia y se comparan jugadores, partidos, goles, asistencias, sanciones, desafíos, premios y temporadas con el historial actual. Las calificaciones empiezan cuando se activa el sistema; no se inventan notas de partidos antiguos.

La aplicación web conectada sirve para validar el funcionamiento. Después se prepara la app móvil y la distribución en App Store y Google Play mediante las cuentas del organizador y la revisión de las tiendas.

## Demo de experiencia CMC (versión 4)

La demo aislada en `demos/cmc-calificaciones/` ahora incluye inicio con tarjetas, cinco accesos inferiores, calendario navegable, disponibilidad local, estadísticas, vitrina de premios y perfil con fotografía. La ficha del jugador muestra números e historial ilustrativos. El equipo ideal reúne un solo ocho de ambos lados, por notas y formación 1–3–2–2. El selector usa las posiciones ilustrativas del plantel inicial; los suplentes que entran por rotación aún necesitan una posición registrada para integrar ese equipo. Las posiciones reales y el criterio de desempate del último cupo se definirán al conectar los datos; el desempate alfabético actual es solo una regla estable de la demo.

Los votos y las fotos siguen guardándose exclusivamente en el navegador. La selección de identidad no sustituye autenticación. El cumpleaños de muestra no representa la fecha actual ni publica fechas de nacimiento. Los horarios, partidos de clubes y premios están rotulados como ejemplos: no existe una conexión de noticias ni de resultados deportivos. Los datos históricos incluyen enlace a su fuente FIFA/IFAB. Las preferencias de avisos son locales y no solicitan permisos ni generan notificaciones. Las alertas reales requieren una fuente deportiva y un servicio de notificaciones con consentimiento del usuario.

La animación de inicio se retira al estar lista la interfaz, sin agregar una espera artificial. Se puede reproducir voluntariamente durante un segundo y respeta la preferencia de movimiento reducido. No hay librerías de animación, fuentes externas ni consultas deportivas al abrir la demo. La aplicación principal y Google Apps Script no se modifican.

Verificación: `node --test tests/*.test.cjs`, `node tests/cmc-ratings.cjs`, `node tests/cmc-profiles-captains.cjs` y `node tests/cmc-experience.cjs` (Playwright y Chromium disponibles).

### Demo visual 5: Tu fútbol y avance del torneo

La tarjeta compacta permite seguir varios clubes, alternar entre Partidos y Noticias y abrir una sección completa sin cargar el inicio con un listado de noticias. Independiente y Barcelona son la selección inicial para nuevos visitantes. Las preferencias anteriores de un club siguen siendo compatibles. La imagen de noticias usa una fotografía local de Messi como archivo ilustrativo, expresamente rotulada; no corresponde a los clubes ni es una noticia actual. No se consultan proveedores deportivos ni se envían avisos.

Una barra superior muestra el marcador de ejemplo. En «Probar otros resultados y efectos» se puede simular su estado En vivo, sin emitir eventos ni resultados reales. El inicio muestra también la progresión total de 25 partidos: 18 fechas, cuatro cuartos jugados por separado, dos semifinales y una final. El contador de muestra parte de dos partidos completados. Hay pruebas de las transiciones hasta el fin del torneo.

Los efectos de las tarjetas se prueban con resultados ilustrativos: hielo desde cinco goles de diferencia, piedra con victorias por uno o dos goles, combinación de colores en empate y llamas al activar una racha de muestra. Ese umbral visual no agrega una regla deportiva. No modifica puntos, notas, participantes ni resultados oficiales. El movimiento está acotado a los adornos y se desactiva con la preferencia de movimiento reducido del dispositivo.

Comprobación adicional: `node tests/cmc-atmosphere.cjs` verifica selección de clubes, fotos de noticias, estados visuales, preferencias locales, marcador de muestra y tamaños de pantalla.

### Demo 6: conservar la información del torneo

El inicio incorpora la caja junto al progreso total y sus partidos restantes, un resumen Top 3 de la clasificación y accesos a tabla, caja, playoffs, reglamento y administración. La tabla individual incluye 18 jugadores de muestra, PJ, puntos y detalle opcional G/E/P, búsqueda por nombre, zona de los primeros ocho, perfil y destaque del propio jugador. La clasificación no utiliza las notas para calcular puntos.

El saldo ilustrativo de $24.000 corresponde exclusivamente a dos partidos de muestra: 16 × $5.000 − $68.000 = $12.000 por partido. No representa ni reemplaza la caja real. La pantalla de movimientos es una maqueta; el sistema existente solo guarda un saldo manual. La adaptación posterior debe conservar el saldo, resultados, puntos, sanciones, desafíos, jugadores, cumpleaños, fotos, votos, cruces y archivo histórico reales antes de sustituir la web. Admin y reglamento mantienen enlaces a sus páginas existentes; no se conectaron funciones de escritura real desde esta demo.

Los playoffs se presentan como pendientes hasta cerrar la fecha 18, con una proyección de sus cruces por posición. Se conserva la posibilidad de tercer puesto, presente en la administración original: si se programa ese partido, debe sumarse también al total (26 en lugar de los 25 del formato de muestra sin tercer puesto). No se eliminó ningún archivo ni función de la página original.

Verificación específica: `node tests/cmc-standings.cjs` (tabla, filtros, móviles, navegación, caja, progreso y acceso a funciones originales).

### Demo 7: identidad por colores y sección Torneo

El fondo utiliza exclusivamente colores y líneas rojas, doradas y blancas, según la última indicación del usuario. No se agregaron estampas ni imágenes de camisetas como fondo. Las líneas son estáticas; el desplazamiento no cambia su escala. Se mantienen los efectos propios del resultado y las tarjetas de clubes.

El segundo acceso inferior ahora es Torneo y abre la clasificación. Tabla, Calendario y Playoffs comparten un encabezado y navegación interna; los enlaces directos previos siguen funcionando. Los primeros ocho están delimitados visualmente como zona de playoffs y el cuadro se confirma al cierre de la fecha 18. Se conservan la caja, el progreso y los partidos restantes, estadísticas, votos, noticias, perfil y accesos a las funciones originales.

Verificación de navegación y tamaños: `node tests/cmc-tournament-hub.cjs`, además de las pruebas de experiencia y clasificación actualizadas para la nueva barra inferior.

### Demo 8: tabla compacta con novedades y evolución

La tabla reúne las filas en un único panel con encabezado, zona de los ocho clasificados, PJ/G/E/P y puntos. Conserva flechas de movimiento junto al nombre y marcas de goleador, MVP, asistencias y campeón anterior. Las flechas se calculan comparando las dos clasificaciones de ejemplo, sin depender de notas ni de una cifra inventada por jugador. Los iconos tienen etiquetas y una leyenda; el MVP indicado es el último confirmado de muestra, no un cierre anticipado del voto actual.

El botón Gráfico abre un panel inferior con posiciones por fecha, selección de jugador, comparación de dos jugadores, navegación entre fechas y línea del puesto 8. Solo muestra los dos cortes disponibles de muestra. Los puntos, la tabla y el gráfico usan el mismo cálculo. `standingsAtRound` y `rankHistory` son funciones de datos de demo, no una migración ni lectura de las tablas reales.

Verificación: pruebas unitarias de consistencia de posiciones y puntos y `node tests/cmc-ranking-chart.cjs` (flechas, insignias, anchos desde 320 px, gráfica, comparación y cierre con teclado).

### Demo 9: inicio condensado y equipo de la fecha

El inicio incorpora una copia compacta del mismo ocho ideal de Estadísticas, con ocho fotos/iniciales, notas y acceso a la ficha. Se muestra en dos filas de cuatro para ahorrar espacio; la formación completa permanece en Estadísticas. La selección sigue saliendo del mismo cálculo y no suma premios ni puntos reales.

La portada se reorganizó en resúmenes cortos: próximo partido en una tarjeta de unos 120 px, caja y progreso en una franja, accesos rápidos, Top 3 horizontal y novedades en una fila deslizable. Reglamento, administración y otros accesos secundarios están bajo Más. No se eliminan funciones de la web ni datos; siguen siendo ejemplos locales de una demo aislada.

Pruebas: `node tests/cmc-home-compact.cjs` comprueba ocho jugadores coincidentes con la formación de estadísticas, límites de las fotos, navegación a perfiles, cinco anchos, presencia de caja/progreso/Top 3 y tamaño compacto del inicio. También se verificaron experiencia, tabla, gráfico y selección de clubes/efectos.

### Demo 10: personalidad y claridad de las tarjetas

Cada resumen del inicio tiene una identidad explícita: calendario y rojo para el próximo partido, bandera y blanco para el avance, billetera y dorado para la caja, cancha para el ocho ideal y podio para el Top 3. Los accesos se nombran Votar MVP, Premios y Mi perfil. Los encabezados del contenido deslizable dicen Noticias y partidos, Cumpleaños del equipo y ¿Sabías que…?, con iconos propios.

Se aumentó la legibilidad de las etiquetas, del saldo y de los partidos restantes, manteniendo el diseño condensado. La caja vuelve a mostrar un acceso visible a sus movimientos, en lugar de depender de una zona de toque sin texto. Todos los símbolos son SVG locales y los cambios se limitan a HTML/CSS de la demo; no modifican datos ni puntuaciones. Se comprobaron la portada compacta en cinco anchos, la navegación general y las preferencias/efectos de los clubes.

### Demo 11: paleta original y líderes por categoría

La demo incorpora `web-palette.css`, una capa aislada con los colores verificados en `css/theme.css` y `css/page-background.css`: fondo azul marino, celeste y dorado, con tarjetas claras y texto azul. No se modificó la hoja de estilos ni los datos de la web original.

Se quitó la navegación Clasificación/Estadísticas de la pantalla Estadísticas. La clasificación sigue disponible en Torneo. El Top 3 general del inicio se reemplazó por el N.º 1 de MVP, goles y asistencias, obtenido de los mismos valores y participantes que sus listados. Los empates comparten el destacado. Cada tarjeta abre su listado correspondiente y restablece el filtro de posiciones para que el valor sea comparable.

Se conservaron el ocho ideal del inicio, el formato compacto y el contador/caja. Verificación: `node tests/cmc-home-leaders.cjs`, junto con portada compacta, clasificación y voto. Las pruebas comprueban la correspondencia entre destacados y listas, la ausencia de Clasificación en Estadísticas y cinco anchos de pantalla.

### Demo 12: funciones originales dentro del diseño CMC

El equipo de la fecha y los líderes salen del inicio y se reúnen arriba de Estadísticas. La sección contiene destacados Top 1 de goles, MVP, asistencias y racha, un líder general, el ocho ideal compacto, su formación completa opcional y listados Top 5 con barras. La información se adapta al diseño limpio de la demo; no se copian las texturas de los afiches originales.

En Torneo/Calendario se agregan tarjetas de fechas jugadas y próximas con planteles, resultado, premios y el desafío de ejemplo cuando se eligen capitanes por duelo. Las tarjetas distinguen Claro/Oscuro con colores y tipografía de la app, sin fondos de afiches. Las fotos son las locales de la demo. El MVP de la fecha actual sigue «En votación»; el primer partido tiene un premio cerrado ilustrativo.

`featuredMatch` elige el próximo encuentro y, si no hay ninguno pendiente, el último jugado. Bajo Más se puede simular el inicio sin próximo partido: se muestra el resultado arriba y se oculta su repetición del carrusel. Ese control no borra fechas ni escribe en el torneo real.

Las capturas de la web original se usaron como referencia de información y funciones, manteniendo la paleta azul, celeste y dorada y las tarjetas del prototipo. Los datos siguen siendo de ejemplo, sin copiar cifras de capturas al sistema real.

Validación: 106 pruebas unitarias; `tests/cmc-restored-sections.cjs` cubre estructura de estadísticas, Top 5, fallback del último partido, historial, MVP pendiente/cerrado, desafíos y anchos móviles. También pasaron la votación, experiencia, clasificación y las pruebas actualizadas del inicio y destacados.

### Demo 13: formación grande y posiciones preferidas sin arquero fijo

Se eliminó ¿Sabías que…? del inicio, sus controles y los datos de curiosidades. El ocho ideal ahora se muestra directamente en una cancha grande en Estadísticas, sin abrir una formación adicional ni repetir la grilla pequeña.

Las posiciones anteriores eran ilustrativas según el lugar del jugador. Ahora se muestran como Sin definir hasta que la persona elija una preferencia en Mi perfil → Tu posición preferida, o en su propia ficha. Opciones: defensa, medio, ataque y polifuncional. Se guardan en el almacenamiento local de esta demo; todavía no son preferencias compartidas por Supabase. La ficha de otro jugador solo permite consultar su preferencia. El arco se describe como rotativo y no hay una opción ni cupo permanente de arquero.

El ocho ideal selecciona primero las ocho mejores notas entre quienes jugaron, incluyendo suplentes participantes. Después intenta acomodar sus preferencias en una distribución orientativa 3–3–2. Las preferencias nunca hacen entrar a alguien con menor nota para completar un puesto. La representación de los dos equipos también usa esa distribución sin asignar portero fijo. Se conservan IDs, fotos, borradores, votos y capitanes previos.

Validación: 108 pruebas unitarias; `tests/cmc-positions.cjs` verifica ausencia de trivia y arquero, formación grande, ocho mejores sin cupos, preferencias propias, persistencia y cinco anchos. También pasaron experiencia, voto y fotos/capitanes/suplentes. La página original y sus datos no se modificaron.

### Demo 14: efectos compartidos y personalidad del resultado

Se corrigió el inicio sin próximo partido: el resultado principal y la tarjeta de novedades usan la misma presentación de resultado y los mismos efectos. Los controles de prueba se trasladan físicamente a la tarjeta visible, manteniendo un único juego de IDs y sus valores al cambiar de escenario. El modo, el resultado de prueba y la racha se recuerdan en este navegador.

`resultPresentation` usa el marcador guardado salvo que se elija explícitamente una vista de prueba. Los cambios visuales no mutan partidos, votos ni notas. La racha usa fuego y tiene prioridad visual sobre hielo/piedra; un empate desactiva la racha. Los presets se indican como Prueba visual en el encabezado. La preferencia de movimiento reducido desactiva las animaciones.

La identidad usa el escudo existente de CMC, el archivo local Barlow Condensed 900 empleado por la web, marcadores más protagonistas y marcos/acento dorado, celeste e iluminación suave. No se agregan fondos de camisetas ni parallax, y se conserva el inicio compacto.

Validación: 109 pruebas unitarias; `tests/cmc-featured-effects.cjs` cubre el fallo original, transición entre escenarios, hielo/fuego/piedra/empate, controles únicos, persistencia, reducción de movimiento, ausencia de escrituras en los datos y cinco anchos. También pasaron el historial, efectos/clubes, inicio compacto y posiciones.

### Demo 15: rayos, confeti dorado y ondas celestes

Se agregaron tres ambientaciones elegibles desde Probar otros resultados y efectos → Ambientación de la tarjeta, tanto en el resultado principal como en la tarjeta de novedades: Rayos, Confeti dorado y Ondas celestes. También existe Sin efecto y el modo Automática. En automático se conservan hielo, fuego y piedra; el empate tiene ondas celestes. La elección manual tiene prioridad sobre la ambientación automática y no cambia el marcador ni los premios.

Los rayos usan un brillo lento, el confeti cae por los bordes y las ondas se desplazan dentro de la tarjeta. No se mueve el fondo de la página ni se produce un parpadeo rápido. Todos respetan movimiento reducido y se implementan con CSS/SVG locales. La elección se recuerda en el navegador junto al escenario de prueba.

Validación: 110 pruebas unitarias; `tests/cmc-extra-effects.cjs` verifica las tres ambientaciones, prioridad manual/automática, persistencia, mismo marcador, cinco anchos, controles únicos y movimiento reducido. La regresión del resultado principal también sigue pasando.

### Demo 16: avance animado y orden del inicio

Se eliminó la barra pequeña del marcador. El inicio queda en el orden indicado: estado/avance de temporada, partido destacado (próximo o último según los datos), y una fila con resumen del último partido y caja. No se repite la tarjeta de avance junto al saldo.

La línea tiene un brillo que recorre únicamente la porción completada. El valor real permanece en el elemento progress accesible y coincide con la anchura del indicador; no es una carga ficticia del 0 al 100 %. Al inicio sin partidos o al completar el torneo la animación se detiene. También se desactiva por movimiento reducido. El contador distingue fechas regulares y playoffs y no duplica números de partido.

La simulación de En vivo se trasladó al encabezado de la tarjeta de resultado; ya no depende de la barra superior eliminada. El saldo y los resultados siguen siendo de ejemplo y no se modificó la página original.

Verificación: `tests/cmc-progress-strip.cjs` comprueba orden, fila compartida, avance 2/25 = 8 %, límites 0/25 y 25/25, barra animada, reducido movimiento y simulación de vivo. También pasaron portada compacta, ambientaciones y regresión de efectos del resultado principal.

### Demo 17: cuadros blancos y colores de la camiseta

Se agregó una capa de color independiente para dejar las tarjetas blancas y el fondo negro con líneas estáticas celestes y doradas. Se usan los colores de la camiseta, sin reproducir su imagen. Los textos y controles interiores tienen contraste oscuro; la cancha conserva el verde. Se mantiene el orden compacto del inicio, la barra animada de avance y las ambientaciones del resultado, con nieve celeste visible sobre blanco.

Verificación: portada compacta, avance, efectos compartidos y destacados/Top 5 en navegador, incluyendo cinco anchos y movimiento reducido. La página original y los datos reales permanecen sin cambios.

### Demo 18: tipografía redondeada y camisetas propias

Nunito local para textos y títulos, con licencia OFL incluida y subconjunto latino de 47 kB. Los íconos genéricos se reemplazaron por dos miniaturas vectoriales de las musculosas: clara con trazos rojos/grises y T, oscura con vivos celestes/dorados. En cancha, se conservan las fotos cuando el usuario las cargó. El equipo de la fecha también respeta la camiseta de cada jugador.

Comprobación visual móvil y regresión de portada compacta en cinco anchos. No se modifican la web original ni datos reales.

### Demo 19: cancha táctica y lectura accesible

Se aplicó la dirección visual Cancha táctica conservando el equipo ideal en Estadísticas y el orden de avance, próximo/último partido y caja en Inicio. La tarjeta del próximo partido incorpora una franja de cancha y miniaturas de las musculosas propias en WebP compartido, sin dos descargas duplicadas. El acceso Calificar y votar muestra pequeños avatares y explica la secuencia.

Se corrigieron nombres claros sobre blanco en la tabla: nombres oscuros, mayor tamaño, sin elipsis y fotos visibles en vista normal. Los detalles G/E/P siguen siendo opcionales. Los rankings mantienen Top 5 con fotos, medallas y barras. Las fotos cargadas se reutilizan en votación, formaciones, ficha y rankings; siguen siendo locales en esta demo.

Movimiento decorativo mediante trazos SVG en cancha, brillo periódico en barras y botón de votación, selección de jugador y efectos previos del resultado. El fondo y la información permanecen quietos. Movimiento reducido desactiva los adornos animados. No se agregan estadísticas de seguimiento real: las rutas tácticas son ilustrativas.

Verificación: regresiones de portada compacta (tarjeta hasta 220px para dar espacio a los textos), tabla, ratings/MVP, posiciones, fotos/capitanes/suplentes, efectos compartidos y avance. tests/cmc-tactical.cjs comprueba contraste y tamaño de nombres a cinco anchos, foto subida en notas/ranking/equipo ideal, ausencia de autocalificación y movimiento reducido. Web original y datos reales sin modificaciones.

### Demo 20: títulos grandes, stickers animados y mejor nota en Inicio

Los títulos de las tarjetas ahora tienen jerarquía explícita: próximo partido 22px, último partido/caja 18px, Top 5 25px y secciones 34px. Se corrigieron tamaños heredados que seguían achicando el título interior de caja y las tarjetas de novedades. Los límites de las pruebas de compacidad admiten el espacio adicional pedido para letras grandes.

Los stickers tienen animación individual: pelota rebota/gira, estrella oscila, fuego fluctúa, copa/corona suben suavemente, calendario/billetera/bandera se balancean. Las tarjetas y sus nombres no se desplazan. Todos estos movimientos se desactivan por movimiento reducido.

Inicio muestra la mejor nota de la fecha actual de ejemplo, calculada desde el mismo promedio de las formaciones y la votación. Se incluyen todos los líderes empatados, con foto (o iniciales), nombre, nota y acceso a su ficha. El enlace Ver equipo de la fecha lleva a Estadísticas, donde sigue la formación de ocho. No se convierte la nota en puntos de la tabla.

Verificación: tests/cmc-home-best.cjs cubre nota compartida, empate, navegación, tamaños y stickers/movimiento reducido. Regresiones de portada compacta, avance y fotos/tabla/calificaciones. Demo aislada; web original y datos reales intactos.

### Demo 21: un único último partido compacto

Se retiró el resultado grande del carrusel y su reemplazo grande cuando no hay próximo encuentro. El único resumen del último partido queda junto a Caja, con marcador, MVP (o En votación), goleador, mejor nota con foto y todos los empatados, y asistencias. La mejor nota dejó de tener una tarjeta separada para evitar otra repetición. El equipo completo continúa en Estadísticas.

Hielo, fuego, piedras, rayos, confeti y ondas ahora usan el mismo motor sobre la tarjeta compacta. Los controles de prueba son únicos y permanecen en ella, incluso al cambiar entre inicio con/sin próximo partido. Se conserva la selección de efecto y el marcador de muestra tras recargar, sin modificar resultados reales.

Validación: tests/cmc-featured-effects.cjs comprueba una sola tarjeta, cuatro reconocimientos, efectos, empate, vivo, persistencia, cinco anchos y ausencia de escrituras en fixtures. Regresiones de efectos extra, mejores notas empatadas, fotos/tabla/calificación, portada compacta y avance. Web original sin cambios.

### Demo 22: Inicio con el diseño de la web original

Se reutilizan los mismos recursos de la web original: curvas azules de fondo, portada con imagen de Messi desvanecida, escudo CMC, Anton/Barlow Condensed y texturas de póster blanco/dorado y negro/dorado. La capa web-home.css se limita a Inicio; no modifica el diseño de tabla, votación, estadísticas ni perfiles. La clase home-web se retira al cambiar de sección.

El resultado único ocupa el ancho disponible, como la ficha de la web original, con marcador, MVP, goles, mejor nota y asistencias. El fondo cambia según el ganador y conserva los efectos. Caja y accesos quedan en una fila inferior. La portada simplificada no muestra el carrusel de novedades ni controles de animación de carga; Noticias sigue accesible desde Más y conserva preferencias locales. No se reintroduce un segundo Último partido.

Pruebas de portada, avance, resultado único/efectos, mejores notas empatadas y fotos/calificación/tabla en cinco tamaños. El test de orden contempla resultado ancho y fila de caja/accesos. Recursos compartidos con la web original, sin duplicar sus imágenes; página original y datos reales sin cambios.
