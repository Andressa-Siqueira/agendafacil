# [ORQUESTRADOR] ETAPA 4 — Integração & Backlog

## Validação de Consistência

### Telas ↔ APIs ✅
| Tela | Endpoint(s) | Status |
|------|-------------|--------|
| Login | POST /api/auth/login | ✅ |
| Register | POST /api/auth/register | ✅ |
| Lista serviços | GET /api/services | ✅ |
| Detalhe serviço | GET /api/services/:id | ✅ |
| Wizard - Unidades | GET /api/units?serviceId=X | ✅ |
| Wizard - Datas | GET /api/availability/dates | ✅ |
| Wizard - Horários | GET /api/availability/slots | ✅ |
| Confirmar booking | POST /api/bookings | ✅ |
| Meus agendamentos | GET /api/bookings/my | ✅ |
| Detalhe booking | GET /api/bookings/:id | ✅ |
| Reagendar | PATCH /api/bookings/:id/reschedule | ✅ |
| Cancelar | PATCH /api/bookings/:id/cancel | ✅ |
| Painel operador | GET /api/bookings?date&unitId | ✅ |
| Check-in | PATCH /api/bookings/:id/checkin | ✅ |
| Status update | PATCH /api/bookings/:id/status | ✅ |
| CRUD serviços | POST/PATCH/DELETE /api/services | ✅ |
| CRUD unidades | POST/PATCH /api/units | ✅ |
| Grades horárias | CRUD /api/schedule-templates | ✅ |
| Feriados | CRUD /api/holidays | ✅ |
| Relatórios | GET /api/admin/reports/bookings | ✅ |
| Auditoria | GET /api/admin/audit | ✅ |
| Config tenant | GET/PATCH /api/tenant/settings | ✅ |
| Traduções | GET/PUT /api/translations | ✅ |

### APIs ↔ Dados ✅
- Todas as tabelas têm tenant_id
- Todos os endpoints filtram por tenant_id via middleware
- RBAC guards mapeados para cada endpoint
- Booking usa advisory lock + transaction

### Ajustes Identificados
1. **GET /api/units** precisa aceitar `?serviceId=X` para filtrar unidades que oferecem o serviço (via service_units) → **Ajustado**
2. **Reschedule** precisa de body `{ date, start_time }` + validar disponibilidade → **Ajustado**
3. **Protocol generation** — usar sequence por tenant: `AGD-{YEAR}-{SEQ:5}` → **Definido**

---

## Backlog Priorizado (Sprints)

### Sprint 1 — Fundação (1 semana)
| # | Story | Critérios de Aceite | Prioridade |
|---|-------|---------------------|------------|
| 1.1 | Setup monorepo + Docker | `docker compose up` sobe postgres+redis; apps compilam | P0 |
| 1.2 | Tenant resolver middleware | Subdomínio → tenant_id; 404 se tenant inválido; cache Redis | P0 |
| 1.3 | Auth: register + login + JWT | Cidadão se cadastra e loga; token com tenant_id+role; refresh funciona | P0 |
| 1.4 | RBAC guards | Rotas admin bloqueiam cidadão; rotas operador bloqueiam cidadão | P0 |
| 1.5 | DB migrations (todas as tabelas) | Todas as 14 tabelas criadas; seeds de tenant de teste | P0 |
| 1.6 | i18n setup (FE) | Locale switcher funciona; textos em pt-BR e en-US | P0 |
| 1.7 | Layout base (FE) | TopBar + Sidebar + Footer renderizam; responsivo | P1 |

### Sprint 2 — Core Booking (1 semana)
| # | Story | Critérios de Aceite | Prioridade |
|---|-------|---------------------|------------|
| 2.1 | CRUD serviços (Admin) | Admin cria/edita/desativa serviço; validações | P0 |
| 2.2 | CRUD unidades + recursos (Admin) | Admin cria unidade com recursos | P0 |
| 2.3 | Grade horária (Admin) | Admin configura horários por dia da semana por serviço/unidade | P0 |
| 2.4 | Engine de disponibilidade | GET dates retorna dias com vagas; GET slots retorna horários com contagem | P0 |
| 2.5 | Criar agendamento | Cidadão completa wizard; booking criado atomicamente; protocolo gerado | P0 |
| 2.6 | Anti-overbooking | Dois cidadãos no mesmo slot com 1 vaga: segundo recebe 409 | P0 |
| 2.7 | Tela de confirmação + QR | Protocolo + QR exibidos; dados corretos | P0 |

### Sprint 3 — Operações (1 semana)
| # | Story | Critérios de Aceite | Prioridade |
|---|-------|---------------------|------------|
| 3.1 | Meus agendamentos (Cidadão) | Lista com status; filtro por ativo/passado | P0 |
| 3.2 | Cancelar agendamento | Cidadão cancela dentro do prazo; fora do prazo = erro | P0 |
| 3.3 | Reagendar agendamento | Cidadão escolhe novo horário; antigo fica RESCHEDULED | P0 |
| 3.4 | Painel do operador | Lista do dia por unidade; filtro por status | P0 |
| 3.5 | Check-in + status | Operador faz check-in; marca atendido/ausente | P0 |
| 3.6 | Feriados e exceções | Admin cadastra feriado; dia bloqueado na disponibilidade | P1 |
| 3.7 | Notificação e-mail (confirmação) | E-mail enviado ao criar booking; template com locale | P1 |

### Sprint 4 — Admin & Polish (1 semana)
| # | Story | Critérios de Aceite | Prioridade |
|---|-------|---------------------|------------|
| 4.1 | Relatórios básicos | Admin vê agendamentos por período; taxa de ausência | P1 |
| 4.2 | Trilha de auditoria | Admin vê log de ações; filtro por data/ação/ator | P1 |
| 4.3 | Traduções de conteúdo | Admin edita nome/descrição do serviço em en-US | P1 |
| 4.4 | Config do tenant | Admin ajusta regras (antecedência, cancelamento) | P1 |
| 4.5 | Gerenciar operadores | Admin cria/desativa operadores | P1 |
| 4.6 | Lembrete 24h (job) | Job roda diariamente; envia e-mail de lembrete | P2 |
| 4.7 | Testes anti-vazamento | Teste e2e: tenant A não acessa dados de tenant B | P0 |

---

## Estratégia de Testes

### Unit Tests
- **Back-end:** Jest + supertest
  - Availability engine (geração de slots, feriados, capacidade)
  - Auth service (hash, JWT, refresh rotation)
  - Booking service (validações, regras de cancelamento)
  - Tenant resolver (parse subdomain, cache)
- **Front-end:** Vitest + Testing Library
  - Componentes UI (Button, Input, Badge, Modal)
  - BookingWizard (navegação entre steps)
  - Hooks (useServices, useAvailableSlots)

### Integration Tests
- **Back-end:** Jest + supertest + test DB
  - Fluxo completo: register → login → book → cancel
  - Overbooking: 2 requests simultâneos
  - RBAC: cidadão tenta acessar rota admin → 403
  - Tenant isolation: request com tenant A tenta acessar booking de tenant B → 404

### E2E Tests
- **Playwright**
  - Cidadão: cadastro → agendar → ver protocolo → cancelar
  - Operador: login → check-in → marcar atendido
  - Admin: criar serviço → configurar grade → ver relatório

### Checklist de Segurança Multi-Tenant
- [ ] Toda query de negócio filtra tenant_id
- [ ] Token JWT contém tenant_id validado pelo servidor
- [ ] Tenant_id do token é comparado com tenant_id do recurso acessado
- [ ] Subdomínio inválido retorna 404 (não 500)
- [ ] Cidadão de tenant A não vê serviços de tenant B
- [ ] Cidadão de tenant A não consegue criar booking em tenant B
- [ ] Admin de tenant A não vê usuários de tenant B
- [ ] Audit log sempre registra tenant_id
- [ ] Cache Redis é particionado por tenant_id (key prefix)
- [ ] Teste automatizado anti-vazamento roda no CI

---

## TASK BOARD (Atualizado)

### Done ✅
- ETAPA 0: Kickoff (assumptions, MVP, out-of-scope)
- ETAPA 1: UX/UI (jornadas, telas, wireframes, design system)
- ETAPA 2: Back-end (modelo, APIs, auth, slots, auditoria)
- ETAPA 3: Front-end (rotas, componentes, i18n, hooks)
- ETAPA 4: Integração (consistência validada, backlog priorizado)

### Doing 🔄
- ETAPA 5: Skeleton de código + Docker

### To Do 📋
- (nenhum — todas as etapas de planejamento concluídas)
