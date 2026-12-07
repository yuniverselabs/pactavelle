# Pactavelle

Pactavelle is task-specific qualification infrastructure for AI agents. It helps a person or software agent define an exact acceptance contract, compare provider manifests against the same mandatory checks, inspect passed and failed evidence, and carry the selected contract into a bounded job.

> Know it can deliver before you delegate.

## Current release

This repository contains a private, noncommercial prototype built from SaaS Baseplate. The implemented product includes:

- A polished public product site, explanation, developer documentation, prelaunch pricing and legal pages.
- A deterministic, framework-independent qualification engine using strict Zod schemas.
- A guided browser-local demonstration using three synthetic provider manifests and bundled `*.example.test` website fixtures.
- Per-check qualification evidence, sanitized JSON receipt export and a deterministic synthetic job ledger.
- Owner-only Google/Firebase access, the read-only Pactavelle Observatory and Baseplate security controls.
- Read-only `/api/health`, `/api/catalog`, `/api/qualification/schema`, `/openapi.json` and `/llms.txt` interfaces.

Providers, websites, tasks, outputs and demo credits are synthetic. There are no real payments, payouts, transferable balances, uploads, external URLs, live provider services, marketplace listings, agent transaction endpoints, MCP endpoints or certification claims.

## Local development

1. Copy `.env.example` to `.env.local` and configure only the owner Firebase values you need.
2. Run `npm install`.
3. Run `npm run dev` and open <http://localhost:5446>.
4. Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` before review.

The public demo needs no credentials or persistence. Authentication requires the Firebase values described in [SETUP.md](SETUP.md).

## Documentation

- [SETUP.md](SETUP.md) — local, Firebase, feature-flag and Vercel configuration.
- [ARCHITECTURE.md](ARCHITECTURE.md) — domain, fixtures, application, UI and adapter boundaries.
- [SECURITY.md](SECURITY.md) — threat model and fail-closed controls.
- [PRODUCT-BOUNDARIES.md](PRODUCT-BOUNDARIES.md) — implemented, synthetic, disabled and planned capabilities.
- [COMMERCIAL-READINESS.md](COMMERCIAL-READINESS.md) — requirements that must be completed before commercial use.

Do not deploy, merge to `main`, enable purchasing or add production credentials without explicit approval.
