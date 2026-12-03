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
