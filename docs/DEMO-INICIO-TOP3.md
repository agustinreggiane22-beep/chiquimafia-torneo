# Demo: equipos confirmados, Top 3 sin cifras y equipo de la fecha

Abrir `/?prueba=calificaciones&vista=inicio&diseno=top3&escena=votacion#inicio`.

El diseño fue aprobado y aplicado a la web normal. Este enlace conserva la demo con estados ficticios en memoria, sin solicitudes a Apps Script. Ver WEB-INICIO-APLICADO-Y-NOVEDADES.md para el comportamiento real y sus fuentes de datos.

Tres botones:

- **Equipos confirmados:** próxima fecha un sábado, 17:00, El Más Grande, $5.000 por jugador. Ocho jugadores por equipo, posiciones de ejemplo y un capitán por lado. No se asignan arqueros fijos. Resultado anterior pequeño junto a Caja.
- **Mientras votan:** resultado grande. El cuadro pequeño junto a Caja contiene tres nombres con barras relativas, sin porcentajes ni cantidad de votos; debajo, el jugador con la mejor nota del partido y su nota. Los empates en nota se resuelven por el promedio general y luego nombre, como en el equipo de la fecha.
- **Equipo de la fecha:** una vez cerrado, equipo inmediatamente debajo de Estado de temporada, resultado pequeño junto a Caja y premios dentro del equipo. El jugador con mejor nota recibe un borde dorado y la insignia «Mejor nota».

**Simular otro voto** agrega un voto ficticio válido con notas de compañeros, actualiza las barras y puede cambiar el mejor calificado. El cierre desde esa misma pantalla conserva los votos simulados y completa los restantes con ejemplos. Cambiar de escena mediante la URL reinicia el ejemplo; no guarda votos en la planilla ni altera las identidades reales. Los controles y el pie indican que son datos ficticios.

Las barras se comparan con la del líder para facilitar la lectura; no expresan porcentaje de participación. No tienen cifras, títulos numéricos ni atributos accesibles con el recuento. La nota del mejor calificado sí se muestra con un decimal.

Verificado: los tres estados, 16 jugadores, roles y capitanes, sábado/horario/cancha, Top 3 sin cifras, mejor nota, cambio inmediato con voto simulado, conservación hasta el cierre, formación de ocho y premios, regreso a equipos, cuatro anchos y cero llamadas a Google. También pasan las dos demos anteriores.

Ajuste compacto: se retira el subtítulo repetido del MVP y se reducen márgenes, relleno y separaciones, conservando el tamaño de los nombres. Caja centra su contenido dentro de la misma altura. El ajuste se aplica al par de tarjetas que contiene el Top 3, tanto en la web normal como en la demo. Verificación visual y de medidas en 320, 390, 768 y 1440px: ambas tarjetas tienen la misma altura; en móvil pasan de aproximadamente 320px a 227px, sin desbordamiento y conservando las tres barras y la mejor nota.
