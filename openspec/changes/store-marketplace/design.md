# Design: Store & Marketplace

> Design decisions for the Store & Marketplace change.

---

## 1. Product Types

| Type | Description | Price Range | Deliverable |
|---|---|---|---|
| Pipeline | Premium transformation kernel | $5–$50 | Pipeline access |
| Template | Full Laravel app scaffold | $20–$200 | Project template |
| Credit Pack | Bulk AI credits | $10–$100 | Credit balance |

## 2. License Model

```php
// app/Models/License.php
class License extends Model
{
    public function isValid(): bool
    {
        return $this->valid_until === null || $this->valid_until->isFuture();
    }

    public function scopeValid($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('valid_until')
              ->orWhere('valid_until', '>', now());
        });
    }
}
```

## 3. Store Page Layout

```
┌─────────────────────────────────────────────────────┐
│ Store Header: Title | Search Bar | Type Filter      │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ Pipeline │  │ Template │  │ Credits  │          │
│  │ $29      │  │ $79      │  │ $10      │          │
│  │ Buy      │  │ Buy      │  │ Buy      │          │
│  └──────────┘  └──────────┘  └──────────┘          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## 4. Purchase Flow

```
Store → Product Detail → Click "Buy"
    → License check (already owned? → redirect)
    → Stripe Checkout session created
    → User completes payment on Stripe
    → Webhook: checkout.session.completed
    → Purchase record created
    → License created (valid_until = null)
    → Redirect to /products/{product}/success
```

## 5. Premium Gating Middleware

```php
// In Pipeline execution:
public function execute(Source $source, User $user): BuildResult
{
    if (! $this->pipeline->free) {
        $hasLicense = License::where('user_id', $user->id)
            ->where('product_id', $this->pipeline->product_id)
            ->valid()
            ->exists();

        if (! $hasLicense) {
            throw new LicenseRequiredException($this->pipeline);
        }
    }

    // ... execute pipeline
}
```

## 6. Admin Pipeline Management

Admins (users with `is_admin` flag) can:
- Create/edit products
- Set pipelines as free or published
- View all purchases and licenses
- Deprecate old pipelines

## 7. UI Components

- `ProductCard` — Store grid card with type badge and price
- `ProductDetail` — Full product page with purchase CTA
- `LicenseBadge` — "Owned" indicator on product cards
- `LicenseList` — Settings page table of owned licenses
