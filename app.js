import OBR from "./sdk.js";
import { DATA, TOOL, MODE, TARGET, keys, labels, directionForKey, snapshot, validView, clone, canEdit, getAccess, makeController, isToken } from "./core.js?v=0.2.1";
const $ = id => document.getElementById(id);
const change = makeController(OBR);
let boundId = null, busy = false;
const status = text => { $("status").textContent = text; };
async function run(operation) {
  if (busy) return;
  busy = true;
  try { await operation(); }
  catch (error) { status(error.message || "No se pudo completar la operación."); }
  finally { busy = false; }
}
function clearTarget(message = "Elige una ficha en su menú → Configurar Vistas VTT.") {
  boundId = null; $("editor").hidden = true; $("token-name").textContent = "Elige una ficha"; status(message);
}
async function current() {
  if (!(await OBR.scene.isReady())) throw new Error("Abre una escena.");
  if (!boundId) throw new Error("Selecciona una ficha primero.");
  const [item] = await OBR.scene.items.getItems([boundId]);
  if (!item || !canEdit(item, await getAccess(OBR))) throw new Error("La ficha no está disponible o no puedes editarla.");
  return item;
}
async function render() {
  const item = await current();
  $("token-name").textContent = item.name || "Personaje";
  $("editor").hidden = false;
  $("views").replaceChildren();
  for (const [direction, label] of Object.entries(labels)) {
    const view = item.metadata[DATA]?.views?.[direction];
    const card = document.createElement("button"); card.className = "view";
    card.setAttribute("aria-label", `${validView(view) ? "Cambiar" : "Asignar"} imagen: ${label} (${keys[direction]})`);
    const preview = document.createElement("span"); preview.className = "thumb";
    if (validView(view)) {
      const img = document.createElement("img"); img.src = view.image.url; img.alt = ""; preview.append(img);
    } else {
      const empty = document.createElement("span"); empty.className = "empty"; empty.textContent = "+"; preview.append(empty);
    }
    const caption = document.createElement("span"); caption.className = "view-label";
    const title = document.createElement("span"); title.textContent = label;
    const key = document.createElement("kbd"); key.textContent = keys[direction]; caption.append(title, key);
    card.append(preview, caption);
    card.addEventListener("click", () => run(() => assign(direction)));
    $("views").append(card);
  }
  for (const button of document.querySelectorAll("[data-dir]")) button.disabled = !validView(item.metadata[DATA]?.views?.[button.dataset.dir]);
}
async function bind(id) {
  boundId = id;
  await render();
  const item = await current();
  status(validView(item.metadata[DATA]?.views?.front) && validView(item.metadata[DATA]?.views?.back) ? "" : "Pulsa + para asignar frente y espalda.");
}
async function assign(direction) {
  const targetId = (await current()).id;
  const [asset] = await OBR.assets.downloadImages(false, undefined, "CHARACTER");
  if (!asset) return;
  if (!validView(asset)) throw new Error("Elige una imagen válida.");
  const [latest] = await OBR.scene.items.getItems([targetId]);
  if (!latest || !canEdit(latest, await getAccess(OBR))) throw new Error("Ya no puedes editar esa ficha.");
  await OBR.scene.items.updateItems([targetId], drafts => {
    const draft = drafts[0];
    const data = draft.metadata[DATA] ?? { version: 1, original: snapshot(draft), views: {} };
    data.views[direction] = snapshot(asset);
    if (data.direction === direction) delete data.direction;
    draft.metadata[DATA] = data;
  });
  await render(); status(`${labels[direction]} asignada.`);
}
async function refreshKeyboard() {
  const tool = await OBR.tool.getActiveTool();
  $("keyboard-status").textContent = tool === TOOL ? "I / K activo en el tablero" : "";
}
$("bind").addEventListener("click", () => run(async () => {
  let ids = await OBR.player.getSelection() ?? [];
  if (ids.length !== 1) {
    const target = (await OBR.player.getMetadata())[TARGET];
    if (typeof target === "string") ids = [target];
  }
  if (ids.length !== 1) throw new Error("Pulsa una ficha → ⋯ → Configurar Vistas VTT.");
  const [item] = await OBR.scene.items.getItems(ids);
  if (!isToken(item) || !canEdit(item, await getAccess(OBR))) throw new Error("Selecciona una ficha de personaje que puedas editar.");
  await OBR.player.setMetadata({ [TARGET]: item.id }); await bind(item.id);
}));
$("activate").addEventListener("click", () => run(async () => {
  const item = await current();
  await OBR.player.setMetadata({ [TARGET]: item.id });
  await OBR.player.deselect();
  await OBR.tool.activateTool(TOOL); await OBR.tool.activateMode(TOOL, MODE);
  status("I espalda · K frente");
  await OBR.action.close();
}));
function show(direction) {
  if (!boundId || busy) return;
  change(direction, [boundId]).then(() => status(`${labels[direction]} · ${keys[direction]}`)).catch(error => status(error.message));
}
document.querySelectorAll("[data-dir]").forEach(button => button.addEventListener("click", () => show(button.dataset.dir)));
$("panel-keyboard").addEventListener("click", () => run(async () => {
  await current(); $("keyboard-pad").focus(); status("Teclado activo en este panel.");
}));
document.addEventListener("keydown", event => {
  const direction = directionForKey(event);
  if (!direction || event.target.closest?.("input, textarea, select, [contenteditable=true]")) return;
  event.preventDefault(); show(direction);
});
$("restore").addEventListener("click", () => run(async () => {
  const item = await current();
  if (!item.metadata[DATA]) return;
  await OBR.scene.items.updateItems([item.id], drafts => {
    const draft = drafts[0], original = draft.metadata[DATA]?.original;
    if (original) { draft.image = clone(original.image); draft.grid = clone(original.grid); draft.scale = clone(original.scale); }
    delete draft.metadata[DATA];
  });
  await render(); status("Imagen original restaurada.");
}));
OBR.onReady(() => run(async () => {
  new ResizeObserver(() => {
    OBR.action.setHeight(Math.min(540, Math.max(130, Math.ceil(document.querySelector("main").offsetHeight)))).catch(() => {});
  }).observe(document.querySelector("main"));
  OBR.tool.onToolChange(() => { refreshKeyboard().catch(() => {}); });
  await refreshKeyboard();
  OBR.player.onChange(player => {
    const target = player.metadata?.[TARGET];
    if (typeof target === "string" && target !== boundId) bind(target).catch(() => clearTarget());
  });
  OBR.scene.onReadyChange(() => clearTarget());
  OBR.scene.items.onChange(items => {
    if (boundId && !items.some(item => item.id === boundId)) clearTarget();
  });
  if (!(await OBR.scene.isReady())) { clearTarget("Abre una escena."); return; }
  const target = (await OBR.player.getMetadata())[TARGET];
  if (typeof target === "string") { try { await bind(target); } catch { clearTarget(); } }
  else clearTarget();
}));

