create index if not exists user_profiles_company_idx on public.user_profiles(company_id);
create index if not exists periods_closed_by_idx on public.accounting_periods(closed_by);
create index if not exists accounts_parent_idx on public.accounts(parent_id);
create index if not exists proposals_created_by_idx on public.agent_proposals(created_by);
create index if not exists audit_actor_idx on public.audit_events(actor_user_id);
create index if not exists proposal_approvals_decided_by_idx on public.proposal_approvals(decided_by);
create index if not exists voucher_lines_party_idx on public.voucher_lines(party_id);
create index if not exists vouchers_approved_by_idx on public.vouchers(approved_by);
create index if not exists vouchers_created_by_idx on public.vouchers(created_by);
create index if not exists vouchers_fiscal_year_idx on public.vouchers(fiscal_year_id);
create index if not exists vouchers_period_idx on public.vouchers(period_id);
create index if not exists vouchers_source_event_idx on public.vouchers(source_event_id);

create policy vouchers_member_read on public.vouchers for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy voucher_lines_member_read on public.voucher_lines for select to authenticated using (exists (select 1 from public.vouchers v where v.id = voucher_id and v.company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active)));
create policy source_events_member_read on public.source_events for select to authenticated using (company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active));
create policy approvals_member_read on public.proposal_approvals for select to authenticated using (exists (select 1 from public.agent_proposals p where p.id = proposal_id and p.company_id = (select company_id from public.user_profiles where id = (select auth.uid()) and is_active)));
