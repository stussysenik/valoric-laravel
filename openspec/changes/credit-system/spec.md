# Spec: Credit System

> Specification delta for the Credit System change.

---

## ADDED Requirements

### Requirement: Atomic Credit Deduction
The system SHALL deduct credits atomically, preventing race conditions and negative balances.

#### Scenario: Successful deduction
- **WHEN** a generation is dispatched and the user has sufficient credits
- **THEN** `credits_remaining` is decremented by the generation cost
- **AND** the deduction uses `lockForUpdate()` to serialize concurrent access

#### Scenario: Insufficient credits
- **WHEN** a generation is attempted and `credits_remaining < cost`
- **THEN** the deduction is refused
- **AND** an `InsufficientCreditsException` is thrown
- **AND** the refusal message names the shortfall and remedy

#### Scenario: Concurrent deduction safety
- **WHEN** two generations are dispatched simultaneously for the same user
- **THEN** only one succeeds if the user has credits for exactly one
- **AND** the second receives an insufficient credits refusal

---

### Requirement: Credit Refund
Credits SHALL be refunded when a generation fails.

#### Scenario: Refund on API failure
- **WHEN** a generation fails due to Cerebras API error
- **THEN** the previously deducted credits are added back to the user's balance
- **AND** the refund is atomic

#### Scenario: Refund on validation failure
- **WHEN** a generation fails after max validation retries
- **THEN** the previously deducted credits are refunded

#### Scenario: No refund on success
- **WHEN** a generation completes successfully
- **THEN** credits are NOT refunded

---

### Requirement: Credit Pack Purchase
Users SHALL be able to purchase credit packs via Stripe Checkout.

#### Scenario: Purchase flow
- **WHEN** a user selects a credit pack and clicks "Buy"
- **THEN** a Stripe Checkout session is created
- **AND** the user is redirected to Stripe
- **AND** on successful payment, credits are added to their balance
- **AND** a Purchase record and License are created

#### Scenario: Webhook confirmation
- **WHEN** Stripe sends a `checkout.session.completed` webhook
- **THEN** the system verifies the payment
- **AND** increments the user's `credits_remaining`
- **AND** creates a Purchase record

#### Scenario: Webhook idempotency
- **WHEN** the same Stripe webhook is received twice
- **THEN** the system processes it only once
- **AND** credits are not double-credited

---

### Requirement: Credit Transaction Log
Every credit change SHALL be recorded in an audit log.

#### Scenario: Deduction logged
- **WHEN** credits are deducted for a generation
- **THEN** a `credit_transactions` record is created with type `debit`

#### Scenario: Purchase logged
- **WHEN** credits are added via purchase
- **THEN** a `credit_transactions` record is created with type `credit`

#### Scenario: Refund logged
- **WHEN** credits are refunded
- **THEN** a `credit_transactions` record is created with type `refund`

---

### Requirement: Credit Balance Display
Users SHALL see their current credit balance in the application UI.

#### Scenario: Balance in top bar
- **WHEN** an authenticated user views any page
- **THEN** their current credit balance is displayed in the top bar
- **AND** the balance updates after purchases (no page reload needed via Inertia)

#### Scenario: Low credit warning
- **WHEN** a user's balance drops below 10 credits
- **THEN** a subtle warning indicator is shown next to the balance

---

### Requirement: Stripe Checkout Integration
The system SHALL use Stripe Checkout for payment processing.

#### Scenario: Checkout session creation
- **WHEN** a user initiates a credit pack purchase
- **THEN** a Stripe Checkout session is created with the correct price
- **AND** the session includes the user ID and product ID in metadata

#### Scenario: Success/cancel URLs
- **WHEN** a Stripe Checkout session is created
- **THEN** it includes a success URL (back to Valoric with confirmation)
- **AND** a cancel URL (back to the store page)

#### Scenario: Webhook handling
- **WHEN** a Stripe webhook arrives at `/api/webhooks/stripe`
- **THEN** the signature is verified
- **AND** the appropriate event handler processes it
