import OBR from "./sdk.js";
import { ID, TOOL, MODE, TARGET, keys, labels, directionForKey, makeController, canEdit, getAccess } from "./core.js?v=0.2.1";
const change = makeController(OBR);
const icons = { front: "↓", back: "↑" };
const show = direction => change(direction).then(() => OBR.action.setBadgeText(icons[direction])).catch(notify);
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
      // Keep Owlbear's native pan, item drag and transformer behavior.
      preventDrag: { activeTools: [TOOL] },
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Dirección de la ficha", filter: { activeTools: [TOOL] } }],
      onActivate: () => { OBR.action.setBadgeText("↕").catch(notify); },
      onDeactivate: () => { OBR.action.setBadgeText(undefined).catch(notify); },
      onToolClick: (_context, event) => {
        if (event.target) {
          (async () => {
            if (!canEdit(event.target, await getAccess(OBR))) return;
            await OBR.player.setMetadata({ [TARGET]: event.target.id });
          })().catch(notify);
        }
        return true;
      },
      onKeyDown: (_context, event) => {
        const direction = directionForKey(event);
        if (direction) show(direction);
      }
    });
    await OBR.tool.create({
      id: TOOL,
      icons: [{ icon: new URL("./icon.svg", import.meta.url).href, label: "Vistas VTT · I / K" }],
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
    for (const [direction, key] of Object.entries(keys)) {
      await OBR.tool.createAction({
        id: `${ID}/view-${direction}`,
        shortcut: key,
        icons: [{ icon: new URL(`./${direction}.svg`, import.meta.url).href,
          label: `${labels[direction]} (${key})`, filter: { activeTools: [TOOL] } }],
        onClick: () => show(direction)
      });
    }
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

