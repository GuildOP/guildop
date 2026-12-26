# GitHub en Discord

GuildOP puede publicar la actividad de tu repositorio en Discord: commits enviados a una rama, pull requests fusionados y versiones publicadas. Es opcional y está apagado hasta que pongas un secreto.

## Configúralo

1. Crea dos canales de texto, por ejemplo `#changelog` y `#patch-notes`. Da permiso al bot para ver y enviar mensajes ahí.
2. Copia sus ID (modo desarrollador de Discord, clic derecho en el canal, Copiar ID del canal).
3. Añade estas líneas a `.env` y reinicia GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` es opcional. Sin él, las versiones van al canal de cambios.
4. En tu repositorio u organización de GitHub, abre Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: el mismo texto que `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub envía un ping al guardar. Una marca verde significa que el secreto coincide.

## Qué se publica

| Evento de GitHub | Canal | Mensaje |
| --- | --- | --- |
| Push a una rama | cambios | Una sección por commit: hash corto, título, cuerpo, autor y número de archivos |
| Pull request fusionado | cambios | Título, descripción, líneas cambiadas |
| Versión publicada | versiones | Nombre y notas de la versión |

Se ignoran los borradores, las ramas borradas y los pull requests cerrados sin fusionar. Los mensajes nunca mencionan a nadie.

## Solución de problemas

- **Cruz roja en GitHub, 401.** El secreto es distinto. Cópialo otra vez, sin espacios y sin el prefijo `GITHUB_WEBHOOK_SECRET=`.
- **Cruz roja, 404.** `GITHUB_WEBHOOK_SECRET` está vacío en `.env`, o no se reinició el servicio.
- **Verde, pero nada en Discord.** Revisa los ID de los canales y que el bot pueda enviar mensajes en ellos.
