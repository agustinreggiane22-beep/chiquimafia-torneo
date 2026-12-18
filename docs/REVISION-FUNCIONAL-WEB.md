# Revisión de Chiquimafia Torneo

Se probó la versión de código publicada en el commit 8deae2d con Chromium y datos simulados del servidor Apps Script. No se hicieron escrituras en la planilla real.

- 136 pruebas unitarias y de servidor aprobadas.
- Navegación: Inicio, Torneo, Votar MVP, Estadísticas, Mi perfil, Historia y Administración. Anchos de 320, 390, 768 y 1440 píxeles; navegación también a 360.
- Tabla de 16 participantes, calendario por meses, equipo de la fecha, cinco rankings y comparación de evolución.
- Perfil: posición principal, guardado local y recuperación al recargar; edades automáticas de 25 jugadores y cambio en cumpleaños.
- Siete notas antes del MVP, exclusión de voto propio, borrador de notas y agregación de puntajes.
- Suplentes antes de publicar: rotación, reemplazo y suplentes que no juegan. Corrección posterior: conservar a ambos participantes, evitar duplicación de puntos, validar fecha, resultado y permisos; bloquear guardado con Apps Script antiguo.
- Inicio durante votación, barras Top 3 anónimas y mejor nota; cierre con ocho destacados y premios.
- Marcador compartido entre dos dispositivos: concurrencia, desconexión, reintentos, goles y asistencias.
- Pantalla de carga: escudo 3D, recursos listos, conexión lenta, salida por error y movimiento reducido.
- Aviso de novedades: centrado, descartable, enlace al perfil, sin obligar a completarlo y fecha de vencimiento.
- Playoffs de ocho: cuartos, semifinales, tercer puesto, final, podio, persistencia y cierre de temporada con confirmación.

## Mediciones locales

Con 200 ms de demora simulada del servidor: carga inicial 1039 ms, recarga 721 ms y cambio de sección máximo 44 ms. La prueba de conexión trabada resolvió por alternativa en 4526 ms y recordó esa alternativa para la siguiente visita (292 ms hasta sincronizar).

Estas cifras describen las pruebas locales; no miden la conexión real de los jugadores, Google Apps Script ni GitHub Pages. Las consultas directas a la web publicada y a Apps Script están bloqueadas por la política de red de este entorno (HTTP CONNECT 403). La corrección real de Lucho y Mati Billo se confirmó mediante el registro de ejecución aportado por el propietario.

## Pendientes conocidos

- Inicio de sesión Google y sincronización de perfiles entre dispositivos; la posición continúa guardándose en el navegador.
- Formulario de corrección posterior a publicar cuando el jugador original no jugó. El formulario nuevo conserva a ambos porque cubre el caso en que ambos participaron.
- Confirmar en la web real que la implementación de Apps Script fue actualizada a una nueva versión para habilitar la herramienta de suplentes publicados.
