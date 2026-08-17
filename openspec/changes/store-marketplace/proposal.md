# OpenSpec Change: Store & Marketplace

> Premium pipeline and template marketplace with licensing.

---

## What

Build the Store where users discover and purchase premium Pipelines and Templates. Products are sold as one-time purchases via Stripe. Each purchase grants a License that unlocks the product for the user.

## Why

The Store is Valoric's revenue engine beyond credit packs. Premium Pipelines (specialized transformations) and Templates (full Laravel app scaffolds) create recurring revenue from power users who want more than the free tier offers.

## Scope

### In Scope
- Product catalog (browse, search, filter by type)
- Product detail pages (description, preview, pricing)
- Purchase flow (Stripe Checkout → License creation)
- License management (view owned licenses, check validity)
- Free pipeline access (no purchase required)
- Premium pipeline gating (check license before execution)
- Admin pipeline management (publish, deprecate, set pricing)

### Out Scope
- Subscription-based access (Phase 2 — one-time purchase only)
- Revenue sharing with pipeline authors — Phase 4
- Product reviews/ratings — Phase 3
- Discount codes — Phase 3
- Bundle pricing — Phase 4

## Success Criteria

- [ ] User can browse the Store and see available products
- [ ] User can view product details (description, pipeline preview, price)
- [ ] User can purchase products via Stripe Checkout
- [ ] Purchase grants a License that unlocks the product
- [ ] Premium pipelines require a valid License to execute
- [ ] Free pipelines are accessible without purchase
- [ ] User can view their owned licenses in Settings
- [ ] All tests pass
