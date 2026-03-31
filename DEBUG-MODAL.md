# 🔧 Debug do Modal de Checkout

Se o modal de checkout está abrindo automaticamente, siga estes passos:

## 1. Verifique o Console do Navegador (F12)

Ao carregar a página, você deve ver:

```
🚀 Catálogo Confeitaria - Iniciando...
📦 Estado inicial do carrinho: []
🔒 Modais inicializados como ocultos
🔍 Testando conexão com Supabase...
```

Se o modal aparecer **antes** dessas mensagens, há um problema de CSS.

## 2. Verifique o HTML

Abra o `index.html` e confirme que as linhas 61 e 106 têm o atributo `hidden`:

```html
<!-- Linha 61 -->
<div class="modal-overlay" id="cart-modal-overlay" hidden>

<!-- Linha 106 -->
<div class="modal-overlay" id="checkout-modal-overlay" hidden>
```

## 3. Forçe Recarregamento

Pressione `Ctrl + Shift + R` (ou `Cmd + Shift + R` no Mac) para recarregar limpando o cache.

## 4. Verifique se há Extensões do Navegador

Algumas extensões (como auto-clickers ou scripts personalizados) podem estar acionando o modal.

Teste em uma janela anônima (`Ctrl + Shift + N`).

## 5. Inspecione o Elemento

Se o modal aparecer:

1. Clique com botão direito no modal aberto
2. "Inspecionar elemento"
3. Veja se o atributo `hidden` está presente

Se **NÃO** estiver:
- Algum JavaScript está removendo o atributo
- Verifique o console por erros

Se **ESTIVER** presente mas o modal ainda aparecer:
- Problema de CSS
- Verifique se há `.modal-overlay { display: flex; }` sobrescrevendo o `.hidden { display: none !important; }`

## 6. Mensagens de Debug no Console

Quando você clica para fechar o modal, deve ver:

```
❌ Botão fechar checkout clicado
❌ Fechando checkout
```

Ou se clicar fora:

```
❌ Clique fora do modal checkout
❌ Fechando checkout
```

Se não aparecer nada, o event listener não está funcionando.

## 7. Solução Rápida - Adicionar CSS Extra

Se nada funcionar, adicione ao `style.css`:

```css
/* Forçar modal oculto */
#cart-modal-overlay[hidden],
#checkout-modal-overlay[hidden] {
    display: none !important;
}

/* Garantir que overlay não apareça sem hidden */
.modal-overlay:not([hidden]) {
    display: flex;
}
```

## 8. Verifique seu Código

Se você modificou o `app.js`, procure por:

- `abrirCheckout()` sendo chamado fora do event listener
- `checkoutModalOverlay.hidden = false` em lugar errado
- `DOMContentLoaded` com código extra

## Resumo das Alterações Feitas

✅ `garantirModaisOcultos()` adicionado na inicialização
✅ Validação: checkout só abre com itens no carrinho
✅ Logs de debug em todas as ações do modal
✅ `fecharCheckout()` agora limpa `overflow: hidden` do body
✅ Event listeners com logs para rastrear cliques

---

**Se o problema persistir**, abra o console (F12), recarregue a página e copie as mensagens aqui para análise.
