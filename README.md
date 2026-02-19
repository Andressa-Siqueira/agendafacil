# AgendaFácil - SaaS de Auto-Agendamento para Serviços Públicos

## Quick Start (Desenvolvimento Local)

### Pré-requisitos
- Node.js 18+
- Docker + Docker Compose
- pnpm (gerenciador de packages)

### Passos para rodar

```bash
# 1. Clone o projeto
git clone https://github.com/seu-org/agendafacil.git
cd agendafacil

# 2. Inicie os serviços de infraestrutura
docker compose up -d

# 3. Configure as variáveis de ambiente
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env

# 4. Instale as dependências
pnpm install

# 5. Rode as migrações do banco
cd apps/backend
pnpm run migration:run

# 6. Inicie o backend (em outro terminal)
cd apps/backend
pnpm run start:dev

# 7. Inicie o frontend (em outro terminal)
cd apps/frontend
pnpm run dev
```

### Acessos
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Docs: http://localhost:3001/api/docs
- PostgreSQL: localhost:5432 (user: agendafacil, pass: agendafacil_dev)
- Redis: localhost:6379

### Tenant de teste
- Domínio: `localhost:3000` (ou subdomínio configurado)
- Admin: admin@saude.cidade.gov.app / admin123
- Operador: operador@saude.cidade.gov.app / operador123
- Cidadão: CPF 123.456.789-00 / citizen123

---

## Estrutura do Projeto

```
agendafacil/
├── apps/
│   ├── backend/          # NestJS API
│   └── frontend/         # Next.js App
├── packages/
│   └── shared/           # Tipos e utilitários compartilhados
├── docker-compose.yml
└── docs/                 # Documentação do projeto
```

### Tecnologias
- **Backend:** NestJS, TypeScript, PostgreSQL, Redis, BullMQ
- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, React Query
- **Infra:** Docker, Docker Compose

---

## Scripts Úteis

```bash
# Development
pnpm dev:backend      # Inicia backend
pnpm dev:frontend     # Inicia frontend
pnpm dev:all          # Inicia ambos

# Database
pnpm migration:generate # Gera nova migração
pnpm migration:run      # Roda migrações
pnpm seed               # Popula dados de teste

# Testes
pnpm test              # Unit tests
pnpm test:e2e         # E2E tests
pnpm test:coverage    # Coverage report

# Build
pnpm build            # Build todos os apps
pnpm build:backend    # Build backend
pnpm build:frontend   # Build frontend
```

---

## Documentação

- [00 - Kickoff](docs/00-kickoff.md)
- [01 - UX/UI Design](docs/01-ux-design.md)
- [02 - Backend Architecture](docs/02-backend.md)
- [03 - Frontend Architecture](docs/03-frontend.md)
- [04 - Integration & Backlog](docs/04-integration-backlog.md)
