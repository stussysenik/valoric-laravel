# OpenSpec Change: AI Generation

> Cerebras-powered code generation from natural language prompts.

---

## What

Integrate Cerebras inference to generate Laravel application code from unstructured natural-language prompts. The system enriches prompts with project context, sends them to Cerebras, validates the output, retries on failure, and produces an immutable Build artifact.

## Why

Deterministic pipelines handle structured input (SQL, Prisma, JSON Schema). But many users describe what they want in plain language. AI Generation is the bridge: it turns "create a blog with posts and comments" into a full Laravel CRUD stack, the same output a deterministic pipeline would produce.

## Scope

### In Scope
- Cerebras API client with retry and fallback to OpenAI
- Prompt builder that enriches user input with project context and conventions
- Output validator that checks LLM response against expected schema
- Queue job (`RunGeneration`) for async processing
- Credit deduction before dispatch, refund on failure
- Generation status tracking (pending → processing → completed/failed)
- Generation detail page showing prompt, output, tokens used
- Retry with error feedback (up to 3 attempts)

### Out Scope
- Streaming token output (Phase 2 — show progress via status polling)
- Multi-model selection UI (Phase 2 — use default model initially)
- Prompt templates library (Phase 2)
- Fine-tuning (Phase 4)

## Success Criteria

- [ ] User can submit a natural-language prompt and receive generated Laravel code
- [ ] Generation runs asynchronously via queue
- [ ] Credits are deducted before processing, refunded on failure
- [ ] Invalid LLM output triggers retry with error feedback (max 3 attempts)
- [ ] Generation status is visible in the UI
- [ ] Fallback to OpenAI works when Cerebras is unavailable
- [ ] All tests pass (unit + feature)
