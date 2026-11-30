# FARZAM Agent Config Replacement

Replace the matching files in your project's `.codex/agents/` directory with these files.

## Changes
- `ui_designer`: reasoning reduced from high to medium for the current design phase.
- `ux_auditor`: remains medium; clarified read-only review and evidence requirements.
- `inventory_assistant`: reasoning reduced from medium to low for routine inventory work.
- `frontend_engineer`: active for the explicitly approved local foundation frontend slice.
- `backend_engineer`: remains dormant until backend/database phase approval.
- `finance_reviewer`, `qa_reviewer`: retain high reasoning; finance remains read-only and QA reviews local implementation artifacts without editing.

## Important
These TOML files define custom-agent behavior and requested model settings. They do not guarantee that the named model is available in your Codex environment, automatically launch agents, or control the account's usage quota. Verify model availability in Codex.

Keep the global maximum of two concurrent subagents in `AGENTS.md`. Use one writer per file set and delegate read-only review only when useful. Do not use backend or production-capable roles before their phase is explicitly approved.
