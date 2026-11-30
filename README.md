# FARZAM — Codex starter kit
This is an English, design-first project specification and orchestration kit, not a running application. Extract all contents into the root of a NEW local Codex project, keeping `.codex/`. Add your logo and palette to `assets/brand/`. Do not overwrite an existing project configuration without reviewing differences.
## Setup
1. Open folder as local project in Codex desktop, trust only after reviewing files; sign in via ChatGPT subscription. In Settings → Plugin Marketplaces → Add, source `https://github.com/google-labs-code/stitch-skills`, Git ref `main`, optional sparse paths `.agents/plugins`, `plugins/stitch-design`, `plugins/stitch-utilities`. Install `stitch-design` and `stitch-utilities`. Leave `stitch-build` for after design approval. The official CLI alternative (single line, PowerShell friendly) is:
   `codex plugin marketplace add google-labs-code/stitch-skills --ref main --sparse .agents/plugins --sparse plugins/stitch-design --sparse plugins/stitch-utilities`
2. Ensure existing Stitch MCP works; do not replace its config or commit its API key. See https://stitch.withgoogle.com/docs/mcp/setup and https://github.com/google-labs-code/stitch-skills . Reload Codex if necessary. Use available plugin skills for screen generation, design system and design documentation.
3. Custom agents: `.codex/agents/*.toml` and `.codex/config.toml` included. New Codex versions discover project-scoped agents when the project is trusted; start a fresh thread after adding files. Ask parent to list recognized agents and use the specialist names. If model unavailable in picker, edit TOML to a supported model or remove model override; no API billing. Permissions inherited from parent; read-only agent instructions are not a hard sandbox. Use normal permissions, no full-access bypass.
4. Select GPT-6.2 Sol (high for design lead if available) in composer. Paste `prompts/01_START_DESIGN.md`. Codex should read docs and send design commands to Stitch. Do not paste whole kit into Stitch manually. If using Stitch directly, attach logo/palette and provide `docs/STITCH_DESIGN_BRIEF.md` plus master context (or relevant excerpts if upload unsupported).
5. Review initial style and actual screen links. Use `prompts/02_CONTINUE_AFTER_STYLE.md`; review full UI before allowing implementation. Later use `prompts/03_IMPLEMENT_AFTER_APPROVAL.md`.
## Files
- AGENTS.md: durable concise Codex instructions.
- docs/FARZAM_ERP_MASTER_CONTEXT.md: original context preserved, authoritative new requirements in section 15.
- docs/STITCH_DESIGN_BRIEF.md: full design screen matrix, UI behavior, acceptance criteria.
- docs/ACCOUNTING.md: draft chart, reasons, journal templates, algorithms and policy gates.
- docs/ARCHITECTURE.md: stack, database logical schema, security, testing.
- docs/AGENT_API.md: runtime Muse, MCP/API, evidence, approvals, example.
- docs/ROADMAP.md: phased execution and usage optimization.
- docs/STATUS.md: checkpoint, update every batch.
- .codex/: project-local development subagent configs; different from Muse runtime.
## References
Verified documentation links for Codex configuration/model strategy and official Stitch marketplace:
https://developers.openai.com/codex/guides/agents-md
https://developers.openai.com/codex/subagents
https://developers.openai.com/api/docs/guides/model-selection
https://github.com/google-labs-code/stitch-skills
Actual model access, plugin installation and Stitch connection are not tested in your desktop. Tax/accounting policy and live data hosting require approval. No repo, database, Stitch project or Vercel deployment was created by this kit.
