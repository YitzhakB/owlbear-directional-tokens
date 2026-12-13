export const ID = "com.yitzhakb.vistas-vtt";
export const DATA = `${ID}/views`;
export const TOOL = `${ID}/tool`;
export const MODE = `${ID}/mode`;
export const TARGET = `${ID}/target`;
export const directions = { KeyI: "back", KeyK: "front" };
export const keys = { front: "K", back: "I" };
export const labels = { front: "Frente", back: "Espalda" };
export function directionForKey(event) {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return undefined;
  return directions[event.code] || ({ i: "back", k: "front" })[event.key?.toLowerCase()];
}
export const clone = value => JSON.parse(JSON.stringify(value));
export function isToken(item) { return item?.type === "IMAGE" && item.layer === "CHARACTER"; }
export function snapshot(item) {
  return clone({ image: item.image, grid: item.grid, scale: item.scale });
}
export function validView(view) {
  return !!view?.image && /^https:\/\//.test(view.image.url) &&
    view.image.width > 0 && view.image.height > 0 &&
    Number.isFinite(view.grid?.dpi) && view.grid.dpi > 0;
}
export function canEdit(item, access) {
  return isToken(item) && (access.role === "GM" ||
    (access.permissions.includes("CHARACTER_UPDATE") &&
    (!access.permissions.includes("CHARACTER_OWNER_ONLY") || item.createdUserId === access.id)));
}
export async function getAccess(obr) {
  const [role, id, permissions] = await Promise.all([
    obr.player.getRole(), obr.player.getId(), obr.room.getPermissions()
  ]);
  return { role, id, permissions };
}
export function applyView(item, direction) {
  const data = item.metadata[DATA];
  const next = data?.views?.[direction];
  if (!validView(next) || data.direction === direction) return false;
  const base = data.original;
  if (!validView(base)) return false;
  // Fit each illustration inside the original footprint, preserving aspect ratio.
  const worldWidth = base.image.width / base.grid.dpi * Math.abs(base.scale.x);
  const worldHeight = base.image.height / base.grid.dpi * Math.abs(base.scale.y);
  const fit = Math.min(worldWidth / next.image.width, worldHeight / next.image.height);
  item.image = clone(next.image);
  item.grid = {
    dpi: next.grid.dpi,
    offset: {
      x: base.grid.offset.x / base.image.width * next.image.width,
      y: base.grid.offset.y / base.image.height * next.image.height
    }
  };
  item.scale = {
    x: fit * next.grid.dpi * Math.sign(base.scale.x || 1),
    y: fit * next.grid.dpi * Math.sign(base.scale.y || 1)
  };
  data.direction = direction;
  return true;
}
export function makeController(obr) {
  let queue = Promise.resolve();
  return function change(direction, explicitIds) {
    const operation = async () => {
      if (!(await obr.scene.isReady())) throw new Error("Abre una escena primero.");
      let ids = explicitIds;
      if (!ids) {
        const target = (await obr.player.getMetadata())[TARGET];
        if (typeof target === "string") ids = [target];
        else ids = await obr.player.getSelection() ?? [];
      }
      if (!ids.length) throw new Error("Selecciona una ficha en el tablero.");
      const access = await getAccess(obr);
      const items = await obr.scene.items.getItems(ids);
      const editable = items.filter(item => canEdit(item, access));
      const configured = editable.filter(item => validView(item.metadata[DATA]?.views?.[direction]));
      if (!configured.length) throw new Error("Asigna esta vista a una ficha que puedas editar.");
      await obr.scene.items.updateItems(configured, drafts => {
        for (const draft of drafts) applyView(draft, direction);
      });
    };
    // Keep quick direction changes in order; a failed operation does not poison the queue.
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  };
}
