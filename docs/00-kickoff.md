# [ORQUESTRADOR] ETAPA 0 — KICKOFF

## Assumptions (Suposições)

1. **Tenant = órgão público** (secretaria, prefeitura, autarquia). Cada tenant tem subdomínio próprio.
2. **Single DB, tenant_id em todas as tabelas de negócio.** Isolamento lógico, não físico.
3. **Auth própria** (e-mail + senha com bcrypt). OAuth/SSO fica para v2.
4. **Cidadão se cadastra com CPF + e-mail.** CPF é único por tenant (mesmo cidadão pode existir em tenants diferentes).
5. **Notificação MVP = e-mail** via abstração (interface `NotificationChannel`). SMS/WhatsApp = plug futuro.
6. **Idiomas MVP: pt-BR (default) e en-US.** Extensível via JSON de traduções.
7. **Sem pagamento.** Serviços públicos gratuitos no MVP.
8. **Deploy target: Docker Compose local.** Cloud deploy (ECS/K8s) = pós-MVP.
9. **Capacidade por slot:** cada slot pode ter N vagas (ex: 3 guichês atendendo simultaneamente).
10. **Pré-reserva (hold):** NÃO no MVP. Reserva é imediata e atômica.
11. **Timezone:** cada tenant configura seu timezone. Default = America/Sao_Paulo.
12. **File uploads:** NÃO no MVP (documentos do cidadão = texto/link).

## MVP Scope

### Cidadão
- [x] Cadastro / Login
- [x] Selecionar serviço → unidade → data → horário
- [x] Confirmar agendamento (protocolo + QR code)
- [x] Visualizar meus agendamentos
- [x] Reagendar (dentro das regras do tenant)
- [x] Cancelar (dentro das regras do tenant)
- [x] Receber e-mail de confirmação/lembrete/cancelamento

### Admin do Tenant
- [x] CRUD serviços (nome, duração, capacidade, docs necessários, instruções)
- [x] CRUD unidades (nome, endereço, timezone)
- [x] CRUD recursos (guichês/salas por unidade)
- [x] Configurar grade horária (horários de funcionamento por dia da semana)
- [x] Configurar feriados e exceções
- [x] Configurar regras (antecedência mínima/máxima, prazo cancelamento)
- [x] Relatórios básicos (agendamentos por período, taxa de ausência)
- [x] Trilha de auditoria

### Operador/Atendente
- [x] Painel do dia (lista de agendamentos por unidade/recurso)
- [x] Check-in do cidadão
- [x] Marcar status: atendido / ausente / remarcado
- [x] Adicionar observações

### Não-funcionais
- [x] Multi-Tenant com isolamento forte
- [x] i18n (pt-BR, en-US)
- [x] Acessibilidade básica (teclado, labels, contraste WCAG AA)
- [x] Logs estruturados (JSON) + auditoria
- [x] LGPD: minimização de dados, retenção configurável

## Out of Scope (v2+)

- OAuth / SSO / Login Gov.br
- SMS / WhatsApp (apenas interface preparada)
- Pagamentos
- Upload de documentos
- Fila de espera em tempo real
- Dashboard analytics avançado
- Deploy em cloud (ECS, K8s)
- Multi-database por tenant (sharding)
- Pré-reserva com hold/expiração
- App mobile nativo
- Integração com sistemas legados (e-SUS, etc.)

## Padrões Definidos

### Tenant Resolution
```
Request → Extract host header → Parse subdomain → Lookup tenants table (cache Redis 5min)
→ Inject tenant_id no request context → Todas as queries filtram por tenant_id
```

### i18n Strategy
- **UI:** arquivos JSON por locale (`/locales/pt-BR.json`, `/locales/en-US.json`)
- **Conteúdo admin:** tabela `translations` (entity_type, entity_id, locale, field, value)
- **E-mails:** templates Handlebars com locale do usuário
- **Resolução:** `user.preferred_locale` → `tenant.default_locale` → `pt-BR`

### Auth & RBAC
- Roles: `SUPER_ADMIN`, `TENANT_ADMIN`, `OPERATOR`, `CITIZEN`
- JWT com claims: `{ sub, tenant_id, roles[], iat, exp }`
- Refresh token em httpOnly cookie
- Access token: 15min, Refresh: 7d

---

## TASK BOARD

### Done ✅
- Definir Assumptions
- Definir MVP Scope
- Definir Out-of-Scope
- Definir padrões (tenant, i18n, auth)

### Doing 🔄
- ETAPA 1: UX/UI (Design)

### To Do 📋
- ETAPA 2: Back-end (modelo, APIs, auth, slots)
- ETAPA 3: Front-end (rotas, componentes, i18n)
- ETAPA 4: Integração e backlog final
- ETAPA 5: Skeleton + Docker
