# Inicio según el estado de la votación

Esta corrección reemplaza el orden descrito en WEB-INICIO-MVP-COMPACTO.md y DEMO-INICIO-DOS-ESTADOS.md.

Mientras la última fecha tenga una votación pendiente:

1. Estado de temporada.
2. Tarjeta grande con el resultado y sus detalles originales.
3. Dos tarjetas pequeñas: votación MVP (solo avance, sin marcador ni equipos) y Caja del torneo.

El equipo de una fecha anterior no se muestra en Inicio durante esta votación. Sigue accesible en Estadísticas. Si ya se cargó una próxima convocatoria mientras aún se vota la última fecha, el resultado en votación conserva prioridad en la tarjeta grande.

Cuando la última votación está cerrada y existen ocho jugadores con notas:

1. Estado de temporada.
2. Equipo de la fecha inmediatamente debajo, con MVP, goles y asistencias dentro de su tarjeta.
3. Resultado pequeño junto a Caja. Se retira el porcentaje y no se repite el cartel grande del resultado.

La posición del equipo es estructural en el HTML, no depende de cambiar el orden visual mediante CSS. Los premios corresponden a la misma fecha del equipo. Se mantiene la vista de próximos equipos cuando no hay una votación pendiente y el comportamiento especial de playoffs. Si una fecha antigua no tiene suficientes notas para elegir ocho, se conserva el resultado grande de respaldo; no se inventan calificaciones.

La demo existente `?prueba=calificaciones&vista=inicio#inicio` reproduce ambos estados con los botones «Mientras votan» y «Equipo confirmado». El resultado permanece en el cuadro grande durante la votación; el cuadro pequeño contiene solo avance. Al cerrar, se comprueba que el equipo es el hermano siguiente de Estado de temporada y que el resultado pequeño vuelve a verse.

No cambia Apps Script ni se ejecutan votos reales. Verificaciones: demo original, demo del Inicio, porcentaje sobre votos recibidos, empate/sin votos/cierre, orden del equipo, ausencia de marcador visible en el cuadrito de votación, cuatro anchos, perfiles/calendario, próximas fechas y playoffs con backend simulado.
