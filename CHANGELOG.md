# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — State tool for saved locations

- **Did:** Built `SearchBar` (controlled input, units select, trimmed/disabled submit, `preventDefault`) and typed `SavedLocation`/`ISearchQuery`; `App` now stores a `query` that an effect will react to. No fetch or reducer code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection and per-item lifecycle. Criteria: add/remove/refetch consistency, where `idle → loading → success/error` lives, unit-testability. Reading: `docs/hooks.md` (Basic and Advanced Hooks).
- **Decision & justification:** `useReducer` — "I have a lot of states for saved locations so it will be convenient to dispatch all related events."
- **Concepts explained:** Geocoding API vs forecast API (name → coordinates → weather); fetching via an effect driven by submitted `query` state; effect cleanup for stale responses.
- **TODO:** Reducer design (actions, pure and tested), fetch helpers, effect cleanup, error handling, `useLocalStorage`, Error Boundary, tests.

## 2026-12-09 — Reducer design, custom-hook boundary, effect cleanup

- **Did:** Student wrote the `SavedLocationAction` union in `reducer.type.ts` (ADD_LOCATION, REMOVE_LOCATION, FETCH_START, FETCH_SUCCESS, FETCH_ERROR) and a comment plan for the search effect in `App`. No reducer or fetch code yet.
- **Options considered:** Who builds the `SavedLocation` (caller vs reducer); id strategy (random vs derived); where duplicate handling lives; lazy initializer vs an init action; search logic inline vs custom hook; how to tell abort from real failure; `isLoading` boolean vs `Status`. Criteria: testability, reusability, correctness of cleanup. Reading: `docs/hooks.md` (Advanced Hooks, Custom Hooks, Basic Hooks → `useEffect`).
- **Decision & justification:**
  - Caller builds the object — "ADD_LOCATION already accepts a complete object, so the event handler should create it, including id and initial status."
  - Id derived as `` `${latitude}-${longitude}-${units}` `` (student's choice).
  - Duplicates handled inside the reducer — "a rule that applies to the entire saved collection and can easily be unit-tested."
  - Lazy initializer — "saved locations are initial state rather than a user action."
  - FETCH_START and FETCH_SUCCESS clear the error; FETCH_ERROR stores the message.
  - `useCitySearch` custom hook — "search logic involves multiple responsibilities" (two requests, loading/error, cancellation, result state); keeps `App` cleaner.
  - Abort handling via `if (controller.signal.aborted) return;` in `catch`.
  - `const [status, setStatus] = useState<Status>('idle')` replaces `isLoading`.
- **Concepts explained:** Discriminated-union actions; reducer purity; `fetch` rejects with `AbortError` on abort but not on HTTP error statuses.
- **TODO:** Write and unit-test the reducer; behavior on duplicate add (ignore vs refresh); restored items with a stale `loading` status; how `useLocalStorage` combines with `useReducer`; `response.ok` handling; separate type for an unsaved search result.

## 2026-12-09 — Reducer implementation and test strategy

- **Did:** Student implemented `savedLocationsReducer` in `src/reducers/savedLocations.reducer.ts` with an `updateItem` helper for the id-patch cases. Test file `savedLocations.reducer.test.ts` created but still empty.
- **Options considered:** Explicit `map` per case vs a shared helper; ignore vs refresh on duplicate add; keep vs drop cached weather on error; assert on full arrays vs specific fields; mutation checks. Criteria: readability, user-visible behavior, what breaks on refactor. Reading: `docs/README.md` Vitest / RTL links.
- **Decision & justification:**
  - Shared `updateItem` helper (student's choice).
  - Duplicate add is ignored by the reducer (same state reference); UI will later disable "Add to saved" when already saved — "UI provides feedback, the reducer guarantees duplicates can't enter the state."
  - Cached weather is kept on `FETCH_ERROR` — "the user can still access useful information even if a request fails."
  - Test strategy: cases per action plus general behavior (no mutation, unrelated items untouched, fetch actions ignore unknown ids); full-array comparison for add/remove, specific field assertions for the fetch lifecycle — "keeps tests focused on the behavior they are supposed to verify."
- **Concepts explained:** Pure reducers and referential equality; why fetch-lifecycle tests assert fields rather than whole objects.
- **TODO:** Write the reducer tests (student); `useCitySearch`; `useLocalStorage` + lazy init; UI add/disable button; Error Boundary; mocked-network tests.

## 2026-12-09 — Reducer unit tests

- **Did:** Student wrote `savedLocations.reducer.test.ts` (Vitest, Arrange/Act/Assert, `makeLocation` factory): add and duplicate (same reference), remove (match, preserve others, unknown id), fetch start/success/error lifecycle, no-mutation via `structuredClone`, unrelated items untouched, unknown id ignored. Narrowed the reducer's patch type to `status | weather | error`. All tests pass; reducer coverage ~93% statements, only the unreachable `default` branch uncovered.
- **Options considered:** `toEqual` vs `toStrictEqual` vs `toBe`; `structuredClone` vs `Object.freeze` for mutation checks; one assertion per test vs combined. Criteria: what the test claims, what breaks on refactor. Reading: `docs/README.md` Vitest / RTL links.
- **Decision & justification:** `toEqual` for content, `toBe` for reference identity on duplicate adds; `structuredClone` for the mutation check — "simple and handles nested weather objects" (freeze is shallow).
- **Concepts explained:** Reference equality vs deep equality; why a deep copy only helps if compared after the call.
- **TODO:** Consider splitting the combined `FETCH_SUCCESS` test; `SearchBar` RTL tests; overall coverage still under 80% statements until components and hooks are tested.

## 2026-12-09 — Search hook and service design

- **Did:** Added the `WeatherResult` type (name, latitude, longitude, units, weather) in `city.types.ts` from the student's field list; `Weather` is derived from `SavedLocation['weather']`. No service or hook code yet.
- **Options considered:** Reusing `SavedLocation` for a fresh result vs a separate type; fetch calls inline in the hook vs a service module; how to separate HTTP failure, city-not-found and abort. Criteria: reusability, testability, mocking in one place. Reading: `docs/hooks.md` (Custom Hooks, `useEffect`).
- **Decision & justification:**
  - Separate `WeatherResult` without id/status/error — those belong only to a saved item.
  - `weather.service.ts` holds both API calls — "separates HTTP requests from React state management and makes the functions easier to mock in tests."
  - Check `response.ok` after each request; distinguish HTTP failures, missing cities and cancelled requests.
  - `useCitySearch` owns query, result, status, error and `AbortController` cleanup.
- **Concepts explained:** `fetch` resolves on 404/500, rejects only on network failure or abort; abort signal passed into `fetch`.
- **TODO:** Student writes `weather.service.ts` and `useCitySearch`; units handling (`tempC` vs `temperature_unit`); error message wording; hook and service tests with mocked network.
- **Follow-up decisions (same day):**
  - `geocodeCity` returns the first match or `null` when nothing is found; small interfaces typing only the API fields used.
  - Always fetch and store Celsius (`Weather.tempC`); convert to Fahrenheit in the UI by the selected units.
  - `fetchedAt = Date.now()` after the weather data is retrieved and validated.
  - Descriptive thrown errors for non-OK HTTP responses; `null` distinguishes a missing city from a request failure.
  - Hook keeps `query` internally; `search()` only updates it; the effect depends on `query`.
  - Check `controller.signal.aborted` after each await and in `catch`; cancelled requests never update state.
  - A new search clears the previous result and error and sets status to `loading`.
- **Follow-up decisions (service review):**
  - API responses are typed `unknown` and validated at runtime with type guards (required fields only).
  - Custom `ApiError` class with an error code and optional HTTP status — "lets the hook tell HTTP failures from invalid responses without comparing message strings."
  - Missing city stays `null`; aborts are ignored via `controller.signal.aborted`.
  - Service throws technical errors; the hook maps them to human-readable messages.
- **TODO (open):** Student implements the guards, `ApiError` and `useCitySearch`; error-code set and user-facing wording; service/hook tests with mocked `fetch`.

## 2026-12-10 - App assembly (review checkpoint)

- **Did:** Student built WeatherCard, WeatherCardContent, SavedLocationsList, SavedLocationCard, useLocationRefetch (effect keyed on item status loading), error.utils.ts, styles; App wires useCitySearch and useReducer. Save builds the id in WeatherCard as decided earlier.
- **Options considered:** Not discussed yet for the refetch hook (status-driven effect vs. calling fetch from the click handler).
- **Decision & justification:** Unresolved (not student's call) - refetch trigger design and where Celsius-to-Fahrenheit conversion lives were not asked yet; to be raised next.
- **Concepts explained:** Reviewed exhaustive-deps, abort cleanup, accessible roles.
- **TODO:** useLocalStorage + lazy init; disable Save for duplicates; Error Boundary + test trigger; tests for hooks/service/components; fix tsc/lint errors; deploy.

## 2026-12-10 - Error Boundary placement

- **Did:** No code yet; placement decided.
- **Options considered:** Wrap the whole app vs wrap individual sections (search/result, saved list). Criteria: which subtree the boundary covers, what the fallback shows and how the user recovers, what is logged vs shown, how the test-trigger button demonstrates it. Reading: `docs/README.md` Error Boundary link.
- **Decision & justification:** One boundary around the whole application - "since its small and this approach is simpler than wrapping individual sections."
- **Concepts explained:** The Error Boundary is the one allowed class component because hooks cannot catch render errors; it does not catch errors in event handlers or async code (those stay in the hooks' catch blocks).
- **TODO:** Fallback content and recovery action; what gets logged (`componentDidCatch`); test-trigger button location and mechanism; boundary tests.

## 2026-12-10 - Session reconciliation (review of completed work)

- **Did:** Student added `ErrorBoundary` (class, `getDerivedStateFromError` + `componentDidCatch` logging, "Try again" reset) wrapping `<App />` in `main.tsx`; `ErrorTrigger` (throws during render after a click); `useLocalStorage` (write-only persistence effect), `useSavedLocations` (reducer + lazy init from storage, restored items get `success`/`idle` status), runtime guards for storage, temperature/weather utils, duplicate-aware Save button, and tests for the reducer, hooks, service, guards and utils. Review run: `tsc` clean, `oxlint` warnings only, 235 tests passing, ~88% statements overall.
- **Options considered:** Fallback shape and recovery (reset vs reload), what is logged vs shown, render-time trigger vs event-handler throw, read/write split in `useLocalStorage`, how to connect storage and reducer without two sources of truth.
- **Decision & justification:** Placement logged above. Fallback wording, reset behavior, the write-only `useLocalStorage` + reducer lazy-init split, and the test strategy for components were implemented without a justification stated in the session - Unresolved (not student's call); justification still owed for these.
- **Student justifications (added later):** Error Boundary - application-level, user-friendly fallback with a "Try again" button that resets the boundary state and remounts the app without reloading the page. Storage - reading is a reusable utility used for the reducer's lazy initialization; writing lives in the `useLocalStorage` hook, "to keep the reducer as the single source of truth and avoid duplicated state". This resolves the two "justification owed" items above.
- **Concepts explained:** Error Boundaries catch render errors only; effects vs render for the trigger; coverage thresholds.
- **TODO:** Component tests (ErrorBoundary fallback and reset, SearchBar, WeatherCard, SavedLocationCard, App flow with mocked service); `pnpm format` reports 58 files; deploy and add the live link to the PR (target `functional-components`, not `main`).
