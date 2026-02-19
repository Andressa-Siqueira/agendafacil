# AgendaFácil - Design Spec 2026

## 1. Direção Visual + Princípios

### Direção Visual (3 Bullets)
- **Minimalismo funcional**: Interfaces limpas que priorizam a ação do usuário com mínima fricção
- **Confiança visual**: Uso de cores sóbrias, tipografia clara e espaços generosos que transmitem profissionalismo
- **Acessibilidade central**: Design que funciona para todos os cidadãos, incluindo pessoas com deficiência

### Princípios
1. **Clareza**: Informações fáceis de escanear e entender em segundos
2. **Confiança**: Visual profissional que transmite seriedade do serviço público
3. **Rapidez**: Fluxos simples que permitem completar tarefas em poucos cliques
4. **Inclusão**: Acessibilidade WCAG 2.1 AA como requisito não negociável

---

## 2. Tokens do Design

### Cores

```css
:root {
  /* Primary - Teal (confiança, saúde) */
  --primary-50: #f0fdfa;
  --primary-100: #ccfbf1;
  --primary-200: #99f6e4;
  --primary-300: #5eead4;
  --primary-400: #2dd4bf;
  --primary-500: #14b8a6;
  --primary-600: #0d9488;
  --primary-700: #0f766e;
  --primary-800: #115e59;
  --primary-900: #134e4a;
  --primary: #0d9488;
  --primary-foreground: #ffffff;

  /* Neutrals - Zinc (elegância discreta) */
  --neutral-50: #fafafa;
  --neutral-100: #f4f4f5;
  --neutral-200: #e4e4e7;
  --neutral-300: #d4d4d8;
  --neutral-400: #a1a1aa;
  --neutral-500: #71717a;
  --neutral-600: #52525b;
  --neutral-700: #3f3f46;
  --neutral-800: #27272a;
  --neutral-900: #18181b;
  --neutral-950: #09090b;

  /* Semantic */
  --success: #10b981;
  --success-foreground: #ffffff;
  --warning: #f59e0b;
  --warning-foreground: #ffffff;
  --danger: #ef4444;
  --danger-foreground: #ffffff;
  --info: #3b82f6;
  --info-foreground: #ffffff;

  /* Backgrounds */
  --background: #fafafa;
  --foreground: #18181b;
  --card: #ffffff;
  --card-foreground: #18181b;
  --popover: #ffffff;
  --popover-foreground: #18181b;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --accent: #f4f4f5;
  --accent-foreground: #18181b;
  --border: #e4e4e7;
  --input: #e4e4e7;
  --ring: #0d9488;
}
```

### Tipografia

| Token | Tamanho | Line-height | Peso |
|-------|---------|-------------|------|
| H1 | 48px / 3rem | 1.1 | 800 (extrabold) |
| H2 | 36px / 2.25rem | 1.2 | 700 (bold) |
| H3 | 24px / 1.5rem | 1.3 | 600 (semibold) |
| H4 | 20px / 1.25rem | 1.4 | 600 (semibold) |
| Body Large | 18px / 1.125rem | 1.6 | 400 (regular) |
| Body | 16px / 1rem | 1.6 | 400 (regular) |
| Body Small | 14px / 0.875rem | 1.5 | 400 (regular) |
| Caption | 12px / 0.75rem | 1.4 | 500 (medium) |

### Spacing (Escala)

| Token | Valor |
|-------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |
| 3xl | 64px |
| 4xl | 96px |

### Radius

| Token | Valor |
|-------|-------|
| sm | 6px |
| md | 8px |
| lg | 12px |
| xl | 16px |
| 2xl | 24px |
| full | 9999px |

### Shadows

```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
--shadow-glass: 0 8px 32px 0 rgb(31 38 135 / 0.15);
```

---

## 3. Layout da Home

### Header
```
[Logo] [Serviços] [Sobre]        [Entrar] [Agendar agora (CTA)]
```

**Specs:**
- Height: 72px
- Background: glass (rgba white 80% + blur 12px)
- Logo: 40x40px, border-radius lg
- Links: text-gray-600, hover:text-primary-600
- CTA: primary gradient, shadow-lg

### Hero Section
```
[Headline: 3 linhas]
"Agende serviços públicos 
sem filas, no horário 
que funcione para você"

[Sub-headline]
"Sua cidade mais eficiente. 
Agendamento online 24h."

[2 CTAs]
[Agendar agora - Primary]  [Como funciona - Ghost]

[Métricas]
50K+  |  200+  |  98%  |  24/7
Agendamentos  Serviços  Satisfação  Disponibilidade
```

**Specs:**
- Padding: 96px top, 64px bottom
- Background: gradient (primary-50 → white → indigo-50)
- Headline: H1, text-center, max-w-3xl
- Métricas: 4 col grid, glass cards, H3 numbers

### Bento Grid (4 Cards)
```
┌─────────────────┬─────────────────┐
│   [Icone]       │   [Icone]      │
│   Card 1        │   Card 2       │
│   Título        │   Título       │
│   Descrição    │   Descrição   │
├─────────────────┼─────────────────┤
│   [Icone]       │   [Icone]      │
│   Card 3        │   Card 4       │
│   Título        │   Título       │
│   Descrição    │   Descrição   │
└─────────────────┴─────────────────┘
```

**Cards sugeridos:**
1. **Agendamento Instantâneo** - "Schedule em menos de 2 minutos"
2. **Lembretes Automáticos** - "Nunca perca seu horário"
3. **Multi-canais** - "Acesse por app, site ou WhatsApp"
4. **Dados em Tempo Real** - "Informações atualizadas na hora"

**Specs:**
- Grid: 2x2 em desktop, 1 coluna em mobile
- Card: glass bg, border-lg, shadow-md, hover:shadow-lg + translate-y-2
- Ícone: 48x48, primary-100 bg, primary-600 icon
- Gap: 24px

### "Como Funciona" (3 Passos)
```
┌──────────┐  ┌──────────┐  ┌──────────┐
│  01      │  │  02      │  │  03      │
│  [Icon]  │  │  [Icon]  │  │  [Icon]  │
│ Escolha  │  │  Escolha │  │ Confirme │
│  o       │  │  local e │  │  e       │
│ serviço  │  │  horário │  │ pronto!  │
└──────────┘  └──────────┘  └──────────┘
```

**Specs:**
- 3 col grid, centered
- Number: H2, primary color
- Ícone: 64x64, bg primary-100, border-radius xl
- Title: H4, bold
- Description: body, muted-foreground

### Footer
```
[Logo + Descrição]    [Links]      [Links]       [Contato]
AgendaFácil           Serviços     Institucional  Email
Simplificando o...    Saúde        Sobre          Phone
acesso a...           Docs         Contato        Social
```

**Specs:**
- 4 col grid, bg neutral-900, text neutral-400
- Logo: white
- Links: hover:text-white
- Bottom: copyright + divider

---

## 4. Componentes e Estados

### Botão Primário
```jsx
// Default
class="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-primary-700 hover:shadow-lg transition-all"

// Focus
class="... focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"

// Disabled
class="... bg-primary-300 cursor-not-allowed opacity-50"
```

### Botão Secundário
```jsx
// Default
class="bg-white text-gray-700 px-6 py-3 rounded-lg font-semibold border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-all"

// Focus
class="... focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
```

### Botão Ghost
```jsx
// Default
class="text-gray-600 px-4 py-2 font-medium hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"

// Focus
class="... focus:outline-none focus:ring-2 focus:ring-primary-500"
```

### Link
```jsx
// Default
class="text-primary-600 hover:text-primary-700 underline-offset-4 hover:underline transition-colors"

// Focus
class="... focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
```

### Card
```jsx
// Default
class="bg-white rounded-2xl p-6 border border-gray-100 shadow-md hover:shadow-lg transition-all"

// Glass
class="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-glass"
```

### Input
```jsx
// Default
class="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"

// Error
class="... border-danger-500 focus:ring-danger-500"
```

---

## 5. Acessibilidade e i18n

### Requisitos de Acessibilidade
- **Foco visível**: Anel de foco 2px, cor primary-500, offset 2px
- **Contraste**: Mínimo 4.5:1 para texto normal, 3:1 para texto grande
- **Tamanhos**: Touch targets mínimos 44x44px em mobile
- **ARIA**: Labels em todos os inputs, aria-live para mensagens dinâmicas
- **Skip links**: Link "Pular para conteúdo principal" como primeiro elemento
- **Keyboard**: Toda funcionalidade acessível por teclado

### Strings i18n (pt-BR / en-US)

**pt-BR:**
- "Agendar agora" (25 chars)
- "Escolha o serviço desejado" (31 chars)
- "Selecione a data e horário" (28 chars)
- "Confirmar agendamento" (25 chars)
- "Seu agendamento foi confirmado!" (37 chars)
- "Protocolo: AGD-20260217-001" (29 chars)

**en-US:**
- "Book now" (8 chars)
- "Choose the desired service" (27 chars)
- "Select date and time" (20 chars)
- "Confirm booking" (15 chars)
- "Your booking has been confirmed!" (35 chars)
- "Protocol: AGD-20260217-001" (29 chars)

**Quebras de linha:**
- Headlines não devem ultrapassar 80 caracteres por linha
- Descrições: máximo 120 caracteres

---

## 6. Critérios de Aceite Visual

### Breakpoints
| Dispositivo | Largura |
|-------------|---------|
| Mobile | 360px |
| Tablet | 768px |
| Desktop | 1440px |

### Verificações
- [ ] Sem scroll horizontal em 360px
- [ ] Sem scroll horizontal em 1440px
- [ ] Hierarquia clara: H1 > H2 > H3 > Body
- [ ] CTAs primários destacados com cor e shadow
- [ ] Espaçamento consistente com escala definida
- [ ] Contraste mínimo 4.5:1 em texto
- [ ] Anel de foco visível em elementos interativos

---

## Checklist de Implementação (Front-end)

### 1. Configuração Base
- [ ] Atualizar tailwind.config.js com cores, fonts, spacing
- [ ] Criar globals.css com @tailwind directives + CSS variables
- [ ] Configurar fonte Inter no layout

### 2. Componentes Reutilizáveis
- [ ] Button (primary, secondary, ghost)
- [ ] Link
- [ ] Card (default, glass)
- [ ] Input
- [ ] Container (max-w-7xl, mx-auto, px-4)

### 3. Layout Pages
- [ ] Header com glass effect
- [ ] Hero section
- [ ] Bento grid
- [ ] Como funciona (3 passos)
- [ ] Métricas
- [ ] Footer

### 4. Acessibilidade
- [ ] Adicionar skip-link
- [ ] Verificar anéis de foco
- [ ] Testar contraste cores
- [ ] Labels em inputs

### 5. Responsividade
- [ ] Mobile first (360px)
- [ ] Tablet (768px)
- [ ] Desktop (1440px)
- [ ] Testar sem scroll horizontal

---

## Arquivos a Modificar

| Arquivo | Ação |
|---------|------|
| tailwind.config.js | Atualizar theme.extend |
| globals.css | Adicionar CSS variables + reset |
| components/Button.tsx | Criar componente |
| components/Link.tsx | Criar componente |
| components/Card.tsx | Criar componente |
| components/Input.tsx | Criar componente |
| [locale]/page.tsx | Implementar home |

---

**Versão:** 1.0  
**Data:** 2026-02-17  
**Status:** Pronto para implementação
