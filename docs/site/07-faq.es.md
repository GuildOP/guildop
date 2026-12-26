# Problemas y preguntas frecuentes

## El bot está desconectado y el registro dice "disallowed intents"

Developer Portal, tu aplicación, Bot: activa **Server Members Intent**, guarda y reinicia.

## "Invalid redirect_uri" al iniciar sesión

La URL de redirección del Developer Portal debe ser exactamente `https://YOUR-DOMAIN/api/auth/callback`, sin barra al final.

## "Tienes que ser miembro de nuestro servidor de Discord"

Tienes que estar en el servidor cuyo ID es `GUILD_ID`.

## El sitio no carga con HTTPS

Espera un minuto después de la instalación. Si usas Cloudflare, comprueba que el registro apunta a la IP de tu servidor. Después mira los registros del proxy.

## Un rol muestra un candado en el panel

El rol está por encima del rol del bot. En Discord, Ajustes del servidor, Roles, arrastra el rol **GuildOP** por encima.

## Los canales del sitio están vacíos o sin texto

Solo se muestran canales que todos pueden leer. Para mostrar mensajes de personas, pon `MESSAGE_CONTENT=1` y activa **Message Content Intent** en el Developer Portal.

## Falta un comando de barra

Activa el módulo en **Panel de control, Módulos**, espera un minuto y recarga Discord. Consulta [Comandos](/docs/commands).

## ¿Funciona en más de un servidor?

Cada instalación sirve a un servidor principal, a propósito, y hasta dos servidores más para los módulos. El sitio pertenece al servidor principal.

## ¿Qué guarda sobre los miembros?

La página de privacidad de tu sitio lo detalla según los módulos que activaste. Los miembros pueden descargar o borrar sus datos con `/privacy` o desde su perfil. No hay rastreadores, y las únicas cookies son para iniciar sesión. Consulta [Privacidad y Ley 25](/docs/privacy).

## ¿Dónde aviso de un error o pido ayuda?

Abre un [issue en GitHub](https://github.com/GuildOP/guildop/issues) o entra al Discord desde la página de inicio. ¿Quieres ayudar a construirlo? Mira [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).
