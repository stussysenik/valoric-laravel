# Spec: AI Generation

> Specification delta for the AI Generation change.

---

## ADDED Requirements

### Requirement: Cerebras Integration
The system SHALL provide a Cerebras API client that sends chat completion requests and returns structured generation results.

#### Scenario: Successful API call
- **WHEN** a prompt is sent to Cerebras
- **THEN** the response is parsed into a `GenerationResult` value object
- **AND** the result contains valid JSON output and token usage metadata

#### Scenario: API failure with fallback
- **WHEN** the Cerebras API returns a 5xx error or timeout
- **THEN** the system falls back to OpenAI
- **AND** the generation continues without user-visible interruption

#### Scenario: Rate limit handling
- **WHEN** Cerebras returns a 429 rate limit response
- **THEN** the system retries with exponential backoff (max 3 retries)
- **AND** after exhausting retries, marks the generation as failed

---

### Requirement: Prompt Building
The system SHALL enrich user prompts with project context and coding conventions before sending to the LLM.

#### Scenario: Prompt enrichment
- **WHEN** a user submits a prompt
- **THEN** the system appends the project's existing sources as context
- **AND** includes Valoric's coding conventions (Laravel 11, strict types, final classes)
- **AND** the total prompt stays within the 8K input token budget

#### Scenario: Context truncation
- **WHEN** project context exceeds the token budget
- **THEN** the system truncates context to fit within budget
- **AND** prioritizes the most recent sources

---

### Requirement: Output Validation
The system SHALL validate LLM output against the expected schema before accepting it.

#### Scenario: Valid output
- **WHEN** the LLM returns syntactically valid JSON matching the expected schema
- **THEN** the output is accepted
- **AND** a Build is created

#### Scenario: Invalid output triggers retry
- **WHEN** the LLM returns output that fails schema validation
- **THEN** the error is captured
- **AND** the prompt is resent with the error appended as feedback
- **AND** this retries up to 3 times

#### Scenario: All retries exhausted
- **WHEN** output fails validation after 3 attempts
- **THEN** the Generation is marked `failed`
- **AND** credits are refunded to the user
- **AND** the user sees the validation error

---

### Requirement: Async Generation
AI generation SHALL be processed asynchronously via Laravel queues.

#### Scenario: Generation dispatched to queue
- **WHEN** a user submits a prompt with sufficient credits
- **THEN** a `RunGeneration` job is dispatched to the `generations` queue
- **AND** the Generation record is created with `pending` status
- **AND** the user is redirected to the generation detail page

#### Scenario: Queue processing
- **WHEN** the queue worker picks up the generation job
- **THEN** the status changes to `processing`
- **AND** the Cerebras API is called
- **AND** on success, status changes to `completed` and a Build is created

---

### Requirement: Credit Deduction for AI
Credits SHALL be deducted atomically before generation begins and refunded on failure.

#### Scenario: Successful deduction
- **WHEN** a generation is dispatched
- **THEN** the user's `credits_remaining` is decremented by the generation cost
- **AND** the deduction uses `lockForUpdate()` to prevent race conditions

#### Scenario: Refund on failure
- **WHEN** a generation fails (API error, validation failure, max retries)
- **THEN** the deducted credits are refunded to the user
- **AND** the refund is atomic

#### Scenario: Insufficient credits
- **WHEN** a user attempts generation without sufficient credits
- **THEN** the generation is refused
- **AND** the refusal names the credit shortfall and remedy (upgrade link)

---

### Requirement: Generation Tracking
Each generation SHALL track its status, model used, token consumption, and resulting build.

#### Scenario: Status visibility
- **WHEN** a user views a generation detail page
- **THEN** they see the current status (pending/processing/completed/failed)
- **AND** they see the model used and tokens consumed
- **AND** if completed, they see the resulting Build

#### Scenario: Token tracking
- **WHEN** a generation completes
- **THEN** the `tokens_used` field records the total token count from the API response
