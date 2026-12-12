import OBR from "./sdk.js";
import { TOOL, MODE, directions, makeController } from "./core.js";
const change = makeController(OBR);
let lastNotice = 0;
const notify = error => {
  if (Date.now() - lastNotice > 1800) {
    lastNotice = Date.now();
    OBR.notification.show(error.message || "No se pudo cambiar la vista.", "ERROR");
  }
};
OBR.onReady(async () => {
  try {
    await OBR.tool.createMode({
      id: MODE,
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Dirección de la ficha" }],
      preventDrag: {},
      onToolClick: () => true,
      onKeyDown: (_context, event) => {
        const direction = directions[event.code];
        if (direction && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
          change(direction).catch(notify);
        }
      }
    });
    await OBR.tool.create({
      id: TOOL,
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Vistas VTT · flechas" }],
      defaultMode: MODE
    });
  } catch (error) { notify(error); }
});
