# Retiro de Noticias

El usuario canceló la sección de noticias antes de publicar el feed con imágenes.

Se retiró Noticias de Inicio y Más, la sección completa, las crónicas, titulares, imágenes y consultas al proveedor. Se eliminaron los scripts nuevos del feed, la portada generada que no llegó a publicarse y las capacidades/acciones de noticias del código completo de Apps Script. Los enlaces antiguos #noticias resuelven a Inicio porque esa sección ya no existe.

Las preferencias de clubes se conservan para su calendario, con su propio controlador. No hay consulta de titulares en la carga, al desplazarse o en segundo plano.

Se completan los otros cambios ya aprobados: una sola tarjeta compacta del último partido; próximos equipos solo si están cargados; los ocho de la fecha en Inicio solo con votación cerrada y al menos ocho calificados; Torneo con Tabla general y Calendario; Líder y Mejor promedio en la misma fila; Mi perfil primero en Más y Caja solo en Inicio. No se modifican resultados ni votos al abrir estas pantallas.

Se retiró también la descarga y espera de la vieja foto de Messi, que ya no se utiliza en Inicio. La pantalla de carga espera las imágenes visibles necesarias y las fuentes. El giro automático y los tiempos máximos conservan su comportamiento.

Este retiro de la interfaz no exige actualizar Apps Script de producción. Para activar o actualizar el calendario de clubes se mantiene su guía específica. El ingreso Google y la foto compartida siguen pendientes del ID de cliente público y su integración; esta entrega no los presenta como terminados.

Validación: `tests/home-editorial.cjs` comprueba ausencia de noticias en DOM, menú, recursos y peticiones, aun si el backend anterior anuncia esa capacidad. Comprueba resultado único, equipos cargados, ideal cerrado, dos pestañas, tarjetas pequeñas alineadas, primer acceso Mi perfil y cuatro anchos. También se verifican votos/notas, suplentes, calendario de clubes, menú y las 126 pruebas unitarias vigentes. Todas las escrituras de pruebas son simuladas.

Corrección posterior: el usuario pidió restaurar el Inicio anterior y quitar únicamente Noticias. La restauración se documenta en `WEB-DEMO-Y-RESTAURACION-INICIO.md`; sustituye la distribución compacta de Inicio descrita antes en este documento.
