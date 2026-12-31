import { parseExtrato, inventariar, gerarRoteiro, EXTRATO_EXEMPLO } from "./lib/auditor.js";
const $ = (id) => document.getElementById(id);
let roteiroAtual = "";
function el(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto != null) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}
function analisar() {
  const bruto = $("entrada").value;
  const caixa = $("resultado"); caixa.replaceChildren();
  if (!bruto.trim()) { $("estado").textContent = "Cole o extrato ou carregue o exemplo."; return; }
  const lancamentos = parseExtrato(bruto);
  const inventario = inventariar(lancamentos);
  roteiroAtual = gerarRoteiro(inventario);
  caixa.append(el("p", `${inventario.lancamentosLidos} lançamento(s) lidos, ${inventario.autorizacoes.length} autorização(ões) recorrente(s). Total do último mês: R$ ${inventario.totalUltimoMes.toFixed(2)}.`));
  if (!inventario.autorizacoes.length) {
    caixa.append(el("p", "Nenhuma autorização recorrente encontrada. Exporte pelo menos três meses para a repetição aparecer.", "vazio"));
  }
  const lista = el("ul", null, "autorizacoes");
  for (const a of inventario.autorizacoes) {
    const item = el("li", null, `risco-${a.risco}`);
    item.append(el("strong", a.nome));
    item.append(el("span", ` ${a.cobrancas} cobrança(s), última de R$ ${a.ultimoValor.toFixed(2)}${a.subiu ? ", valor subiu" : ""}, teto sugerido de R$ ${a.tetoSugerido.toFixed(2)}.`));
    lista.append(item);
  }
  caixa.append(lista);
  const pre = el("pre", roteiroAtual, "roteiro");
  caixa.append(el("h3", "Roteiro de revisão"), pre);
  $("estado").textContent = "Inventário pronto.";
}
$("analisar").addEventListener("click", analisar);
$("exemplo").addEventListener("click", () => { $("entrada").value = EXTRATO_EXEMPLO; analisar(); });
$("limpar").addEventListener("click", () => {
  $("entrada").value = ""; roteiroAtual = "";
  $("resultado").replaceChildren(el("p", "Limpo. Cole outro extrato quando quiser.", "vazio"));
  $("estado").textContent = "";
});
$("arquivo").addEventListener("change", async (ev) => {
  const arquivo = ev.target.files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 2_000_000) { $("estado").textContent = "Arquivo grande demais."; return; }
  $("entrada").value = await arquivo.text();
  analisar();
});
$("baixar").addEventListener("click", () => {
  if (!roteiroAtual) { $("estado").textContent = "Inventarie primeiro."; return; }
  const blob = new Blob([roteiroAtual], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "roteiro-autorizacoes.txt"; a.click(); URL.revokeObjectURL(a.href);
});
$("copiar").addEventListener("click", async () => {
  if (!roteiroAtual) { $("estado").textContent = "Inventarie primeiro."; return; }
  try { await navigator.clipboard.writeText(roteiroAtual); $("estado").textContent = "Roteiro copiado."; }
  catch { $("estado").textContent = "Não consegui copiar automaticamente."; }
});
