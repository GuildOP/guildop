# Ajustes en .env

El archivo `.env` de la carpeta de GuildOP guarda los ajustes. Reinicia después de cambiarlo: `sudo systemctl restart guildop`. El script de instalación lo escribe por ti.

## Obligatorio

| Nombre | Qué es |
| --- | --- |
| `PUBLIC_URL` | La dirección de tu sitio, por ejemplo `https://bot.example.com` |
| `DISCORD_TOKEN` | El token del bot. Mantenlo en secreto |
| `DISCORD_CLIENT_ID` | El ID de la aplicación |
| `DISCORD_CLIENT_SECRET` | El secreto de cliente OAuth2. Mantenlo en secreto |
| `GUILD_ID` | El ID de tu servidor de Discord |

## Opcional

| Nombre | Por defecto | Qué hace |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | vacío | Hasta dos servidores más (por ejemplo, uno para el staff), separados por comas. Cada uno tiene sus propios ajustes de módulos. El sitio pertenece al servidor principal |
| `ADMIN_USER_IDS` | vacío | ID de usuarios de Discord que son admins aunque no tengan el permiso Administrador |
| `DEFAULT_LOCALE` | `en` | El idioma del sitio y de los mensajes que todos leen: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id` o [uno que añadas](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Cada visitante puede cambiarlo para sí |
| `MESSAGE_CONTENT` | `0` | Ponlo en `1` para mostrar mensajes escritos por personas en el sitio y en los registros. Activa antes **Message Content Intent** en el Developer Portal |
| `LOCAL_HOSTS` | vacío | Direcciones de tu propia máquina o red a las que los módulos pueden llamar, separadas por comas (un panel AMP, un servidor de juego). Todo lo demás que sea privado se rechaza |
| `BACKUP_KEEP` | `14` | Cuántas copias diarias de la base de datos guardar. `0` las desactiva |
| `HOSTED_BY` | vacío | Si alojas GuildOP para otra persona: tu nombre y dónde están los servidores, visibles en la política de privacidad |
| `ANNOUNCE_INSTANCE` | `1` | Ponlo en `0` para saltar el mensaje de saludo único. Mira más abajo |
| `GITHUB_WEBHOOK_SECRET` | vacío | El secreto del webhook de GitHub. Consulta [GitHub en Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | vacío | El canal que recibe los cambios del código |
| `GITHUB_RELEASES_CHANNEL_ID` | vacío | El canal que recibe las versiones nuevas |

## Avanzado

| Nombre | Por defecto | Qué hace |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | La dirección en la que escucha la app. Tu servidor web redirige tu dominio hacia ella |
| `PORT` | `3000` | El puerto en el que escucha |
| `DATA_DIR` | `data` | Dónde están la base de datos SQLite y los módulos instalados. Haz copias de esta carpeta |
| `NODE_ENV` | `production` | `development` activa el inicio de sesión de prueba local |

## Copias de seguridad

GuildOP copia su base de datos en `data/backups/` cada día y guarda las últimas 14 (`BACKUP_KEEP`). `npm run backup` hace una ahora mismo, y el propietario del servidor de Discord puede descargar una en **Panel de control, Privacidad**. Las copias están en la misma máquina: llévate una de vez en cuando, junto con `data/secret.key`, que abre las claves que escribiste en los ajustes de los módulos.

## El mensaje de saludo

La primera vez que una instalación nueva se conecta, envía un mensaje a la comunidad de GuildOP: un ID de instalación al azar, la versión, el nombre de tu servidor y su número de miembros. Nada más. Pon `ANNOUNCE_INSTANCE=0` antes del primer arranque para saltarlo. El código está en `server/hello.js`.
