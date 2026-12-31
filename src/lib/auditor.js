// Autorizacao Esquecida: inventario local de autorizacoes recorrentes.
// Le extrato exportado (CSV, JSON ou texto) como TEXTO, no aparelho.
// Nunca pede senha, nunca acessa o banco, nunca cancela nada sozinho:
// aponta autorizacao sem teto, sem uso e com valor subindo e gera o
// roteiro para revisar no app. Pix Automatico chegou a 11,98 milhoes
// de pagamentos em novembro de 2026 (Banco Central via Alcance,
// dezembro de 2026); o pagador pode definir valor maximo e cancelar.
export const FONTE_CASO = {
  fonte: "Banco Central via Alcance",
  publicadoEm: "2026-12-20",
  pagamentosNovembro2026: 11980000,
  verificadoEm: "2026-12-31",
  validadeDias: 90,
  nota: "Pagador pode definir valor maximo por cobranca e cancelar a autorizacao no app do banco.",
};
const RECORRENTE = /pix autom[aá]tico|d[eé]bito autom[aá]tico|assinatura|mensalidade|recorrente/i;
function numero(valor) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : null;
  const limpo = String(valor ?? "").replace(/R\$/g, "").trim();
  if (!limpo) return null;
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  const n = Number(normalizado);
  return Number.isFinite(n) ? n : null;
}
export function parseExtrato(bruto) {
  const texto = String(bruto ?? "").slice(0, 2_000_000);
  const lancamentos = [];
  const aparado = texto.trim();
  if (aparado.startsWith("[") || aparado.startsWith("{")) {
    try {
      const dados = JSON.parse(aparado);
      const lista = Array.isArray(dados) ? dados : dados.lancamentos ?? [];
      for (const item of lista) {
        const valor = numero(item.valor ?? item.amount);
        if (valor == null) continue;
        lancamentos.push({ data: String(item.data ?? item.date ?? ""), descricao: String(item.descricao ?? item.description ?? ""), valor: Math.abs(valor) });
      }
      return lancamentos;
    } catch { /* cai para texto */ }
  }
  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim()) continue;
    const partes = linha.split(/[;\t]/).map((p) => p.trim());
    let data = ""; let descricao = ""; let valor = null;
    if (partes.length >= 3) {
      data = partes[0]; descricao = partes.slice(1, -1).join(" ");
      valor = numero(partes[partes.length - 1]);
    } else {
      const m = linha.match(/(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})?\s*(.+?)\s+(-?R?\$?\s*[\d.]+,\d{2})\s*$/);
      if (m) { data = m[1] ?? ""; descricao = m[2]; valor = numero(m[3]); }
    }
    if (valor == null || !descricao) continue;
    lancamentos.push({ data, descricao, valor: Math.abs(valor) });
  }
  return lancamentos;
}
function chave(descricao) {
  return descricao.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/pix automatico|debito automatico|assinatura|mensalidade|recorrente/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}
export function inventariar(lancamentos, opcoes = {}) {
  const hoje = opcoes.hoje ? new Date(opcoes.hoje) : new Date();
  const grupos = new Map();
  for (const l of lancamentos) {
    if (!RECORRENTE.test(l.descricao) && opcoes.somenteRecorrentes !== false) {
      // tambem entra quem repete o mesmo nome 3+ vezes
    }
    const k = chave(l.descricao) || l.descricao.toLowerCase();
    if (!grupos.has(k)) grupos.set(k, { nome: l.descricao, chave: k, cobrancas: [], recorrenteDeclarada: false });
    const g = grupos.get(k);
    g.cobrancas.push(l);
    if (RECORRENTE.test(l.descricao)) g.recorrenteDeclarada = true;
  }
  const autorizacoes = [];
  for (const g of grupos.values()) {
    if (!g.recorrenteDeclarada && g.cobrancas.length < 3) continue;
    const ordenadas = [...g.cobrancas].sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const valores = ordenadas.map((c) => c.valor);
    const ultima = ordenadas[ordenadas.length - 1];
    const primeira = ordenadas[0];
    const total = valores.reduce((s, v) => s + v, 0);
    const subiu = valores.length >= 2 && ultima.valor > primeira.valor * 1.05;
    const tetoSugerido = Math.ceil(Math.max(...valores) * 1.1);
    autorizacoes.push({
      nome: g.nome, cobrancas: ordenadas.length,
      primeiraData: primeira.data, ultimaData: ultima.data,
      ultimoValor: ultima.valor, maiorValor: Math.max(...valores),
      total, subiu, tetoSugerido,
      semTetoConhecido: true,
      risco: subiu ? "alto" : ordenadas.length >= 6 ? "medio" : "baixo",
    });
  }
  autorizacoes.sort((a, b) => b.total - a.total);
  const totalMes = autorizacoes.reduce((s, a) => s + a.ultimoValor, 0);
  return { autorizacoes, totalUltimoMes: totalMes, totalAno: totalMes * 12,
    lancamentosLidos: lancamentos.length, geradoEm: hoje.toISOString().slice(0, 10) };
}
export function gerarRoteiro(inventario) {
  const linhas = ["Roteiro de revisão das autorizações recorrentes", ""];
  if (!inventario.autorizacoes.length) {
    linhas.push("Nenhuma autorização recorrente encontrada no extrato. Confira se o período exportado cobre pelo menos três meses.");
    return linhas.join("\n");
  }
  for (const a of inventario.autorizacoes) {
    linhas.push(`- ${a.nome}: ${a.cobrancas} cobrança(s), última de R$ ${a.ultimoValor.toFixed(2)} em ${a.ultimaData || "data não informada"}${a.subiu ? ", VALOR SUBIU no período" : ""}.`);
    linhas.push(`  No app do banco: abra Pix Automático ou débitos automáticos, confira o teto e ajuste para no máximo R$ ${a.tetoSugerido.toFixed(2)} se for manter. Se não reconhece ou não usa, cancele a autorização.`);
  }
  linhas.push("", `Total do último mês nas autorizações: R$ ${inventario.totalUltimoMes.toFixed(2)} (R$ ${inventario.totalAno.toFixed(2)} por ano).`);
  linhas.push("Este roteiro não cancela nada sozinho: a decisão e o toque são seus, no app do seu banco.");
  return linhas.join("\n");
}
export const EXTRATO_EXEMPLO = [
  "2026-09-10;Pix Automático Academia Exemplo;119,90",
  "2026-10-10;Pix Automático Academia Exemplo;119,90",
  "2026-11-10;Pix Automático Academia Exemplo;139,90",
  "2026-09-15;Débito Automático Streaming Exemplo;34,90",
  "2026-10-15;Débito Automático Streaming Exemplo;34,90",
  "2026-11-15;Débito Automático Streaming Exemplo;34,90",
  "2026-11-20;Mercado do bairro;212,40",
].join("\n");
