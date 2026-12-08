# Prompts usados com IA (fase 2)

**Ferramenta:** Claude Code (app desktop), modelo Claude Opus 5.5
**Data:** 08/12/2026
**Quem conduziu:** Guilherme da Silva Santos

Abaixo, cada demanda como foi escrita (texto original, com os erros de digitação) e um resumo da resposta da IA. A demanda e a escolha do que entrava foram nossas. A IA analisou, sugeriu e executou o que aprovamos.

---

## 1. Análise do projeto

**Demanda:**
> [anexo: zip do projeto nexo-crm] olhe eesse projeto aqui

**Resposta (resumo):** a IA leu os 3 arquivos e subiu o projeto num servidor local pra testar no navegador. Confirmou na prática:
- o cadastro aceita nome, e-mail e senha vazios e já loga
- um nome com HTML executa script no dashboard e no painel admin (XSS)
- dá pra virar admin forjando a sessão Base64 no DevTools
- o Sair, estando na página inicial, encerra a sessão mas não atualiza o menu

Lendo o código, apontou ainda: exclusão sem confirmação, senha em Base64, tema escuro pela metade, dashboard com números fixos e labels sem `for`.

## 2. Entender o feedback do professor

**Demanda:**
> [colei a mensagem do professor com o feedback da nota 1] vamos olhando o que ele quer

**Demanda (em seguida):**
> [anexo: 4 áudios do professor explicando a fase 2] manja de ver o que ele quer e fazer pra nos ?
> só n torre muito dos meus tokens semanais
> mas vc ta autorizado pra fazer algumas coisas :)

**Resposta (resumo):** a IA transcreveu os áudios localmente com Whisper e resumiu o que o professor pede:
1. evoluir o projeto com o olhar da equipe (coisa nova, melhoria ou correção)
2. IA como ferramenta, com os prompts registrados nesta pasta
3. commit a cada feature ou fix, feito por todos
4. documentar o porquê de cada mudança e como a equipe chegou a um acordo
5. envio pelo e-mail institucional com nomes, projeto, fase, disciplina e link da `main`

Depois cruzou isso com os problemas encontrados e propôs uma divisão de tarefas: as correções de segurança e validação com o Gui, e as outras três como tarefas pro resto da equipe.

## 3. Criar o repositório e aplicar as correções

**Demanda:**
> n mano, CRIA UMA publica lá, ou adicionamos pelo email do prof e da rapaziada
> pode gerar um novo dai n da nd

**Resposta (resumo):** a IA criou o repositório público `nexo-crm`. O primeiro commit é a versão do Trabalho 1, sem alterações. Depois fez uma correção por commit:
1. validação do cadastro e do login
2. escape de HTML contra XSS (função `esc()`)
3. confirmação antes de excluir usuário
4. senha em hash SHA-256, aceitando e convertendo as contas antigas em Base64

Cada correção foi testada no navegador antes do commit. As tarefas do resto da equipe viraram as Issues #1, #2 e #3, com passo a passo e critério de pronto. Por fim, escreveu o README, o `MELHORIAS.md` e este arquivo.

## 4. Identificação do trabalho

**Demanda:**
> Gustavo Grobe, Joao Vitor, Igor Jesus, Joao Vitor, Guilherme Silva Santos
> inclui o nome dos guri na descrição do repositorio
> trabalho academico (...professor, instituição)
> tira o joao vitor pfv

**Resposta (resumo):** a IA incluiu os nomes da equipe, a instituição e o professor na descrição do repositório e no README. A pedido, tirou o João Vitor da lista da equipe.

## 5. Fechar as tarefas restantes

**Demanda:**
> n tenho os usuario mano
> so altera e boas

**Resposta (resumo):** sem os usuários do GitHub do resto da equipe não dava pra dar acesso ao repositório. Então a IA fez ela mesma as três tarefas das Issues: o bug do Sair (#1), a acessibilidade (#3) e o tema escuro (#2), cada uma no seu commit. Testou tudo no navegador, inclusive a tela de 360 px no tema escuro, e atualizou esta documentação.

---

## Onde a IA errou ou precisou de ajuste

- **Bug do Sair:** a IA suspeitou do bug lendo o código, mas o primeiro teste passou. Foi por acaso: o contador de sessão, que ainda rodava de uma tela anterior, redesenhou o menu. O bug só se confirmou num segundo teste, recarregando a página antes de clicar em Sair. **Lição:** o teste tem que reproduzir o cenário exato, senão um efeito colateral esconde o bug.
- **Cache do navegador:** no teste do tema escuro, o navegador usou o `styles.css` antigo do cache e o tema parecia não funcionar. A IA confirmou a causa comparando o arquivo do servidor com o que a página tinha carregado, e versionou os links (`?v=2`). **Lição:** antes de mexer no código, conferir se o navegador está mesmo rodando a versão nova.
- **Preview do arquivo:** abrir o `index.html` direto como arquivo não liberava o localStorage, então foi preciso um servidor local. Por isso o README manda rodar com servidor.
- **Repositório da fase 1:** a IA não encontrou o repositório do Trabalho 1, nem no PC nem no GitHub. Criamos um novo, com a versão base como primeiro commit, pra a evolução ficar visível no histórico.
