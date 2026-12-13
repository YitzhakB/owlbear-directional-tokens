import test from "node:test";
import assert from "node:assert/strict";
import { DATA, TARGET, applyView, canEdit, clone, makeController, snapshot, directionForKey } from "./core.js";

function fixture() {
  const token = {
    id: "hornet", type: "IMAGE", layer: "CHARACTER", createdUserId: "player1",
    image: { url: "https://example.org/front.png", width: 100, height: 200, mime: "image/png" },
    grid: { dpi: 100, offset: { x: 40, y: 150 } }, scale: { x: -2, y: 2 },
    position: { x: 920, y: 510 }, rotation: 37, attachedTo: "mount1", text: { plainText: "Hornet" },
    metadata: { "other/hp": 58 }, visible: true, locked: false
  };
  token.metadata[DATA] = {
    version: 1, original: snapshot(token), views: {
      front: snapshot(token),
      back: { image: { url: "https://example.org/back.png", width: 400, height: 200, mime: "image/png" }, grid: { dpi: 200, offset: { x: 200, y: 100 } }, scale: { x: 1, y: 1 } }
    }
  };
  return token;
}
test("changing image preserves scene identity, position, rotation, attachments and other extension data", () => {
  const token = fixture(), before = clone(token);
  assert.equal(applyView(token, "back"), true);
  for (const key of ["id", "position", "rotation", "attachedTo", "text", "visible", "locked"]) assert.deepEqual(token[key], before[key]);
  assert.equal(token.metadata["other/hp"], 58);
  assert.equal(token.image.url, "https://example.org/back.png");
  assert.equal(token.scale.x, -1); assert.equal(token.scale.y, 1);
  assert.deepEqual(token.grid.offset, { x: 160, y: 150 });
  assert.deepEqual(token.metadata[DATA].original, before.metadata[DATA].original);
});
test("many front/back changes do not progressively shrink the token", () => {
  const token = fixture();
  for (let n = 0; n < 50; n++) { applyView(token, "back"); applyView(token, "front"); }
  assert.deepEqual(token.scale, { x: -2, y: 2 });
  assert.deepEqual(token.grid, token.metadata[DATA].original.grid);
});
test("unassigned views and repeated directions leave artwork untouched", () => {
  const token = fixture(), before = clone(token);
  assert.equal(applyView(token, "left"), false);
  assert.deepEqual(token, before);
  applyView(token, "back"); const back = clone(token);
  assert.equal(applyView(token, "back"), false); assert.deepEqual(token, back);
});
test("player ownership permissions are respected; GM can edit", () => {
  const token = fixture();
  const access = { role: "PLAYER", id: "player2", permissions: ["CHARACTER_UPDATE", "CHARACTER_OWNER_ONLY"] };
  assert.equal(canEdit(token, access), false);
  assert.equal(canEdit(token, { ...access, id: "player1" }), true);
  assert.equal(canEdit(token, { ...access, permissions: [] }), false);
  assert.equal(canEdit(token, { ...access, role: "GM", permissions: [] }), true);
  assert.equal(canEdit({ ...token, layer: "MAP" }, { ...access, role: "GM" }), false);
});
function mock(token) {
  const writes = [];
  return {
    writes, player: { getRole: async () => "PLAYER", getId: async () => "player1", getSelection: async () => [token.id], getMetadata: async () => ({}) },
    room: { getPermissions: async () => ["CHARACTER_UPDATE", "CHARACTER_OWNER_ONLY"] },
    scene: { isReady: async () => true, items: {
      getItems: async ids => ids.includes(token.id) ? [clone(token)] : [],
      updateItems: async (items, update) => { const drafts = [clone(token)]; update(drafts); Object.assign(token, drafts[0]); writes.push(token.image.url); }
    } }
  };
}
test("controller writes shared items and preserves rapid key order", async () => {
  const token = fixture(), obr = mock(token), change = makeController(obr);
  await Promise.all([change("back"), change("front"), change("back")]);
  assert.deepEqual(obr.writes, ["https://example.org/back.png", "https://example.org/front.png", "https://example.org/back.png"]);
});
test("an error does not stop future direction changes", async () => {
  const token = fixture(), obr = mock(token), change = makeController(obr);
  await assert.rejects(change("left")); await change("back"); assert.equal(obr.writes.length, 1);
  obr.scene.isReady = async () => false;
  await assert.rejects(change("front"), /escena/); assert.equal(obr.writes.length, 1);
});
test("controller does not write another player's token", async () => {
  const token = fixture(), obr = mock(token); obr.player.getId = async () => "player2";
  await assert.rejects(makeController(obr)("back")); assert.equal(obr.writes.length, 0);
});
test("remembered token works when opening the panel clears the selection", async () => {
  const token = fixture(), obr = mock(token);
  obr.player.getSelection = async () => [];
  obr.player.getMetadata = async () => ({ [TARGET]: token.id });
  await makeController(obr)("back");
  assert.equal(token.image.url, "https://example.org/back.png");
});
test("I and K choose views while other keys remain available to Owlbear", () => {
  for (const [code, expected] of Object.entries({KeyI:"back",KeyK:"front"})) {
    assert.equal(directionForKey({code}), expected);
  }
  assert.equal(directionForKey({key:"K"}), "front");
  for (const code of ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "KeyS", "KeyD", "KeyJ", "KeyL"]) assert.equal(directionForKey({code}), undefined);
  for (const modifier of ["ctrlKey", "altKey", "metaKey", "shiftKey", "repeat"]) assert.equal(directionForKey({code:"KeyI",[modifier]:true}), undefined);
});
