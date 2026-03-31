# 🔑 Verificação da Chave ANON - Supabase

## ✅ Configuração Atual no app.js

```javascript
// Linha 13
const SUPABASE_URL = 'https://atkyhlvrhklcyzvecipf.supabase.co';

// Linha 16
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

---

## 🔍 Como Verificar se a Chave Está Correta

### 1. No Console do Navegador (F12)

Ao carregar a página, você deve ver:

```
🔧 Supabase Config: {
    url: "https://atkyhlvrhklcyzvecipf.supabase.co",
    keyPreview: "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    keyLength: 190,
    keyStartsWith: "eyJhbGciOi"
}
✅ Chave ANON parece válida (formato JWT)
```

### 2. Características da Chave ANON Válida

| Característica | Valor Esperado |
|----------------|----------------|
| Começa com | `eyJ` |
| Length | ~190 caracteres |
| Formato | JWT (3 partes separadas por `.`) |
| Contém | `"role":"anon"` no payload |

---

## 🚨 Diferença: ANON vs SERVICE_ROLE

### Chave ANON (pública) - ✅ USE ESTA
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0a3lobHZyaGtsY3l6dmVjaXBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5MTkwODAsImV4cCI6MjA5MDQ5NTA4MH0.Mjx3F8X-1Ht2M3gp_vpdT7Doi4SZ_4tkVWWGYtJugog
```

**Características:**
- Começa com `eyJ`
- ~190 caracteres
- Payload contém `"role":"anon"`
- **Use no frontend (app.js)**

### Chave SERVICE_ROLE (secreta) - ❌ NÃO USE
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0a3lobHZyaGtsY3l6dmVjaXBmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDkxOTAwMCwiZXhwIjoyMDkwNDk1MDAwfQ.SECRET_KEY_HERE
```

**Características:**
- Começa com `eyJ`
- ~200+ caracteres
- Payload contém `"role":"service_role"`
- **NUNCA use no frontend!**
- Bypassa RLS (perigoso!)

---

## 📋 Onde Pegar a Chave ANON Correta

1. Acesse: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/settings/api
2. Em **Project API keys**, copie a chave **`anon` `public`**
3. Cole no `app.js` linha 16

```
┌─────────────────────────────────────────────────────────┐
│ Project API keys                                        │
├─────────────────────────────────────────────────────────┤
│ anon (public)                                           │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  ← COPIE ESTA  │
│                                                         │
│ service_role (secret)                                   │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  ← NÃO USE!    │
└─────────────────────────────────────────────────────────┘
```

---

## 🧪 Teste a Chave no Console

### Decodificar JWT (sem validação)

Cole isso no console do navegador:

```javascript
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0a3lobHZyaGtsY3l6dmVjaXBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5MTkwODAsImV4cCI6MjA5MDQ5NTA4MH0.Mjx3F8X-1Ht2M3gp_vpdT7Doi4SZ_4tkVWWGYtJugog';

const parts = key.split('.');
const payload = JSON.parse(atob(parts[1]));

console.log('📋 Payload da chave:', payload);
console.log('🎯 Role:', payload.role);
console.log('✅ É chave ANON?', payload.role === 'anon');
```

**Resultado esperado:**
```
📋 Payload da chave: {
    iss: "supabase",
    ref: "atkyhlvrhklcyzvecipf",
    role: "anon",      ← DEVE SER "anon"
    iat: 1774919080,
    exp: 2090495080
}
🎯 Role: anon
✅ É chave ANON? true
```

**Se aparecer `role: "service_role"`**, você copiou a chave errada!

---

## 🔧 Debug do Erro 401

Ao enviar um pedido, o console deve mostrar:

```
🔧 Supabase Config: {
    url: "https://atkyhlvrhklcyzvecipf.supabase.co",
    keyPreview: "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    keyLength: 190,
    keyStartsWith: "eyJhbGciOi"
}
✅ Chave ANON parece válida (formato JWT)

📤 Iniciando envio do pedido...
👤 Dados do cliente: {...}
💰 Valor total: 180
📦 Itens do pedido: [...]
📋 Dados do pedido: {...}
🔗 Salvando no Supabase...
🔑 Usando cliente Supabase com URL: https://atkyhlvrhklcyzvecipf.supabase.co
📦 Insert data: {...}

✅ Pedido salvo com sucesso! [{...}]
```

### Se Aparecer Erro 401

```
❌ Erro do Supabase: {
    status: 401,
    code: "PGRST300",
    message: "Unauthorized"
}
🚨 ERRO 401 - NÃO AUTORIZADO
📋 Possíveis causas:
   1. Policy RLS não está configurada para "anon"
   2. Chave ANON está incorreta ou expirada
   3. Tabela "pedidos" não existe
```

---

## ✅ Checklist Final

- [ ] Chave ANON começa com `eyJ`
- [ ] Chave ANON tem ~190 caracteres
- [ ] Payload da chave contém `"role":"anon"`
- [ ] Chave foi copiada de **anon (public)** no dashboard
- [ ] **NÃO** foi copiada de **service_role (secret)**
- [ ] Console mostra `✅ Chave ANON parece válida`
- [ ] Console mostra `keyLength: 190` (ou próximo)

---

## 🔗 Links Úteis

- Dashboard do Projeto: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf
- Configurações da API: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/settings/api
- Policies RLS: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/auth/policies
- SQL Editor: https://supabase.com/dashboard/project/atkyhlvrhklcyzvecipf/sql/new

---

**Se ainda der erro 401**, execute o SQL de diagnóstico no arquivo `SQL-RLS-PEDIDOS.sql`!
