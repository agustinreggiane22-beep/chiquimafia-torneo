# Calificaciones y acceso con Google en la web existente

Decisión del organizador: pausar el desarrollo de la app y sumar cuentas/calificaciones a la web oficial, conservando su aspecto. Acceso elegido: Google. No se requiere Supabase para esta integración; se reutilizarán Apps Script y la planilla, una vez preparados y probados los cambios.

## Actualización: calificaciones antes de Google

La web ahora se preparó para navegar por pantallas separadas y agregar las notas obligatorias antes del MVP, el equipo de la fecha y la participación de suplentes. Estos datos se activan actualizando Apps Script y ejecutando activarCalificaciones. El acceso con Google sigue pendiente: hasta configurarlo, se conserva la selección de nombre actual, sin presentarla como identidad verificada. Guía de activación: actualizar-calificaciones.html.

## Alcance acordado

- Barra compacta de sesión en la web, compatible con celular. Inicio, tabla, fechas, caja, estadísticas, premios y administración conservan su diseño y datos.
- Consultar el torneo seguirá siendo público. La cuenta será necesaria para calificar y enviar el MVP en las nuevas fechas habilitadas.
- El administrador vincula una cuenta verificada de Google a un jugador. El visitante no puede apropiarse de un nombre seleccionándolo en una lista.
- Cada participante califica de 1 a 10 a todos sus compañeros que efectivamente jugaron, sin incluirse ni puntuar rivales. Se contemplan suplentes que entraron y jugadores que finalmente no participaron.
- Después elige un MVP del partido distinto de sí mismo. Calificaciones y MVP deben enviarse juntos, con un solo envío por persona y fecha, validado por el servidor.
- Los promedios por partido son públicos; los votos individuales quedan limitados al administrador. Las notas no agregan puntos a la clasificación ni reemplazan el premio vigente del MVP.
- No se asignan notas a partidos históricos ni se repiten votos anteriores. La activación tendrá que elegir una fecha nueva sin votos ya recibidos.

## Integración técnica a preparar tras la configuración de Google

1. Google Identity Services con carga diferida al iniciar sesión. La clave de cliente pública llega desde la configuración del backend; no se utilizan secretos OAuth en el navegador.
2. Apps Script verifica el ID token con Google y comprueba audiencia, emisor, vencimiento, correo verificado y sujeto. Decodificar el token en el cliente no es autenticación.
3. Una tabla privada relaciona sujeto/correo con jugador y estado activo. La aprobación/vinculación se protege con el acceso administrativo existente. No se exportan correos en el estado público.
4. Un único registro durable contiene notas y candidato MVP, evitando que un corte de conexión publique una mitad y pierda la otra. Reintentos idempotentes y bloqueo del servidor impiden duplicados.
5. El cierre y reparto de puntos del MVP continúan usando el motor actual; no habrá dos fuentes de votos que sumen doble. Los promedios solo leen las nuevas calificaciones válidas.
6. Antes de activar se probarán cierre, empates, suplentes, corrección de participantes, resultados corregidos y reinicio de temporada. En particular, una corrección de plantel después de recibir notas necesita una política explícita: no se reasignan automáticamente opiniones o cuentas a otra persona.
7. La falta de configuración o un fallo al entrar no debe bloquear la carga pública de la web. La votación anterior sigue operativa hasta la activación controlada.

## Prerrequisito pendiente

El organizador debe crear un cliente OAuth de tipo Aplicación web en Google Auth Platform. Origen JavaScript autorizado: `https://agustinreggiane22-beep.github.io` (sin la ruta del repositorio). La modalidad prevista es botón de Google con ventana emergente, no un flujo de redirección propio. Solo se necesitan identidad, nombre y correo; no permisos de Drive, Sheets ni Gmail del jugador.

Se requiere el ID público terminado en `.apps.googleusercontent.com`. No se debe compartir un secreto de cliente ni una contraseña. Guía: [conectar-google-calificaciones.html](../conectar-google-calificaciones.html).

## Estado de esta entrega

Se revisaron la identidad actual de MVP, el cierre automático, las fuentes de votos y la base de autenticación propuesta. Se preparó la guía de configuración. El acceso real de Google y las calificaciones **todavía no están implementados ni activados en la web**. No se modificó el backend ni la interfaz oficial con un inicio de sesión simulado. La demo de CMC queda pausada.

## Menú de la web (paso previo a Google)

Se incorporó una barra inferior independiente de las cuentas, con Inicio, Torneo (clasificación), Votar MVP, Estadísticas y Más. Más abre un menú accesible con fechas, premios, caja, reglamento y administración; Playoffs aparece cuando la misma web habilita esa sección. No se habilita un acceso administrativo nuevo ni se evita su PIN.

La barra navega por las secciones existentes, conserva enlaces y el botón Atrás, actualiza su selección al desplazarse y funciona aunque Google Apps Script no responda. El menú puede cerrarse con Escape; el movimiento reducido desactiva las transiciones. No agrega consultas de datos, autenticación simulada ni calificaciones. Se conserva la navegación superior y el diseño de las tarjetas.

Verificación: tests/app-navigation.cjs en cinco tamaños (incluye Atrás, Escape, activación de playoffs y ausencia de escrituras), y regresión de fichas, tabla y anotador autenticado.
