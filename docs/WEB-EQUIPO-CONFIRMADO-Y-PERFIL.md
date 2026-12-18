# Equipo confirmado, perfil y calendario CMC

Se conserva el Inicio anterior y se agrega el equipo de la fecha debajo de los cuadros de resultado y caja. No se agrega contenido de noticias.

El equipo aparece únicamente cuando la votación tiene `closed: true` y al menos ocho jugadores con notas válidas. No se considera cerrado por el reloj del navegador. Inicio muestra el último equipo confirmado aunque haya una votación nueva abierta. Estadísticas conserva destacados, equipo de la fecha y Top 5, en ese orden; el selector incluye únicamente fechas que pueden mostrar un equipo confirmado. Los ocho se eligen de ambos equipos por nota, desempate por promedio general y luego nombre. No se asigna arquero fijo. Tocar el jugador abre su ficha.

Se retira la lista completa de notas por partido de Estadísticas. Cada perfil muestra sus propias notas por fecha, promedio y gráficos. Se agrega edad, posición principal (defensa, mediocampo, delantero, polifuncional) y secundaria opcional. La secundaria debe ser distinta. La posición principal alimenta el generador en ese navegador; el administrador conserva la posibilidad de corregirla en el reparto. La secundaria es una preferencia informativa, no reemplaza la posición principal en el cálculo.

**Límite actual:** edad y posiciones se guardan por jugador en `localStorage`, no en Apps Script ni en una cuenta. La interfaz lo explica. No se supone autenticación a partir de elegir un nombre. Compartir los datos entre celulares, permitir edición solo al dueño y sincronizar fotos requiere conectar las cuentas Google; el ID público del cliente OAuth sigue pendiente. No se agregó un endpoint público que permita editar perfiles ajenos.

El calendario muestra solamente CMC: se eliminan selectores de clubes, partidos externos y la carga del script de clubes. Se conservan meses, sábados, fechas confirmadas y estimadas, y acceso a resultados. No se consultan proveedores de noticias ni partidos de clubes desde la web.

No hace falta actualizar Apps Script para estos cambios de presentación y preferencias locales. Las notas reales siguen dependiendo de que el despliegue del usuario tenga `activarCalificaciones` ejecutado y la versión correspondiente publicada. La demo `?prueba=calificaciones` sigue aislada, sin votos reales, y usa un almacén separado para las preferencias del perfil.

Verificación: pruebas de votación con siete notas y reservas; demo aislada; casos de votación abierta, cierre con siete notas (sin equipo) y cierre con dieciséis (equipo de ocho); orden de estadísticas, perfiles al tocar jugadores, preferencias persistentes y validación, rol en generador, calendario sin clubes, y cuatro anchos de pantalla. Backend y proveedor simulados; sin votos ni resultados reales modificados.
