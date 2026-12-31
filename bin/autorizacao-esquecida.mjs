#!/usr/bin/env node
// CLI local: le extrato exportado de arquivo ou da entrada padrao.
// Nenhuma rede, nenhuma senha, nenhum cancelamento automatico.
import { readFileSync } from "node:fs";
import { parseExtrato, inventariar, gerarRoteiro } from "../src/lib/auditor.js";
const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(["Uso: autorizacao-esquecida [extrato.csv] [--json]",
    "Sem arquivo, le da entrada padrao. Aceita CSV, JSON e texto.",
    "Saida: 0 sem valor subindo, 1 com valor subindo, 3 erro de entrada."].join("\n"));
  process.exit(0);
}
const arquivo = args.find((a) => !a.startsWith("--"));
let bruto;
try { bruto = arquivo ? readFileSync(arquivo, "utf8") : readFileSync(0, "utf8"); }
catch { console.error("erro: nao consegui ler a entrada"); process.exit(3); }
const inventario = inventariar(parseExtrato(bruto));
if (args.includes("--json")) console.log(JSON.stringify(inventario, null, 2));
else console.log(gerarRoteiro(inventario));
process.exit(inventario.autorizacoes.some((a) => a.subiu) ? 1 : 0);
