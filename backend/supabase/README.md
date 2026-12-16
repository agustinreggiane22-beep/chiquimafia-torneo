# CMC: base de datos inicial de prueba

Estado: base preparada para pruebas; aún no conectada a la demo ni a datos reales. No es la aplicación completa ni sustituye el backend del torneo.

## Paso que puede hacer ahora el organizador

1. Crear una cuenta en https://supabase.com/ bajo su control.
2. Crear un proyecto nuevo de prueba, por ejemplo `cmc-pruebas`.
3. Guardar la contraseña de la base de datos de forma privada. Para seguir no hay que compartirla ni compartir una clave `service_role`/`secret`.
4. Confirmar que el proyecto está creado. Después se conectará una beta con la URL del proyecto y su clave **publicable**, con la configuración de autenticación correspondiente.

No hace falta abrir todavía cuentas de Apple/Google para esta prueba web.

## Archivo preparado

`001_cmc_core.sql` se ejecutará desde SQL Editor sobre el proyecto nuevo. No ejecutar sobre un proyecto ajeno o con datos de producción sin revisar el alcance. Es reejecutable para esta instalación inicial, pero no es un gestor general de migraciones futuras.

Incluye torneos, jugadores, cuentas vinculadas, partidos, participantes, calificaciones y MVP atómicos. Los votos se guardan en un esquema privado. Los participantes ven promedios; solo el administrador obtiene los votos individuales mediante una función con verificación de rol. La base valida identidad, participación real, mismo equipo, exclusión del propio jugador, notas completas, escala, ventana horaria y voto único. Los usuarios no pueden asignarse roles ni vincularse por sí mismos con otro jugador.

Un suplente que rotó se registra como participante adicional con `played=true`, `kind='reserve'`, sin ocupar un nuevo `field_slot`. Un reemplazo de quien no jugó requiere el registro del ausente con `played=false`, y el suplente con `replaced_player_id` y el lugar en cancha. No se elimina la historia del ausente. Estar disponible sin jugar se registra con `played=false`; no habilita voto ni recepción de notas. La participación se bloquea al existir votos: el flujo futuro de correcciones auditadas deberá preservar o revisar las votaciones expresamente.

El mínimo inicial de publicación de promedios es **3 valoraciones** y es configurable por administrador; es un parámetro provisional para acordar antes del piloto. No se impone ese mínimo a la elección del MVP. La escala preparada admite 1–10 con pasos de 0,5, como la demo. Los horarios se comprueban en servidor. El administrador debe configurar apertura y cierre; aquí todavía no hay un programador que publique resultados ni asigne automáticamente los premios del torneo.

Funciones RPC principales:

- `cmc_create_tournament`: crear un torneo propio como usuario autenticado.
- `cmc_admin_link_player`: vincular una cuenta existente a un jugador; solo admin.
- `cmc_update_my_profile`: modificar el nombre visible y la ruta de foto del propio jugador.
- `cmc_submit_ballot`: enviar juntas todas las notas y el MVP, una sola vez.
- `cmc_public_ratings`: obtener exclusivamente promedios/cantidad de valoraciones de participantes.
- `cmc_my_ballot`: revisar la votación propia.
- `cmc_admin_ballots`: revisión de votos individuales por admin del torneo.

## Pendiente antes de usarla con un partido real

- Beta web con autenticación, recuperación de cuenta y aprobación/vinculación de jugadores.
- Almacenamiento de fotos con permisos por usuario; `avatar_path` no crea por sí mismo un bucket ni permite subir archivos.
- Administración completa de alineaciones, capitanes, desafíos, resultado, anotador y cola sin conexión.
- Cierre de MVP, empates, premios y puntuación oficial; sanciones, caja y archivo de temporadas.
- Correcciones de participantes/resultados ya votados, con registro de auditoría.
- Copia e importación verificadas del historial actual; no se han importado datos reales.
- Pruebas en Supabase real y entre celulares. La validación local de PostgreSQL no verifica correos, configuración de Auth, almacenamiento de archivos o red del proveedor.

La demo sigue aislada y no usa esta base hasta conectar y validar la beta.

## Repetir la validación local

Desde este directorio: `npm ci` y `npm test`. El paquete PGlite 0.6.3 ejecuta la migración sobre PostgreSQL local/WASM con roles y un esquema Auth de prueba. También se puede apuntar a una instalación temporal con `CMC_PGLITE_MODULE=/ruta/node_modules/@electric-sql/pglite node tests/cmc-database.cjs` desde la raíz. Comprueba políticas de filas, aislamiento entre torneos, propiedad del perfil, privacidad de votos, envío atómico, promedios, cierre en servidor y suplentes/reemplazos. No utiliza ninguna cuenta real.
