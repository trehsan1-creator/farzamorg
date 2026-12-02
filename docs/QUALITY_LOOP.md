# FARZAM ERP — Quality and self-improvement loop

This loop improves the product and its operating playbook, not by allowing an agent to rewrite its own rules, but by turning every verified result into explicit evidence for the next slice.

## Per-slice loop

1. **Define:** write the user job, roles, data contract, policy boundary and acceptance examples.
2. **Build:** implement one narrow vertical slice with the shared domain contract used by UI and Agent/MCP.
3. **Exercise:** run the user journey with synthetic data, including happy path, ambiguity, duplicate, missing evidence, unauthorized action and failure/retry.
4. **Inspect:** verify RTL layout, Persian numerals, currency labels, loading/error/empty states, accessibility and mobile behavior.
5. **Reconcile:** compare expected database effects with actual read-back results; verify balanced accounting, stock deltas, AR/AP and idempotency.
6. **Review:** record defects by severity, root cause category and regression test. Do not hide a limitation behind a green UI.
7. **Release:** create a backup/tag, bump version, update changelog and status, run build/typecheck, then deploy only the verified slice.
8. **Learn:** carry unresolved findings and reusable acceptance tests into the next slice. A failed gate blocks release and does not silently widen scope.

## Product scorecard

- **Usefulness:** user completes the intended job with fewer steps and less ambiguity.
- **Correctness:** server-calculated money, balanced journals and correct stock/AR/AP effects.
- **Agent parity:** the Agent can perform the same domain operation through the bounded MCP contract.
- **Trust:** evidence, factual rationale, policy version, approval identity and actual committed result are visible.
- **Clarity:** one primary action per surface, progressive disclosure and no unsupported claims.
- **Resilience:** idempotent retry, stale-approval conflict, unavailable-data state and rollback path are tested.

## Stop conditions

Do not ship when a critical accounting invariant fails, a sensitive operation bypasses approval, a result cannot be read back from the authoritative database, or the UI implies a posted/paid/submitted state that is not committed.
