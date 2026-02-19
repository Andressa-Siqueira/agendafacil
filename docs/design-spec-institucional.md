# Design Spec - AgendaFácil Institucional

## 1. Direção Visual e Princípios de UX

### Visão Geral
Design institucional para serviços públicos - confiável, profissional, limpo e acessível.

### Princípios Fundamentais
- **Institucional/Governo**: Confiabilidade, seriedade, transparência
- **Clean e Minimalista**: Espaços amplos, hierarchy clara, sem distrações
- **Acessibilidade WCAG AA**: Contraste adequado, foco visível, navegação por teclado
- **Cores Sóbrias**: Azul governo como cor primária, neutros como secundárias

### Diretrizes de Acessibilidade
- Contraste mínimo 4.5:1 para texto normal
- Contraste mínimo 3:1 para texto grande (18px+ ou 14px+ bold)
- Foco visível em todos elementos interativos (outline 2px solid)
- Alvo de toque mínimo 44x44px
- Sem informação apenas por cor

---

## 2. Tokens de Design

### Cores

#### Paleta Primária - Azul Governo
```css
--gov-blue-50: #eff6ff;    /* Azul mais claro - backgrounds */
--gov-blue-100: #dbeafe;   /* Azul muito claro - backgrounds */
--gov-blue-200: #bfdbfe;   /* Azul claro - bordas */
--gov-blue-300: #93c5fd;   /* Azul - bordas/ ícones */
--gov-blue-400: #60a5fa;   /* Azul médio - acentos */
--gov-blue-500: #3b82f6;   /* Azul governo - primary */
--gov-blue-600: #2563eb;   /* Azul escuro - hover primary */
--gov-blue-700: #1d4ed8;   /* Azul mais escuro - pressed */
--gov-blue-800: #1e40af;   /* Azul escuro - text emphasis */
--gov-blue-900: #1e3a8a;   /* Azul mais escuro - text */
```

#### Cores Neutras
```css
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-200: #e5e7eb;
--gray-300: #d1d5db;
--gray-400: #9ca3af;
--gray-500: #6b7280;
--gray-600: #4b5563;
--gray-700: #374151;
--gray-800: #1f2937;
--gray-900: #111827;
```

#### Cores de Feedback (Acessíveis)
```css
--success-50: #ecfdf5;
--success-600: #059669;  /* Verde escuro - texto WCAG AA */
--success-700: #047857;

--warning-50: #fffbeb;
--warning-600: #d97706;  /* Amarelo escuro - texto WCAG AA */
--warning-700: #b45309;

--danger-50: #fef2f2;
--danger-600: #dc2626;  /* Vermelho escuro - texto WCAG AA */
--danger-700: #b91c1c;

--info-50: #eff6ff;
--info-600: #2563eb;    /* Azul - texto WCAG AA */
--info-700: #1d4ed8;
```

#### Cores de Fundo
```css
--background: #ffffff;
--background-alt: #f9fafb;
--surface: #ffffff;
--surface-elevated: #ffffff;
```

#### Cores de Texto
```css
--foreground: #1f2937;     /* Gray 800 - texto principal */
--foreground-muted: #4b5563; /* Gray 600 - texto secundário */
--foreground-subtle: #6b7280; /* Gray 500 - texto terciário */
```

### Tipografia

#### Família
- **Principal**: 'Inter', system-ui, -apple-system, sans-serif
- **Fallback**: 'Segoe UI', Roboto, Helvetica, Arial

#### Escala
```css
--text-xs: 0.75rem;      /* 12px - labels pequeno */
--text-sm: 0.875rem;     /* 14px - labels, texto pequeno */
--text-base: 1rem;       /* 16px - texto corpo */
--text-lg: 1.125rem;     /* 18px - texto destaque */
--text-xl: 1.25rem;      /* 20px - subtítulos */
--text-2xl: 1.5rem;      /* 24px - títulos pequenos */
--text-3xl: 1.875rem;    /* 30px - títulos seções */
--text-4xl: 2.25rem;     /* 36px - títulos principais */
--text-5xl: 3rem;        /* 48px - heros */
```

#### Pesos
```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

#### Line Height
```css
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.625;
```

### Spacing (Escala 4px)
```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
```

### Border Radius
```css
--radius-sm: 0.25rem;    /* 4px - inputs, botões pequenos */
--radius-md: 0.375rem;   /* 6px - buttons, inputs */
--radius-lg: 0.5rem;     /* 8px - cards, modais */
--radius-xl: 0.75rem;    /* 12px - cards grandes */
--radius-2xl: 1rem;      /* 16px - containers */
--radius-full: 9999px;   /* pills, avatars */
```

### Shadows (Sutis e Acessíveis)
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
```

---

## 3. Componentes

### 3.1 Header

**Estrutura:**
- Logo (esquerda)
- Navegação central (links com gap 2rem)
- CTA button (direita)
- Menu mobile (hambúrguer)

**Especificações:**
- Height: 64px (desktop), 56px (mobile)
- Background: white com border-bottom
- Position: sticky top
- Z-index: 50
- Nav links: gray-700 default, gov-blue-600 hover
- Focus: outline 2px gov-blue-500 offset 2px

**Estados:**
- Default: white background
- Scrolled: shadow-md
- Mobile menu open: slide down animation

### 3.2 Button

**Variantes:**

| Variante | Background | Text | Border | Hover |
|----------|------------|------|--------|-------|
| Primary | gov-blue-600 | white | none | gov-blue-700 |
| Secondary | white | gray-700 | gray-300 | bg-gray-50 |
| Ghost | transparent | gray-600 | none | bg-gray-100 |
| Danger | danger-600 | white | none | danger-700 |

**Tamanhos:**
- sm: px-3 py-1.5 text-sm
- md: px-4 py-2 text-base
- lg: px-6 py-3 text-lg

**Estados:**
- Default: conforme acima
- Hover: darken 10%, translateY -1px
- Focus: outline 2px gov-blue-500, outline-offset 2px
- Active: translateY 0, darken 15%
- Disabled: opacity 0.5, cursor not-allowed

**Especificações acesso:**
- Min height: 44px
- Focus ring: 2px solid, offset 2px
- Contrast ratio: > 4.5:1

### 3.3 Input

**Estrutura:**
- Label (obrigatório se required)
- Input field
- Helper text (opcional)
- Error message (quando aplicável)

**Estados:**
- Default: border gray-300, bg white
- Focus: border gov-blue-500, ring 2px gov-blue-500/20
- Error: border danger-500, text danger-600
- Disabled: bg gray-100, cursor not-allowed
- Required: label com asterisco

**Especificações:**
- Height: 44px (mínimo toque)
- Border radius: radius-md
- Padding: px-4
- Label: font-medium, gray-700
- Error: text-sm, danger-600

### 3.4 Card

**Estrutura:**
- Container com border e shadow
- Padding interno
- Opcional: header, content, footer

**Estados:**
- Default: white bg, gray-200 border, shadow-sm
- Hover: shadow-md, border gov-blue-200 (se interativo)
- Focus-within: ring gov-blue-500 (se contém links/inputs)

**Especificações:**
- Border radius: radius-lg
- Padding: space-6
- Border: 1px solid

### 3.5 Alert

**Tipos:**

| Tipo | Background | Border | Icon Color | Text Color |
|------|------------|--------|------------|------------|
| Info | info-50 | info-200 | info-600 | info-800 |
| Success | success-50 | success-200 | success-600 | success-800 |
| Warning | warning-50 | warning-200 | warning-600 | warning-800 |
| Error | danger-50 | danger-200 | danger-600 | danger-800 |

**Estrutura:**
- Icon (esquerda)
- Content (título + descrição)
- Close button (opcional)

**Especificações:**
- Border radius: radius-lg
- Padding: space-4
- Icon: 20x20px

---

## 4. Layouts

### 4.1 Landing (Tenant)

**Estrutura:**
```
Header (sticky)
  - Logo
  - Nav: Como Funciona | Benefícios | Contato
  - CTA: Entrar

Hero Section
  - Título principal
  - Subtítulo
  - CTAs: Agendar Agora | Saber Mais

Features Section (Como Funcionar)
  - 3 cards em grid
  - Ícone + título + descrição

Benefits Section (Por Que Usar)
  - Grid 2x2 ou 3 colunas
  - Cards com ícone

Metrics Section
  - 4 métricas em grid
  - Números grandes + labels

Footer
  - Logo + descrição
  - Links: Institucional | Serviços | Contato
  - Copyright
```

**Responsivo:**
- Mobile: 1 coluna
- Tablet (sm): 2 colunas
- Desktop (lg): 4 colunas

### 4.2 Auth (Login/Register)

**Estrutura:**
```
Container central (max-width 400px)
  - Logo + título
  - Formulário
  - Links: Esqueci senha | Criar conta
  - Divisor social login
```

### 4.3 Citizen (App)

**Estrutura:**
```
TopBar
  - Logo tenant
  - Search
  - User menu

Container principal
  - Sidebar ou tabs
  - Conteúdo
```

### 4.4 Admin

**Estrutura:**
```
Sidebar (240px)
  - Logo
  - Menu itens com ícones
  - User info

Main content
  - Header com breadcrumbs
  - Conteúdo
```

### 4.5 Operator

**Estrutura:**
```
Header
  - Logo tenant
  - Operator info
  - Quick actions

Painel do dia
  - Timeline/agenda
  - Lista de agendamentos
  - Actions
```

---

## 5. Critérios de Aceite Visuais

### Acessibilidade
- [ ] Contraste texto/cor de fundo >= 4.5:1
- [ ] Contraste texto grande >= 3:1
- [ ] Foco visível em todos elementos interativos
- [ ] Alvo de toque >= 44x44px
- [ ] Labels em todos inputs
- [ ] Mensagens de erro descritivas
- [ ] Navegação por teclado funcional

### Visual
- [ ] Sem estilos default de link (underline, blue)
- [ ] Border radius consistente
- [ ] Espaçamento consistente (escala 4px)
- [ ] Sombras sutis
- [ ] Cores institucionais (azul governo)
- [ ] Títulos e textos hierarchy clara

### Responsividade
- [ ] Funcional em 360px (mobile)
- [ ] Funcional em 1440px (desktop)
- [ ] Menu mobile colapsável
- [ ] Grid responsivo

### Comportamento
- [ ] Hover states em todos elementos interativos
- [ ] Transições suaves (150-200ms)
- [ ] Loading states quando apropriado
- [ ] Estados de erro claros
- [ ] Estados de disabled claros
