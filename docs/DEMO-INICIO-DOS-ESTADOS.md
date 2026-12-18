# Demo del Inicio con votación y cierre

URL: `/?prueba=calificaciones&vista=inicio#inicio`.

La demo utiliza el Inicio real, con los mismos fondos y tarjetas. Muestra un resultado ficticio 14–12 y una caja de ejemplo de $48.500. Arranca con diez votos simulados de participantes distintos y notas válidas a los compañeros: Diego tiene el 50% de los votos recibidos. El porcentaje aparece dentro del resultado pequeño, junto a Caja.

Botones:

- **Mientras votan:** vuelve a los diez votos de ejemplo y mantiene el equipo confirmado de la fecha anterior.
- **Equipo confirmado:** completa los otros seis votos de ejemplo, cierra la votación local y muestra el nuevo equipo de ocho. Se retira el porcentaje del resultado pequeño. MVP, goles y asistencias quedan dentro de la tarjeta del equipo.
- **Reiniciar demo:** recarga el ejemplo inicial.
- **Salir de la demo:** vuelve a la web sin parámetros de prueba.

Todos los datos se crean en memoria. No se leen ni se envían votos reales, no hay solicitudes a Google y las preferencias de perfil de prueba usan el almacén separado ya existente. La demo original sin `vista=inicio` sigue permitiendo completar primero las siete notas y elegir MVP manualmente.

Pruebas: demo original y nueva; alternancia abierta/cerrada, resultado y caja, diez votos iniciales y dieciséis finales, premios de la misma fecha, restauración al recargar, cuatro anchos y cero solicitudes a Google.
