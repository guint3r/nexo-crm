# Melhorias da fase 2

## Como fizemos o levantamento

Pegamos a versão do Trabalho 1 (primeiro commit) e fizemos duas coisas:

1. **Leitura do código:** os 3 arquivos (`index.html`, `styles.css`, `script.js`), procurando dado do usuário indo direto pro HTML, validação faltando e funcionalidade pela metade.
2. **Teste no navegador:** com servidor local, tentamos quebrar o sistema: cadastro vazio, nome com HTML, sessão forjada no DevTools e Sair em telas diferentes.

Cada problema confirmado virou uma correção com commit próprio. As três últimas foram abertas antes como Issues no GitHub, com passo a passo, e os commits fecham essas Issues.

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

### 5. Sair na página inicial não atualizava o menu (bug fix, Issue #1)
- **Problema:** estando em `#/` (depois de recarregar a página), o Sair encerrava a sessão, mas o menu continuava mostrando "Painel / Sair".
- **Causa:** `navegar('#/')` não muda nada se o hash já é `#/`, então o `hashchange` não dispara e o `roteador()` não roda.
- **Correção:** se já está na home, o botão chama o `roteador()` direto.

### 6. Tema escuro (feature nova, Issue #2)
- **Problema:** o código lia o cookie `nexo_tema`, mas não tinha botão nem CSS. A feature estava pela metade.
- **Correção:** um botão lua/sol no menu salva a preferência no cookie por 1 ano. No CSS, os cards passaram a usar `var(--nx-card)` e o bloco `[data-tema="escuro"]` troca só as variáveis de cor. Também ligamos o tema escuro nativo do Bootstrap 5.3 (`data-bs-theme`), que cuida de inputs e tabelas.
- **Por quê:** completa um requisito que já estava no código (cookie de preferência) e é a parte "nova" da evolução.

### 7. Acessibilidade (melhoria, Issue #3)
- **Problema:** os labels de login e cadastro não tinham `for`, e o botão hambúrguer não tinha nome acessível.
- **Correção:** `for` em todos os labels e `aria-label="Abrir menu"` no botão.
- **Por quê:** com isso o leitor de tela anuncia o campo certo, e clicar no texto foca o input.

### 8. Navegador usando CSS velho do cache (bug fix)
- **Problema:** no teste do tema escuro, o navegador carregou o `styles.css` antigo do cache e o tema parecia quebrado.
- **Correção:** versionar os links no `index.html` (`styles.css?v=2` e `script.js?v=2`).
- **Por quê:** quem já tinha aberto o site também ficaria com a versão velha. A cada versão nova, sobe o número.

## Como testamos

Todas as correções foram testadas no navegador (Chrome, servidor local):
- O cadastro vazio é barrado com a mensagem certa
- O nome com HTML aparece como texto e nenhum script roda, nem no dashboard nem no admin
- O admin entra com `admin123`, que agora está em hash, e senha errada é barrada
- Uma conta antiga em Base64 entra e é convertida pro hash
- Ao excluir, cancelar mantém o usuário e confirmar remove
- Sair na home, depois de recarregar a página, volta o menu pro estado deslogado
- Os labels apontam pros campos certos (5 de 5) e o botão do menu tem `aria-label`
- O tema escuro alterna, troca o ícone, grava o cookie e fica legível a 360 px (login e painel admin)

## Divisão de tarefas

| Quem | O quê |
|------|-------|
| Gui | Levantamento, correções 1 a 8, README e esta documentação (com apoio de IA) |
| Gustavo Grobe e Igor Jesus | [preencher: o que cada um fez] |
| Todos | Revisão final e envio |

## Decisões e consenso da equipe

> **Preencher com as palavras de vocês.** É isso que o professor quer ver: o que cada um sugeriu, onde discordaram e como decidiram.

- Por que essas melhorias e não outras (ex.: por que não refazer o dashboard com dados reais)?
- Alguém discordou de alguma coisa? Como chegaram a um acordo?
- O que fica pra próxima fase?

## Uso de IA

Usamos o Claude Code (Claude Opus 5.5) como ferramenta: transcrever os áudios do professor, revisar o código, sugerir e aplicar correções e escrever documentação. A demanda e a escolha do que entrava foram da equipe. Os prompts e as respostas estão em [`prompts-ia.md`](prompts-ia.md), e os commits feitos com ajuda da IA levam a linha `Co-Authored-By: Claude`.
