# Pactavelle setup

## Local development

1. Use Node.js 20.19 or newer (or a currently supported newer LTS release).
2. Copy `.env.example` to `.env.local`. Never commit `.env.local`.
3. Install dependencies with `npm install`.
4. Start the site with `npm run dev`; local development uses <http://localhost:5446>.
5. The public site and synthetic demo work without Firebase or Stripe credentials.

## Firebase owner authentication

1. Create a separate Firebase project on an appropriate plan.
2. Enable Authentication → Google.
3. Add `localhost` and the eventual Vercel domain to Firebase Authorized Domains.
4. Create a Firebase web app and set `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` and `NEXT_PUBLIC_FIREBASE_PROJECT_ID`.
5. Create a narrowly scoped Firebase Admin service account and set server-only `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`.
6. Set `OBSERVATORY_ADMIN_EMAIL` to the single verified Google owner email. With `PUBLIC_REGISTRATION_ENABLED=false`, all other verified Google identities are denied server-side.

Public Firebase web configuration belongs in `NEXT_PUBLIC_*`; Admin credentials never do. The session route verifies Google as the sign-in provider and creates an HTTP-only cookie only after owner authorization.

## Protected capability flags

Set these in local environment and in protected Vercel environment settings:

```dotenv
PACTAVELLE_DEMO_ENABLED=true
QUALIFICATION_ENABLED=true
SYNTHETIC_JOBS_ENABLED=true
AGENT_API_ENABLED=false
MCP_ENABLED=false
PUBLIC_REGISTRATION_ENABLED=false
EXTERNAL_PROVIDERS_ENABLED=false
EXTERNAL_URLS_ENABLED=false
UPLOADS_ENABLED=false
PURCHASING_ENABLED=false
MARKETPLACE_ENABLED=false
GOOGLE_AUTH_ENABLED=true
OBSERVATORY_ENABLED=true
STRIPE_MODE=test
```

Consequential flags are read on the server. Disabled controls are removed and direct implemented endpoints fail closed. There are intentionally no routes for agent transactions, MCP, uploads or external URL execution.

## Stripe

Stripe is optional and must remain in test mode. Leave all Stripe keys empty: the application is fully functional without them. Checkout and customer-portal routes reject requests while `PURCHASING_ENABLED=false`. Do not set live keys or enable purchasing for this release.

## Vercel Hobby

1. Import the private GitHub repository into a new Vercel Hobby project.
2. Use the standard Next.js framework settings and `npm run build`.
3. Add only the environment values above. Use Preview values first; do not add production credentials.
4. Confirm purchasing, registration, uploads, external providers, external URLs, agent APIs, MCP and marketplace flags remain `false`.
5. Verify `/api/health`, `/api/catalog`, `/api/qualification/schema`, owner authentication, Observatory authorization and security headers.
6. Complete the production domain, legal entity, address, contacts and legal review before any public commercial launch.

Deployment is not part of the initial build handoff and requires explicit approval.
