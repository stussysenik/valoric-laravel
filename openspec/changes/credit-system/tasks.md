# Tasks: Credit System

> Implementation tasks for the Credit System change.

---

## Task 1: Credit Transaction Migration
- **Acceptance**: `credit_transactions` table created with correct schema
- **Verify**: Migration runs successfully
- **Files**: `database/migrations/_create_credit_transactions_table.php`

### Sub-tasks:
- [ ] Create migration for `credit_transactions` table
- [ ] Add foreign key to `users` table
- [ ] Add index on `user_id` and `created_at` for fast lookups

---

## Task 2: CreditTransaction Model
- **Acceptance**: Model has correct casts and relationships
- **Verify**: Tinker test creates and retrieves transactions
- **Files**: `app/Models/CreditTransaction.php`

### Sub-tasks:
- [ ] Create `CreditTransaction` model
- [ ] Define enum `CreditTransactionType` (debit, credit, refund)
- [ ] Add relationship to `User`
- [ ] Add casts for `type` enum and `balance_after`

---

## Task 3: Credit Service
- **Acceptance**: Atomic deduction, credit, and refund operations
- **Verify**: Concurrent test validates no race conditions
- **Files**: `app/Services/Billing/CreditService.php`

### Sub-tasks:
- [ ] Create `CreditService` with `deduct()`, `credit()`, `refund()` methods
- [ ] Implement `InsufficientCreditsException`
- [ ] Use `lockForUpdate()` for atomic operations
- [ ] Write concurrent access test (parallel deductions)

---

## Task 4: Stripe Integration
- **Acceptance**: Stripe Checkout session creation and webhook handling
- **Verify**: Test mocks Stripe API and validates webhook processing
- **Files**: `app/Services/Billing/StripeService.php`, `app/Http/Controllers/Webhook/StripeWebhookController.php`

### Sub-tasks:
- [ ] Install Stripe PHP SDK: `composer require stripe/stripe-php`
- [ ] Configure Stripe keys in `config/services.php`
- [ ] Create `StripeService` with `createCheckoutSession()` method
- [ ] Create webhook controller with signature verification
- [ ] Handle `checkout.session.completed` event
- [ ] Implement webhook idempotency (check for existing Purchase)

---

## Task 5: Purchase Flow
- **Acceptance**: User can purchase credit packs
- **Verify**: Feature test validates full purchase flow
- **Files**: `app/Http/Controllers/PurchaseController.php`, `app/Http/Requests/StorePurchaseRequest.php`

### Sub-tasks:
- [ ] Create `PurchaseController@store` (initiate checkout)
- [ ] Create `PurchaseController@success` (confirmation page)
- [ ] Create `PurchaseController@cancel` (back to store)
- [ ] Create credit pack seeder (Starter, Builder, Power packs)
- [ ] Add routes for purchase flow

---

## Task 6: Credit UI
- **Acceptance**: Credit balance visible in top bar; store page shows packs
- **Verify**: Pages render with design tokens
- **Files**: `resources/js/Components/UI/CreditBalance.tsx`, `resources/js/Pages/Store/Index.tsx`

### Sub-tasks:
- [ ] Create `CreditBalance` component (balance pill + low warning)
- [ ] Add credit balance to shared Inertia props (HandleInertiaRequests middleware)
- [ ] Create store page with credit pack cards
- [ ] Create purchase success/cancel pages
- [ ] Style with design tokens

---

## Task 7: Integration with AI Generation
- **Acceptance**: AI generation uses CreditService for deduction/refund
- **Verify**: Generation test validates credit lifecycle
- **Files**: `app/Jobs/RunGeneration.php`, `app/Services/Generation/Generator.php`

### Sub-tasks:
- [ ] Wire `CreditService::deduct()` into `GenerationController@store`
- [ ] Wire `CreditService::refund()` into `RunGeneration` failure handler
- [ ] Add credit cost display to generation form
- [ ] Block generation form when insufficient credits
