# Melhorias da fase 2

## Como fizemos o levantamento

Pegamos a versão do Trabalho 1 (primeiro commit) e fizemos duas coisas:

1. **Leitura do código:** os 3 arquivos (`index.html`, `styles.css`, `script.js`), procurando dado do usuário indo direto pro HTML, validação faltando e funcionalidade pela metade.
2. **Teste no navegador:** com servidor local, tentamos quebrar o sistema: cadastro vazio, nome com HTML, sessão forjada no DevTools e Sair em telas diferentes.

Cada problema confirmado virou uma correção com commit próprio (Gui) ou uma Issue no GitHub (resto da equipe).

## Correções e melhorias

### 1. Cadastro aceitava tudo vazio (bug fix)
- **Problema:** dava pra criar conta com nome, e-mail e senha em branco, e o sistema já entrava logado.
- **Causa:** o `<form>` tem `novalidate` (pra mostrar os erros no toast), mas o JS não validava nada.
- **Correção:** o cadastro confere se o nome tem 3 ou mais letras, se o e-mail tem formato válido e se a senha tem 6 ou mais caracteres. O login exige os dois campos.
- **Por quê:** é a regra mais básica de cadastro, e o enunciado já pedia `minlength="6"`, que não estava valendo.

### 2. XSS: nome com HTML virava código (bug fix)
- **Problema:** um nome cadastrado como `<img src=x onerror="...">` rodava script no dashboard e no painel do admin.
- **Causa:** os templates usavam `${u.nome}` direto dentro do `.html()` do jQuery.
- **Correção:** criamos a função `esc()`, que troca `< > & " '` por entidades HTML, e a aplicamos em nome, e-mail, perfil, id, no cookie de e-mail lembrado e no perfil mostrado no menu.
- **Por quê:** num sistema com backend esse erro vira XSS armazenado. Um usuário mal-intencionado rouba a sessão do admin só cadastrando um nome.

### 3. Excluir usuário sem confirmação (melhoria)
- **Problema:** a lixeira do painel admin apagava na hora, sem volta.
- **Correção:** um `confirm()` com o nome do usuário antes de excluir.
- **Por quê:** ação destrutiva pede confirmação, principalmente no celular, onde é fácil tocar sem querer.

### 4. Senha salva em Base64 (melhoria)
- **Problema:** a senha ficava no localStorage em Base64. Qualquer um vê a senha original com `atob()`.
- **Correção:** a senha agora é salva como hash SHA-256 (`crypto.subtle.digest`). As contas antigas em Base64 continuam entrando e são convertidas pro hash no primeiro login certo.
- **Por quê:** hash é de mão única. Dá pra comparar, mas não dá pra voltar pra senha. Sem backend isso não deixa o sistema seguro (ver limitações no README), mas tira a senha do usuário de exposição.

### 5 a 7. Tarefas do resto da equipe
Estão nas Issues [#1](../../../issues/1) (bug do Sair), [#2](../../../issues/2) (tema escuro) e [#3](../../../issues/3) (acessibilidade), com causa, passo a passo e critério de pronto. Os commits fecham as Issues.

## Como testamos

Todas as correções foram testadas no navegador (Chrome, servidor local):
- O cadastro vazio é barrado com a mensagem certa
- O nome com HTML aparece como texto e nenhum script roda, nem no dashboard nem no admin
- O admin entra com `admin123`, que agora está em hash, e senha errada é barrada
- Uma conta antiga em Base64 entra e é convertida pro hash
- Ao excluir, cancelar mantém o usuário e confirmar remove

## Divisão de tarefas

| Quem | O quê |
|------|-------|
| Gui | Levantamento inicial, correções 1 a 4, README e esta documentação |
| Gustavo Grobe, Igor Jesus, João Vitor | Issues #1, #2 e #3 (cada um commita a sua parte) |
| Todos | Revisão final e envio |

## Decisões e consenso da equipe

> **Preencher com as palavras de vocês.** É isso que o professor quer ver: o que cada um sugeriu, onde discordaram e como decidiram.

- Por que essas melhorias e não outras (ex.: por que não refazer o dashboard com dados reais)?
- Alguém discordou de alguma coisa? Como chegaram a um acordo?
- O que fica pra próxima fase?

## Uso de IA

Usamos o Claude Code (Claude Opus 5.5) como ferramenta: transcrever os áudios do professor, revisar o código, sugerir e aplicar correções e escrever documentação. A demanda e a escolha do que entrava foram da equipe. Os prompts e as respostas estão em [`prompts-ia.md`](prompts-ia.md), e os commits feitos com ajuda da IA levam a linha `Co-Authored-By: Claude`.
