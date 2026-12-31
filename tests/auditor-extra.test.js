import assert from "node:assert/strict";
import test from "node:test";
import { EXTRATO_EXEMPLO, gerarRoteiro, inventariar, parseExtrato } from "../src/lib/auditor.js";

test("parse em JSON, texto livre e lixo", () => {
  assert.equal(parseExtrato(JSON.stringify([{ data: "2026-11-10", descricao: "Assinatura X", valor: "10,50" }]))[0].valor, 10.5);
  assert.equal(parseExtrato(JSON.stringify({ lancamentos: [{ date: "2026-11-10", description: "Assinatura Y", amount: -20 }] }))[0].valor, 20);
  assert.equal(parseExtrato(JSON.stringify([{ descricao: "sem valor" }])).length, 0);
  assert.equal(parseExtrato("{quebrado").length, 0);
  assert.equal(parseExtrato("10/11/2026 Assinatura Z 30,00")[0].valor, 30);
  assert.equal(parseExtrato("linha sem valor").length, 0);
  assert.equal(parseExtrato(null).length, 0);
  assert.equal(parseExtrato("2026-11-10;Pix Automático A;R$ 1.234,56")[0].valor, 1234.56);
});

test("inventario: repetido sem rotulo, risco medio e teto", () => {
  const repetido = Array.from({ length: 6 }, (_, i) => ({
    data: `2026-0${i + 1}-10`, descricao: "Clube Exemplo", valor: 50,
  }));
  const inv = inventariar(repetido, { hoje: "2026-12-31" });
  assert.equal(inv.autorizacoes.length, 1);
  assert.equal(inv.autorizacoes[0].risco, "medio");
  assert.equal(inv.autorizacoes[0].tetoSugerido, 56);
  const uma = inventariar([{ data: "2026-11-10", descricao: "Assinatura Solta", valor: 10 }]);
  assert.equal(uma.autorizacoes[0].risco, "baixo");
  assert.match(gerarRoteiro(uma), /data não informada|2026-11-10/);
  const semData = inventariar([{ data: "", descricao: "Assinatura Sem Data", valor: 10 }]);
  assert.match(gerarRoteiro(semData), /data não informada/);
  assert.equal(inventariar(parseExtrato(EXTRATO_EXEMPLO), { somenteRecorrentes: false }).autorizacoes.length >= 2, true);
});
