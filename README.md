# Vistas VTT

Extensión de Owlbear Rodeo para cambiar la ilustración de una ficha sin reemplazar el personaje.

| Tecla | Vista |
| --- | --- |
| I | Espalda |
| K | Frente |

Las direccionales quedan disponibles para los controles normales de Owlbear. Los atajos I / K se registran con la herramienta Vistas VTT activa. No se procesan combinaciones con Ctrl, Alt, Cmd o Shift.

## Uso

1. Pulsa tu ficha → **⋯ → Configurar Vistas VTT**.
2. Pulsa las miniaturas para asignar **Frente** y **Espalda** desde tu colección de Owlbear.
3. Pulsa **Activar I / K en el tablero** y vuelve al tablero.
4. Pulsa **I/K**. Para cambiar de personaje, pulsa su ficha con la herramienta Vistas VTT o abre su menú de configuración.

También hay botones de dirección y una opción **Usar teclado en este panel**. **Opciones → Restaurar imagen original** retira la configuración de vistas de esa ficha. Con Vistas VTT activa puedes arrastrar el tablero para desplazarte y mover las fichas usando los controles normales de Owlbear.

El panel se ajusta a su contenido. Las vistas se guardan con la ficha en la escena. Los cambios se aplican a la misma ficha compartida: conserva su ID, posición, rotación, nombre, adjuntos y datos de otras extensiones. Respeta los permisos de edición y propiedad de personajes.

El GM habilita la extensión una vez por sala. Los demás ven los cambios sin instalar una extensión de navegador ni añadirla a su perfil.

## Instalación

Publicado en https://yitzhakb.github.io/owlbear-directional-tokens/

En el perfil de Owlbear añade la URL de `manifest.json` y habilita Vistas VTT en la sala. Está preparada para **The Mothy Pet**. No necesita compilación.

Las imágenes de los personajes se eligen desde Owlbear; no están incluidas en el repositorio. Ajusta el tamaño de la ficha antes de configurar sus vistas. Cada ilustración se encaja en el tamaño original preservando sus proporciones. Para cambiar ese tamaño después, restaura la imagen, ajusta la ficha y reasigna las vistas. Para alinear mejor ilustraciones distintas, prepara lienzos con márgenes transparentes similares.

## Desarrollo

Node 20 o posterior:

```sh
npm test
npm run check
```

Las pruebas verifican permisos, conservación del personaje, alternancias repetidas, secuencias rápidas y asignación de teclas sin capturar las direccionales. La prueba real en Owlbear debe comprobar los atajos con la herramienta activa y el panel cerrado, además de la sincronización entre clientes.

El paquete oficial `@owlbear-rodeo/sdk` está fijado a `3.1.0` y servido por esm.sh. Las imágenes siguen alojadas en Owlbear. La extensión no requiere contraseñas ni servidores propios de almacenamiento.

Documentación oficial: https://docs.owlbear.rodeo/extensions/apis/tool/ y https://docs.owlbear.rodeo/extensions/apis/scene/items/

