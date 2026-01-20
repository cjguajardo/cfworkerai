# Actionable Plan

Based on the audit findings, the following plan is proposed to improve the `cfworkerai` provider.

## Phase 1: Stability & Correctness (Completed/In Progress)

- [x] **Fix Compilation Errors**: Resolve TypeScript errors in `src/convert-to-cfworkerai-rest-input.ts`.
- [x] **Fix API Endpoints**: Ensure `src/cfworkerai-embedding-model.ts` uses the correct `/v1/embeddings` endpoint.
- [x] **Clean up Types**: Remove unused properties from `CFWorkerAIRESTSettings`.
- [x] **Fix Test Environment**: Update Vitest config to mock `CF_BASE_URL` so tests can run in CI/CD without secrets.
- [x] **Update Integration Tests**: Refactor `src/index.test.ts` to use `vi.mock` for `fetch` instead of relying on real network calls or missing mocks.

## Phase 2: Test Coverage Expansion (High Priority)

- [ ] **Fix Remaining Tests**: Update `src/cfworkerai-embedding-model.test.ts`, `src/cfworkerai-chat-language-model.test.ts`, and `src/cfworkerai-rest-model.test.ts` to use `global.fetch` mocks or `MSW` properly. Currently, they fail with connection errors.
- [ ] **Add Edge Tests**: Ensure tests run in the Edge runtime environment as this is a Cloudflare Workers target.

## Phase 3: Feature Completeness (Medium Priority)

- [ ] **Implement Usage Tracking**: Update `CFWorkerAIRESTModel` to parse usage statistics from the API response if available.
- [ ] **Support More Models**: Verify support for newer Cloudflare models and update `CFWorkerAIChatModelId` types if necessary.

## Phase 4: Documentation & Release (Low Priority)

- [ ] **Update README**: Document the `use_rest` flag clearer.
- [ ] **Release**: Publish a new version (e.g., 0.0.5) with the fixes.
