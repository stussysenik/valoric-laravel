# Spec: Store & Marketplace

> Specification delta for the Store & Marketplace change.

---

## ADDED Requirements

### Requirement: Product Catalog
The Store SHALL display all published products with filtering and search.

#### Scenario: Browse store
- **WHEN** a user visits the Store page
- **THEN** all published products are displayed as cards
- **AND** each card shows: name, description, type badge, price
- **AND** products are filterable by type (pipeline, template, credit-pack)

#### Scenario: Search products
- **WHEN** a user types in the store search bar
- **THEN** products are filtered by name and description
- **AND** results update immediately

#### Scenario: Empty store
- **WHEN** no products match the search/filter
- **THEN** an empty state is shown with a "Clear filters" option

---

### Requirement: Product Detail
Users SHALL be able to view detailed information about a product before purchasing.

#### Scenario: View product detail
- **WHEN** a user clicks on a product card
- **THEN** they see the full product page with:
  - Name, description, type
  - Price
  - For pipelines: input/output examples, supported source types
  - For templates: screenshot preview, included features
  - Purchase button (or "Owned" if already purchased)

#### Scenario: Already owned
- **WHEN** a user views a product they already own
- **THEN** the purchase button is replaced with "Owned ✓"
- **AND** a link to use the product is shown

---

### Requirement: Product Purchase
Users SHALL be able to purchase products via Stripe Checkout.

#### Scenario: Purchase flow
- **WHEN** a user clicks "Buy" on a product
- **THEN** a Stripe Checkout session is created
- **AND** the user is redirected to Stripe
- **AND** on success, a License is created
- **AND** the user is redirected to a confirmation page

#### Scenario: License creation
- **WHEN** a product purchase completes
- **THEN** a License record is created with:
  - user_id, product_id, purchase_id
  - valid_from = now()
  - valid_until = null (perpetual)

#### Scenario: Duplicate purchase prevented
- **WHEN** a user attempts to purchase a product they already own
- **THEN** the purchase is blocked
- **AND** the user is redirected to their licenses page

---

### Requirement: License Validation
The system SHALL check License validity before allowing access to premium products.

#### Scenario: Valid license grants access
- **WHEN** a user with a valid License attempts to use a premium Pipeline
- **THEN** the pipeline executes normally

#### Scenario: No license blocks access
- **WHEN** a user without a License attempts to use a premium Pipeline
- **THEN** execution is refused
- **AND** the refusal shows the product page with purchase option

#### Scenario: License query scope
- **WHEN** querying for a user's valid licenses
- **THEN** the `License::valid()` scope returns only non-expired licenses

---

### Requirement: License Management
Users SHALL be able to view and manage their owned licenses.

#### Scenario: License list
- **WHEN** a user visits Settings → Licenses
- **THEN** they see a list of all their licenses
- **AND** each shows: product name, purchase date, status (active/perpetual)

#### Scenario: License detail
- **WHEN** a user clicks on a license
- **THEN** they see full details including purchase amount and date

---

### Requirement: Free vs Premium Gating
Pipelines SHALL be marked as free or premium, controlling access.

#### Scenario: Free pipeline access
- **WHEN** a user selects a free Pipeline
- **THEN** it executes without any license check

#### Scenario: Premium pipeline gating
- **WHEN** a user selects a premium Pipeline
- **THEN** the system checks for a valid License
- **AND** if none exists, shows the purchase prompt

#### Scenario: Pipeline price display
- **WHEN** browsing pipelines in a project
- **THEN** free pipelines show "Free"
- **AND** premium pipelines show the price or "Owned"
