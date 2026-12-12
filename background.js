import OBR from "./sdk.js";
import { ID, TOOL, MODE, TARGET, directions, makeController, canEdit, getAccess } from "./core.js?v=0.1.6";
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
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Dirección de la ficha", filter: { activeTools: [TOOL] } }],
      preventDrag: {},
      onActivate: () => { OBR.action.setBadgeText("↕").catch(notify); },
      onDeactivate: () => { OBR.action.setBadgeText(undefined).catch(notify); },
      onToolClick: (_context, event) => {
        if (event.target) {
          (async () => {
            if (!canEdit(event.target, await getAccess(OBR))) return;
            await OBR.player.setMetadata({ [TARGET]: event.target.id });
          })().catch(notify);
        }
        return false;
      },
      onKeyDown: (_context, event) => {
        const direction = directions[event.code] || directions[event.key] ||
          ({ Down: "front", Up: "back", Left: "left", Right: "right" })[event.key];
        if (direction && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
          change(direction).then(() => OBR.action.setBadgeText(
            ({ front: "↓", back: "↑", left: "←", right: "→" })[direction]
          )).catch(notify);
        }
      }
    });
    await OBR.tool.create({
      id: TOOL,
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Vistas VTT · flechas" }],
      defaultMode: MODE,
      onClick: async () => {
        await OBR.tool.activateTool(TOOL);
        await OBR.tool.activateMode(TOOL, MODE);
        return false;
      }
    });
    OBR.tool.onToolChange(toolId => {
      if (toolId === TOOL) OBR.tool.activateMode(TOOL, MODE).catch(notify);
    });
    await OBR.contextMenu.create({
      id: `${ID}/configure`,
      icons: [{
        icon: new URL("./icon.svg", import.meta.url).href,
        label: "Configurar Vistas VTT",
        filter: { every: [{ key: "type", value: "IMAGE" }, { key: "layer", value: "CHARACTER" }] }
      }],
      onClick: context => {
        (async () => {
          if (context.items.length !== 1) throw new Error("Selecciona una sola ficha para configurar sus vistas.");
          const item = context.items[0];
          if (!canEdit(item, await getAccess(OBR))) throw new Error("No tienes permiso para editar esa ficha.");
          await OBR.player.setMetadata({ [TARGET]: item.id });
          await OBR.player.deselect();
          await OBR.action.open();
        })().catch(notify);
      }
    });
  } catch (error) { notify(error); }
});
