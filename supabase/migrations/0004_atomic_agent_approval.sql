-- Atomic human approval transition for Agent proposals.
create or replace function public.apply_agent_approval(
  p_proposal_id uuid,
  p_proposal_version integer,
  p_decision text,
  p_decided_by uuid,
  p_note text default null
)
returns table (proposal_id uuid, status public.proposal_status, version integer)
language plpgsql
security definer
set search_path = public, private
as $$
declare
  current_row public.agent_proposals%rowtype;
  next_status public.proposal_status;
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'forbidden';
  end if;
  if p_decision not in ('APPROVED', 'REJECTED', 'CLARIFICATION_REQUESTED') then
    raise exception 'invalid_decision';
  end if;

  select * into current_row
  from public.agent_proposals
  where id = p_proposal_id
  for update;

  if not found then raise exception 'proposal_not_found'; end if;
  if current_row.version <> p_proposal_version then raise exception 'stale_proposal_version'; end if;
  if current_row.status <> 'PENDING_APPROVAL' then raise exception 'proposal_not_pending'; end if;

  next_status := case p_decision
    when 'APPROVED' then 'APPROVED'::public.proposal_status
    when 'REJECTED' then 'REJECTED'::public.proposal_status
    else 'NEEDS_INFORMATION'::public.proposal_status
  end;

  insert into public.proposal_approvals(proposal_id, proposal_version, decision, decided_by, note)
  values (p_proposal_id, current_row.version, p_decision, p_decided_by, p_note);

  update public.agent_proposals
  set status = next_status, version = version + 1, updated_at = now()
  where id = p_proposal_id;

  return query select p_proposal_id, next_status, current_row.version + 1;
end;
$$;

revoke all on function public.apply_agent_approval(uuid, integer, text, uuid, text) from public, anon, authenticated;
grant execute on function public.apply_agent_approval(uuid, integer, text, uuid, text) to service_role;
