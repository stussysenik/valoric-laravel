# Tasks: Store & Marketplace

> Implementation tasks for the Store & Marketplace change.

---

## Task 1: Product Catalog Page
- **Acceptance**: Store page displays products with filtering
- **Verify**: Feature test validates product listing and filtering
- **Files**: `app/Http/Controllers/ProductController.php`, `resources/js/Pages/Store/Index.tsx`

### Sub-tasks:
- [ ] Create `ProductController@index` (list published products)
- [ ] Create `ProductController@show` (product detail)
- [ ] Create Store page with product grid
- [ ] Create `ProductCard` component
- [ ] Add search and type filter
- [ ] Add routes: `GET /store`, `GET /products/{product}`

---

## Task 2: Product Purchase Flow
- **Acceptance**: User can purchase products via Stripe
- **Verify**: Feature test validates purchase creates License
- **Files**: `app/Http/Controllers/PurchaseController.php`, `app/Services/Billing/StripeService.php`

### Sub-tasks:
- [ ] Create `PurchaseController@store` (initiate checkout)
- [ ] Add duplicate purchase check
- [ ] Create success/cancel pages
- [ ] Wire into existing StripeService from credit-system

---

## Task 3: License Service
- **Acceptance**: License validity checks work correctly
- **Verify**: Unit test validates scope and validity logic
- **Files**: `app/Services/Billing/LicenseService.php`

### Sub-tasks:
- [ ] Create `LicenseService` with `grant()`, `check()`, `revoke()` methods
- [ ] Add `valid()` query scope to License model
- [ ] Write tests for validity logic (perpetual, expired, future)

---

## Task 4: Premium Gating
- **Acceptance**: Premium pipelines require valid License
- **Verify**: Test validates free access and premium blocking
- **Files**: `app/Services/Compiler/Pipelines/PipelineExecutor.php`

### Sub-tasks:
- [ ] Add license check before premium pipeline execution
- [ ] Create `LicenseRequiredException` with product redirect
- [ ] Show purchase prompt in UI when license missing
- [ ] Write tests for gating logic

---

## Task 5: License Management UI
- **Acceptance**: User can view owned licenses in Settings
- **Verify**: Page renders license list correctly
- **Files**: `resources/js/Pages/Settings/Licenses.tsx`

### Sub-tasks:
- [ ] Create Settings → Licenses page
- [ ] Display license list with product names and dates
- [ ] Add "Use" link to navigate to product/pipeline
- [ ] Style with design tokens

---

## Task 6: Product Seeder
- **Acceptance**: Default products exist after seeding
- **Verify**: `db:seed` creates sample products
- **Files**: `database/seeders/ProductSeeder.php`

### Sub-tasks:
- [ ] Create seeder with sample premium pipelines
- [ ] Create seeder with sample templates
- [ ] Link existing credit packs to products
- [ ] Add to main DatabaseSeeder
