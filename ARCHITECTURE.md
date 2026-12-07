# Architecture

## Layers

### Domain engine

`src/domain/qualification` owns strict acceptance-contract and provider-manifest parsing, canonical contract fingerprints, deterministic per-check evaluation, result semantics and sanitized receipts. It has no React dependency. A caller supplies the qualification timestamp so identical inputs and timestamps produce identical results.

Eligibility requires every mandatory check to pass. Explicit failures produce `ineligible`; unknown, uncertain or unavailable screening produces `held`. A result is scoped to the contract fingerprint, provider manifest version, suite version and fixture version.

`src/domain/jobs/synthetic-job.ts` owns browser-local synthetic job state. It rechecks qualification at submission, locks provider ID and version, rejects changed contracts, reserves illustrative credits idempotently, and releases or settles them according to deterministic fixture outcomes.

### Fixtures

`src/fixtures` contains versioned services, viewports, provider manifests, the `screenshot-fit/1.0` suite and harmless policy/delivery fixtures. Website hostnames use the reserved `example.test` namespace. No engine path fetches a URL.

### Application and server controls

`src/config/features.ts` validates protected feature flags and fails closed on invalid configuration. Next.js route handlers expose only sanitized health, catalog and schema data. Baseplate session, checkout, customer-portal and Stripe webhook boundaries remain server controlled. No agent, MCP, upload, marketplace or external-execution route exists.

### Interface

Server Components render public content and capability gates. `QualificationWorkbench` is the client boundary for temporary demo state and local receipt export. It calls the same domain engine used by tests and never becomes the source of authorization for a server capability.

### Authentication and persistence

Firebase Authentication and an HTTP-only Firebase session protect `/account`. `/observatory` additionally compares the verified Google email to `OBSERVATORY_ADMIN_EMAIL`. The public demo is browser-local and intentionally has no database. Firebase custom claims hold the minimum owner prototype record inherited from Baseplate.

## Future adapters

External provider adapters, durable owner-scoped jobs, agent credentials, MCP, payments, uploads and marketplaces are not implemented. Any future adapter must preserve the domain boundary, strict schemas, idempotency, owner scope, version binding, policy screening and fail-closed feature gates.
