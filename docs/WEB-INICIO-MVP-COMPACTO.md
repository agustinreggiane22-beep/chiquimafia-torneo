# Inicio: MVP en el resultado pequeño y premios en el equipo

El porcentaje de MVP se muestra únicamente dentro de `#recentResultCard`, que conserva su lugar junto a Caja del torneo. No se crea otra tarjeta de votación ni se cambia el fondo original.

Mientras está abierta la votación de ese resultado, muestra al líder o los líderes empatados y su porcentaje sobre los votos recibidos. El servidor ya publica `voteProgress` con proporciones de un denominador común (participantes); el cliente divide el máximo por la suma de esas proporciones para expresar el porcentaje de votos emitidos. No usa el promedio de notas, no inventa cantidades, no consulta los votos individuales y no cambia cómo se vota. Sin votos, muestra «Todavía sin votos». Con cierre vencido aún no confirmado por servidor, muestra «Actualizando cierre…». Cuando `closed` es verdadero, se retira el avance del cuadrito; el MVP definitivo está en la tarjeta del equipo de la fecha, con todos los ganadores si empatan.

La consulta se actualiza cada 30 segundos al estar visible Inicio con una votación pendiente, al volver a Inicio y después de votar. Las proporciones se obtienen del endpoint público existente, sin solicitar PIN ni leer ballots individuales. Se conserva el refresco de la pantalla de votación.

El equipo de la fecha sigue confirmado únicamente al cierre y con ocho jugadores calificados. Incluye dentro de la misma tarjeta tres premios compactos: MVP, máximo goleador y máximo asistidor. Todos corresponden a la misma fecha que la formación, incluso cuando la última fecha sigue abierta y se muestra el equipo confirmado de la fecha anterior. Se suman filas del mismo jugador y se muestran todos los empatados; no se inventan premios ante datos ausentes.

Se oculta el cartel grande del último partido regular para evitar repetir el resultado. Se conserva el cartel de los próximos equipos y el comportamiento especial de playoffs. Caja mantiene su tarjeta al lado del resultado pequeño.

No cambia Apps Script, no requiere ejecutar funciones ni volver a implementar el script. Las notas reales todavía dependen de la activación existente. La demo reproduce también las proporciones públicas con votos de prueba aislados.

Verificación con servidor simulado: porcentaje 45% a partir de proporciones con otro denominador; empate; cero votos; cierre; premios de la fecha correcta; ocho jugadores; tarjetas pequeñas lado a lado; perfiles y demo; sin votos reales ni acceso a ballots privados; anchos 320, 390, 768 y 1440. Pruebas unitarias: 126 aprobadas.
