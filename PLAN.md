# Actionable Plan

Based on the audit findings, the following plan is proposed to improve the `cfworkerai` provider.

## Phase 1: Stability & Correctness (Completed)

- [x] **Fix Compilation Errors**: Resolve TypeScript errors in `src/convert-to-cfworkerai-rest-input.ts`.
- [x] **Fix API Endpoints**: Ensure `src/cfworkerai-embedding-model.ts` uses the correct `/v1/embeddings` endpoint.
- [x] **Clean up Types**: Remove unused properties from `CFWorkerAIRESTSettings`.
- [x] **Fix Test Environment**: Update Vitest config to mock `CF_BASE_URL` so tests can run in CI/CD without secrets.
- [x] **Update Integration Tests**: Refactor `src/index.test.ts` to use `vi.mock` for `fetch` instead of relying on real network calls or missing mocks.

## Phase 2: Test Coverage Expansion (Completed)

- [x] **Fix Remaining Tests**: Updated `src/cfworkerai-embedding-model.test.ts` and `src/cfworkerai-chat-language-model.test.ts` to use `global.fetch` mocks. All tests passed.
- [x] **Verify Rest Model Tests**: Verified `src/cfworkerai-rest-model.test.ts` passes without changes.
- [x] **Add Edge Tests**: Verified tests run in the Edge runtime environment (`npm run test:edge`).

## Phase 3: Feature Completeness (Completed/In Progress)

- [x] **Implement Usage Tracking**: Updated `CFWorkerAIRESTModel` to return valid structure (though usage is NaN as API does not provide it).
- [x] **Support More Models**: Added Llama 3 and 3.1 models to `CFWorkerAIChatModelId`.

## Phase 4: Documentation & Release (Ready)

- [x] **Update README**: Documented the `use_rest` flag clearer.
- [ ] **Release**: Ready for release.
