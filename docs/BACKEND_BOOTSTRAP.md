# Backend bootstrap contract

## Current Supabase evidence

The connected project `farzam-erp-mvp` (`lssccfjhnkjpihmawjdd`) already contains:

- `private.auth_bootstrap_tokens`: one-time SHA-256 token hashes with `consumed_at`.
- `public.user_profiles`: linked to `auth.users`, with role enum and active flag.
- `private.mcp_agent_credentials`: hashed agent keys, allowed tool scopes, active/revoked state and last-use timestamp.

No duplicate bootstrap or MCP credential tables should be created.

## Bootstrap flow

1. Server-only setup endpoint accepts the initial key over TLS.
2. Server hashes the presented key and compares it to the private token table.
3. The token is consumed atomically; a consumed token cannot be reused.
4. The caller creates the first Supabase Auth user and profile in one controlled server flow.
5. Setup is closed when an active admin profile exists.
6. Rate-limit failures and append an audit event; never return whether a hash matched.

The raw key is never committed, logged, sent to the browser, or stored in plaintext.

## Security blocker before writes

Supabase inspection reports a critical advisory: `private.sales_document_sequences` has RLS disabled.
Do not expose or write through it until its access model is reviewed. The remediation candidate is:

```sql
ALTER TABLE private.sales_document_sequences ENABLE ROW LEVEL SECURITY;
```

Enabling RLS without the correct server-side policy can block the sequence service, so policy design and a verification query must happen before applying it.
