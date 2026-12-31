import assert from "node:assert/strict";
import test from "node:test";
import { parseExtrato, inventariar, gerarRoteiro, EXTRATO_EXEMPLO, FONTE_CASO } from "../src/lib/auditor.js";

test("exemplo inventaria duas autorizacoes e marca valor subindo", () => {
  const inventario = inventariar(parseExtrato(EXTRATO_EXEMPLO));
  assert.equal(inventario.autorizacoes.length, 2);
  const academia = inventario.autorizacoes.find((a) => a.nome.includes("Academia"));
  assert.equal(academia.subiu, true);
  assert.equal(academia.risco, "alto");
  assert.ok(academia.tetoSugerido >= 139.9);
});
test("compra avulsa nao vira autorizacao", () => {
  const inventario = inventariar(parseExtrato("2026-11-20;Mercado;212,40"));
  assert.equal(inventario.autorizacoes.length, 0);
});
test("json e texto livre tambem entram", () => {
  const json = JSON.stringify([{ data: "2026-11-01", descricao: "Pix Automático Clube", valor: 50 }]);
  assert.equal(inventariar(parseExtrato(json)).autorizacoes.length, 1);
  const texto = "10/11/2026 Pix Automático Clube 50,00";
  assert.equal(parseExtrato(texto).length, 1);
});
test("roteiro manda revisar teto e cancelar no app", () => {
  const roteiro = gerarRoteiro(inventariar(parseExtrato(EXTRATO_EXEMPLO)));
  assert.match(roteiro, /teto/);
  assert.match(roteiro, /cancele a autorização/);
  assert.equal(FONTE_CASO.pagamentosNovembro2026, 11980000);
});
