// Mutacao dirigida: cada caso conhecido precisa do veredito esperado.
import { EXTRATO_EXEMPLO, gerarRoteiro, inventariar, parseExtrato } from "../src/lib/auditor.js";
const mutantes = [
  ["exemplo acha duas autorizacoes", () => inventariar(parseExtrato(EXTRATO_EXEMPLO)).autorizacoes.length === 2],
  ["valor que subiu marca risco alto", () => inventariar(parseExtrato(EXTRATO_EXEMPLO)).autorizacoes.some((a) => a.subiu && a.risco === "alto")],
  ["compra avulsa nao vira autorizacao", () => inventariar(parseExtrato("2026-11-20;Mercado do bairro;212,40")).autorizacoes.length === 0],
  ["roteiro manda revisar teto no app", () => gerarRoteiro(inventariar(parseExtrato(EXTRATO_EXEMPLO))).includes("teto")],
  ["extrato vazio gera roteiro honesto", () => gerarRoteiro(inventariar([])).includes("Nenhuma autorização")],
];
const thresholds = { break: 100 };
let mortos = 0;
for (const [nome, fn] of mutantes) { if (fn()) mortos += 1; else console.error(`VIVO: ${nome}`); }
const score = Math.round((mortos / mutantes.length) * 100);
console.log(`mutacao dirigida: ${mortos}/${mutantes.length} vereditos sensiveis a regra, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
