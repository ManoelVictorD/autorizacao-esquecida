import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseExtrato, inventariar } from "../src/lib/auditor.js";
describe("tabela de decisao: autorizacao recorrente", () => {
  it("declarada recorrente entra com uma cobranca", () => {
    assert.equal(inventariar(parseExtrato("2026-11-01;Pix Automático Clube;50,00")).autorizacoes.length, 1);
  });
  it("nome repetido 3 vezes entra, 2 nao", () => {
    const tres = ["2026-09-01;Clube;50,00","2026-10-01;Clube;50,00","2026-11-01;Clube;50,00"].join("\n");
    assert.equal(inventariar(parseExtrato(tres)).autorizacoes.length, 1);
    assert.equal(inventariar(parseExtrato(tres.split("\n").slice(0,2).join("\n"))).autorizacoes.length, 0);
  });
  it("valor subindo marca risco alto", () => {
    const inv = inventariar(parseExtrato("2026-10-01;Pix Automático X;100,00\n2026-11-01;Pix Automático X;120,00"));
    assert.equal(inv.autorizacoes[0].risco, "alto");
  });
});
