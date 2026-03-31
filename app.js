// ==========================================
// CONFIGURAÇÃO RÁPIDA DA LOJA
// ==========================================
const CONFIG_LOJA = {
    nome: 'Doce Encanto Confeitaria',
    whatsapp: '5541996106315',
    corPrincipal: '#ff85a2'
};

// ==========================================
// CONFIGURAÇÃO DO SUPABASE
// ==========================================
const SUPABASE_URL = 'https://atkyhlvrhklcyzvecipf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0a3lobHZyaGtsY3l6dmVjaXBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5MTkwODAsImV4cCI6MjA5MDQ5NTA4MH0.Mjx3F8X-1Ht2M3gp_vpdT7Doi4SZ_4tkVWWGYtJugog';

// ==========================================
// INICIALIZAÇÃO DO SUPABASE
// ==========================================
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Debug: Confirmar configuração do Supabase
console.log('🔧 Supabase Config:', {
    url: SUPABASE_URL,
    keyPreview: SUPABASE_ANON_KEY.substring(0, 30) + '...',
    keyLength: SUPABASE_ANON_KEY.length
});

console.log('✅ Supabase inicializado com Legacy Anon Key');

// ==========================================
// TESTE DE CONEXÃO COM SUPABASE
// ==========================================
async function testarConexaoSupabase() {
    console.log('🔍 Testando conexão com Supabase...');
    console.log('URL:', SUPABASE_URL);

    try {
        const { data, error } = await supabaseClient
            .from('produtos')
            .select('id')
            .limit(1);

        if (error) {
            if (error.status === 401 || error.message.includes('JWT')) {
                console.error('❌ ERRO 401: Chave ANON inválida ou expirada!');
                console.error('📋 Verifique se copiou a chave correta do dashboard do Supabase');
                console.error('🔗 Error details:', error);
                return false;
            }
            console.error('❌ Erro ao testar conexão:', error);
            return false;
        }

        console.log('✅ Conexão com Supabase bem-sucedida!');
        console.log('📊 Tables acessíveis: produtos, pedidos');
        return true;
    } catch (error) {
        console.error('❌ Erro crítico na conexão:', error);
        return false;
    }
}

// ==========================================
// ESTADO DA APLICAÇÃO
// ==========================================
let produtos = [];
let carrinho = [];
let categorias = [];
let categoriaAtiva = 'todos';

// ==========================================
// ELEMENTOS DO DOM
// ==========================================
const elements = {
    headerTitle: document.getElementById('header-title'),
    cartBtn: document.getElementById('cart-btn'),
    cartCount: document.getElementById('cart-count'),
    categoriesNav: document.getElementById('categories-nav'),
    productsContainer: document.getElementById('products-container'),
    cartFloating: document.getElementById('cart-floating'),
    cartFloatingTotal: document.getElementById('cart-floating-total'),
    cartFloatingCheckout: document.getElementById('cart-floating-checkout'),
    cartModalOverlay: document.getElementById('cart-modal-overlay'),
    modalClose: document.getElementById('modal-close'),
    cartItems: document.getElementById('cart-items'),
    cartEmpty: document.getElementById('cart-empty'),
    cartSummary: document.getElementById('cart-summary'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartTotal: document.getElementById('cart-total'),
    modalFooter: document.getElementById('modal-footer'),
    modalCheckout: document.getElementById('modal-checkout'),
    checkoutModalOverlay: document.getElementById('checkout-modal-overlay'),
    checkoutModalClose: document.getElementById('checkout-modal-close'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutItemsSummary: document.getElementById('checkout-items-summary'),
    checkoutTotalValue: document.getElementById('checkout-total-value'),
    checkoutLoading: document.getElementById('checkout-loading'),
    checkoutError: document.getElementById('checkout-error'),
    checkoutModalFooter: document.getElementById('checkout-modal-footer'),
    checkoutSubmit: document.getElementById('checkout-submit'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
};

// ==========================================
// INICIALIZAÇÃO
// ==========================================
async function init() {
    aplicarConfiguracaoLoja();

    // GARANTIR que modais comecem ocultos
    garantirModaisOcultos();

    // Testar conexão com Supabase antes de carregar produtos
    const conexaoOk = await testarConexaoSupabase();

    if (conexaoOk) {
        carregarProdutos();
    } else {
        console.warn('⚠️ Conexão com Supabase falhou. Verifique o console para detalhes.');
        mostrarErroConexao();
    }

    setupEventListeners();
}

function garantirModaisOcultos() {
    // Força estado inicial oculto dos modais
    if (elements.cartModalOverlay) {
        elements.cartModalOverlay.hidden = true;
    }
    if (elements.checkoutModalOverlay) {
        elements.checkoutModalOverlay.hidden = true;
    }
    // Remove overflow do body se houver
    document.body.style.overflow = '';
    console.log('🔒 Modais inicializados como ocultos');
}

function aplicarConfiguracaoLoja() {
    // Atualizar título
    elements.headerTitle.textContent = CONFIG_LOJA.nome;
    
    // Atualizar cor principal via CSS variable
    document.documentElement.style.setProperty('--color-primary', CONFIG_LOJA.corPrincipal);
    
    // Calcular cor mais escura para hover
    const corEscura = ajustarCor(CONFIG_LOJA.corPrincipal, -20);
    document.documentElement.style.setProperty('--color-primary-dark', corEscura);
    
    // Calcular cor mais clara
    const corClara = ajustarCor(CONFIG_LOJA.corPrincipal, 30);
    document.documentElement.style.setProperty('--color-primary-light', corClara);
}

function ajustarCor(hex, percentual) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + percentual));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + percentual));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + percentual));
    return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}

function setupEventListeners() {
    // Botão do carrinho no header
    elements.cartBtn.addEventListener('click', abrirCarrinho);

    // Fechar modal do carrinho
    elements.modalClose.addEventListener('click', () => {
        console.log('❌ Botão fechar carrinho clicado');
        fecharCarrinho();
    });
    elements.cartModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.cartModalOverlay) {
            console.log('❌ Clique fora do modal carrinho');
            fecharCarrinho();
        }
    });

    // Finalizar pedido (carrinho modal)
    elements.modalCheckout.addEventListener('click', () => {
        console.log('🛒 Botão finalizar pedido (modal carrinho) clicado');
        abrirCheckout();
    });

    // Finalizar pedido (carrinho flutuante)
    elements.cartFloatingCheckout.addEventListener('click', () => {
        console.log('🛒 Botão finalizar pedido (flutuante) clicado');
        abrirCheckout();
    });

    // Fechar modal de checkout
    elements.checkoutModalClose.addEventListener('click', () => {
        console.log('❌ Botão fechar checkout clicado');
        fecharCheckout();
    });
    elements.checkoutModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.checkoutModalOverlay) {
            console.log('❌ Clique fora do modal checkout');
            fecharCheckout();
        }
    });

    // Submit do formulário de checkout
    elements.checkoutForm.addEventListener('submit', handleSubmitCheckout);

    // Tecla ESC para fechar modais
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            console.log('⌨️ Tecla ESC pressionada');
            fecharCarrinho();
            fecharCheckout();
        }
    });
}

// ==========================================
// CARREGAR PRODUTOS DO SUPABASE
// ==========================================
async function carregarProdutos() {
    mostrarLoading();
    
    try {
        const { data, error } = await supabaseClient
            .from('produtos')
            .select('id, nome, preco, descricao, categoria, imagem_url')
            .order('categoria')
            .order('nome');
        
        if (error) throw error;
        
        produtos = data || [];
        extrairCategorias();
        renderizarCategorias();
        renderizarProdutos();
        
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        mostrarErro();
    }
}

function mostrarLoading() {
    elements.productsContainer.innerHTML = `
        <div class="loading" style="grid-column: 1 / -1;">
            <div class="loading__spinner"></div>
            <p class="loading__text">Carregando produtos...</p>
        </div>
    `;
}

function mostrarErro() {
    elements.productsContainer.innerHTML = `
        <div class="error" style="grid-column: 1 / -1;">
            <i class="ph ph-warning-circle error__icon"></i>
            <h3 class="error__title">Ops! Algo deu errado</h3>
            <p class="error__text">Não foi possível carregar os produtos. Tente novamente.</p>
        </div>
    `;
}

function mostrarErroConexao() {
    elements.productsContainer.innerHTML = `
        <div class="error" style="grid-column: 1 / -1;">
            <i class="ph ph-database error__icon"></i>
            <h3 class="error__title">Erro de Conexão com Supabase</h3>
            <p class="error__text">Verifique o console (F12) para mais detalhes.</p>
            <p class="error__text" style="margin-top: 1rem; font-size: 0.875rem;">
                Certifique-se de que:<br>
                1. A chave ANON foi colada no app.js (linha 14)<br>
                2. As tabelas "produtos" e "pedidos" existem<br>
                3. As Policies RLS estão configuradas
            </p>
        </div>
    `;
}

function extrairCategorias() {
    // Ordem PREFERENCIAL das categorias (não bloqueia novas)
    const ordemPreferencial = ['bolos', 'ovo de páscoa', 'pascoa', 'doces'];
    
    // Extrair TODAS as categorias existentes dos produtos
    const categoriasExistentes = new Set(
        produtos
            .map(p => p.categoria)
            .filter(Boolean)
            .map(c => c.toLowerCase().trim()) // Normaliza: minúsculas + sem espaços extras
    );
    
    // 1. Começar com 'todos' sempre em primeiro lugar
    // 2. Adicionar categorias da ordem preferencial (se existirem)
    // 3. Adicionar automaticamente qualquer nova categoria não mapeada
    
    const categoriasOrdenadas = ['todos'];
    
    // Adicionar categorias preferenciais que existem
    ordemPreferencial.forEach(cat => {
        if (categoriasExistentes.has(cat)) {
            categoriasOrdenadas.push(cat);
            categoriasExistentes.delete(cat); // Remove para não duplicar
        }
    });
    
    // Adicionar categorias novas/não mapeadas (em ordem alfabética)
    const categoriasNovas = Array.from(categoriasExistentes).sort();
    categoriasOrdenadas.push(...categoriasNovas);
    
    categorias = categoriasOrdenadas;
    
    console.log('📋 Categorias extraídas:', categorias);
}

// ==========================================
// RENDERIZAR CATEGORIAS
// ==========================================
function renderizarCategorias() {
    const html = `
        <ul class="categories__list">
            ${categorias.map(cat => `
                <li class="categories__item">
                    <button
                        class="categories__btn ${cat === categoriaAtiva ? 'categories__btn--active' : ''}"
                        data-categoria="${cat}"
                    >
                        ${cat === 'todos' ? 'Todos' : capitalize(cat)}
                    </button>
                </li>
            `).join('')}
        </ul>
    `;

    elements.categoriesNav.innerHTML = html;

    // Adicionar listeners aos botões de categoria
    elements.categoriesNav.querySelectorAll('.categories__btn').forEach(btn => {
        btn.addEventListener('click', () => {
            categoriaAtiva = btn.dataset.categoria;
            renderizarCategorias();
            renderizarProdutos();
        });
    });
}

// ==========================================
// RENDERIZAR PRODUTOS
// ==========================================
function renderizarProdutos() {
    const produtosFiltrados = categoriaAtiva === 'todos'
        ? produtos
        : produtos.filter(p => p.categoria === categoriaAtiva);

    if (produtosFiltrados.length === 0) {
        elements.productsContainer.innerHTML = `
            <div class="error" style="grid-column: 1 / -1;">
                <i class="ph ph-shopping-bag error__icon"></i>
                <h3 class="error__title">Nenhum produto encontrado</h3>
                <p class="error__text">Esta categoria ainda não tem produtos.</p>
            </div>
        `;
        return;
    }

    const html = produtosFiltrados.map(produto => criarProdutoCard(produto)).join('');
    elements.productsContainer.innerHTML = html;

    // Adicionar listeners aos botões de adicionar
    elements.productsContainer.querySelectorAll('.product-card__add-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id; // ID como string (UUID)
            console.log('➕ Adicionando produto ID:', id);
            adicionarAoCarrinho(id);
        });
    });
}

function criarProdutoCard(produto) {
    const precoFormatado = formatarMoeda(produto.preco);
    const imagemUrl = produto.imagem_url || null;

    return `
        <article class="product-card" data-id="${produto.id}">
            ${imagemUrl
                ? `<img class="product-card__image" src="${imagemUrl}" alt="${produto.nome}" loading="lazy">`
                : `<div class="product-card__image product-card__image--placeholder">
                       <i class="ph ph-image"></i>
                   </div>`
            }
            <div class="product-card__body">
                ${produto.categoria ? `<p class="product-card__category">${capitalize(produto.categoria)}</p>` : ''}
                <h3 class="product-card__name">${produto.nome}</h3>
                ${produto.descricao ? `<p class="product-card__description">${produto.descricao}</p>` : ''}
                <div class="product-card__footer">
                    <span class="product-card__price">${precoFormatado}</span>
                    <button class="product-card__add-btn" data-id="${produto.id}">
                        <i class="ph ph-plus"></i> Adicionar
                    </button>
                </div>
            </div>
        </article>
    `;
}

// ==========================================
// CARRINHO - FUNÇÕES
// ==========================================

// Expor funções globalmente para acesso via event listeners
window.adicionarAoCarrinho = function(id) {
    console.log('🛒 adicionarAoCarrinho chamado com ID:', id, typeof id);
    
    const produto = produtos.find(p => p.id === id);
    console.log('📦 Produto encontrado:', produto);
    
    if (!produto) {
        console.error('❌ Produto não encontrado:', id);
        return;
    }

    const itemExistente = carrinho.find(item => item.id === id);

    if (itemExistente) {
        itemExistente.quantidade++;
        console.log('✏️ Quantidade aumentada para:', itemExistente.quantidade);
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
        console.log('➕ Novo item adicionado ao carrinho');
    }

    console.log('🛒 Estado do carrinho:', carrinho);
    atualizarCarrinhoUI();
    mostrarToast(`${produto.nome} adicionado ao carrinho!`);
};

window.removerDoCarrinho = function(id) {
    console.log('🗑️ Removendo item:', id);
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinhoUI();
};

window.alterarQuantidade = function(id, delta) {
    console.log('🔢 Alterando quantidade:', id, delta);
    const item = carrinho.find(item => item.id === id);
    if (!item) return;

    item.quantidade += delta;

    if (item.quantidade <= 0) {
        removerDoCarrinho(id);
    } else {
        atualizarCarrinhoUI();
    }
};

function atualizarCarrinhoUI() {
    const totalItens = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
    const valorTotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

    console.log('🔄 Atualizando carrinho UI:', totalItens, 'itens, R$', valorTotal);

    // Atualizar contador do header
    elements.cartCount.textContent = totalItens;
    elements.cartCount.style.display = totalItens > 0 ? 'flex' : 'none';

    // Atualizar carrinho flutuante
    elements.cartFloatingTotal.textContent = formatarMoeda(valorTotal);

    // Usar requestAnimationFrame para garantir que o DOM atualize corretamente
    requestAnimationFrame(() => {
        elements.cartFloating.hidden = totalItens === 0;
        console.log('🛒 Carrinho flutuante:', totalItens === 0 ? 'oculto' : 'visível', '(' + totalItens + 'itens)');
    });

    // Atualizar modal do carrinho
    renderizarItensCarrinho();
}

function renderizarItensCarrinho() {
    const totalItens = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
    const valorTotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

    if (totalItens === 0) {
        elements.cartItems.hidden = true;
        elements.cartEmpty.hidden = false;
        elements.cartSummary.hidden = true;
        elements.modalFooter.hidden = true;
        return;
    }

    elements.cartItems.hidden = false;
    elements.cartEmpty.hidden = true;
    elements.cartSummary.hidden = false;
    elements.modalFooter.hidden = false;

    // Renderizar itens
    elements.cartItems.innerHTML = carrinho.map(item => {
        const subtotal = item.preco * item.quantidade;
        // Escapar aspas simples no nome do produto para evitar erros no onclick
        const nomeEscapado = item.nome.replace(/'/g, "\\'");
        return `
            <div class="cart-item" data-id="${item.id}">
                ${item.imagem_url
                    ? `<img class="cart-item__image" src="${item.imagem_url}" alt="${nomeEscapado}" loading="lazy">`
                    : `<div class="cart-item__image--placeholder">
                           <i class="ph ph-image"></i>
                       </div>`
                }
                <div class="cart-item__body">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: var(--spacing-2);">
                        <div style="flex: 1;">
                            <h4 class="cart-item__name">${item.nome}</h4>
                            <span class="cart-item__price">${formatarMoeda(subtotal)}</span>
                        </div>
                        <button class="cart-item__remove" onclick="window.removerDoCarrinho('${item.id}')" title="Remover item" style="flex-shrink: 0;">
                            <i class="ph ph-trash" style="font-size: 1.25rem;"></i>
                        </button>
                    </div>
                    <div class="cart-item__controls">
                        <button class="cart-item__qty-btn" onclick="window.alterarQuantidade('${item.id}', -1)">
                            <i class="ph ph-minus"></i>
                        </button>
                        <span class="cart-item__qty">${item.quantidade}</span>
                        <button class="cart-item__qty-btn" onclick="window.alterarQuantidade('${item.id}', 1)">
                            <i class="ph ph-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Atualizar resumo
    elements.cartSubtotal.textContent = formatarMoeda(valorTotal);
    elements.cartTotal.textContent = formatarMoeda(valorTotal);
}

// ==========================================
// MODAL DO CARRINHO
// ==========================================
function abrirCarrinho() {
    elements.cartModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
}

function fecharCarrinho() {
    elements.cartModalOverlay.hidden = true;
    document.body.style.overflow = '';
}

// ==========================================
// CHECKOUT
// ==========================================
function abrirCheckout() {
    console.log('🛒 Abrindo checkout...');
    
    // Validação de segurança: só abre se tiver itens
    const totalItens = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
    
    if (totalItens === 0) {
        console.warn('⚠️ Carrinho vazio - checkout não aberto');
        mostrarToast('Seu carrinho está vazio!');
        return false;
    }
    
    console.log('✅ Checkout aberto com', totalItens, 'itens');
    
    fecharCarrinho();

    // Preencher resumo do pedido
    const valorTotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);

    const resumoHtml = carrinho.map(item => `
        <div style="display: flex; justify-content: space-between; font-size: 0.875rem; margin-bottom: 0.5rem;">
            <span>${item.quantidade}x ${item.nome}</span>
            <span>${formatarMoeda(item.preco * item.quantidade)}</span>
        </div>
    `).join('');

    elements.checkoutItemsSummary.innerHTML = resumoHtml;
    elements.checkoutTotalValue.textContent = formatarMoeda(valorTotal);

    // Resetar estados
    elements.checkoutForm.hidden = false;
    elements.checkoutLoading.hidden = true;
    elements.checkoutError.hidden = true;
    elements.checkoutModalFooter.hidden = false;
    elements.checkoutSubmit.disabled = false;

    // Limpar formulário
    elements.checkoutForm.reset();

    elements.checkoutModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    
    return true;
}

function fecharCheckout() {
    console.log('❌ Fechando checkout');
    elements.checkoutModalOverlay.hidden = true;
    document.body.style.overflow = '';
}

async function handleSubmitCheckout(e) {
    e.preventDefault();

    console.log('📤 Iniciando envio do pedido...');

    const formData = new FormData(e.target);
    const clienteNome = formData.get('cliente_nome').trim();
    const clienteWhatsapp = formData.get('cliente_whatsapp').trim();

    console.log('👤 Dados do cliente:', { clienteNome, clienteWhatsapp });

    if (!clienteNome || !clienteWhatsapp) {
        console.error('❌ Campos vazios');
        mostrarToast('Preencha todos os campos!');
        return;
    }

    // Mostrar loading
    elements.checkoutForm.hidden = true;
    elements.checkoutLoading.hidden = false;
    elements.checkoutModalFooter.hidden = true;

    try {
        // Calcular total
        const valorTotal = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
        console.log('💰 Valor total:', valorTotal);

        // Preparar itens JSON
        const itensPedido = JSON.stringify(carrinho.map(item => ({
            id: item.id,
            nome: item.nome,
            preco: item.preco,
            quantidade: item.quantidade
        })));
        console.log('📦 Itens do pedido:', itensPedido);

        // Dados que serão enviados ao Supabase (nomes exatos das colunas)
        const pedidoData = {
            cliente_nome: clienteNome,
            cliente_whatsapp: clienteWhatsapp,  // ✅ Nome correto da coluna
            itens_pedido: itensPedido,          // ✅ Nome correto da coluna
            valor_total: valorTotal,
            status: 'novo'                      // ✅ Status inicial
        };
        console.log('📋 Dados do pedido:', pedidoData);

        // Salvar pedido no Supabase
        console.log('🔗 Salvando no Supabase...');
        console.log('🔑 Usando cliente Supabase com URL:', SUPABASE_URL);
        console.log('📦 Insert data:', JSON.stringify(pedidoData, null, 2));
        
        const { data, error } = await supabaseClient
            .from('pedidos')
            .insert(pedidoData)
            .select();

        if (error) {
            console.error('❌ Erro do Supabase:', error);
            console.error('📊 Status do erro:', error.status);
            console.error('📊 Código do erro:', error.code);
            console.error('📊 Mensagem do erro:', error.message);
            console.error('📊 Detalhes do erro:', error.details);
            console.error('📊 Hint:', error.hint);
            
            if (error.status === 401) {
                console.error('🚨 ERRO 401 - NÃO AUTORIZADO');
                console.error('📋 Possíveis causas:');
                console.error('   1. Policy RLS não está configurada para "anon"');
                console.error('   2. Chave ANON está incorreta ou expirada');
                console.error('   3. Tabela "pedidos" não existe');
                console.error('🔗 Verifique em: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/auth/policies');
            }
            throw error;
        }

        console.log('✅ Pedido salvo com sucesso!', data);

        // Gerar mensagem do WhatsApp
        const mensagemWhatsApp = gerarMensagemWhatsApp(clienteNome, valorTotal);

        // Aplicar encodeURIComponent UMA VEZ em toda a mensagem
        const urlFinal = 'https://api.whatsapp.com/send?phone=' + CONFIG_LOJA.whatsapp + '&text=' + encodeURIComponent(mensagemWhatsApp);

        console.log('📱 WhatsApp da loja:', CONFIG_LOJA.whatsapp);
        console.log('🔗 Link do WhatsApp:', urlFinal);
        console.log('🚀 Abrindo WhatsApp...');
        window.open(urlFinal, '_blank');

        // Limpar carrinho e fechar
        carrinho = [];
        atualizarCarrinhoUI();
        fecharCheckout();
        mostrarToast('Pedido enviado com sucesso!');

    } catch (error) {
        console.error('❌ Erro ao salvar pedido:', error);
        console.error('📋 Detalhes do erro:', JSON.stringify(error, null, 2));
        elements.checkoutLoading.hidden = true;
        elements.checkoutError.hidden = false;
        elements.checkoutModalFooter.hidden = false;
        elements.checkoutSubmit.disabled = false;
    }
}

function gerarMensagemWhatsApp(clienteNome, valorTotal) {
    console.log('📱 Gerando mensagem do WhatsApp...');
    console.log('👤 Cliente:', clienteNome);
    console.log('🛒 Carrinho:', carrinho);

    // Verificar se o carrinho tem itens
    if (!carrinho || carrinho.length === 0) {
        console.error('❌ Carrinho vazio ao gerar mensagem WhatsApp');
        return 'Olá ' + CONFIG_LOJA.nome + '! Novo pedido!';
    }

    // 🎨 Mapeador de Emojis Inteligentes
    const emojiMap = {
        'bolo': '\uD83C\uDF70',
        'ovo': '\uD83E\uDD5A',
        'doce': '\uD83C\uDF6C',
        'cone': '\uD83C\uDF66',
        'bebida': '\uD83E\uDD64',
        'caixa': '\uD83C\uDF81',
        'brigadeiro': '\uD83C\uDF6B',
        'beijinho': '\uD83E\uDD65',
        'morango': '\uD83C\uDF53',
        'chocolate': '\uD83C\uDF6B',
        'coco': '\uD83E\uDD65',
        'limao': '\uD83C\uDF4B',
        'limão': '\uD83C\uDF4B',
        'maracuja': '\uD83C\uDF4B',
        'maracujá': '\uD83C\uDF4B',
        'uva': '\uD83C\uDF47',
        'cereja': '\uD83C\uDF52',
        'pao': '\uD83C\uDF5E',
        'pão': '\uD83C\uDF5E',
        'sonho': '\uD83D\uDCAE',
        'donut': '\uD83C\uDF69',
        'torta': '\uD83E\uDD67'
    };

    // Função para identificar emoji baseado no nome do item
    function identificarEmoji(nomeItem) {
        const nomeLower = nomeItem.toLowerCase();
        for (const [palavra, emoji] of Object.entries(emojiMap)) {
            if (nomeLower.includes(palavra)) {
                return emoji;
            }
        }
        return '\u2705';
    }

    // Criar lista de itens com emojis
    const itensLista = carrinho.map(function(item) {
        const subtotal = item.preco * item.quantidade;
        const emoji = identificarEmoji(item.nome);
        return emoji + ' *' + item.quantidade + 'x ' + item.nome + '* - ' + formatarMoeda(subtotal);
    });

    // Montar mensagem completa com quebras de linha REAIS (template literal)
    const mensagemCompleta = '\uD83E\uDDC1 *Olá ' + CONFIG_LOJA.nome + '! Novo pedido de ' + clienteNome + '!* \uD83E\uDDC1\n\n*Itens:*\n' + itensLista.join('\n') + '\n\n\uD83D\uDCB0 *Total: ' + formatarMoeda(valorTotal) + '*';

    console.log('📝 Mensagem gerada:', mensagemCompleta);

    // Retornar mensagem LIMPA (sem encodeURIComponent aqui)
    return mensagemCompleta;
}

// ==========================================
// UTILITÁRIOS
// ==========================================
function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function capitalize(str) {
    if (!str) return '';
    // Capitaliza cada palavra (útil para "ovo de páscoa", "pão de mel", etc.)
    return str
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

function mostrarToast(mensagem) {
    elements.toastMessage.textContent = mensagem;
    elements.toast.hidden = false;
    
    setTimeout(() => {
        elements.toast.hidden = true;
    }, 3000);
}

// ==========================================
// INICIAR APLICAÇÃO
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Catálogo Confeitaria - Iniciando...');
    console.log('📦 Estado inicial do carrinho:', carrinho);
    
    // Debug: confirmar que funções estão no escopo global
    console.log('🔧 Funções globais do carrinho:', {
        adicionarAoCarrinho: typeof window.adicionarAoCarrinho,
        removerDoCarrinho: typeof window.removerDoCarrinho,
        alterarQuantidade: typeof window.alterarQuantidade
    });
    
    init();
});
