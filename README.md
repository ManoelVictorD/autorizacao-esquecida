# Autorização Esquecida

Automação local que inventaria as autorizações recorrentes do extrato exportado, aponta valor subindo e teto não revisado e gera o roteiro de revisão no app do banco.

## A dor

O Pix Automático chegou a 11,98 milhões de pagamentos em novembro de 2026 (Banco Central via Alcance, dezembro de 2026). Autorização esquecida continua debitando sem teto revisado, embora o pagador possa definir valor máximo e cancelar no app.

## O que faz

- Cole ou abra o extrato exportado em CSV, JSON ou texto: tudo roda no aparelho, sem senha e sem rede.
- Agrupa Pix Automático, débito automático e assinaturas, marca valor que subiu e sugere teto.
- Gera roteiro passo a passo para ajustar o teto ou cancelar no app, com total do mês e do ano.
- CLI local com o mesmo núcleo para rodar na rotina mensal.

Demo: https://manoelvictord.github.io/autorizacao-esquecida/

## Como rodar

```bash
npm test
node bin/autorizacao-esquecida.mjs extrato.csv
```

- **Canary token (A49) plantado em 31/12/2026:** https://bacpqdghwz23u7qoym26ur78s.canarytokens.com/

Licença MIT. Autor: Manoel Victor Duarte.
