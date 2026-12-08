/* =========================================================================
   NEXO CRM — TEMPLATE FUNCIONAL
   -------------------------------------------------------------------------
   PERSISTÊNCIA LOCAL (não usa nenhum backend / banco remoto):

   1) localStorage  -> funciona como "banco de dados" local do template.
      Guarda a lista de usuários cadastrados (nexo_users). Não expira e
      fica salvo mesmo após fechar o navegador.

   2) Cookies (document.cookie) -> guardam preferências NÃO sensíveis,
      visíveis e editáveis por qualquer pessoa no DevTools do navegador.
      Aqui usamos para: tema (claro/escuro) e "lembrar e-mail" no login.
      Podem ter data de expiração definida manualmente (ver setCookie).

   3) sessionStorage -> usada para a "sessão" do usuário logado.
      Diferente do cookie, some automaticamente ao fechar a aba/navegador
      e, neste template, o conteúdo é gravado em Base64 (ofuscado) com um
      campo "expiresAt" — simulando o comportamento de um token de sessão
      criptografado com expiração. (Observação didática: Base64 NÃO é
      criptografia de verdade, é apenas uma simulação visual do conceito
      pedido no requisito do exercício; em produção use JWT/HTTPS/backend.)
   ========================================================================= */

const DB_KEY       = 'nexo_users';
const SESSION_KEY  = 'nexo_session';
const SESSION_MINUTES = 30; // tempo de expiração da sessão

/* ------------------------- Utilitários de Cookie ------------------------- */
function setCookie(nome, valor, dias) {
  let expira = '';
  if (dias) {
    const d = new Date();
    d.setTime(d.getTime() + dias * 24 * 60 * 60 * 1000);
    expira = '; expires=' + d.toUTCString();
  }
  document.cookie = `${nome}=${encodeURIComponent(valor)}${expira}; path=/; SameSite=Lax`;
}
function getCookie(nome) {
  const alvo = nome + '=';
  const partes = document.cookie.split(';').map(c => c.trim());
  for (const parte of partes) {
    if (parte.indexOf(alvo) === 0) return decodeURIComponent(parte.substring(alvo.length));
  }
  return null;
}
function eraseCookie(nome) {
  document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

/* --------------------- Escape de HTML (contra XSS) ----------------------- */
// Tudo que vem do usuário (nome, e-mail, cookie, sessão) passa por aqui antes
// de entrar num template HTML. Sem isso, um nome como <img onerror=...> vira código.
function esc(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

/* --------------------------- Hash de senha ------------------------------- */
// Antes a senha era salva em Base64, que qualquer um reverte com atob().
// SHA-256 é de mão única: dá pra comparar, mas não dá pra voltar pra senha.
async function hashSenha(senha) {
  const bytes = new TextEncoder().encode(senha);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}
// Formato antigo (Base64), só pra aceitar contas criadas antes desta versão
function base64Antigo(senha) {
  try { return btoa(senha); } catch (e) { return null; }
}

/* --------------------------- "Banco de dados" ---------------------------- */
function getUsers() {
  return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
}
function saveUsers(users) {
  localStorage.setItem(DB_KEY, JSON.stringify(users));
}
function seedDatabase() {
  if (getUsers().length === 0) {
    // Login(s) de administrador pré-criados no "banco" local (localStorage).
    // Não existe mais cadastro público de administrador (ver viewRegistro):
    // a única forma de acessar como admin é usando uma destas contas.
    saveUsers([
      {
        id: 1,
        nome: 'Administrador',
        email: 'admin@nexo.com',
        senha: '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', // SHA-256 de "admin123"
        role: 'admin',
        criadoEm: new Date().toISOString()
      }
    ]);
  }
}

/* ------------------------------- Sessão ---------------------------------- */
function criarSessao(usuario) {
  const payload = {
    email: usuario.email,
    nome: usuario.nome,
    role: usuario.role,
    expiresAt: Date.now() + SESSION_MINUTES * 60 * 1000
  };
  // "ofuscação" simulando token criptografado, conforme pedido do requisito
  sessionStorage.setItem(SESSION_KEY, btoa(JSON.stringify(payload)));
}
function getSessao() {
  const bruto = sessionStorage.getItem(SESSION_KEY);
  if (!bruto) return null;
  try {
    const dados = JSON.parse(atob(bruto));
    if (Date.now() > dados.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return dados;
  } catch (e) {
    return null;
  }
}
function encerrarSessao() {
  sessionStorage.removeItem(SESSION_KEY);
}

/* ============================== ROTEADOR ================================= */
const rotasPublicas = ['/', '/login', '/registro'];

function navegar(hash) {
  window.location.hash = hash;
}

function renderMenu() {
  const sessao = getSessao();
  const $menu = $('#nx-menu').empty();

  // Botão de tema (aparece logado ou não)
  const escuro = getCookie('nexo_tema') === 'escuro';
  $menu.append(`
    <li class="nav-item">
      <button type="button" class="nav-link" id="btn-tema"
              aria-label="${escuro ? 'Usar tema claro' : 'Usar tema escuro'}" title="${escuro ? 'Tema claro' : 'Tema escuro'}">
        <i class="bi ${escuro ? 'bi-sun' : 'bi-moon-stars'}"></i>
      </button>
    </li>`);

  if (sessao) {
    const painel = sessao.role === 'admin' ? '#/admin' : '#/dashboard';
    $menu.append(`
      <li class="nav-item"><a class="nav-link" href="${painel}" data-link>Painel</a></li>
      <li class="nav-item d-flex align-items-center">
        <span class="nx-badge-role me-2">${esc(sessao.role)}</span>
      </li>
      <li class="nav-item"><a class="nav-link" href="#" id="btn-sair">Sair</a></li>
    `);
  } else {
    $menu.append(`
      <li class="nav-item"><a class="nav-link" href="#/" data-link>Início</a></li>
      <li class="nav-item"><a class="nav-link" href="#/login" data-link>Entrar</a></li>
      <li class="nav-item">
        <a class="btn nx-btn-accent btn-sm ms-lg-2" href="#/registro" data-link>Criar conta</a>
      </li>
    `);
  }
}

function roteador() {
  let rota = window.location.hash.replace('#', '') || '/';
  const sessao = getSessao();

  // Guarda de rota: páginas internas exigem sessão válida
  const precisaLogin = ['/dashboard', '/admin'];
  if (precisaLogin.includes(rota) && !sessao) {
    mostrarToast('Sua sessão expirou ou você não está logado. Faça login novamente.');
    rota = '/login';
    window.location.hash = '#/login';
  }
  // Admin só pode acessar /admin, cliente não acessa /admin
  if (rota === '/admin' && sessao && sessao.role !== 'admin') {
    mostrarToast('Acesso restrito ao administrador.');
    rota = '/dashboard';
    window.location.hash = '#/dashboard';
  }
  // Usuário já logado tentando ver login/registro -> manda pro painel
  if ((rota === '/login' || rota === '/registro') && sessao) {
    rota = sessao.role === 'admin' ? '/admin' : '/dashboard';
    window.location.hash = '#' + rota;
  }

  renderMenu();

  switch (rota) {
    case '/':          return viewHome();
    case '/login':      return viewLogin();
    case '/registro':   return viewRegistro();
    case '/dashboard':  return viewDashboard(sessao);
    case '/admin':      return viewAdmin(sessao);
    default:            return view404();
  }
}

/* ============================== VIEWS ===================================== */

function viewHome() {
  $('#app').html(`
    <section class="nx-hero">
      <div class="container">
        <div class="row align-items-center g-5">
          <div class="col-lg-7">
            <span class="nx-eyebrow">Template funcional · CRM</span>
            <h1 class="mt-3 mb-3">Organize sua carteira de clientes do primeiro contato ao fechamento.</h1>
            <p class="lead">O Nexo CRM reúne cadastro de clientes, funil de vendas e indicadores em um painel único — simples de adaptar para qualquer negócio.</p>
            <div class="d-flex flex-wrap gap-2 mt-4">
              <a href="#/registro" data-link class="btn nx-btn-accent">Criar conta grátis</a>
              <a href="#/login" data-link class="btn nx-btn-ghost">Já tenho conta</a>
            </div>

            <div class="nx-pipeline">
              <div class="nx-stage" data-stage="novo"><div class="qtd">128</div><div class="lbl">Novos leads</div></div>
              <div class="nx-stage" data-stage="qualificado"><div class="qtd">64</div><div class="lbl">Qualificados</div></div>
              <div class="nx-stage" data-stage="proposta"><div class="qtd">31</div><div class="lbl">Proposta enviada</div></div>
              <div class="nx-stage" data-stage="fechado"><div class="qtd">19</div><div class="lbl">Fechados no mês</div></div>
            </div>
          </div>
          <div class="col-lg-5 d-none d-lg-block">
            <div class="nx-panel">
              <div class="d-flex justify-content-between mb-3">
                <strong>Resumo do funil</strong>
                <span class="nx-muted small">Julho / 2026</span>
              </div>
              <div class="d-flex justify-content-between small nx-muted mb-2"><span>Taxa de conversão</span><span class="fw-bold text-dark">24,8%</span></div>
              <div class="progress mb-3" style="height:8px"><div class="progress-bar" style="width:24.8%;background:var(--nx-coral)"></div></div>
              <div class="d-flex justify-content-between small nx-muted mb-2"><span>Ticket médio</span><span class="fw-bold text-dark">R$ 3.240</span></div>
              <div class="d-flex justify-content-between small nx-muted"><span>Tempo médio de fechamento</span><span class="fw-bold text-dark">12 dias</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="nx-section">
      <div class="container">
        <div class="row mb-5">
          <div class="col-lg-6">
            <h2 class="nx-section-title">Tudo que sua operação de vendas precisa</h2>
            <p class="nx-muted">Recursos essenciais para times pequenos e médios administrarem sua base de clientes.</p>
          </div>
        </div>
        <div class="row g-4">
          <div class="col-md-4">
            <div class="nx-feature-card">
              <div class="nx-feature-icon"><i class="bi bi-kanban"></i></div>
              <h5>Funil visual</h5>
              <p class="nx-muted small mb-0">Acompanhe cada negócio da prospecção ao fechamento.</p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="nx-feature-card">
              <div class="nx-feature-icon"><i class="bi bi-people"></i></div>
              <h5>Cadastro de clientes</h5>
              <p class="nx-muted small mb-0">Área do cliente com histórico e dados centralizados.</p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="nx-feature-card">
              <div class="nx-feature-icon"><i class="bi bi-shield-lock"></i></div>
              <h5>Acesso por perfil</h5>
              <p class="nx-muted small mb-0">Painéis distintos para administradores e clientes.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `);
}

function viewLogin() {
  const emailLembrado = getCookie('nexo_lembrar_email') || '';
  $('#app').html(`
    <div class="nx-auth-wrap">
      <div class="nx-auth-card">
        <h2 class="mb-1">Entrar</h2>
        <p class="nx-muted small mb-4">Acesse seu painel Nexo CRM.</p>
        <form id="form-login" novalidate>
          <div class="mb-3">
            <label class="form-label small" for="login-email">E-mail</label>
            <input type="email" class="form-control nx-input" id="login-email" value="${esc(emailLembrado)}" required>
          </div>
          <div class="mb-3">
            <label class="form-label small" for="login-senha">Senha</label>
            <input type="password" class="form-control nx-input" id="login-senha" required minlength="6">
          </div>
          <div class="form-check mb-3">
            <input class="form-check-input" type="checkbox" id="login-lembrar" ${emailLembrado ? 'checked' : ''}>
            <label class="form-check-label nx-form-check-label" for="login-lembrar">Lembrar meu e-mail neste navegador</label>
          </div>
          <button type="submit" class="btn nx-btn-accent w-100">Entrar</button>
        </form>
        <div class="nx-demo-hint">
          Conta de demonstração (admin): <br> admin@nexo.com / admin123
        </div>
        <p class="nx-auth-alt">Não tem conta? <a href="#/registro" data-link>Cadastre-se</a></p>
      </div>
    </div>
  `);

  $('#form-login').on('submit', async function (e) {
    e.preventDefault();
    const email = $('#login-email').val().trim().toLowerCase();
    const senha = $('#login-senha').val();
    const lembrar = $('#login-lembrar').is(':checked');
    if (!email || !senha) { mostrarToast('Preencha e-mail e senha.'); return; }

    const hash = await hashSenha(senha);
    const users = getUsers();
    const usuario = users.find(u => u.email === email && (u.senha === hash || u.senha === base64Antigo(senha)));
    if (!usuario) {
      mostrarToast('E-mail ou senha inválidos.');
      return;
    }
    // Conta antiga (Base64): aproveita o login certo pra trocar pelo hash
    if (usuario.senha !== hash) { usuario.senha = hash; saveUsers(users); }

    // Cookie: dado NÃO sensível (apenas o e-mail), com expiração de 30 dias
    if (lembrar) setCookie('nexo_lembrar_email', email, 30);
    else eraseCookie('nexo_lembrar_email');

    // sessionStorage: sessão "criptografada" (ofuscada) com expiração
    criarSessao(usuario);

    mostrarToast(`Bem-vindo(a), ${usuario.nome}!`, true);
    navegar(usuario.role === 'admin' ? '#/admin' : '#/dashboard');
  });
}

function viewRegistro() {
  $('#app').html(`
    <div class="nx-auth-wrap">
      <div class="nx-auth-card">
        <h2 class="mb-1">Criar conta</h2>
        <p class="nx-muted small mb-4">Comece a organizar sua carteira de clientes.</p>
        <form id="form-registro" novalidate>
          <div class="mb-3">
            <label class="form-label small" for="reg-nome">Nome completo</label>
            <input type="text" class="form-control nx-input" id="reg-nome" required>
          </div>
          <div class="mb-3">
            <label class="form-label small" for="reg-email">E-mail</label>
            <input type="email" class="form-control nx-input" id="reg-email" required>
          </div>
          <div class="mb-3">
            <label class="form-label small" for="reg-senha">Senha</label>
            <input type="password" class="form-control nx-input" id="reg-senha" minlength="6" required>
          </div>
          <button type="submit" class="btn nx-btn-accent w-100">Cadastrar</button>
        </form>
        <p class="nx-auth-alt">Já tem conta? <a href="#/login" data-link>Entrar</a></p>
      </div>
    </div>
  `);

  $('#form-registro').on('submit', async function (e) {
    e.preventDefault();
    const nome  = $('#reg-nome').val().trim();
    const email = $('#reg-email').val().trim().toLowerCase();
    const senha = $('#reg-senha').val();
    // Cadastro público sempre cria conta de "cliente".
    // Não existe mais opção de se cadastrar como administrador por aqui —
    // os logins de admin são pré-criados no localStorage (ver seedDatabase).
    const role  = 'cliente';

    // O form usa "novalidate" (pra mostrar as mensagens no toast), então a
    // validação precisa ser feita aqui. Antes, nome/e-mail/senha vazios passavam.
    if (nome.length < 3) { mostrarToast('Informe seu nome completo.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { mostrarToast('Informe um e-mail válido.'); return; }
    if (senha.length < 6) { mostrarToast('A senha precisa ter pelo menos 6 caracteres.'); return; }

    const users = getUsers();
    if (users.some(u => u.email === email)) {
      mostrarToast('Já existe uma conta com este e-mail.');
      return;
    }

    const novo = {
      id: Date.now(),
      nome, email,
      senha: await hashSenha(senha),
      role,
      criadoEm: new Date().toISOString()
    };
    users.push(novo);
    saveUsers(users); // grava no "banco" local (localStorage)

    criarSessao(novo);
    mostrarToast('Conta criada com sucesso!', true);
    navegar('#/dashboard');
  });
}

function viewDashboard(sessao) {
  const negocios = [
    { cliente: 'Ateliê Bela Vista', valor: 4200, etapa: 'Proposta', cor: 'warning' },
    { cliente: 'Padaria Trigo Dourado', valor: 1800, etapa: 'Qualificado', cor: 'info' },
    { cliente: 'Studio Fit Total', valor: 6500, etapa: 'Fechado', cor: 'success' },
    { cliente: 'Mercado Bom Preço', valor: 2950, etapa: 'Novo', cor: 'secondary' },
  ];

  $('#app').html(`
    <div class="nx-app-shell">
      ${sidebarHTML('cliente')}
      <div class="nx-content">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h3 class="mb-0">Olá, ${esc(sessao.nome)} 👋</h3>
            <p class="nx-muted small mb-0">Este é o resumo da sua carteira hoje.</p>
          </div>
          <span class="nx-badge nx-badge--cliente">sessão expira em <span id="nx-contador">--:--</span></span>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">14</div><div class="lbl">Negócios ativos</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">R$ 38k</div><div class="lbl">Em negociação</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">5</div><div class="lbl">Fechados no mês</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">24,8%</div><div class="lbl">Conversão</div></div></div>
        </div>

        <div class="nx-panel">
          <strong class="d-block mb-3">Meus negócios recentes</strong>
          <div class="table-responsive">
            <table class="table nx-table align-middle">
              <thead><tr><th>Cliente</th><th>Valor</th><th>Etapa</th></tr></thead>
              <tbody>
                ${negocios.map(n => `
                  <tr>
                    <td>${n.cliente}</td>
                    <td>R$ ${n.valor.toLocaleString('pt-BR')}</td>
                    <td><span class="badge text-bg-${n.cor}">${n.etapa}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `);

  iniciarContadorSessao();
}

function viewAdmin(sessao) {
  const users = getUsers();
  const totalAdmins   = users.filter(u => u.role === 'admin').length;
  const totalClientes = users.filter(u => u.role === 'cliente').length;
  const hoje = new Date().toDateString();
  const cadastradosHoje = users.filter(u => new Date(u.criadoEm).toDateString() === hoje).length;

  $('#app').html(`
    <div class="nx-app-shell">
      ${sidebarHTML('admin')}
      <div class="nx-content">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h3 class="mb-0">Painel do administrador</h3>
            <p class="nx-muted small mb-0">Gestão de usuários cadastrados no sistema.</p>
          </div>
          <span class="nx-badge nx-badge--admin">sessão expira em <span id="nx-contador">--:--</span></span>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">${users.length}</div><div class="lbl">Usuários totais</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">${totalAdmins}</div><div class="lbl">Administradores</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">${totalClientes}</div><div class="lbl">Clientes</div></div></div>
          <div class="col-6 col-lg-3"><div class="nx-stat-card"><div class="val">${cadastradosHoje}</div><div class="lbl">Cadastrados hoje</div></div></div>
        </div>

        <div class="nx-panel">
          <strong class="d-block mb-3">Usuários (dados de: localStorage)</strong>
          <div class="table-responsive">
            <table class="table nx-table align-middle">
              <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Cadastro</th><th></th></tr></thead>
              <tbody id="tabela-usuarios">
                ${users.map(u => `
                  <tr data-id="${esc(u.id)}">
                    <td>${esc(u.nome)}</td>
                    <td>${esc(u.email)}</td>
                    <td><span class="nx-badge nx-badge--${u.role === 'admin' ? 'admin' : 'cliente'}">${esc(u.role)}</span></td>
                    <td class="nx-muted small">${new Date(u.criadoEm).toLocaleDateString('pt-BR')}</td>
                    <td class="text-end">
                      ${u.email !== sessao.email ? `<button class="btn btn-sm btn-outline-danger btn-remover" title="Remover"><i class="bi bi-trash"></i></button>` : `<span class="nx-muted small">você</span>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `);

  $('#tabela-usuarios').on('click', '.btn-remover', function () {
    const $linha = $(this).closest('tr');
    const id = Number($linha.data('id'));
    const nome = $linha.find('td').first().text();
    // Exclusão não tem volta: pede confirmação antes (no celular é fácil tocar sem querer)
    if (!confirm(`Remover o usuário "${nome}"? Essa ação não pode ser desfeita.`)) return;
    const restantes = getUsers().filter(u => u.id !== id);
    saveUsers(restantes);
    mostrarToast('Usuário removido.');
    viewAdmin(sessao);
  });

  iniciarContadorSessao();
}

function view404() {
  $('#app').html(`
    <div class="nx-auth-wrap">
      <div class="text-center">
        <h1 class="display-4 fw-bold">404</h1>
        <p class="nx-muted mb-4">Página não encontrada.</p>
        <a href="#/" data-link class="btn nx-btn-accent">Voltar ao início</a>
      </div>
    </div>
  `);
}

/* --------------------------- Componentes reutilizáveis --------------------------- */
function sidebarHTML(perfil) {
  if (perfil === 'admin') {
    return `
      <aside class="nx-sidebar">
        <div class="nx-side-title">Administração</div>
        <a class="active" href="#/admin" data-link><i class="bi bi-speedometer2"></i> Visão geral</a>
        <a href="#/admin" data-link><i class="bi bi-people"></i> Usuários</a>
        <div class="nx-side-title">Conta</div>
        <a href="#" id="btn-sair-side"><i class="bi bi-box-arrow-right"></i> Sair</a>
      </aside>`;
  }
  return `
    <aside class="nx-sidebar">
      <div class="nx-side-title">Minha carteira</div>
      <a class="active" href="#/dashboard" data-link><i class="bi bi-speedometer2"></i> Visão geral</a>
      <a href="#/dashboard" data-link><i class="bi bi-kanban"></i> Funil de vendas</a>
      <div class="nx-side-title">Conta</div>
      <a href="#" id="btn-sair-side"><i class="bi bi-box-arrow-right"></i> Sair</a>
    </aside>`;
}

function mostrarToast(mensagem, sucesso = false) {
  $('#nx-toast-body').text(mensagem);
  $('#nx-toast').removeClass('text-bg-danger text-bg-success')
                .addClass(sucesso ? 'text-bg-success' : 'text-bg-danger');
  bootstrap.Toast.getOrCreateInstance(document.getElementById('nx-toast')).show();
}

let contadorInterval = null;
function iniciarContadorSessao() {
  clearInterval(contadorInterval);
  contadorInterval = setInterval(() => {
    const sessao = getSessao();
    if (!sessao) { clearInterval(contadorInterval); roteador(); return; }
    const restante = Math.max(0, sessao.expiresAt - Date.now());
    const min = String(Math.floor(restante / 60000)).padStart(2, '0');
    const seg = String(Math.floor((restante % 60000) / 1000)).padStart(2, '0');
    $('#nx-contador').text(`${min}:${seg}`);
  }, 1000);
}

/* ------------------------------ Preferência de tema (cookie) ---------------------- */
function aplicarTemaSalvo() {
  const tema = getCookie('nexo_tema') === 'escuro' ? 'escuro' : 'claro';
  document.documentElement.setAttribute('data-tema', tema);
  // Bootstrap 5.3 tem tema escuro nativo: deixa inputs, tabelas etc. no mesmo tom
  document.documentElement.setAttribute('data-bs-theme', tema === 'escuro' ? 'dark' : 'light');
}

/* ================================ EVENTOS GLOBAIS ========================= */
$(document)
  .on('click', '[data-link]', function (e) {
    e.preventDefault();
    navegar($(this).attr('href'));
  })
  .on('click', '#btn-sair, #btn-sair-side', function (e) {
    e.preventDefault();
    encerrarSessao();
    mostrarToast('Você saiu da sua conta.', true);
    // Se já está na home, o hash não muda e o hashchange não dispara:
    // chama o roteador na mão pra redesenhar o menu deslogado.
    if (window.location.hash === '#/') roteador();
    else navegar('#/');
  })
  .on('click', '#btn-tema', function () {
    const novo = getCookie('nexo_tema') === 'escuro' ? 'claro' : 'escuro';
    setCookie('nexo_tema', novo, 365); // preferência não sensível: cookie de 1 ano
    aplicarTemaSalvo();
    renderMenu(); // troca o ícone lua/sol
  })
  .on('submit', '#nx-newsletter', function (e) {
    e.preventDefault();
    mostrarToast('Inscrição confirmada!', true);
    this.reset();
  });

$(window).on('hashchange', roteador);

$(function () {
  $('#nx-year').text(new Date().getFullYear());
  seedDatabase();
  aplicarTemaSalvo();
  if (!window.location.hash) window.location.hash = '#/';
  roteador();
});
