// Fuzz deterministico: extrato hostil nao quebra o inventario nem executa nada.
import { gerarRoteiro, inventariar, parseExtrato } from "../src/lib/auditor.js";
let semente = 20261231;
const rnd = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const pedacos = ["{", "}", '"lancamentos"', "Pix Automático", "assinatura", "<script>", "\u0000", "119,90", "2026-11-10;", "eval(", "R$ 1.234,56", "mensalidade", ":", ",", "[", "]", "fetch", "senha", "débito automático"];
for (let i = 0; i < 3000; i += 1) {
  const entrada = Array.from({ length: 1 + Math.floor(rnd() * 24) }, () => pedacos[Math.floor(rnd() * pedacos.length)]).join(" ");
  const lancamentos = parseExtrato(entrada);
  const inv = inventariar(lancamentos, { hoje: "2026-12-31" });
  if (!Array.isArray(inv.autorizacoes)) throw new Error(`saida invalida na iteracao ${i}`);
  if (!(inv.totalUltimoMes >= 0)) throw new Error(`total invalido: ${inv.totalUltimoMes}`);
  if (typeof gerarRoteiro(inv) !== "string") throw new Error("roteiro invalido");
}
console.log("fuzz: 3000 extratos hostis sem quebra");
