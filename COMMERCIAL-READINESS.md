# Commercial readiness

Do not enable purchasing, public registration, external providers, external URLs, uploads, agent APIs, MCP or marketplace behavior until every applicable item is complete and independently reviewed.

## Baseplate and business readiness

- [ ] Commercial hosting plan, production domain and authorized authentication domains
- [ ] Legal entity, address, support, legal, privacy and security contacts
- [ ] Counsel-reviewed Terms, Privacy Notice, Acceptable Use Policy, refund policy and governing-law terms
- [ ] Stripe live account, products, prices, webhook, tax review and financial controls
- [ ] Retention, deletion, backup, data-subject and account-deletion procedures
- [ ] Rate limiting, monitoring, alerting, audit logs and incident response
- [ ] Purchase, webhook, cancellation, refund and billing-portal tests
- [ ] No live secret in source, browser output, logs, receipts or Observatory

## Pactavelle provider and agent readiness

- [ ] Real provider identity, ownership, capability and version verification
- [ ] External-client authorization model and least-privilege scopes
- [ ] Agent credential issuance, rotation and revocation
- [ ] Provider contracts, service responsibilities and change-notification requirements
- [ ] Payment responsibility, provider payout controls and prohibited transfer review
- [ ] Dispute, refund, failed-delivery and evidence-challenge handling
- [ ] Tax, money-transmission, stored-value and marketplace regulatory review
- [ ] Production content screening, policy taxonomy and human-review operations
- [ ] Abuse reporting, enforcement appeals and repeat-offender controls
- [ ] Provider, job, receipt and audit-event data retention schedules
- [ ] Product claims, certification language and sector-specific legal review
- [ ] Application, infrastructure, authentication and provider-adapter security review
- [ ] Incident response exercises and provider compromise playbook
- [ ] Production monitoring for screening outages, substitutions, replay, anomalous credits and blocked output
- [ ] External URL isolation, egress policy and SSRF review if URL support is ever proposed
- [ ] Upload scanning, storage isolation and deletion controls if uploads are ever proposed

Commercial readiness requires explicit approval; checking this file does not activate a capability.
