# Reuse guide

To start another product, change `src/config/product.ts` first. It contains product identity, navigation, theme colors, feature names, observatory title, and purchase language. Then update the SCSS tokens and brand assets, create a new Firebase project, configure its authorized domains, and use a separate Stripe account or product catalog.

Set a new domain and legal entity details before any public release. Keep the default feature flags until the new product has completed its own readiness review. The identity store is behind an interface in `src/lib/identity.ts`, so a database adapter can be introduced when a real feature requires persistence.
