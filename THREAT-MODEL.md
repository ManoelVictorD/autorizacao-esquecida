# Modelo de ameaças: Autorização Esquecida

## Ativos
O extrato financeiro da pessoa e a confiança de que nada é cancelado sem o toque dela.

## Ameaças e controles
- **Vazamento do extrato:** processamento local, sem rede, sem armazenamento, CSP fechada.
- **XSS pelo nome do recebedor:** texto sempre escapado, sem innerHTML com dado do extrato.
- **Cancelamento indevido:** a automação só gera roteiro; cancelar é ato manual no app do banco.
- **Falso positivo:** compra avulsa não vira autorização; repetição e declaração recorrente são o critério declarado.
- **Baseline A57 a A64:** entrada validada, saída codificada, segredo fora do código, dependência auditada, log sem dado pessoal, erro sem vazamento, limite de tamanho, recuperação documentada.
- **Canário:** URL abaixo nunca acessada pelo projeto.

- **Canary token (A49) plantado em 31/12/2026:** https://bacpqdghwz23u7qoym26ur78s.canarytokens.com/
