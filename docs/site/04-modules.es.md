# Módulos

Un módulo es una función del bot. Activas o desactivas los módulos en **Panel de control, Módulos**, y cada uno tiene su propio formulario de ajustes.

## Incluidos

- **Registros.** Registros completos del servidor en siete canales, creados con un clic. Cada entrada del registro de auditoría de Discord va al canal correcto, y lo que ese registro no guarda también se publica. Mira «Registros» más abajo.
- **Bienvenida y despedida.** Un mensaje en un canal cuando alguien entra o sale, como texto o tarjeta, y si quieres un mensaje privado al nuevo miembro. El formulario explica las variables, como el nombre del miembro o del servidor.
- **Roles automáticos.** Da roles a los miembros nuevos y otros roles a los bots nuevos.
- **Niveles.** Los miembros ganan XP al charlar, con un mínimo y un máximo por mensaje, un tiempo de espera, avisos de nivel, roles de recompensa y canales que no dan XP. Los niveles se ven en el perfil y en la clasificación.
- **Moderación.** Advertir, aislar, expulsar, banear por un tiempo o para siempre, limpiar, cerrar y ralentizar un canal. Historial de casos, canal de registro y sanciones automáticas tras cierto número de advertencias.
- **Comandos de cada día.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` y `/say`. Cada uno se puede desactivar. Elige el canal que recibe los avisos.
- **Privacidad.** Añade `/privacy`: los miembros leen la política, descargan sus datos y los borran. Activado por defecto. Consulta [Privacidad y Ley 25](/docs/privacy).
- **Editor de embeds.** Añade `/embed` y una acción de clic derecho. Consulta [el panel de control](/docs/admin).

## Registros

Abre **Panel de control, Módulos, Registros** y pulsa **Crear categoría y canales**. GuildOP crea una categoría privada `📋┆LOGS` con siete canales que solo ve el staff (roles con Gestionar servidor, Moderar miembros o Administrador), en modo solo lectura, y activa el módulo. Si lo repites, reutiliza lo que ya existe.

| Canal | Qué va ahí |
| --- | --- |
| `💬┆message-logs` | Mensajes borrados y editados con su texto, borrados en masa, mensajes fijados, mensajes quitados por un moderador |
| `👥┆member-logs` | Entradas y salidas, apodos, roles dados o quitados, bots añadidos |
| `🔨┆mod-logs` | Baneos, desbaneos, expulsiones, aislamientos, purgas, reglas y bloqueos de AutoMod |
| `🎙┆voice-logs` | Entrar, salir y cambiar de canal, silencios, ensordecidos, directos y cámara |
| `📁┆channel-logs` | Canales, hilos, permisos de canal, escenarios |
| `🎭┆role-logs` | Roles creados, editados y borrados, con los cambios |
| `⚙┆server-logs` | Ajustes del servidor, invitaciones, webhooks, emojis, stickers, eventos, integraciones y cualquier otra entrada del registro de auditoría |

Se publican todas las entradas del registro de auditoría, no se pierde nada: una acción sin canal propio va a `server-logs`. Cada entrada muestra quién lo hizo, a quién, el motivo y qué cambió. Puedes dirigir cualquier tipo de registro a un canal que ya tengas, ignorar canales e ignorar bots.

El bot necesita el permiso **Ver el registro de auditoría**, y **Gestionar canales** para la creación con un clic. El texto de un mensaje solo está disponible si se envió con el bot en marcha y con `MESSAGE_CONTENT=1` (consulta [Ajustes](/docs/config)).

## La tienda de módulos

Abre **Panel de control, Tienda de módulos**. El catálogo viene del repositorio público [guildop-modules](https://github.com/GuildOP/guildop-modules) y tiene 45 módulos:

### Seguridad

| Módulo | Qué hace |
| --- | --- |
| Anti-nuke | Detiene una cuenta de administrador que de pronto borra canales o roles, o banea gente en serie. |
| Anti-raid | Detecta oleadas de llegadas, cuentas sospechosas y menciones masivas. Pausa las invitaciones, banea a toda una oleada con un clic y puede bloquear el servidor. |
| Apelaciones de baneo | Las personas baneadas apelan por mensaje privado o desde un panel, el staff vota y el baneo se retira cuando hay suficientes síes o se acaba el tiempo. |
| AutoMod | Borra mensajes con palabras bloqueadas, invitaciones, enlaces, demasiadas menciones, mayúsculas o emojis, repeticiones o spam, y puede aislar al miembro. |
| AutoMod de Discord | Configura el AutoMod del propio Discord: los mensajes malos se detienen antes de que nadie los vea, incluso con el bot apagado. |
| Trampa para bots | Un canal trampa: los bots de spam y las cuentas robadas que escriben en él se eliminan al instante. |
| Registros | Registra mensajes, miembros, roles, canales, baneos, voz e hilos en un canal. |
| Copia de roles | Guarda cada día todos los roles y quién los tiene, y los recupera tras un accidente o un ataque. |
| Acciones de roles | Permite a personas elegidas del staff dar o quitar roles concretos, sin el permiso Gestionar roles. |
| Verificación | Los recién llegados ven un solo canal hasta verificarse, con un clic, una pequeña suma o un código. Configuración completa con un clic, antigüedad mínima de la cuenta, registros y expulsión opcional de quien nunca se verifica. |
| Filtro de palabras | Elimina mensajes con palabras prohibidas. Detecta acentos, l33t y caracteres invisibles. |

### Comunidad

| Módulo | Qué hace |
| --- | --- |
| Informe de actividad | Cuenta los mensajes y el tiempo de voz y publica una clasificación diaria. No se guarda el texto de los mensajes. |
| Cumpleaños | Cumpleaños con panel para miembros, tarjeta de anuncio, rol de cumpleaños durante el día y lista de los próximos. |
| Confesiones | Mensajes anónimos con un botón de respuesta anónima. Tú eliges si el staff puede ver quién escribió. |
| Eventos | Crea eventos reales de Discord, una vez o cada semana, los anuncia y avisa antes de que empiecen. |
| Sorteos | Sorteos desde el panel: tarjeta en vivo, participaciones extra, requisitos de rol, sorteo automático y repetición. |
| Registro de invitaciones | Dice quién invitó a quién, clasifica a quienes más invitan, da roles por número de invitaciones y crea invitaciones que dan roles. |
| Alertas de Kick | Anuncia cuando los streamers de Kick empiezan un directo, mantiene la tarjeta al día y luego la cierra. |
| Encuestas | Encuestas con /poll o desde el panel: resultados en vivo en una tarjeta, o las encuestas del propio Discord. Varias opciones, resultados ocultos, cierre automático. |
| Starboard | Los mensajes con suficientes reacciones ⭐ se publican en un canal de starboard. |
| Sugerencias | Sugerencias con botón y formulario, votos en vivo, botones de revisión para el staff, hilos y canal de resultados. |
| Voz temporal | Entra en un canal y consigue el tuyo. Botones para renombrar, limitar y bloquear. Desaparece cuando queda vacío. |
| Alertas de Twitch | Anuncia cuando los streamers de Twitch empiezan un directo, mantiene la tarjeta al día y luego la cierra. |

### Soporte

| Módulo | Qué hace |
| --- | --- |
| Formularios | Solicitudes y formularios: texto, opciones, menús, casillas, miembros y archivos. El staff acepta o rechaza con un botón y los roles van detrás. |
| Tickets | Tickets en canales privados o hilos: tipos con sus propias preguntas, asignación, prioridad, respuestas y transcripciones en el sitio, restauración y cierre automático. |
| Soporte por voz | Una sala de espera llama al staff, que lleva a la persona a una sala de soporte libre con un botón. |

### Herramientas

| Módulo | Qué hace |
| --- | --- |
| Palabras clave | El bot responde, o da un rol, cuando un mensaje contiene una palabra que elegiste, como $rules. |
| Constructor de servidor | Crea un conjunto completo de canales a partir de una plantilla o de tu propia lista, exporta tu estructura y bloquea canales. |
| Canales contador | Canales de voz cuyo nombre muestra un número en vivo: miembros, en línea, boosts, personas con un rol. |
| Roles entre servidores | Un rol en un servidor da un rol en otro. Para comunidades con más de un servidor. |
| Comandos personalizados | Crea tus propios comandos de barra: texto o tarjeta, imagen, roles que dar o quitar, quién puede usarlos. |
| Novedades de GitHub | Publica los nuevos commits y versiones de cualquier repositorio público. No necesita clave. |
| Recordatorios | Los miembros crean recordatorios con /remind, clic derecho en un mensaje o un botón del panel. Una vez, cada día o cada semana. |
| Botones de roles | Paneles de roles con botones o un menú, varios paneles, modo exclusivo y descripciones. Todo se crea en el panel. |
| Etiquetas (FAQ) | Un panel de FAQ: preguntas y respuestas con imágenes, como menú, botones o secciones que se despliegan. |

### Juegos

| Módulo | Qué hace |
| --- | --- |
| Servidores AMP | Estado en vivo de tus servidores de juego AMP de CubeCoders, con botones para iniciar, detener y reiniciar para los roles elegidos. |
| Bastión | Juego de castillos: recoge oro, construye, forma un ejército y ataca a los demás miembros. |
| Equipos de esports | Tarjetas de equipo con plantilla, staff y enlaces, además de anuncios de partidos y resultados. |
| Granja | Juego de granja: planta, cosecha, vende, compra parcelas y sube en la clasificación. |
| Servidor de FiveM | Tablero en vivo de tu servidor de FiveM: en línea o no, jugadores, botón para entrar y aviso si se cae. |
| Juegos gratis | Anuncia los juegos que puedes quedarte gratis en Epic, Steam, GOG, Ubisoft e itch.io. |
| Minijuegos | Cara o cruz, dados, bola mágica, piedra papel tijera, tres en raya, trivia y una clasificación. |
| Mecánico | Juego de taller: repara coches mientras no estás, cobra, compra plazas y herramientas. |
| Notas de parche | Publica las notas de parche de tus juegos de Steam en cuanto salen. |
| Servidor de RedM | Tablero en vivo de tu servidor de RedM: en línea o no, jugadores, botón para entrar y aviso si se cae. |

Para instalar: pulsa **Instalar**, reinicia cuando te lo pida, activa el módulo en **Módulos** y rellena su formulario. Algunos módulos necesitan más permisos o un intent. Por ejemplo, AutoMod necesita `MESSAGE_CONTENT=1`. La página de la tienda lo indica antes de instalar.

## Escribir el tuyo

Un módulo es una carpeta con un `module.json` y un `index.js`. Puede añadir comandos, reaccionar a eventos, manejar botones y menús, ejecutar tareas en segundo plano y tener sus propios ajustes y tablas. Copia uno pequeño como `tags` del catálogo y cámbialo. La referencia completa está en [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Pon tu carpeta en `data/modules/` para probarlo y abre un pull request en el catálogo para compartirlo.
