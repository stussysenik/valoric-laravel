# OpenSpec Change: Credit System

> Atomic credit management for AI generation billing.

---

## What

Implement the credit system that powers Valoric's monetization. Users have a credit balance. AI generations consume credits. Purchases (via Stripe) add credits. The system must be atomic — no race conditions, no negative balances, no double-spending.

## Why

Credits are the unit of value exchange in Valoric. Every AI generation costs credits. Every purchase adds credits. If credits can go negative or be double-spent, the business loses money. Atomicity is not optional — it's the core invariant.

## Scope

### In Scope
- Credit balance on User model (`credits_remaining`)
- Atomic deduction with `lockForUpdate()` (prevents race conditions)
- Atomic refund on generation failure
- Credit pack products (purchasable via Stripe)
- Stripe Checkout integration for credit purchases
- Purchase recording and license generation
- Credit transaction log (audit trail)
- Credit balance display in UI (top bar)

### Out Scope
- Subscription billing (Pro/Team plans) — Phase 2
- Usage-based metering (per-token pricing) — Phase 2
- Invoice generation — Phase 3
- Tax calculation (Stripe Tax) — Phase 3
- Credit expiration — Phase 3

## Success Criteria

- [ ] Credits are deducted atomically (no race conditions under concurrent load)
- [ ] Failed generations refund credits automatically
- [ ] User cannot spend credits they don't have
- [ ] User can purchase credit packs via Stripe Checkout
- [ ] Purchase creates a License and increments credit balance
- [ ] Credit balance is visible in the UI
- [ ] All tests pass (including concurrent access tests)
