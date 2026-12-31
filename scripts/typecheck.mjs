// Contrato de tipos do nucleo, executavel e sem dependencia.
import { EXTRATO_EXEMPLO, FONTE_CASO, gerarRoteiro, inventariar, parseExtrato } from "../src/lib/auditor.js";
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };
const ehTexto = (v) => typeof v === "string";
const ehNumero = (v) => typeof v === "number" && Number.isFinite(v);
ok(ehTexto(FONTE_CASO.fonte) && ehNumero(FONTE_CASO.pagamentosNovembro2026), "FONTE_CASO com tipos declarados");
const casos = [EXTRATO_EXEMPLO, "", "{json quebrado", JSON.stringify([{ data: "2026-11-10", descricao: "Assinatura X", valor: 10 }]), "lixo sem valor"];
for (const [indice, entrada] of casos.entries()) {
  const lancamentos = parseExtrato(entrada);
  ok(Array.isArray(lancamentos) && lancamentos.every((l) => ehTexto(l.data) && ehTexto(l.descricao) && ehNumero(l.valor)), `caso ${indice}: lancamentos tipados`);
  const inv = inventariar(lancamentos, { hoje: "2026-12-31" });
  ok(Array.isArray(inv.autorizacoes) && ehNumero(inv.totalUltimoMes) && ehNumero(inv.totalAno), `caso ${indice}: inventario tipado`);
  ok(inv.autorizacoes.every((a) => ehTexto(a.nome) && ehNumero(a.tetoSugerido) && ehTexto(a.risco)), `caso ${indice}: autorizacoes tipadas`);
  ok(ehTexto(gerarRoteiro(inv)) && gerarRoteiro(inv).length > 0, `caso ${indice}: roteiro textual`);
}
console.log(falhas ? `typecheck: ${falhas} falha(s) de contrato` : "typecheck: contrato de tipos do nucleo verde");
process.exit(falhas ? 1 : 0);
