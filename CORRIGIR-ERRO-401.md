# 🔧 Corrigindo Erro 401 (Unauthorized) - Supabase RLS

## 🚨 O Erro

```
❌ Erro do Supabase: {
    code: "401",
    message: "Unauthorized",
    details: "new row violates row-level security policy"
}
```

**Causa:** A política RLS (Row Level Security) não está permitindo que usuários **anônimos** insiram pedidos.

---

## ✅ Solução em 2 Passos

### **Passo 1: Executar SQL no Supabase**

1. Acesse: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/sql/new
2. Copie e cole o SQL abaixo
3. Clique em **Run**

```sql
-- Dropar políticas existentes
DROP POLICY IF EXISTS "Permitir inserção pública - anon" ON pedidos;

-- Garantir RLS habilitado
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- Criar política EXPLÍCITA para papel 'anon'
CREATE POLICY "Permitir inserção pública - anon"
ON pedidos
FOR INSERT
TO anon
WITH CHECK (true);
```

### **Passo 2: Verificar no app.js**

No seu `app.js`, a configuração já está **correta**:

```javascript
// Linha 13-14
const SUPABASE_URL = 'https://atkyhlvrhklcyzvecipf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // Sua chave

// Linha 19-20
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY); // ✅ Correto!
```

---

## 🔍 Como Verificar se Funcionou

### No Console do Navegador (F12)

Após recarregar a página, você deve ver:

```
🔧 Supabase Config: {
    url: "https://atkyhlvrhklcyzvecipf.supabase.co",
    keyPreview: "eyJhbGciOiJIUzI1NiIsInR...",
    keyLength: 190
}

🔍 Testando conexão com Supabase...
URL: https://atkyhlvrhklcyzvecipf.supabase.co
✅ Conexão com Supabase bem-sucedida!
📊 Tables acessíveis: produtos, pedidos
```

### Ao Enviar um Pedido

```
📤 Iniciando envio do pedido...
👤 Dados do cliente: {clienteNome: "João", clienteWhatsapp: "5541999999999"}
💰 Valor total: 180
📦 Itens do pedido: [...]
📋 Dados do pedido: {
    cliente_nome: "João",
    cliente_zap: "5541999999999",
    itens_pedido: "[...]",
    valor_total: 180,
    status: "novo"
}
🔗 Salvando no Supabase...
✅ Pedido salvo com sucesso! [{id: 1, ...}]
🚀 Abrindo WhatsApp...
```

---

## 📊 Verificar Políticas no Supabase

### Método 1: Dashboard

1. Vá em: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/auth/policies
2. Encontre a tabela `pedidos`
3. Deve existir uma política assim:

```
┌──────────────────────────────────────┬───────────┬──────────┐
│ Policy Name                          │ Roles     │ Command  │
├──────────────────────────────────────┼───────────┼──────────┤
│ Permitir inserção pública - anon     │ anon      │ INSERT   │
└──────────────────────────────────────┴───────────┴──────────┘
```

### Método 2: SQL Query

Execute este SQL para ver as políticas:

```sql
SELECT 
    policyname,
    roles,
    cmd
FROM pg_policies
WHERE tablename = 'pedidos';
```

**Resultado esperado:**

```
policyname                         | roles | cmd
-----------------------------------|-------|------
 Permitir inserção pública - anon  | anon  | INSERT
```

---

## ⚠️ Problemas Comuns

### Erro: "relation 'pedidos' does not exist"

**Solução:** A tabela não foi criada. Execute:

```sql
CREATE TABLE pedidos (
    id BIGSERIAL PRIMARY KEY,
    cliente_nome VARCHAR(255) NOT NULL,
    cliente_zap VARCHAR(20) NOT NULL,
    itens_pedido JSONB NOT NULL,
    valor_total NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'novo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Erro: "permission denied for table pedidos"

**Solução:** RLS não está habilitado ou policy não existe. Execute o SQL do **Passo 1**.

### Erro: "JWT token missing"

**Solução:** Chave `anon` não está sendo passada. Verifique no `app.js`:

```javascript
// Deve estar assim:
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// NÃO deve estar assim:
const supabaseClient = createClient(SUPABASE_URL); // ❌ Sem chave!
```

---

## 🎯 Resumo do Fluxo

```
┌─────────────────────────────────────────────────────────┐
│ 1. Cliente clica "Enviar Pedido"                        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ 2. app.js monta objeto:                                 │
│    {                                                    │
│      cliente_nome: "João",                              │
│      cliente_zap: "5541999999999",                      │
│      itens_pedido: "[...]",                             │
│      valor_total: 180,                                  │
│      status: "novo"                                     │
│    }                                                    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Supabase recebe request com anon key                 │
│    createClient(URL, ANON_KEY)                          │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ 4. RLS verifica policy:                                 │
│    "Permitir inserção pública - anon"                   │
│    FOR INSERT TO anon                                   │
│    WITH CHECK (true)  ← SEMPRE PERMITE                  │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ 5. ✅ Pedido salvo na tabela!                           │
│    Status: "novo"                                       │
│    Valor: R$ 180,00                                     │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ 6. WhatsApp abre automaticamente                        │
│    https://wa.me/5541996106315?text=...                 │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Checklist Final

- [ ] SQL da política RLS executado no Supabase
- [ ] Tabela `pedidos` existe com colunas corretas
- [ ] `app.js` tem `SUPABASE_ANON_KEY` configurada
- [ ] `createClient` recebe URL e ANON_KEY
- [ ] Console mostra `✅ Conexão com Supabase bem-sucedida!`
- [ ] Pedido de R$ 180,00 foi salvo com status "novo"
- [ ] WhatsApp abriu após salvar

---

**Se ainda der erro 401**, execute este SQL de diagnóstico:

```sql
-- Verificar se RLS está habilitado
SELECT 
    tablename,
    rowsecurity
FROM pg_tables
WHERE tablename = 'pedidos';

-- Deve retornar: rowsecurity = true
```
