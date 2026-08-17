# Tasks: AI Generation

> Implementation tasks for the AI Generation change.

---

## Task 1: Cerebras Client
- **Acceptance**: Cerebras API client can send requests and parse responses
- **Verify**: Unit test mocks HTTP response and validates GenerationResult
- **Files**: `app/Services/Generation/Cerebras.php`, `app/Services/Generation/GenerationResult.php`

### Sub-tasks:
- [ ] Create `Cerebras` class with `generate()` method
- [ ] Create `GenerationResult` value object (output, tokens_used, model)
- [ ] Handle HTTP errors (5xx → fallback, 429 → retry with backoff)
- [ ] Write unit tests with mocked HTTP responses

---

## Task 2: OpenAI Fallback Client
- **Acceptance**: When Cerebras fails, OpenAI is used transparently
- **Verify**: Test simulates Cerebras 5xx and validates OpenAI is called
- **Files**: `app/Services/Generation/OpenAI.php`

### Sub-tasks:
- [ ] Create `OpenAI` class implementing same interface as Cerebras
- [ ] Configure OpenAI credentials in `config/services.php`
- [ ] Implement fallback chain in `Generator` service

---

## Task 3: Prompt Builder
- **Acceptance**: Prompts are enriched with project context and conventions
- **Verify**: Unit test validates prompt structure and token budget enforcement
- **Files**: `app/Services/Generation/PromptBuilder.php`

### Sub-tasks:
- [ ] Create `PromptBuilder` class
- [ ] Define system prompt with Valoric conventions
- [ ] Implement context assembly from project sources
- [ ] Implement token budget enforcement (truncate context to fit 8K)

---

## Task 4: Output Validator
- **Acceptance**: LLM output is validated against expected schema
- **Verify**: Test passes valid JSON, rejects invalid JSON, rejects schema mismatches
- **Files**: `app/Services/Generation/OutputValidator.php`

### Sub-tasks:
- [ ] Create `OutputValidator` class
- [ ] Define expected JSON schema
- [ ] Return structured validation errors for retry feedback
- [ ] Write unit tests for valid/invalid/malformed cases

---

## Task 5: Generator Service
- **Acceptance**: High-level service orchestrates prompt → API → validate → Build
- **Verify**: Feature test mocks Cerebras and validates full flow
- **Files**: `app/Services/Generation/Generator.php`

### Sub-tasks:
- [ ] Create `Generator` class with `generate(Generation $generation)` method
- [ ] Wire PromptBuilder → Cerebras → OutputValidator chain
- [ ] Implement retry logic (max 3 with error feedback)
- [ ] Create Build from validated output on success
- [ ] Refund credits on failure

---

## Task 6: RunGeneration Queue Job
- **Acceptance**: Generation job runs on the `generations` queue
- **Verify**: Test dispatches job and validates it processes generation
- **Files**: `app/Jobs/RunGeneration.php`

### Sub-tasks:
- [ ] Create `RunGeneration` job class
- [ ] Set queue to `generations`
- [ ] Implement idempotency check (skip if already completed)
- [ ] Call `Generator::generate()`
- [ ] Handle exceptions (mark failed, refund credits)

---

## Task 7: Generation Controller & Routes
- **Acceptance**: User can create and view generations
- **Verify**: Feature test validates store and show endpoints
- **Files**: `app/Http/Controllers/GenerationController.php`, `app/Http/Requests/StoreGenerationRequest.php`

### Sub-tasks:
- [ ] Create `StoreGenerationRequest` (prompt validation, credit check)
- [ ] Create `GenerationController@store` (deduct credits, dispatch job)
- [ ] Create `GenerationController@show` (display generation detail)
- [ ] Add routes nested under projects

---

## Task 8: Generation UI
- **Acceptance**: User can submit prompts and view generation results
- **Verify**: Pages render correctly with design tokens
- **Files**: `resources/js/Pages/Generations/Show.tsx`, `resources/js/Components/Generations/Form.tsx`

### Sub-tasks:
- [ ] Create generation form component (prompt textarea, submit button)
- [ ] Create generation detail page (status, tokens, build output)
- [ ] Add generation status badge component
- [ ] Style with design tokens

---

## Task 9: Credit Integration
- **Acceptance**: Credits are deducted and refunded correctly
- **Verify**: Feature test validates deduction, refund, and insufficient credits
- **Files**: `app/Services/Billing/CreditService.php`

### Sub-tasks:
- [ ] Create `CreditService` with `deduct()` and `refund()` methods
- [ ] Ensure atomic operations with `lockForUpdate()`
- [ ] Integrate into generation dispatch flow
- [ ] Write tests for concurrent access scenarios
