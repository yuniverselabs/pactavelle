# Security

Pactavelle is designed for private, noncommercial evaluation. Keep the repository private and never commit `.env` files, service-account JSON, private keys, Stripe keys, authentication tokens, session material or production provider credentials.

## Threat model

The initial prototype assumes untrusted public requests, malformed qualification inputs, direct calls to hidden or disabled operations, replayed job submissions, provider substitution, contract mutation, policy-screening failure, owner-authentication bypass attempts and accidental disclosure in receipts or the Observatory.

## Controls

- Zod `.strict()` schemas reject unknown fields and bound arrays, strings, numbers, enumerations and fixture identifiers.
- Only bundled fixture IDs are accepted. There is no arbitrary URL fetcher, upload handler, dynamic code execution or provider-supplied HTML rendering.
- Mandatory checks fail closed: failure is `ineligible`; uncertain or unavailable evidence is `held`; neither can execute.
- Synthetic jobs recheck qualification, bind the contract fingerprint and provider version, reject substitution and use idempotency keys to prevent duplicate reservations.
- Policy blocks quarantine output. Failure, cancellation-equivalent blocks and delivery failures release reservations; only completed synthetic delivery settles credits.
- Protected pages verify an HTTP-only Firebase session. Observatory access additionally requires the configured owner email.
- Server flags control consequential capabilities. Checkout and customer portal reject requests while purchasing is disabled. Agent, MCP, upload, marketplace and external execution routes do not exist.
- Mutating session and billing routes require same-origin requests and bounded request bodies. Public errors and operational status are sanitized.
- Authenticated and job-specific responses use private no-store caching. Security headers deny framing, restrict browser capabilities and limit resource origins.
- Receipt export uses an explicit safe shape and contains no credentials, session data or hidden environment values.

## Intentionally absent

There are no real providers, external URLs, uploads, agent transaction APIs, MCP server, marketplace listings, public registration, real payments, payouts, transferable balances or production credentials.

## Operational guidance

Disable a capability by setting its protected Vercel flag to `false` and redeploying. The owner-only Observatory lists the relevant variables but never their secret values and offers no activation controls.

Dependency audit findings must be reviewed before deployment. Apply updates only after testing framework compatibility; never use a forced major upgrade without review.

Report vulnerabilities through a private GitHub security advisory or the completed private security contact. Do not publish exploit details in a public issue.
