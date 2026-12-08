# Nexo CRM

Template funcional de CRM feito em HTML, CSS e JavaScript (jQuery + Bootstrap 5). Tem página inicial, cadastro, login com perfis (admin e cliente), painel de cada perfil e persistência só no navegador (localStorage, sessionStorage e cookies). Não tem backend.

## Sobre o trabalho

Trabalho acadêmico do curso de **Ciência da Computação** do **Centro Universitário Facvest (UNIFACVEST)**, Lages/SC, sob orientação do **Prof. Willen Leolatto**. A **fase 1** é o Trabalho 1. A **fase 2** é a evolução feita pela equipe (ver abaixo).

**Equipe:** Guilherme da Silva Santos · Gustavo Grobe · Igor Jesus

**Agradecimento:** ao Prof. Willen Leolatto, pelo feedback da fase 1 e pelas orientações sobre versionamento, documentação e uso responsável de IA, que guiaram esta evolução.

## Como rodar

O hash de senha usa `crypto.subtle`, que só funciona em contexto seguro (`localhost` ou `https`). Então rode com um servidor local, não com duplo clique no arquivo:

```bash
python -m http.server 5500
# abrir http://localhost:5500
```

O Live Server do VS Code também serve.

**Conta de demonstração (admin):** `admin@nexo.com` / `admin123`. As contas de cliente se criam pela tela de cadastro.

## O que funciona

- Navegação por hash (`#/`, `#/login`, `#/registro`, `#/dashboard`, `#/admin`), com guarda de rota por sessão e por perfil
- Cadastro público (sempre cria **cliente**), com validação de nome, e-mail e senha
- Login com senha em hash SHA-256 e opção "lembrar e-mail" (cookie de 30 dias)
- Sessão no sessionStorage com expiração de 30 minutos e contador na tela
- Painel do admin: lista os usuários, mostra totais e exclui com confirmação
- Tema claro/escuro com botão no menu, salvo em cookie por 1 ano

## Fase 2: o que mudou

| # | Tipo | Mudança | Responsável |
|---|------|---------|-------------|
| 1 | Bug fix | Cadastro e login validam os campos (antes aceitava tudo vazio) | Gui |
| 2 | Bug fix | Escape de HTML contra XSS no dashboard, no admin e no menu | Gui |
| 3 | Melhoria | Confirmação antes de excluir usuário | Gui |
| 4 | Melhoria | Senha em hash SHA-256 em vez de Base64 | Gui |
| 5 | Bug fix | Menu atualiza ao sair estando na home ([#1](../../issues/1)) | Gui |
| 6 | Feature | Tema escuro com botão no menu ([#2](../../issues/2)) | Gui |
| 7 | Melhoria | Acessibilidade dos formulários e do menu ([#3](../../issues/3)) | Gui |

O porquê de cada uma, como foi achada e testada está em [`documentos/MELHORIAS.md`](documentos/MELHORIAS.md).

## Limitações conhecidas

- **Não há backend.** Login, perfis e sessão rodam no navegador, então quem abre o DevTools consegue forjar uma sessão de admin. Isso é inerente a um template só de front. Em produção, a autenticação iria pro servidor (JWT/sessão, HTTPS).
- A sessão é gravada em Base64. É ofuscação, não criptografia.
- Os números do dashboard do cliente e da home são fixos (dados de exemplo).
- O formulário de newsletter só mostra a mensagem, não salva nada.

## Documentos

- [`documentos/MELHORIAS.md`](documentos/MELHORIAS.md): levantamento, correções, motivação, divisão de tarefas e decisões da equipe
- [`documentos/prompts-ia.md`](documentos/prompts-ia.md): prompts usados com IA, com a demanda e a resposta
