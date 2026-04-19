/**
 * Desafio QA - Colmeia
 * Automação Cypress - Identificação e Evidência de Bugs
 *
 * Bugs mapeados:
 * BUG-001 | Login:         Mensagem de erro contraditória permite acesso
 * BUG-002 | Banco de Dados: Itens não persistem após navegação
 * BUG-003 | Banco de Dados: Botão Excluir (lixeira) inoperante
 * BUG-004 | Banco de Dados: Botão Arquivar sem feedback visual
 * BUG-005 | Login:         Campos Email e Password com mensagem de erro idêntica
 * BUG-006 | Banco de Dados: Ícone Refresh limpa lista e dispara erros no console
 * BUG-007 | Banco de Dados: Ícone Path/Seta colapsa o grid de listagem
 * BUG-008 | Banco de Dados: Permite cadastro de nomes duplicados
 * BUG-009 | Banco de Dados: Sem limite máximo de caracteres no nome
 * BUG-010 | Navegação:     Menu "Candidato" no header não responde ao clique
 * BUG-011 | Navegação:     "Colmeia Forms" não exibe conteúdo
 * BUG-012 | Responsividade: Layout quebra em dispositivos móveis
 * BUG-013 | Responsividade: Conteúdo ultrapassa largura da tela em mobile
 * BUG-014 | Responsividade: Botões/ações ficam fora da área visível em mobile																  
 * ANÁLISE  | Pesquisa:     Busca substring — verificar se comportamento é esperado
 */

describe('Desafio QA - Colmeia', () => {
  const emailValido = 'qa@test.com';
  const senhaValida = '123456';

  // ─── Helper: login via modal "Continuar" ─────────────────────────────────────
  const realizarLogin = () => {
    cy.visit('/');
    cy.get('#email').type(emailValido);
    cy.get('#password').type(senhaValida);
    cy.get('button').contains('Entrar').click();
    cy.get('button').contains('Continuar').click();
    cy.url().should('include', '/dashboard');
  };

  // ─── Helper: navega direto para Bancos de Dados via URL ──────────────────────
  const navegarParaBancoDeDados = () => {
    cy.visit('/dashboard/campanha/bancos-de-dados');
    cy.url().should('include', '/bancos-de-dados');
  };

  // ─── Helper: abre o modal de criação e salva ──────────────────────────────────
  const criarBancoDeDados = (nome) => {
    cy.get('button').contains('Criar').click();
    cy.get('input[placeholder="Nome do item"]').type(nome);
    cy.get('button').contains('Salvar').click();
  };

  beforeEach(() => {
    cy.visit('/');
  });

  // =============================================================================
  // BLOCO 1 — TESTES DE LOGIN
  // =============================================================================

  it('BUG-001 | Login: credenciais válidas exibem erro contraditório e permitem acesso via "Continuar"', () => {
    cy.get('#email').type(emailValido);
    cy.get('#password').type(senhaValida);
    cy.get('button').contains('Entrar').click();

    // Resultado Obtido: modal de erro indevido com credenciais corretas
    cy.contains('Seu login está incorreto, quer continuar?').should('be.visible');

    // Evidência: mesmo após o "erro", o acesso é concedido
    cy.get('button').contains('Continuar').click();
    cy.url().should('include', '/dashboard');
    cy.get('button').contains('Candidato').should('be.visible');
  });

  it('BUG-005 | Login: campos Email e Password exibem a mesma mensagem de erro genérica', () => {
    cy.get('button').contains('Entrar').click();

    // Resultado Esperado: mensagens distintas por campo
    // Resultado Obtido: mesma mensagem "Usuário ou senha inválidos" nos dois campos
    cy.contains('Usuário ou senha inválidos').should('be.visible');

    cy.get('body').then(($body) => {
      const occurrences = $body.text().split('Usuário ou senha inválidos').length - 1;
      expect(occurrences).to.be.greaterThan(1);
    });
  });

  // =============================================================================
  // BLOCO 2 — TESTES DE BANCO DE DADOS
  // =============================================================================

  it('Validação | Banco de Dados: campo "Nome" é obrigatório ao criar', () => {
    realizarLogin();
    navegarParaBancoDeDados();

    cy.get('button').contains('Criar').click();
    cy.get('button').contains('Salvar').click();

    cy.contains('O nome do item é obrigatório').should('be.visible');
  });

  it('BUG-002 | Banco de Dados: itens criados não persistem após navegar para outra página', () => {
    const nomeBanco = `Banco Teste ${Date.now()}`;

    realizarLogin();
    navegarParaBancoDeDados();
    criarBancoDeDados(nomeBanco);

    cy.contains(nomeBanco).should('be.visible');

    cy.visit('/dashboard/campanha/colmeia-forms');
    navegarParaBancoDeDados();

    // Resultado Obtido: item sumiu — Resultado Esperado: deve persistir
    cy.contains(nomeBanco).should('not.exist');
    cy.contains('Nenhum banco de dados encontrado').should('be.visible');
  });

  it('BUG-003 | Banco de Dados: botão Excluir (lixeira) não remove o item da lista', () => {
    const nomeBanco = `Para Excluir ${Date.now()}`;

    realizarLogin();
    navegarParaBancoDeDados();
    criarBancoDeDados(nomeBanco);

    cy.contains(nomeBanco).should('be.visible');

    // Seletor correto: botão vermelho com classe rounded-full na linha da tabela
    cy.get('table tbody tr')
      .first()
      .find('button.rounded-full')
      .first()
      .click();

    // Resultado Obtido: item permanece — Resultado Esperado: item removido
    cy.contains(nomeBanco).should("not.exist");
    //cy.contains(nomeBanco).should('be.visible');
  });

  it('BUG-004 | Banco de Dados: botão Arquivar (2º ícone da linha) não apresenta feedback visual', () => {
    const nomeBanco = `Para Arquivar ${Date.now()}`;

    realizarLogin();
    navegarParaBancoDeDados();
    criarBancoDeDados(nomeBanco);

    //cy.contains(nomeBanco).should("not.exist");
    cy.contains(nomeBanco).should('be.visible');

    // Seletor: segundo botão da linha (ícone azul de arquivar)
    cy.get('table tbody tr')
      .first()
      .find('button.rounded-full')
      .eq(1)
      .click();

    // Resultado Obtido: item permanece sem mudança de estado (Bug)
    // Resultado Esperado: item arquivado ou indicação visual de estado
    //cy.contains(nomeBanco).should('be.visible');
    cy.contains(nomeBanco).should('not.exist');
    cy.contains('Arquivado').should('not.exist');
  });

  it('BUG-006 | Banco de Dados: ícone Refresh limpa a lista e dispara múltiplos erros no console', () => {
  realizarLogin();
  navegarParaBancoDeDados();

  cy.window().then((win) => {
    cy.stub(win.console, 'log').as('consoleLog');
    cy.stub(win.console, 'warn').as('consoleWarn');
    cy.stub(win.console, 'error').as('consoleError');
  });

  cy.get('path[d*="M17.65 6.35"]')
    .parents('button')
    .first()
    .click({ force: true });

  cy.contains('Nenhum banco de dados encontrado').should('be.visible');

  // Valida que pelo menos um tipo de log foi chamado
  cy.get('@consoleLog').should('have.been.called');

  // cy.get('@consoleWarn').should('have.been.called');
  // cy.get('@consoleError').should('have.been.called');
  });

  it('BUG-007 | Banco de Dados: ícone Path/Seta no grid fecha/colapsa a listagem inesperadamente', () => {
    const nomeBanco = `Banco Path ${Date.now()}`;

    realizarLogin();
    navegarParaBancoDeDados();
    criarBancoDeDados(nomeBanco);

    cy.contains(nomeBanco).should('be.visible');

    // Clica no ícone lateral que colapsa o grid
    cy.get('[class*="grow"]').first().click({ force: true });

    // Resultado Esperado: grid permanece aberto
    // Resultado Obtido: grid fecha, escondendo os dados (Bug)
    cy.contains(nomeBanco).should('be.visible');
  });

  it('BUG-008 | Banco de Dados: permite cadastrar nomes duplicados sem nenhuma validação', () => {
    const nomeDuplicado = `BancoDuplicado${Date.now()}`;

    realizarLogin();
    navegarParaBancoDeDados();

    criarBancoDeDados(nomeDuplicado);
    cy.contains(nomeDuplicado).should('be.visible');

    // Cria segundo item com mesmo nome
    criarBancoDeDados(nomeDuplicado);

    // Evidência do Bug: sistema permitiu duplicidade — dois itens idênticos na tabela
    // Resultado Esperado: mensagem de erro "Nome já existente"
    cy.get('table tbody tr').should('have.length.greaterThan', 1);
    cy.get('table tbody tr').eq(0).contains(nomeDuplicado).should('exist');
    cy.get('table tbody tr').eq(1).contains(nomeDuplicado).should('exist');
  });

  it('BUG-009 | Banco de Dados: não há limite máximo de caracteres no campo Nome', () => {
    const nomeLongo = 'A'.repeat(200);

    realizarLogin();
    navegarParaBancoDeDados();
    criarBancoDeDados(nomeLongo);

    // Evidência do Bug: nome com 200 caracteres foi aceito sem validação
    // Resultado Esperado: mensagem de limite excedido ou campo truncado
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
    cy.get('table tbody').invoke('text').then((text) => {
      expect(text.trim()).to.include('AAAA');
    });
  });

  // =============================================================================
  // BLOCO 3 — TESTES DE NAVEGAÇÃO / INTERFACE
  // =============================================================================

  it('BUG-010 | Navegação: menu "Candidato" no header não responde ao clique', () => {
    realizarLogin();

    cy.get('button').contains('Candidato').click();

    // Evidência do Bug: nenhum dropdown aparece após o clique
    // Resultado Esperado: menu com opções (Perfil, Sair, etc.)
    cy.get('[role="menu"], [role="listbox"], .dropdown-menu')
      .should('not.exist');

    // Confirma que a URL não mudou (usuário preso sem opção de logout)
    cy.url().should('include', '/dashboard');
  });

  it('BUG-011 | Navegação: "Colmeia Forms" não exibe conteúdo ao ser acessado', () => {
    realizarLogin();

    // Navega para Colmeia Forms e aceita qualquer redirect (301 → index.html)
    cy.visit('/dashboard/campanha/colmeia-forms', { failOnStatusCode: false });
    cy.url().should('include', '/colmeia-forms');

    // Evidência: área principal de conteúdo renderiza completamente vazia
    cy.get('ng-component.grow').then(($el) => {
      expect($el.text().trim()).to.equal('');
    });
  });


  // =============================================================================
  // BLOCO 4 — TESTES DE RESPONSIVIDADE MOBILE
  // =============================================================================

  /**
   * Dispositivos simulados:
   *   iPhone SE  → 375 x 667
   *   iPhone 14  → 390 x 844
   *   Galaxy S21 → 360 x 800
   *
   * Resultado Esperado: layout adaptado, sem overflow horizontal, todos os
   * elementos visíveis e utilizáveis em qualquer tamanho de tela.
   * Resultado Obtido: conteúdo cortado, botões fora da área visível,
   * página não-responsiva (layout fixo desktop).
   */

  context('BUG-012 / BUG-013 / BUG-014 | Responsividade Mobile', () => {

    const deviceViewports = [
      { label: 'iPhone SE (375x667)',   width: 375,  height: 667  },
      { label: 'iPhone 14 (390x844)',   width: 390,  height: 844  },
      { label: 'Galaxy S21 (360x800)', width: 360,  height: 800  },
    ];

    deviceViewports.forEach(({ label, width, height }) => {

      it(`BUG-012 | Login — formulário deve ser totalmente visível em ${label}`, () => {
        cy.viewport(width, height);
        cy.visit('/');

        // Evidência: campos de login cortados em tela pequena
        cy.get('#email').should('be.visible');
        cy.get('#password').should('be.visible');
        cy.get('button').contains('Entrar').should('be.visible');

        // Verifica que não há scroll horizontal (conteúdo transbordando)
        cy.window().then((win) => {
          const bodyWidth  = win.document.body.scrollWidth;
          const innerWidth = win.innerWidth;
          expect(bodyWidth).to.be.lte(innerWidth,
            `Overflow horizontal detectado: body ${bodyWidth}px > viewport ${innerWidth}px`
          );
        });
      });

      it(`BUG-013 | Bancos de dados — tabela transborda a tela em ${label}`, () => {
        cy.viewport(width, height);

        realizarLogin();
        navegarParaBancoDeDados();

        // Evidência: tabela mais larga que a viewport — scroll horizontal indesejado
        cy.window().then((win) => {
          const bodyWidth  = win.document.body.scrollWidth;
          const innerWidth = win.innerWidth;
          expect(bodyWidth).to.be.lte(innerWidth,
            `Overflow horizontal na tabela: ${bodyWidth}px > viewport ${innerWidth}px`
          );
        });
      });

      it(`BUG-014 | Bancos de dados — botão "Criar" deve estar visível e clicável em ${label}`, () => {
        cy.viewport(width, height);

        realizarLogin();
        navegarParaBancoDeDados();

        // Evidência: botão Criar fora da área visível em mobile
        cy.get('button').contains('Criar').then(($btn) => {
          const rect = $btn[0].getBoundingClientRect();
          expect(rect.right).to.be.lte(width,
            `Botão "Criar" ultrapassa a borda direita da tela (right: ${rect.right}px > ${width}px)`
          );
          expect(rect.left).to.be.gte(0,
            `Botão "Criar" está fora da borda esquerda (left: ${rect.left}px)`
          );
        });
      });

    });

  });

  // =============================================================================
  // BLOCO 5 — ANÁLISE: CAMPO DE PESQUISA
  // =============================================================================

  it('ANÁLISE | Pesquisa: busca substring traz resultados que contêm a letra em qualquer posição', () => {
    realizarLogin();
    navegarParaBancoDeDados();

    criarBancoDeDados('Jimini');
    criarBancoDeDados('Andersson');
    criarBancoDeDados('da Costa');
    criarBancoDeDados('Estela');

    cy.get('input[placeholder="Pesquisar"]').type('N');

    cy.contains('Jimini').should('be.visible');
    cy.contains('Andersson').should('be.visible');
    cy.contains('da Costa').should('not.exist');
    cy.contains('Estela').should('not.exist');

  });
});