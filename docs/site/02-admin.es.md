# El panel de control

Todo lo de tu bot y tu sitio se gestiona desde **Panel de control**, en la barra de arriba. Solo lo ven los admins de tu servidor de Discord.

## Módulos

Cada función es un módulo que puedes activar o desactivar y configurar con un formulario. Los canales y los roles se eligen de listas. Un candado junto a un rol significa que ese rol está por encima del rol del bot: en Discord, arrastra el rol **GuildOP** por encima de los roles que debe dar.

¿El canal o el rol aún no existe? **Crear**, junto a una lista, lo crea en tu servidor y lo elige por ti. **Crear todo**, arriba en un módulo, crea todos los canales y roles que le faltan, y antes te muestra la lista. Los canales pensados para el staff son privados.

**Sugerencias de texto**, debajo de un campo de mensaje, te da textos ya hechos en el idioma de tu sitio. Elige uno y cambia lo que quieras.

## Tienda de módulos

Instala más módulos del catálogo oficial con un clic. Cada uno muestra sus comandos, los permisos que necesita el bot y los pasos de configuración antes de instalarlo. Después de instalar, reinicia el bot (la tienda te avisa) y activa el módulo en **Módulos**. Consulta [Módulos](/docs/modules).

## Apariencia

Elige el modo por defecto (oscuro, semioscuro o claro), una paleta o tu propio color, el diseño (barra superior o lateral), las esquinas redondeadas, la fuente y el estilo de la portada. Cada visitante puede cambiar el modo para sí.

## Sitio

El nombre del sitio, el lema, la descripción, el pie de página, el idioma, el enlace de invitación a Discord, la página del staff y la lista de miembros. El **texto de la página de inicio** se escribe aquí en Markdown.

## Idiomas

El sitio y el bot hablan 15 idiomas, y [añadir otro](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) es cuestión de un solo archivo. Tus propios textos (inicio, páginas, noticias, mensajes de los módulos) se quedan como los escribiste. Para tenerlos también en otro idioma, elige ese idioma arriba en **Sitio**, **Páginas** o **Noticias** y escribe la traducción. Lo que dejes vacío muestra tu texto original.

Cada idioma tiene su propia dirección (`/de/`, `/es/`…), así los buscadores encuentran tu sitio en cada uno.

## Embeds

Un editor visual de mensajes enriquecidos de Discord, con vista previa en vivo, plantillas, campos, botones con enlace y varios embeds por mensaje. Publica en un canal, o importa un mensaje del bot y edítalo. En Discord también lo abren `/embed` y la acción de clic derecho **Editar en GuildOP**.

## Canales en el sitio

Muestra los últimos mensajes de un canal público de Discord en tu página de inicio, en la de noticias o en una página propia. Solo se ofrecen canales que todos pueden leer, así que los privados nunca se filtran. Para mostrar mensajes escritos por personas, activa `MESSAGE_CONTENT` (consulta [Ajustes](/docs/config)).

## Noticias y páginas

Las noticias y las páginas propias se escriben en Markdown, con tablas y bloques de código. Puedes cambiar el nombre de la sección de noticias y de la página del staff.

## Miembros y privacidad

Los miembros inician sesión con Discord y tienen un perfil. Desde ahí pueden descargar o borrar sus propios datos. Se crea una página de privacidad por ti; edítala en **Páginas** si cambias lo que recoges.
