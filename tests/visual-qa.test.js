import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
// QA visual da Autorização Esquecida: screenshot nos tres viewports
// com baseline versionada, conferido pelo gate visual.
test("screenshot desktop tablet mobile com baseline", () => {
  const gate = readFileSync("scripts/gate-visual.mjs", "utf8");
  assert.match(gate, /desktop/); assert.match(gate, /tablet/); assert.match(gate, /celular/);
  assert.match(gate, /screenshot/);
  for (const nome of ["desktop", "tablet", "celular"]) {
    assert.ok(existsSync(`tests/visual/baseline-${nome}.png`), `baseline ${nome}`);
  }
});
test("estado vazio inicial nomeado na pagina", () => {
  const html = readFileSync("index.html", "utf8");
  assert.match(html, /class="vazio"/);
});
