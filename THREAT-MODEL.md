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

## Matriz de testes A65 (correção 2026-12-31)

Unidade e componente em `tests/auditor.test.js`, integração do extrato ao roteiro, contrato de entrada do parser, E2E e UI nos três tamanhos, acessibilidade com axe, regressão visual com baseline, performance com orçamento, SAST, DAST, SCA, segredos, fuzz do parser e mutação dirigida com break. Camada sem superfície entra como não aplicável nomeada; camada com superfície sem teste reprova na auditoria recorrente.
