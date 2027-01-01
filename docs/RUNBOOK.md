# Roteiro de operação: Autorização Esquecida

Este documento serve para quem mantém a ferramenta que lê o extrato
exportado e aponta autorização recorrente esquecida. Nada aqui pede
senha de banco: o extrato entra colado ou por arquivo, e o roteiro de
revisão é executado pela pessoa dentro do aplicativo do banco dela.

## Publicar e conferir a página

A vitrine é estática e sai pelo Pages. Antes de subir, `npm test` e
`npm run gate-visual` precisam passar, e o exemplo pronto da página
tem que continuar achando as duas autorizações do extrato de exemplo.
Se o exemplo mudar, a mudança é de regra e exige teste novo junto,
nunca ajuste silencioso do esperado.

## Saúde do serviço

O monitoramento horário confirma a página no ar e o security.txt
respondendo. Saúde de conteúdo é outra coisa: a fonte sobre Pix
Automático tem validade declarada e o gate de frescor reprova quando
vence, porque número velho de autorização vira conselho errado.

## Extrato que não é lido

Quando alguém relata que nada foi achado, o diagnóstico começa pelo
formato: separador, data e valor precisam seguir o desenho aceito por
`src/lib/auditor.js`. Compra avulsa não vira autorização, e valor que
subiu marca risco alto; se o relato mostrar autorização real fora da
lista, o caso vira teste em `tests/auditor.test.js` antes da correção.
Nenhum extrato de usuário é guardado para depurar: pede-se um trecho
mascarado, sem nome e sem conta.

## Reverter uma regra ruim

Rollback aqui é voltar o commit da regra e republicar, conferindo o
exemplo pronto em seguida. Como não há servidor nem dado guardado,
não existe migração para desfazer; o risco é só a página voltar a
aconselhar errado, por isso a reversão sai no mesmo dia do relato.

## Escalação e contato

Relato com dado bancário vai pelo canal privado de segurança do
repositório, nunca por issue pública. O mantenedor responde com o
trecho mascarado pedido, o teste que reproduz e a data da correção;
quem relatou confere no aplicativo do banco se a autorização foi
revista, porque a ferramenta aponta e quem cancela é a pessoa.
