# Enlace de video para X

Extensión sencilla para Chrome que añade **Obtener enlace del video** al menú **Compartir** de cada post con video. Al pulsarlo, copia una URL del CDN `video.twimg.com` para poder compartir el video sin compartir el post completo.

## Instalar en Chrome

1. Abre `chrome://extensions`.
2. Activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y selecciona la carpeta de este proyecto.
4. Recarga la pestaña de X.

## Uso

Abre el menú **Compartir** del post y pulsa **Obtener enlace del video**. La extensión obtiene la variante MP4 con mayor bitrate de las respuestas que X carga en la página. No envía información a servicios externos.

Si X no ha cargado los datos del video todavía, reprodúcelo y vuelve a abrir **Compartir**. El enlace apunta directamente al CDN y puede caducar o dejar de estar disponible si X cambia su formato interno. Para videos que no sean nativos de X no se mostrará un enlace.
