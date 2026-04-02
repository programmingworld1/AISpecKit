# Project Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)
Every line of code must be readable, maintainable, and intentional. Specifically:
- Follow established style guides and linting rules for the project's language(s); no lint errors are merged
- Functions do one thing; files have a single clear responsibility
- No dead code, commented-out blocks, or TODO items in merged code — open an issue instead
- All public APIs are documented with purpose, parameters, and return values
- Dependencies are justified; prefer standard library or well-maintained packages over custom reimplementations
- Code reviews must check for clarity, not just correctness — if a reviewer cannot understand it quickly, rewrite it

### II. Testing Standards (NON-NEGOTIABLE)
Quality is proven by tests, not assumed. Test discipline is mandatory at every level:
- **Unit tests**: every non-trivial function has unit tests covering the happy path, edge cases, and error cases
- **Integration tests**: every integration point (APIs, databases, queues, external services) has integration tests against real or containerized dependencies — no mocks at the integration boundary
- **Test-First by default**: for new features, write failing tests before implementation (Red → Green → Refactor)
- Minimum coverage gate: 80% line coverage; coverage regressions block merge
- Flaky tests are treated as bugs — fix or delete them, never skip
- Test names describe behavior, not implementation (`should return 404 when user not found`, not `test_get_user_2`)

### III. User Experience Consistency
Every user-facing surface must feel like it belongs to the same product:
- Design tokens (colors, spacing, typography, motion) are defined centrally; no hard-coded values in UI code
- Component library is the single source of truth for UI elements — build in the library first, consume in the product
- Interaction patterns (form submission, error display, loading states, empty states) are standardized and reused
- Accessibility is not optional: WCAG 2.1 AA compliance required on all user-facing screens
- Error messages are written for users, not developers — plain language, actionable guidance, no stack traces exposed
- UI changes require design review before implementation; divergence from the design system requires explicit sign-off

### IV. Performance Requirements
Performance is a feature and is measured, not estimated:
- **Response time**: P95 API response time ≤ 200 ms under expected load; alert threshold at 500 ms
- **Page load**: Time-to-interactive ≤ 3 s on a mid-range device on a 4G connection (Lighthouse score ≥ 90)
- **Regression prevention**: performance benchmarks run in CI; a ≥ 10% regression in any tracked metric blocks merge
- Database queries are reviewed for N+1 patterns; ORM-generated queries are checked via query logging in development
- Assets (images, fonts, scripts) are optimized and served with appropriate caching headers
- Profiling data is required before optimizing — no premature optimization without measurement

## Quality Gates

All of the following must pass before any code is merged:
- Linter and formatter checks pass with zero warnings
- All tests pass (unit + integration)
- Coverage gate met (≥ 80%)
- No performance regression (≥ 10% degradation blocks merge)
- Accessibility checks pass on affected UI surfaces
- At least one peer code review approved

## Development Workflow

1. Open an issue or spec before starting work on non-trivial features
2. Create a branch from `main`; branch names follow `<type>/<short-description>` (e.g., `feat/user-auth`, `fix/login-redirect`)
3. Write tests first for new behavior
4. Submit a PR with a description that links the issue and summarizes what changed and why
5. Address all review comments before merging; do not merge your own PR without review
6. Squash-merge to `main`; commit message follows Conventional Commits format

## Governance

This constitution supersedes all other development practices. Amendments require:
1. A written proposal explaining the change and the motivation
2. Discussion and approval from at least two maintainers
3. An updated version entry below

No principle may be suspended "temporarily" — if a rule cannot be followed in a specific case, amend it properly.

**Version**: 1.0.0 | **Ratified**: 2026-04-02 | **Last Amended**: 2026-04-02
