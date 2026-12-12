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

Publicado en GitHub Pages y habilitado en **The Mothy Pet**. Las pruebas automáticas del controlador y sintaxis pasan. Verificación en sala en curso. Las imágenes de los personajes se asignan desde la colección de Owlbear, no están incluidas en este repositorio.

## Instalar

1. Publica estos archivos estáticos en GitHub Pages u otro alojamiento HTTPS. No hay compilación ni dependencias de instalación.
2. En tu perfil de Owlbear, añade una extensión mediante la URL pública de `manifest.json`.
3. Habilítala en la configuración de la sala. Sala prevista: **The Mothy Pet**.

GitHub Pages: en Settings → Pages, elige Deploy from a branch → main → / (root). Si el repositorio se llama `owlbear-directional-tokens`, la URL prevista será `https://YitzhakB.github.io/owlbear-directional-tokens/manifest.json`. Esa URL solo funciona después de publicar.

## Configurar una ficha

1. Sube tus fichas PNG transparentes a la colección de imágenes de Owlbear.
2. Coloca el personaje en la escena, ajusta su tamaño y selecciónalo.
3. Pulsa la ficha y elige **Configurar Vistas VTT** en su menú. Asigna Frente y Espalda desde el selector de Owlbear. Cada dirección usa una imagen individual. También puedes abrir el panel y pulsar **Usar ficha seleccionada**.
4. Pulsa **Activar flechas en el tablero**: se cerrará el panel. Pulsa sobre la ficha con la herramienta Vistas VTT para elegirla y darle el foco al tablero.
5. Con la herramienta Vistas VTT activa, pulsa ↓ o ↑. Puedes arrastrar para mover. Las teclas no se capturan globalmente al escribir en otros controles ni con otra herramienta activa.

Los perfiles son opcionales. Una dirección sin imagen no cambia la ficha. Para cambiar de personaje, selecciona otra ficha y vuelve a usarla en el panel. Los atajos del tablero actúan sobre las fichas seleccionadas; los botones del panel actúan sobre la ficha indicada en el panel.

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

## Prueba pendiente en Owlbear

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
