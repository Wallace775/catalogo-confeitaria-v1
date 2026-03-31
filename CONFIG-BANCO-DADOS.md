# 🗄️ Estrutura do Banco de Dados - Supabase

## Tabela `pedidos`

Esta é a estrutura **EXATA** que deve existir no seu Supabase para o sistema funcionar.

### SQL para Criar a Tabela

```sql
-- Criar tabela pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id BIGSERIAL PRIMARY KEY,
    cliente_nome VARCHAR(255) NOT NULL,
    cliente_whatsapp VARCHAR(20) NOT NULL,
    itens_json JSONB NOT NULL,
    valor_total NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pendente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Colunas Obrigatórias

| Coluna | Tipo | Obrigatória | Descrição |
|--------|------|-------------|-----------|
| `id` | `BIGSERIAL` | Automático | ID único do pedido |
| `cliente_nome` | `VARCHAR(255)` | ✅ | Nome do cliente |
| `cliente_whatsapp` | `VARCHAR(20)` | ✅ | WhatsApp do cliente |
| `itens_json` | `JSONB` | ✅ | JSON com itens do pedido |
| `valor_total` | `NUMERIC(10,2)` | ✅ | Valor total do pedido |
| `status` | `VARCHAR(50)` | Opcional | Status (padrão: 'pendente') |
| `created_at` | `TIMESTAMP` | Automático | Data/hora da criação |

---

## 🔧 Como Verificar se a Tabela Está Correta

### Passo 1: Acesse o Supabase

1. Vá para: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf
2. Clique em **Table Editor** (ícone de tabela no menu lateral)

### Passo 2: Verifique a Tabela `pedidos`

Você deve ver a tabela `pedidos` com estas colunas:

```
┌─────────────────────┬──────────────────────┬───────────┐
│ Column Name         │ Data Type            │ Required? │
├─────────────────────┼──────────────────────┼───────────┤
│ id                  │ int8 (BIGINT)        │ NO (auto) │
│ cliente_nome        │ character varying    │ YES       │
│ cliente_whatsapp    │ character varying    │ YES       │
│ itens_json          │ jsonb                │ YES       │
│ valor_total         │ numeric              │ YES       │
│ status              │ character varying    │ NO        │
│ created_at          │ timestamptz          │ NO (auto) │
└─────────────────────┴──────────────────────┴───────────┘
```

### Passo 3: Verifique as Policies (RLS)

1. Vá em **Authentication** → **Policies**
2. Encontre a tabela `pedidos`
3. Deve existir uma policy para **INSERT**:

```sql
-- Policy para permitir INSERT de usuários anônimos
CREATE POLICY "Permitir inserção de pedidos"
ON pedidos
FOR INSERT
TO anon
WITH CHECK (true);
```

---

## 🚨 Erros Comuns e Soluções

### Erro: "relation 'pedidos' does not exist"

**Solução:** A tabela não foi criada. Execute o SQL acima no **SQL Editor** do Supabase.

### Erro: "401 Unauthorized" ou "JWT token missing"

**Solução:** 
1. Verifique se a chave `anon` está correta no `app.js` (linha 13)
2. Verifique se as Policies estão habilitadas

### Erro: "new row violates row-level security policy"

**Solução:** A policy de INSERT não está configurada. Crie a policy mostrada acima.

### Erro: "column 'itens_json' does not exist"

**Solução:** O nome da coluna está diferente. Deve ser **exatamente** `itens_json` (com underscore).

---

## 📝 Exemplo de Dados Inseridos

Quando um pedido é salvo, ele fica assim no Supabase:

```json
{
  "id": 1,
  "cliente_nome": "João Silva",
  "cliente_whatsapp": "5541999999999",
  "itens_json": "[{\"id\":\"uuid\",\"nome\":\"Brigadeiro\",\"preco\":4.5,\"quantidade\":2}]",
  "valor_total": 9.00,
  "status": "pendente",
  "created_at": "2026-03-31T15:30:00.000Z"
}
```

---

## 🔍 Como Debugar o Erro

### No Console do Navegador (F12)

Ao clicar em "Enviar Pedido", você deve ver:

```
📤 Iniciando envio do pedido...
👤 Dados do cliente: {clienteNome: "João Silva", clienteWhatsapp: "5541999999999"}
💰 Valor total: 9
📦 Itens do pedido: [{"id":"...","nome":"Brigadeiro","preco":4.5,"quantidade":2}]
📋 Dados do pedido: {cliente_nome: "...", cliente_whatsapp: "...", ...}
🔗 Salvando no Supabase...
✅ Pedido salvo com sucesso! [{...}]
🔗 Link do WhatsApp: https://wa.me/5541996106315?text=...
```

### Se Aparecer Erro

O console mostrará:

```
❌ Erro do Supabase: {code: "...", message: "...", details: "..."}
📋 Detalhes do erro: {
  "code": "...",
  "message": "...",
  "details": "..."
}
```

**Copie essa mensagem de erro** e verifique:
1. O nome das colunas está **exatamente** igual?
2. As policies estão configuradas?
3. A chave `anon` está correta?

---

## 🛠️ Script Completo para Recriar a Tabela

Se precisar recriar do zero:

```sql
-- Dropar tabela se existir
DROP TABLE IF EXISTS pedidos CASCADE;

-- Criar tabela pedidos
CREATE TABLE pedidos (
    id BIGSERIAL PRIMARY KEY,
    cliente_nome VARCHAR(255) NOT NULL,
    cliente_whatsapp VARCHAR(20) NOT NULL,
    itens_json JSONB NOT NULL,
    valor_total NUMERIC(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pendente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

-- Policy para SELECT (opcional, para admin)
CREATE POLICY "Admin pode ver todos os pedidos"
ON pedidos
FOR SELECT
TO authenticated
USING (true);

-- Policy para INSERT (anônimo)
CREATE POLICY "Permitir inserção de pedidos"
ON pedidos
FOR INSERT
TO anon
WITH CHECK (true);
```

---

**⚠️ IMPORTANTE:** Após criar/verificar a tabela, teste o envio do pedido novamente!
