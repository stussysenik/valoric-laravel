# Design: Credit System

> Design decisions for the Credit System change.

---

## 1. Credit Service

```php
// app/Services/Billing/CreditService.php
class CreditService
{
    public function deduct(User $user, int $amount, string $reason): void
    {
        DB::transaction(function () use ($user, $amount, $reason) {
            $user->refresh();
            $user->lockForUpdate();

            if ($user->credits_remaining < $amount) {
                throw new InsufficientCreditsException(
                    required: $amount,
                    remaining: $user->credits_remaining,
                );
            }

            $user->decrement('credits_remaining', $amount);

            CreditTransaction::create([
                'user_id' => $user->id,
                'type' => 'debit',
                'amount' => $amount,
                'reason' => $reason,
                'balance_after' => $user->credits_remaining,
            ]);
        });
    }

    public function credit(User $user, int $amount, string $reason): void
    {
        DB::transaction(function () use ($user, $amount, $reason) {
            $user->increment('credits_remaining', $amount);

            CreditTransaction::create([
                'user_id' => $user->id,
                'type' => 'credit',
                'amount' => $amount,
                'reason' => $reason,
                'balance_after' => $user->credits_remaining,
            ]);
        });
    }

    public function refund(User $user, int $amount, string $reason): void
    {
        DB::transaction(function () use ($user, $amount, $reason) {
            $user->increment('credits_remaining', $amount);

            CreditTransaction::create([
                'user_id' => $user->id,
                'type' => 'refund',
                'amount' => $amount,
                'reason' => $reason,
                'balance_after' => $user->credits_remaining,
            ]);
        });
    }
}
```

## 2. Database Tables

```sql
-- Extended in users migration (already in foundation)
-- credits_remaining (int, default 50 for free tier)

-- New table: credit_transactions
credit_transactions: id, user_id, type (enum: debit/credit/refund),
                     amount, reason, balance_after,
                     stripe_payment_id (nullable), created_at
```

## 3. Stripe Checkout Flow

```
User clicks "Buy" → PurchaseController@store
    → Stripe::createCheckoutSession(product, user)
    → Redirect to Stripe

Stripe → User completes payment
    → Stripe redirects to /purchases/success
    → Stripe sends webhook to /api/webhooks/stripe

Webhook handler:
    → Verify signature
    → Find product by price ID
    → CreditService::credit(user, product->credits, 'purchase')
    → Create Purchase record
    → Create License record
```

## 4. Credit Pack Products

| Pack | Credits | Price |
|---|---|---|
| Starter | 100 | $10 |
| Builder | 500 | $40 |
| Power | 2000 | $120 |

## 5. Refusal Pattern

```php
throw new InsufficientCreditsException(
    message: 'You need 5 credits for a full-stack generation. You have 2 remaining.',
    remedy: 'Purchase a credit pack or upgrade to Pro for 500 credits/mo.',
);
```

## 6. UI Placement

- **Top bar**: Credit balance pill (e.g., "42 credits")
- **Low balance**: Yellow warning icon when < 10
- **Store page**: Credit pack cards with "Buy" buttons
- **Generation form**: Shows cost before submit, disabled if insufficient
