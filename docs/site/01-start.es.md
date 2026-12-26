# Primeros pasos

GuildOP es un bot de Discord con un sitio web, hecho para **un solo servidor**. Es gratis y de código abierto (MIT). Esta página te lleva de cero a un bot en marcha.

## Lo que necesitas

- Un servidor de Discord donde seas propietario o admin.
- Un pequeño servidor Linux (Ubuntu) y un dominio, o una [instancia alojada](https://guildop.xyz/host) si prefieres no llevar uno.
- Unos diez minutos.

## 1. Crea la aplicación de Discord

1. Abre el [Discord Developer Portal](https://discord.com/developers/applications) y crea una aplicación.
2. En **Bot**, activa **Server Members Intent**. Copia el token del bot.
3. En **OAuth2**, copia el ID de cliente y el secreto de cliente. Añade esta URL de redirección: `https://YOUR-DOMAIN/api/auth/callback`.
4. Invita el bot a tu servidor con los scopes `bot` y `applications.commands` y el permiso **Administrador**, o los permisos que indiquen tus módulos.

## 2. Instala

En el servidor, como usuario normal con sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

La instalación te pide tu dominio y los valores de Discord, escribe `.env`, compila el sitio y arranca el servicio. HTTPS queda configurado por ti.

## 3. Primeros ajustes

1. Abre tu sitio e inicia sesión con Discord. Tienes que ser miembro del servidor.
2. Abre el **Panel de control**. Son admins las personas con el permiso Administrador o Gestionar servidor en tu servidor de Discord, más los ID que pongas en `ADMIN_USER_IDS`.
3. Ve a **Módulos** y activa lo que quieras: mensajes de bienvenida, roles automáticos, niveles, moderación.
4. Ve a **Sitio** para poner el nombre, el lema y el idioma, y a **Apariencia** para los colores y el diseño.
5. Escribe el texto de tu página de inicio en **Sitio** y añade páginas y noticias.

## Mantenerlo al día

```bash
cd ~/guildop && bash scripts/update.sh
```

Hace una copia de la base de datos, baja la última versión, vuelve a compilar y reinicia. Lee antes el [registro de cambios](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) si quieres saber qué cambia.

## Y ahora qué

- [El panel de control](/docs/admin)
- [Comandos](/docs/commands)
- [Módulos](/docs/modules)
- [Ajustes en .env](/docs/config)
