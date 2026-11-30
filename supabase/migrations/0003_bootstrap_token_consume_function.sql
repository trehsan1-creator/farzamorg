create or replace function public.consume_bootstrap_token(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'forbidden';
  end if;
  update private.auth_bootstrap_tokens
  set consumed_at = now()
  where token_hash = p_token_hash
    and consumed_at is null;
  return found;
end;
$$;

revoke all on function public.consume_bootstrap_token(text) from public, anon, authenticated;
grant execute on function public.consume_bootstrap_token(text) to service_role;
