# Entrada con escudo 3D

La web muestra el escudo existente girando en perspectiva durante la carga inicial. Son dos caras de la misma imagen, con transformaciones CSS; no se incorpora WebGL, bibliotecas ni un modelo 3D pesado. El escudo mide 200 px, usa el mismo recurso de 240 px de la portada y no tiene sombra ni halo. La portada se precarga y se espera su descarga junto con las imágenes iniciales y las fuentes locales.

`boot()` emite `chiqui:boot-complete` al terminar los datos y renderizados iniciales y la ficha principal. El controlador espera los recursos visuales y revela la interfaz cuando está lista, sin duración mínima artificial. El estado En vivo/Datos guardados/Sin conexión conserva su significado; el loader no convierte datos cacheados en datos actualizados ni modifica la estrategia de conexión.

La interfaz queda oculta e inerte durante esa entrada, para evitar interacción con formularios que todavía se preparan. Al salir se restauran los elementos y el menú. Si el arranque informa un error, se libera la pantalla para que se vea el error y la opción de reintentar. A los seis segundos de espera se ofrece Entrar mientras carga. A los veinte se libera automáticamente con aviso de conexión lenta. Hay un segundo seguro en el HTML si el propio controlador no carga. Sin JavaScript no se activa el bloqueo.

Se respeta movimiento reducido: el escudo y la línea dejan de animarse. Los enlaces directos del anotador compartido (`?anotar=…`) conservan su entrada rápida y no esperan las estadísticas completas del torneo para abrir el marcador.

Pruebas: `tests/boot-loader.cjs` comprueba dependencia real de datos y portada, giro 3D, restauración de interacción, salida manual, tiempo máximo, errores, movimiento reducido y alternativa sin JS. `tests/loading-speed.cjs` verifica que se conserva el fallback de conexión y su ruta recordada, con estadísticas retenidas bajo la pantalla inicial. También pasaron navegación por secciones, anotador compartido de dos dispositivos y las 115 pruebas de reglas existentes.

Las pruebas usan red y backend simulados. Este cambio no escribe en la planilla ni requiere actualizar Apps Script.
