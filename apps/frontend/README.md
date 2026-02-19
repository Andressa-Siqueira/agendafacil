# AgendaFácil – Frontend

Frontend Next.js (App Router) do AgendaFácil.

## Desenvolvimento

```bash
pnpm install
pnpm run dev
```

### Problemas comuns

**404 em `app-pages-internals.js` (ou outros chunks)**

Esse erro costuma ser cache desatualizado: o navegador ou a página ainda tenta carregar um arquivo antigo que não existe mais no build atual.

**No projeto:**

1. Rode `pnpm run dev:clean` (limpa a pasta `.next` e inicia o servidor de desenvolvimento).
2. No navegador, faça um hard refresh: **Ctrl+Shift+R** (ou **Ctrl+F5**), ou abra a URL em uma nova aba.
3. Se continuar, abra as Ferramentas do desenvolvedor (F12), aba **Rede**, marque **Desabilitar cache** e recarregue a página.
