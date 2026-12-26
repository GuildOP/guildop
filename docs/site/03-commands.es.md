# Comandos

Los comandos de barra se registran por servidor, solo para los módulos activados. Escribe `/` en Discord para verlos.

## Incluidos

| Comando | Módulo | Quién | Qué hace |
| --- | --- | --- | --- |
| `/rank [user]` | Niveles | Todos | Muestra tu nivel y tu XP, o los de otra persona |
| `/leaderboard` | Niveles | Todos | Los miembros con más XP |
| `/privacy` | Privacidad | Todos | Lee la política, descarga o borra tus propios datos |
| `/embed` | Editor de embeds | Gestionar servidor | Abre el editor de embeds |
| **Editar en GuildOP** | Editor de embeds | Gestionar servidor | Clic derecho en un mensaje del bot y luego Aplicaciones, para editarlo |
| `/warn user [reason]` | Moderación | Moderar miembros | Advierte a un miembro y guarda un caso |
| `/warnings user` | Moderación | Moderar miembros | Muestra el historial de un miembro |
| `/timeout user duration [reason]` | Moderación | Moderar miembros | Aísla a un miembro: `10m`, `1h30`, `2d`, 28 días como máximo |
| `/untimeout user` | Moderación | Moderar miembros | Termina un aislamiento |
| `/kick user [reason]` | Moderación | Expulsar miembros | Expulsa a un miembro |
| `/ban user [reason] [duration] [delete_days]` | Moderación | Banear miembros | Banea para siempre o por un tiempo (`7d`), y puede borrar los mensajes de 0 a 7 días |
| `/unban user` | Moderación | Banear miembros | Quita el baneo a alguien, por su ID |
| `/purge count [user] [only]` | Moderación | Gestionar mensajes | Borra mensajes recientes, de una persona o de un tipo |
| `/slowmode duration [channel]` | Moderación | Gestionar canales | Hace esperar a la gente entre dos mensajes |
| `/lock [channel]`, `/unlock [channel]` | Moderación | Gestionar canales | Cierra un canal y luego lo deja exactamente como estaba |
| `/note user text` | Moderación | Moderar miembros | Nota del staff, el miembro no se entera |
| `/nick user [name]` | Moderación | Gestionar apodos | Cambia o quita un apodo |
| `/case show`, `reason`, `delete` | Moderación | Moderar miembros | Lee, corrige o borra un caso. Para el caso de otra persona hace falta Gestionar servidor |
| **Advertir**, **Historial** | Moderación | Moderar miembros | Clic derecho en un miembro, luego Aplicaciones |
| `/xp action user amount` | Niveles | Gestionar servidor | Da, quita o fija XP |
| `/help` | Comandos de cada día | Todos | Lo que el bot puede hacer por ti |
| `/settings` | Comandos de cada día | Todos | Tu idioma y el texto sencillo |
| `/userinfo`, `/serverinfo`, `/avatar` | Comandos de cada día | Todos | Sobre un miembro, el servidor, una imagen |
| `/afk [reason]` | Comandos de cada día | Todos | Dice que estás ausente cuando alguien te menciona |
| `/report user` | Comandos de cada día | Todos | Avisa al staff en privado. También: clic derecho en un mensaje, Aplicaciones |
| `/say [channel]` | Comandos de cada día | Gestionar servidor | Escribe como el bot |

Los comandos de moderación están limitados por los permisos de Discord, así que solo los ve quien ya puede moderar. Escriben en el canal de registro de moderación que elijas y pueden enviar un mensaje privado al miembro.

## De los módulos

La mayoría de los módulos de la tienda funcionan con paneles y botones que publicas desde el panel de control. Estos añaden un comando:

| Comando | Módulo |
| --- | --- |
| `/ticket` | Tickets |
| `/remind`, `/reminders` | Recordatorios |
| `/birthday` | Cumpleaños |
| `/suggest` | Sugerencias |
| `/poll` | Encuestas |
| `/giveaway` | Sorteos |
| `/event` | Eventos |
| `/activity` | Informe de actividad |
| `/quarantine`, `/release` | Anti-nuke |
| `/bastion` | Bastión |
| `/farm` | Granja |
| `/game` | Minijuegos |
| `/invites` | Registro de invitaciones |
| `/garage` | Mecánico |
| `/role` | Acciones de roles |

**Comandos personalizados** te deja crear los tuyos.

## Bienvenida y roles automáticos

No tienen comandos. Los mensajes de bienvenida y los roles automáticos actúan cuando alguien entra o sale.

## ¿No ves un comando?

1. Comprueba que el módulo está activado en **Panel de control, Módulos**.
2. Dale un minuto a Discord y recarga con `Ctrl+R`.
3. Comprueba que invitaste al bot con el scope `applications.commands`.
