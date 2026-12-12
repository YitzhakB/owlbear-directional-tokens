# Vistas VTT para Owlbear Rodeo

Extensión nativa de Owlbear Rodeo para cambiar la ilustración de una ficha cenital con el teclado.

- **↓ Frente**, **↑ Espalda**.
- **← Izquierda**, **→ Derecha**, si asignas esas imágenes opcionales.
- Cambia el contenido de la misma ficha compartida: conserva ID, posición, rotación, nombre, adjuntos y datos de otras extensiones.
- Ajusta cada ilustración dentro del tamaño original sin deformar su proporción.
- Guarda las vistas en los metadatos de la ficha en la escena.
- Respeta permisos de edición y propiedad de personajes.
- Incluye botones para teléfono y restauración de la imagen original.

## Estado

Publicado en GitHub Pages y habilitado en **The Mothy Pet**. Las pruebas automáticas del controlador y sintaxis pasan. El cambio compartido de imagen se ha comprobado en dos clientes. Las imágenes de los personajes se asignan desde la colección de Owlbear, no están incluidas en este repositorio.

## Instalar

1. Publica estos archivos estáticos en GitHub Pages u otro alojamiento HTTPS. No hay compilación ni dependencias de instalación.
2. En tu perfil de Owlbear, añade una extensión mediante la URL pública de `manifest.json`.
3. Habilítala en la configuración de la sala. Sala prevista: **The Mothy Pet**.

GitHub Pages: en Settings → Pages, elige Deploy from a branch → main → / (root). Si el repositorio se llama `owlbear-directional-tokens`, la URL prevista será `https://YitzhakB.github.io/owlbear-directional-tokens/manifest.json`. Esa URL solo funciona después de publicar.

## Configurar una ficha

1. Sube tus fichas PNG transparentes a la colección de imágenes de Owlbear.
2. Coloca el personaje en la escena, ajusta su tamaño y selecciónalo.
3. Pulsa la ficha y elige **Configurar Vistas VTT** en su menú. Asigna Frente y Espalda desde el selector de Owlbear. Cada dirección usa una imagen individual. También puedes abrir el panel y pulsar **Usar ficha seleccionada**.
4. Pulsa **Usar flechas en este panel** y mantén el panel abierto y con el foco.
5. Pulsa ↓ o ↑. También puedes pulsar los botones de dirección. Al volver al tablero se pierde el foco del panel: vuelve a pulsar **Usar flechas en este panel** para recuperarlo. Para desplazar la ficha, usa Mover en Owlbear.

Los perfiles son opcionales. Una dirección sin imagen no cambia la ficha. Para cambiar de personaje, usa **Elegir otra ficha en el tablero**, pulsa su ficha y vuelve a abrir el panel; también puedes configurar otra desde su menú. La extensión recuerda tu ficha activa: las flechas y los botones actúan sobre ella. La herramienta del tablero también registra los eventos de teclado del SDK, pero la opción de teclado del panel es la ruta recomendada.

Configura el tamaño de la ficha antes de asignar las vistas. Cada cambio usa ese tamaño original como referencia. Para cambiarlo después, restaura la ficha, ajústala y reasigna las imágenes. Ilustraciones con márgenes transparentes diferentes pueden necesitar preparar lienzos del mismo tamaño para conseguir una alineación visual perfecta.

## Otros jugadores

El GM habilita la extensión una vez por sala. Los jugadores no necesitan instalar una extensión de navegador ni añadirla individualmente a sus perfiles para ver los cambios: se actualiza la ficha compartida de la escena. Las extensiones habilitadas en la sala se cargan al entrar. Los demás también pueden usar los controles si tienen permiso de edición de su personaje.

## Desarrollo y comprobación

Node 20 o posterior:

```sh
npm test
npm run check
```

Los tests usan un doble de la API para comprobar cambios compartidos, permisos, preservación del personaje, proporciones, alternancias repetidas y secuencias rápidas. No sustituyen la prueba en Owlbear.

El único módulo remoto es el paquete oficial `@owlbear-rodeo/sdk`, fijado en `3.1.0` y servido por esm.sh. Se necesita acceso a ese CDN. Las imágenes siguen alojadas en Owlbear; la extensión no incluye cuentas, contraseñas ni servicios propios de almacenamiento.

## Comprobaciones manuales

- Verificar carga de fondo, panel y herramienta.
- Asignar dos imágenes de prueba a una ficha de personaje.
- Probar ↓/↑ sobre el tablero, selección y arrastre sin desplazamientos indeseados por las flechas.
- Verificar que conserva posición, tamaño y adjuntos.
- Con un segundo cliente, verificar que recibe la misma imagen sin instalar nada por separado.
- Comprobar recarga de escena, permisos de jugador y restauración.

## Documentación oficial

- https://docs.owlbear.rodeo/extensions/apis/tool/
- https://docs.owlbear.rodeo/extensions/apis/assets/
- https://docs.owlbear.rodeo/extensions/apis/scene/items/
- https://docs.owlbear.rodeo/extensions/reference/items/image/
- https://docs.owlbear.rodeo/extensions/tutorial-hello-world/install-your-extension/
- https://docs.owlbear.rodeo/docs/permissions/
