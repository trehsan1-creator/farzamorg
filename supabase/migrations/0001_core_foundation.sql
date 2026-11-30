-- FARZAM ERP core foundation
-- Server-side writes only for financial tables. Browser access is read-scoped by RLS.

create schema if not exists private;
create extension if not exists pgcrypto;

create type public.erp_role as enum ('ADMIN', 'SENIOR_ACCOUNTANT', 'ACCOUNTANT', 'AUDITOR', 'SALES', 'TREASURY', 'AI_AGENT');
create type public.creator_actor as enum ('HUMAN', 'AI_AGENT', 'SYSTEM_ETL');
create type public.account_category as enum ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'COGS', 'EXPENSE', 'CLOSING_SUMMARY');
create type public.normal_side as enum ('DEBIT', 'CREDIT');
create type public.period_status as enum ('OPEN', 'CLOSED');
create type public.voucher_status as enum ('DRAFT', 'FINALIZED', 'VOID');
create type public.proposal_status as enum ('DRAFT', 'NEEDS_INFORMATION', 'PENDING_APPROVAL', 'APPROVED', 'POSTED', 'REJECTED', 'FAILED', 'CONFLICT');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{2,32}$'),
  name_fa text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id),
  full_name text not null,
  role public.erp_role not null default 'ACCOUNTANT',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.fiscal_years (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  code text not null,
  title_fa text not null,
  jalali_start char(10) not null,
  jalali_end char(10) not null,
  start_date date not null,
  end_date date not null,
  status public.period_status not null default 'OPEN',
  created_at timestamptz not null default now(),
  unique (company_id, code),
  check (start_date <= end_date)
);

create table public.accounting_periods (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  fiscal_year_id uuid not null references public.fiscal_years(id),
  period_code text not null,
  start_date date not null,
  end_date date not null,
  status public.period_status not null default 'OPEN',
  closed_at timestamptz,
  closed_by uuid references auth.users(id),
  unique (fiscal_year_id, period_code),
  check (start_date <= end_date)
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  code text not null,
  name_fa text not null,
  category public.account_category not null,
  normal_balance public.normal_side not null,
  parent_id uuid references public.accounts(id),
  posting_allowed boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.parties (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  code text not null,
  display_name text not null,
  party_type text not null check (party_type in ('CUSTOMER', 'SUPPLIER', 'BOTH', 'OTHER')),
  legal_entity_type text,
  national_id text,
  economic_code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.source_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  event_type text not null,
  source_ref text not null,
  actor public.creator_actor not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (company_id, event_type, source_ref)
);

create table public.vouchers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  fiscal_year_id uuid not null references public.fiscal_years(id),
  period_id uuid not null references public.accounting_periods(id),
  voucher_no integer not null check (voucher_no > 0),
  status public.voucher_status not null default 'DRAFT',
  voucher_date date not null,
  voucher_date_jalali char(10) not null,
  description text not null,
  source_event_id uuid references public.source_events(id),
  idempotency_key text not null unique,
  created_by uuid references auth.users(id),
  created_by_actor public.creator_actor not null default 'HUMAN',
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (company_id, fiscal_year_id, voucher_no)
);

create table public.voucher_lines (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null references public.vouchers(id) on delete restrict,
  line_no smallint not null check (line_no > 0),
  account_id uuid not null references public.accounts(id),
  party_id uuid references public.parties(id),
  debit_rial numeric(24,0) not null default 0 check (debit_rial >= 0),
  credit_rial numeric(24,0) not null default 0 check (credit_rial >= 0),
  description text,
  unique (voucher_id, line_no),
  check ((debit_rial > 0 and credit_rial = 0) or (credit_rial > 0 and debit_rial = 0))
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  actor_user_id uuid references auth.users(id),
  actor_type public.creator_actor not null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  correlation_id uuid not null default gen_random_uuid(),
  facts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.agent_proposals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  operation text not null,
  status public.proposal_status not null default 'DRAFT',
  version integer not null default 1 check (version > 0),
  idempotency_key text not null unique,
  source jsonb not null default '{}'::jsonb,
  input_data jsonb not null default '{}'::jsonb,
  preview jsonb not null default '{}'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  missing_fields jsonb not null default '[]'::jsonb,
  rationale_fa text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.proposal_approvals (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.agent_proposals(id) on delete restrict,
  proposal_version integer not null,
  decision text not null check (decision in ('APPROVED', 'REJECTED', 'CLARIFICATION_REQUESTED')),
  decided_by uuid not null references auth.users(id),
  note text,
  created_at timestamptz not null default now()
);

create table private.auth_bootstrap_tokens (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  consumed_at timestamptz
);

create table private.mcp_agent_credentials (
  id uuid primary key default gen_random_uuid(),
  agent_key_hash text not null unique check (agent_key_hash ~ '^[0-9a-f]{64}$'),
  agent_name text not null unique,
  display_name text not null,
  allowed_tools text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

create index fiscal_years_company_status_idx on public.fiscal_years(company_id, status, start_date desc);
create index periods_company_status_idx on public.accounting_periods(company_id, status, start_date desc);
create index accounts_company_category_idx on public.accounts(company_id, category, code);
create index parties_company_name_idx on public.parties(company_id, lower(display_name));
create index source_events_company_type_idx on public.source_events(company_id, event_type, created_at desc);
create index vouchers_company_date_idx on public.vouchers(company_id, voucher_date desc);
create index voucher_lines_account_idx on public.voucher_lines(account_id, voucher_id);
create index audit_events_company_created_idx on public.audit_events(company_id, created_at desc);
create index proposals_company_status_idx on public.agent_proposals(company_id, status, created_at desc);
create index approvals_proposal_version_idx on public.proposal_approvals(proposal_id, proposal_version, created_at desc);

alter table public.companies enable row level security;
alter table public.user_profiles enable row level security;
alter table public.fiscal_years enable row level security;
alter table public.accounting_periods enable row level security;
alter table public.accounts enable row level security;
alter table public.parties enable row level security;
alter table public.source_events enable row level security;
alter table public.vouchers enable row level security;
alter table public.voucher_lines enable row level security;
alter table public.audit_events enable row level security;
alter table public.agent_proposals enable row level security;
alter table public.proposal_approvals enable row level security;
alter table private.auth_bootstrap_tokens enable row level security;
alter table private.mcp_agent_credentials enable row level security;

create policy user_profiles_self_read on public.user_profiles for select to authenticated using (id = (select auth.uid()));
create policy companies_member_read on public.companies for select to authenticated using (id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy fiscal_years_member_read on public.fiscal_years for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy periods_member_read on public.accounting_periods for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy accounts_member_read on public.accounts for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy parties_member_read on public.parties for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy proposals_member_read on public.agent_proposals for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy audit_member_read on public.audit_events for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));

revoke all on schema private from anon, authenticated;
revoke all on all tables in schema private from anon, authenticated;
