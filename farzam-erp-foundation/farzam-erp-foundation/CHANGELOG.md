## 1.0.10 — 2026-12-03

### Security
- Enforced server-only `FARZAM_AGENT_CONTRACT_KEY` validation with constant-time comparison on proposal, queue, and approval handlers.
- Documented the required Vercel/server environment variable without committing any secret.

### Verification
- Code-level validation is committed; production redeploy and Supabase round-trip remain pending until the server secret and seeded data are configured.

## 1.0.9 — 2026-12-03

### Added
- Added a server-backed approval queue endpoint with bounded company scoping and limit validation.
- Updated the agent manifest to advertise the approval queue and guarded API endpoints.
- Marked the contract status as approval_queue_ready.

### Verification
- Queue handler enforces GET, contract key, UUID company scope, and a 1–100 limit.
- Full Supabase round-trip remains dependent on configured server credentials and seeded data.

# Changelog

All notable changes to this project are documented here.
