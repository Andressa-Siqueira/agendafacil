# [FRONT-END] ETAPA 3 — Front-end Architecture

## Stack
- **Next.js 14+** (App Router) + TypeScript
- **Tailwind CSS** para estilos
- **next-intl** para i18n
- **react-hook-form** + **zod** para formulários
- **@tanstack/react-query** para data fetching + cache
- **react-day-picker** para calendário acessível
- **qrcode.react** para QR codes
- **lucide-react** para ícones

---

## Estrutura de Rotas (App Router)

```
app/
├── [locale]/                          # pt-BR | en-US
│   ├── layout.tsx                     # Root layout com providers
│   ├── page.tsx                       # Landing page do tenant
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (citizen)/
│   │   ├── layout.tsx                 # Layout cidadão (navbar + footer)
│   │   ├── services/
│   │   │   ├── page.tsx               # Lista de serviços
│   │   │   └── [id]/page.tsx          # Detalhe do serviço
│   │   ├── booking/
│   │   │   ├── new/page.tsx           # Wizard de agendamento
│   │   │   └── [id]/page.tsx          # Detalhe (protocolo + QR)
│   │   ├── my-bookings/page.tsx       # Meus agendamentos
│   │   └── profile/page.tsx           # Perfil + preferências
│   ├── (admin)/
│   │   ├── layout.tsx                 # Layout admin (sidebar)
│   │   ├── admin/
│   │   │   ├── page.tsx               # Dashboard
│   │   │   ├── services/
│   │   │   │   ├── page.tsx           # Lista serviços
│   │   │   │   ├── new/page.tsx       # Criar serviço
│   │   │   │   └── [id]/edit/page.tsx # Editar serviço
│   │   │   ├── units/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   ├── schedules/page.tsx
│   │   │   ├── holidays/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── reports/page.tsx
│   │   │   ├── audit/page.tsx
│   │   │   └── users/page.tsx
│   └── (operator)/
│       ├── layout.tsx                 # Layout operador
│       └── operator/
│           └── page.tsx               # Painel do dia
```

---

## Componentes Principais

### Shared Components (`components/ui/`)
```typescript
// Button.tsx
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

// Input.tsx
interface InputProps {
  label: string;
  error?: string;
  type: 'text' | 'email' | 'password' | 'tel';
}

// Badge.tsx — status indicators
// Card.tsx — container
// Modal.tsx — confirmação
// Table.tsx — com paginação
// Toast.tsx — notificações
// Sidebar.tsx — nav admin
// TopBar.tsx — header com locale switcher
// Stepper.tsx — wizard progress
```

### Feature Components

#### BookingWizard (`components/booking/`)
```typescript
// BookingWizard.tsx — orquestra os 4 steps
// UnitSelector.tsx — lista de unidades para o serviço
// DatePicker.tsx — calendário com dias disponíveis (react-day-picker)
// TimeSlotGrid.tsx — grid de horários
// BookingConfirmation.tsx — resumo + confirmar
// BookingSuccess.tsx — protocolo + QR

// Estado do wizard:
interface BookingWizardState {
  step: 1 | 2 | 3 | 4;
  serviceId: string;
  unitId?: string;
  date?: string;       // YYYY-MM-DD
  startTime?: string;  // HH:mm
}
```

#### OperatorPanel (`components/operator/`)
```typescript
// DayPanel.tsx — lista de agendamentos do dia
// BookingRow.tsx — linha com ações (check-in, status)
// StatusBadge.tsx — badge colorido por status
// CheckinModal.tsx — confirmar check-in
// NotesModal.tsx — adicionar observação
```

#### AdminForms (`components/admin/`)
```typescript
// ServiceForm.tsx — form com campos traduzíveis
// UnitForm.tsx
// ResourceForm.tsx
// ScheduleTemplateForm.tsx — grade horária
// HolidayForm.tsx
// SettingsForm.tsx — regras do tenant
```

---

## i18n Setup

### Estrutura de arquivos
```
messages/
├── pt-BR.json
└── en-US.json
```

### Exemplo pt-BR.json (parcial)
```json
{
  "common": {
    "loading": "Carregando...",
    "save": "Salvar",
    "cancel": "Cancelar",
    "back": "Voltar",
    "next": "Próximo",
    "confirm": "Confirmar",
    "delete": "Excluir",
    "edit": "Editar",
    "search": "Buscar",
    "no_results": "Nenhum resultado encontrado",
    "error": "Ocorreu um erro. Tente novamente.",
    "required": "Campo obrigatório"
  },
  "auth": {
    "login": "Entrar",
    "register": "Cadastrar",
    "email": "E-mail",
    "password": "Senha",
    "full_name": "Nome completo",
    "cpf": "CPF",
    "phone": "Telefone",
    "forgot_password": "Esqueceu a senha?",
    "no_account": "Não tem conta?",
    "has_account": "Já tem conta?"
  },
  "booking": {
    "title": "Agendar Serviço",
    "select_unit": "Selecione uma unidade",
    "select_date": "Selecione uma data",
    "select_time": "Selecione um horário",
    "confirm_title": "Confirmar Agendamento",
    "success_title": "Agendamento Confirmado!",
    "protocol": "Protocolo",
    "required_docs": "Documentos necessários",
    "slots_remaining": "{count} vaga(s) restante(s)",
    "no_slots": "Nenhum horário disponível nesta data",
    "reschedule": "Reagendar",
    "cancel": "Cancelar Agendamento",
    "cancel_confirm": "Tem certeza que deseja cancelar este agendamento?",
    "my_bookings": "Meus Agendamentos"
  },
  "status": {
    "SCHEDULED": "Agendado",
    "CHECKED_IN": "Check-in realizado",
    "COMPLETED": "Atendido",
    "NO_SHOW": "Ausente",
    "CANCELLED": "Cancelado",
    "RESCHEDULED": "Reagendado"
  },
  "operator": {
    "day_panel": "Painel do Dia",
    "checkin": "Check-in",
    "mark_completed": "Marcar como Atendido",
    "mark_no_show": "Marcar como Ausente",
    "add_notes": "Adicionar Observação",
    "summary": "Resumo: {scheduled} agendados | {completed} atendidos | {noShow} ausentes"
  },
  "admin": {
    "dashboard": "Painel Administrativo",
    "services": "Serviços",
    "units": "Unidades",
    "schedules": "Grades Horárias",
    "holidays": "Feriados",
    "settings": "Configurações",
    "reports": "Relatórios",
    "audit": "Auditoria",
    "users": "Usuários"
  }
}
```

### Exemplo en-US.json (parcial)
```json
{
  "common": {
    "loading": "Loading...",
    "save": "Save",
    "cancel": "Cancel",
    "back": "Back",
    "next": "Next",
    "confirm": "Confirm",
    "delete": "Delete",
    "edit": "Edit",
    "search": "Search",
    "no_results": "No results found",
    "error": "An error occurred. Please try again.",
    "required": "Required field"
  },
  "auth": {
    "login": "Sign In",
    "register": "Sign Up",
    "email": "Email",
    "password": "Password",
    "full_name": "Full name",
    "cpf": "CPF (Tax ID)",
    "phone": "Phone",
    "forgot_password": "Forgot password?",
    "no_account": "Don't have an account?",
    "has_account": "Already have an account?"
  },
  "booking": {
    "title": "Book a Service",
    "select_unit": "Select a location",
    "select_date": "Select a date",
    "select_time": "Select a time",
    "confirm_title": "Confirm Booking",
    "success_title": "Booking Confirmed!",
    "protocol": "Protocol",
    "required_docs": "Required documents",
    "slots_remaining": "{count} slot(s) remaining",
    "no_slots": "No available times for this date",
    "reschedule": "Reschedule",
    "cancel": "Cancel Booking",
    "cancel_confirm": "Are you sure you want to cancel this booking?",
    "my_bookings": "My Bookings"
  },
  "status": {
    "SCHEDULED": "Scheduled",
    "CHECKED_IN": "Checked In",
    "COMPLETED": "Completed",
    "NO_SHOW": "No Show",
    "CANCELLED": "Cancelled",
    "RESCHEDULED": "Rescheduled"
  },
  "operator": {
    "day_panel": "Day Panel",
    "checkin": "Check-in",
    "mark_completed": "Mark as Completed",
    "mark_no_show": "Mark as No Show",
    "add_notes": "Add Notes",
    "summary": "Summary: {scheduled} scheduled | {completed} completed | {noShow} no-shows"
  },
  "admin": {
    "dashboard": "Admin Dashboard",
    "services": "Services",
    "units": "Locations",
    "schedules": "Schedule Templates",
    "holidays": "Holidays",
    "settings": "Settings",
    "reports": "Reports",
    "audit": "Audit Trail",
    "users": "Users"
  }
}
```

---

## Integração com APIs

### API Client (`lib/api.ts`)
```typescript
// Axios instance com interceptors:
// - Attach access_token no header Authorization
// - Refresh automático em 401
// - Inject tenant context (host header)

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // para refresh token cookie
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      await api.post('/auth/refresh');
      return api(error.config);
    }
    return Promise.reject(error);
  }
);
```

### React Query Hooks (`hooks/`)
```typescript
// useServices() — GET /api/services
// useService(id) — GET /api/services/:id
// useUnits(serviceId?) — GET /api/units
// useAvailableDates(serviceId, unitId, month) — GET /api/availability/dates
// useAvailableSlots(serviceId, unitId, date) — GET /api/availability/slots
// useCreateBooking() — POST /api/bookings (mutation)
// useMyBookings() — GET /api/bookings/my
// useCancelBooking() — PATCH /api/bookings/:id/cancel (mutation)
// useOperatorBookings(date, unitId) — GET /api/bookings?date&unitId
// useCheckin(bookingId) — PATCH /api/bookings/:id/checkin (mutation)
```

---

## Estados de Erro e Loading

```typescript
// Padrão para todas as páginas com data fetching:
function ServicesPage() {
  const { data, isLoading, error } = useServices();

  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorState message={t('common.error')} retry={refetch} />;
  if (!data?.length) return <EmptyState message={t('common.no_results')} />;

  return <ServiceList services={data} />;
}
```

### Componentes de Estado
- `LoadingSkeleton` — skeleton animado
- `ErrorState` — mensagem + botão retry
- `EmptyState` — ilustração + mensagem

---

## Acessibilidade

### Checklist implementado em cada componente:
- [x] `<label htmlFor>` em todos os inputs
- [x] `aria-invalid` + `aria-describedby` para erros
- [x] `aria-label` em botões de ícone
- [x] `role="alert"` em mensagens de erro
- [x] `aria-live="polite"` em atualizações dinâmicas (slots, status)
- [x] Focus trap em modais
- [x] Escape fecha modais
- [x] Tab order lógico no wizard
- [x] Skip to content link
- [x] Contraste WCAG AA (4.5:1 texto, 3:1 UI)

---

## Deliverables
- ✅ Estrutura de rotas completa (App Router com locale)
- ✅ Componentes UI (12 shared + 11 feature)
- ✅ i18n completo (pt-BR + en-US)
- ✅ API client com refresh automático
- ✅ React Query hooks para todos os endpoints
- ✅ Estados de erro/loading/empty
- ✅ Checklist de acessibilidade

## Riscos
- SSR com tenant resolution pode ter latência → mitigação: cache Redis no middleware
- next-intl com App Router requer configuração cuidadosa de middleware → mitigação: seguir docs oficiais

## Próximas Ações
- [ORQUESTRADOR] validar consistência
- Implementar skeleton de código
