import OBR from "./sdk.js";
import { DATA, TOOL, MODE, TARGET, directions, labels, snapshot, validView, clone, canEdit, getAccess, makeController, isToken } from "./core.js?v=0.1.7";
const $ = id => document.getElementById(id);
const change = makeController(OBR);
let selected = [], boundId = null, busy = false;
const status = text => { $("status").textContent = text; };
status("Esperando conexión con la sala…");
async function refreshKeyboard() {
  const [tool, mode] = await Promise.all([OBR.tool.getActiveTool(), OBR.tool.getActiveToolMode()]);
  $("keyboard-status").textContent = tool !== TOOL ? "Activa Vistas VTT para usar las flechas." :
    mode === MODE ? "Herramienta de dirección activa." : "Herramienta activa; esperando el modo de dirección.";
}
async function run(operation) {
  if (busy) return;
  busy = true;
  try { await operation(); }
  catch (error) { status(error.message || "No se pudo completar la operación."); }
  finally { busy = false; }
}
async function current() {
  if (!(await OBR.scene.isReady())) throw new Error("Abre una escena en la sala.");
  if (!boundId) throw new Error("Selecciona una ficha y pulsa Usar ficha seleccionada.");
  const [item] = await OBR.scene.items.getItems([boundId]);
  if (!item || !canEdit(item, await getAccess(OBR))) throw new Error("Esta ficha ya no está disponible o no tienes permiso para editarla.");
  return item;
}
async function render() {
  if (!boundId) { $("editor").hidden = true; return; }
  const item = await current();
  $("token-name").textContent = item.name || "Personaje sin nombre";
  $("editor").hidden = false;
  $("views").replaceChildren();
  for (const [direction, label] of Object.entries(labels)) {
    const view = item.metadata[DATA]?.views?.[direction];
    const card = document.createElement("div"); card.className = "view";
    const title = document.createElement("strong"); title.textContent = label;
    const preview = document.createElement("div"); preview.className = "preview";
    if (validView(view)) {
      const img = document.createElement("img"); img.src = view.image.url; img.alt = label; preview.append(img);
    } else { const text = document.createElement("span"); text.textContent = "Sin asignar"; preview.append(text); }
    const choose = document.createElement("button"); choose.textContent = view ? "Cambiar imagen" : "Asignar imagen";
    choose.addEventListener("click", () => run(() => assign(direction)));
    card.append(title, preview, choose); $("views").append(card);
  }
  for (const button of document.querySelectorAll("[data-dir]")) {
    button.disabled = !validView(item.metadata[DATA]?.views?.[button.dataset.dir]);
  }
}
async function assign(direction) {
  // Capture the destination before opening the picker; selection can change while it is open.
  const targetId = (await current()).id;
  const [asset] = await OBR.assets.downloadImages(false, undefined, "CHARACTER");
  if (!asset) return;
  if (!validView(asset)) throw new Error("Elige una imagen válida de tu colección.");
  const [latest] = await OBR.scene.items.getItems([targetId]);
  if (!latest || !canEdit(latest, await getAccess(OBR))) throw new Error("Ya no puedes editar esa ficha.");
  await OBR.scene.items.updateItems([targetId], drafts => {
    const draft = drafts[0];
    const data = draft.metadata[DATA] ?? { version: 1, original: snapshot(draft), views: {} };
    data.views[direction] = snapshot(asset);
    // Let reassigned artwork apply on the next direction press.
    if (data.direction === direction) delete data.direction;
    draft.metadata[DATA] = data;
  });
  status(`${labels[direction]} asignada. Puedes probarla con el botón de dirección.`);
  await render();
}
async function updateSelection(selection) {
  selected = selection ?? [];
  $("bind").disabled = false;
}
$("bind").addEventListener("click", () => run(async () => {
  selected = await OBR.player.getSelection() ?? [];
  if (selected.length !== 1) {
    const target = (await OBR.player.getMetadata())[TARGET];
    if (typeof target === "string") selected = [target];
  }
  if (selected.length !== 1) throw new Error("Pulsa una ficha y usa Configurar Vistas VTT en su menú.");
  const [item] = await OBR.scene.items.getItems(selected);
  if (!isToken(item)) throw new Error("Selecciona una imagen en la capa Personaje.");
  if (!canEdit(item, await getAccess(OBR))) throw new Error("No tienes permiso para editar esta ficha.");
  boundId = item.id;
  await OBR.player.setMetadata({ [TARGET]: item.id });
  await render(); status("Asigna al menos las vistas Frente y Espalda.");
}));
$("activate").addEventListener("click", () => run(async () => {
  const item = await current();
  await OBR.player.setMetadata({ [TARGET]: item.id });
  await OBR.player.deselect();
  await OBR.tool.activateTool(TOOL);
  await OBR.tool.activateMode(TOOL, MODE);
  status("Pulsa otra ficha en el tablero y vuelve a abrir Vistas VTT.");
  await OBR.action.close();
}));
document.querySelectorAll("[data-dir]").forEach(button => button.addEventListener("click", () => run(async () => {
  await current(); await change(button.dataset.dir, [boundId]); status(`Vista: ${labels[button.dataset.dir]}`);
})));
$("panel-keyboard").addEventListener("click", () => run(async () => {
  await current();
  $("keyboard-pad").focus();
  $("keyboard-status").textContent = "Teclado de este panel activo.";
  status("Listo: ↑ espalda · ↓ frente. Mantén el foco en este panel.");
}));
document.addEventListener("keydown", event => {
  const direction = directions[event.code] || directions[event.key];
  if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest?.("input, textarea, select, [contenteditable=true]")) return;
  event.preventDefault();
  if (event.repeat || busy || !boundId) return;
  change(direction, [boundId]).then(() => status(`Vista: ${labels[direction]}`))
    .catch(error => status(error.message));
});
$("restore").addEventListener("click", () => run(async () => {
  const item = await current();
  if (!item.metadata[DATA]) return;
  await OBR.scene.items.updateItems([item.id], drafts => {
    const draft = drafts[0], original = draft.metadata[DATA]?.original;
    if (original) { draft.image = clone(original.image); draft.grid = clone(original.grid); draft.scale = clone(original.scale); }
    delete draft.metadata[DATA];
  });
  status("Imagen original restaurada. Puedes asignar vistas nuevas."); await render();
}));
OBR.onReady(() => run(async () => {
  await refreshKeyboard();
  OBR.tool.onToolChange(() => { refreshKeyboard().catch(() => {}); });
  OBR.tool.onToolModeChange(() => { refreshKeyboard().catch(() => {}); });
  await updateSelection(await OBR.player.getSelection());
  OBR.player.onChange(player => {
    updateSelection(player.selection);
    const target = player.metadata?.[TARGET];
    if (typeof target === "string" && target !== boundId) {
      boundId = target;
      render().catch(error => { boundId = null; $("editor").hidden = true; status(error.message); });
    }
  });
  OBR.scene.onReadyChange(ready => {
    boundId = null; $("editor").hidden = true;
    status(ready ? "Selecciona una ficha para configurar sus vistas." : "Abre una escena en la sala.");
  });
  OBR.scene.items.onChange(items => {
    if (boundId && !items.some(item => item.id === boundId)) { boundId = null; $("editor").hidden = true; status("La ficha ya no está en esta escena."); }
  });
  if (await OBR.scene.isReady()) {
    const target = (await OBR.player.getMetadata())[TARGET];
    if (typeof target === "string") { boundId = target; await render(); }
    status(boundId ? "Asigna las vistas de tu ficha." : "Pulsa una ficha y usa Configurar Vistas VTT en su menú.");
  } else { status("Abre una escena en la sala."); }
}));
