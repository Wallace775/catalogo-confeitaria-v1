# Catálogo de Confeitaria - Sistema White Label

Sistema de catálogo e pedidos para confeitarias e docerias. Produto de prateleira configurável em 5 minutos.

## 🚀 Configuração Rápida

### 1. Configurar Dados da Loja

No arquivo `app.js`, edite o objeto `CONFIG_LOJA` no topo do arquivo:

```javascript
const CONFIG_LOJA = {
    nome: 'Sua Confeitaria',
    whatsapp: '5541999999999',  // Formato: 55 + DDD + número
    corPrincipal: '#ff85a2',    // Cor da marca
    
    supabase: {
        url: 'https://SEU_PROJETO.supabase.co',
        anonKey: 'SUA_CHAVE_ANON'
    }
};
```

### 2. Configurar Banco de Dados (Supabase)

Crie as seguintes tabelas no seu projeto Supabase:

#### Tabela `produtos`

```sql
CREATE TABLE produtos (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(100),
    imagem_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

#### Tabela `pedidos`

```sql
CREATE TABLE pedidos (
    id BIGSERIAL PRIMARY KEY,
    cliente_nome VARCHAR(255) NOT NULL,
    cliente_whatsapp VARCHAR(20) NOT NULL,
    itens_json JSONB NOT NULL,
    valor_total DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pendente',
    created_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Inserir Produtos de Exemplo

```sql
INSERT INTO produtos (nome, preco, descricao, categoria, imagem_url) VALUES
('Brigadeiro Gourmet', 4.50, 'Feito com chocolate belga 70%', 'Doces', 'https://exemplo.com/brigadeiro.jpg'),
('Beijinho de Coco', 4.00, 'Coco fresco ralado na hora', 'Doces', 'https://exemplo.com/beijinho.jpg'),
('Bolo de Pote - Chocolate', 12.90, 'Camadas de bolo de chocolate com brigadeiro', 'Bolos', 'https://exemplo.com/bolo-pote.jpg'),
('Coxinha de Morango', 8.50, 'Massa crocante com recheio de morango', 'Salgados', NULL);
```

## 📁 Estrutura de Arquivos

```
catalogo-confeitaria-v1/
├── index.html      # Estrutura HTML semântica
├── style.css       # Estilos (compilado do SCSS)
├── style.scss      # Estilos (metodologia BEM)
├── app.js          # Lógica da aplicação
└── README.md       # Este arquivo
```

## ✨ Funcionalidades

- ✅ **Configuração Rápida**: Altere nome, WhatsApp e cor em um único lugar
- ✅ **Vitrine Inteligente**: Produtos agrupados automaticamente por categoria
- ✅ **Carrinho Flutuante**: Total visível durante toda a navegação
- ✅ **Checkout via WhatsApp**: Pedido enviado formatado para o WhatsApp da loja
- ✅ **Persistência no Supabase**: Pedidos salvos no banco de dados
- ✅ **Mobile-First**: Otimizado para dispositivos móveis
- ✅ **Sem Animações**: Carregamento instantâneo
- ✅ **Ícones Modernos**: Phosphor Icons via CDN

## 🎨 Personalização

### Cores

A cor principal é definida via variável CSS e aplicada em todos os elementos:

```javascript
corPrincipal: '#ff85a2'  // Rosa confeitaria
```

Sugestões de cores:
- Rosa: `#ff85a2`
- Lilás: `#a78bfa`
- Azul: `#60a5fa`
- Verde: `#34d399`
- Vermelho: `#f87171`

## 🌐 Deploy

### Opção 1: Vercel/Netlify

1. Suba o projeto para um repositório Git
2. Conecte na Vercel ou Netlify
3. Deploy automático

### Opção 2: Hospedagem Tradicional

1. Faça upload dos arquivos para seu servidor
2. Acesse `index.html` no navegador

### Opção 3: GitHub Pages

1. Ative GitHub Pages nas configurações do repositório
2. Acesse `https://seu-usuario.github.io/catalogo-confeitaria-v1`

## 📱 Fluxo do Pedido

1. Cliente navega pelos produtos
2. Adiciona itens ao carrinho
3. Clica em "Finalizar Pedido"
4. Preenche nome e WhatsApp
5. Sistema salva pedido no Supabase
6. Abre WhatsApp da loja com mensagem formatada:

```
Olá [Nome da Loja]! Novo pedido de [Cliente]!

Itens:
• 2x Brigadeiro Gourmet - R$ 9,00
• 1x Bolo de Pote - Chocolate - R$ 12,90

Total: R$ 21,90
```

## 🔒 Segurança

- Chave `anon` do Supabase é segura para uso no frontend
- WhatsApp da loja não é exposto até o checkout
- Dados dos clientes são salvos apenas no banco de dados

## 📞 Suporte

Para personalizações ou dúvidas, consulte a documentação do Supabase:
- https://supabase.com/docs

---

**Desenvolvido para confeitarias e docerias que querem vender mais pelo WhatsApp!** 🧁🍰
