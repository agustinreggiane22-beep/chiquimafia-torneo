# Efectos del resultado y equipo provisorio

Los resultados con diferencia de uno o dos goles usan fuego; desde tres, hielo; los empates, humo. No se agrega un efecto a partidos futuros ni a resultados sin marcador verificable. La tarjeta grande y la compacta al lado de la caja comparten las mismas reglas y texturas. La compacta usa solo el fondo y marco fijos: no crea canvas ni capas animadas, tampoco alrededor del botón. «Ver partido» mantiene su enlace de navegación y recibe el marco del efecto. Los próximos equipos y los cruces individuales de playoffs conservan su presentación.

Las tres texturas se generaron a partir de la dirección artística aprobada. Los originales permanecen en `/workspace/generated_images`; los WebP para la web pesan aproximadamente 277, 258 y 222 KB. Se carga el material elegido para cada resultado, sin video ni dependencias externas. El texto, los datos y los enlaces son HTML, no parte de la imagen. Canvas aporta brasas, nieve o humo tenue y un halo exterior al botón; el centro del botón se excluye del dibujo. Las animaciones se detienen fuera de vista y con la página oculta. Se respeta la preferencia de reducir movimiento.

`demo-fuego-hielo.html` permite probar los tres resultados ilustrativos en las dos escalas, pausar el movimiento y abrir un detalle ficticio. No accede a Apps Script ni modifica datos del torneo.

El equipo de la fecha provisorio aparece al llegar a 14 votos, si hay ocho jugadores con notas válidas. El total se obtiene del avance público multiplicado por los participantes reales que ya sirve el backend, sin consultas a votos privados. Se etiqueta «Provisorio» y se recalcula con las nuevas notas. El desempate sigue usando el promedio general. Al cerrar pasa al estado definitivo, aunque no haya llegado a 14 votos. El MVP del equipo provisorio figura «Votación en curso» hasta que esté confirmado. No cambia el plazo ni las reglas de cierre automático.

Pruebas: selección de efectos y umbral de 14 votos en `tests/match-element-effects.test.cjs`; transición con 13/14 votos y cierre en `tests/home-vote-summary.cjs`. Las pruebas del navegador usan datos simulados.

En Inicio, al aparecer el equipo provisorio o definitivo, reemplaza al resultado grande. La tarjeta compacta junto a la caja muestra siempre el resultado, incluso mientras se vota. Antes de alcanzar los 14 votos se conserva el resultado grande; si hay una próxima fecha confirmada y la votación anterior ya cerró, se priorizan sus equipos. La transición no espera un cambio de premios ni una recarga manual.

Orden del Inicio: estado de la temporada, equipo de la fecha cuando esté disponible, y debajo la fila compacta de resultado y caja. Si todavía se muestra el resultado grande o una próxima fecha, la fila compacta también queda debajo de ese panel. Los dos cuadros permanecen juntos en la misma fila y no cambian de posición al llegar nuevos votos.
