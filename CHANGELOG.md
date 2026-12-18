# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router choice and routing mode

- **Did:** Planning only; no code yet. Sketched the plan areas (routes, components, state, data loading).
- **Options considered:** React Router vs TanStack Router (criteria: API for nested layouts/params/search params, data-loading model, learning/bundle cost, pairing with later state/query choices; reading: `docs/router.md`). For React Router: declarative vs data mode (criteria: app size, where loading/error is handled, testability).
- **Decision & justification:** React Router, declarative mode. Student: "I'm already familiar with that and it's more popular than TanStack Router in my opinion"; declarative mode "will be the simplest experience and I don't really need any additional functions of data or framework modes".
- **Concepts explained:** Role of `Outlet` in nested layouts; what URL state means.
- **TODO:** Next decision: URL schema (page, search, selected item). Then testing strategy and E2E scope.

## 2026-12-17 — URL schema

- **Did:** Planning only; no code yet.
- **Options considered:** All query params (`/?page=2&search=rick&details=42`) vs path segments plus query params vs own mix (criteria: shareable links, back/forward, URL always matching visible state, page reset on search, detail as an `Outlet` child, close behavior, E2E ergonomics; reading: `docs/router.md` Basic Routing and Hooks).
- **Decision & justification:** Hybrid: character id as a route param, page and search as query params, e.g. `/characters/42?page=2&search=rick`. Student: pagination and search describe the state of the character list, so they are query params; the id identifies a resource, so it is a route param.
- **Concepts explained:** `useParams` vs `useSearchParams`; nested child route rendered through `Outlet`.
- **TODO:** Open points for the schema: list URL with no selection (e.g. `/characters?page=1`), redirect from `/`, and keeping page+search when opening/closing a detail. Next decision: testing strategy, then E2E scope.

## 2026-12-18 — Review of student's implementation (no tests yet)

- **Did:** Student implemented the app on their own (routes, layout, list, pagination, search, detail via `Outlet`, About, 404, data hooks). Coach reviewed only; no code written by the assistant. `tsc` passes; `pnpm lint` gives 4 warnings.
- **Options considered:** n/a (review). Testing strategy and E2E scope were raised but not yet decided.
- **Decision & justification:** Unresolved (not student's call) — testing strategy and E2E scope not yet answered; student moved ahead to implementation first.
- **Concepts explained:** Review notes: (1) a direct visit to `/characters` shows page 1 but the URL has no `?page=1` (spec: page always in URL), and invalid values like `?page=abc` are not normalised in the URL; (2) `fetchData` reads `body.error` from an untyped `response.json()` and can throw on non-JSON error bodies; (3) lint warnings: unescaped `'` in NotFoundPage, `max-lines-per-function` in CharactersPage and AboutPage; (4) no SPA fallback config found for deployment yet; (5) `e2e/` contains only the template `example.spec.ts`.
- **TODO:** Decide and write unit/RTL tests and E2E specs; address review notes; deploy with SPA fallback; PR into `routing`.

## 2026-12-18 — Review of fixes (round 2)

- **Did:** Coach reviewed student's changes; no code written by the assistant. Student fixed: page normalised into the URL via `useEffect` + `setSearchParams(..., { replace: true })`; `fetchData` now types the error body safely; added `base`/`basename` and a `build:pages` script (404.html copy) for GitHub Pages SPA fallback.
- **Options considered:** n/a (review). Testing strategy and E2E scope still open.
- **Decision & justification:** Unresolved (not student's call) — testing strategy / E2E scope not yet answered. Deployment target appears to be GitHub Pages (student's implied choice, justification not yet recorded).
- **Concepts explained:** Review notes: (1) `build:pages` was added under `devDependencies` instead of `scripts` — `pnpm` now fails with ERR_PNPM_INVALID_DEPENDENCY_NAME, so `pnpm lint`/`pnpm exec` are blocked; (2) `pnpm format` not run — `vite.config.ts`, `main.tsx` and `CharactersPage` now use tabs/different style from the Oxfmt config, and `package.json` lost its trailing newline; (3) `base` changes the preview/E2E URL, so `playwright.config.ts` `baseURL` and the `index` redirect need to be checked; (4) `data as T` in `fetchData` is an unchecked cast.
- **TODO:** Fix (1)-(4), then decide and write unit/RTL and E2E tests.

## 2026-12-18 — Deployment target

- **Did:** Planning/log only.
- **Options considered:** Not formally presented by coach; student named GitHub Pages on their own (Netlify/Vercel were the other examples in `docs/TASK.md`). SPA fallback needed either way.
- **Decision & justification:** GitHub Pages. Student: it is a built-in GitHub mechanism and the most convenient, simple way to deploy for educational purposes.
- **Concepts explained:** Why a SPA host needs a fallback to `index.html` for deep links (here the `404.html` copy).
- **TODO:** Fix `build:pages` placement; set up the Pages workflow/deploy; add the live link to the PR; testing strategy still open.

## 2026-12-18 — Playwright config and review round 3

- **Did:** Coach re-checked: `build:pages` now lives in `scripts`, `pnpm lint` runs again (4 warnings left: unescaped `'` in NotFoundPage; `max-lines-per-function` in AboutPage and CharactersPage). `playwright.config.ts` uses `baseURL` `http://localhost:4173/rs-school_drapeID-DEV/` and starts `pnpm build:pages && pnpm preview`.
- **Options considered:** n/a (config review). E2E scope/structure still open.
- **Decision & justification:** Student stated E2E runs against the production build via Vite Preview on port 4173 with the repo base path and relative navigation paths. Unresolved (not student's call) — which journeys to cover and spec structure not yet decided.
- **Concepts explained:** In Playwright a `goto('/x')` with a leading slash drops the base path from `baseURL`; relative paths (`goto('characters')`) keep it.
- **TODO:** Testing strategy (unit vs E2E split, network mocking) and E2E scope/structure; run `pnpm format`.

## 2026-12-18 — Testing strategy and E2E scope/structure

- **Did:** Planning/log only; no tests written yet.
- **Options considered:** Unit/RTL vs E2E per behavior; network mocking (`fetch` stub / mock server / `page.route`); E2E structure (page objects vs inline selectors). Criteria: failure type (logic vs user journey), speed/flakiness, need for a real URL bar, mocking approach; reading: `docs/README.md` Vitest, RTL, Playwright.
- **Decision & justification:** Unit/RTL: route rendering, pagination controls, search submission, detail rendering incl. loading and error states. E2E: pagination + URL sync, open/close detail, search resetting the page, 404 navigation. Mocking: `vi.stubGlobal('fetch', ...)` in Vitest, `page.route()` in Playwright. Structure: inline accessible (role-based) selectors plus shared helpers for network mocking, no Page Object Model. Student: the app is small enough that page objects would add unnecessary complexity. (Justification for the unit/E2E split and the mocking choices not given in the student's own words — owed.)
- **Concepts explained:** Behavior vs implementation in tests; role-based locators.
- **TODO:** Write unit/RTL tests, E2E specs and helpers; meet coverage thresholds; run `pnpm format`; fix remaining lint warnings.

## 2026-12-18 — Review of tests (round 4)

- **Did:** Coach reviewed student's tests; no code written by the assistant. Results: `pnpm test` 45/45 pass; `pnpm coverage` statements 85.21%, branches 74.66%, functions 84.61%, lines 86.95% (thresholds met); `pnpm e2e` 4/4 pass (pagination, details, search, 404); `oxfmt --check` clean; lint has warnings only.
- **Options considered:** n/a (review).
- **Decision & justification:** n/a — no new decision.
- **Concepts explained:** Test isolation for `vi.stubGlobal` (`vi.unstubAllGlobals` / `unstubGlobals` config).
- **TODO:** (1) `CharactersPage` only ~50% covered: add RTL tests at App/page level for page normalisation (`/characters` -> `?page=1`, `?page=abc`), search resetting page to 1, Next/Previous updating the URL; (2) no unit test for the 404 route or About page (About is 33%, NotFound 0%); (3) `App.test.tsx` and `useCharacters.test.ts` do not unstub globals — prefer a global `unstubGlobals: true` in the Vitest config or `afterEach`; (4) lint warnings: `useCharacter` effect deps (`validId`), `max-lines-per-function` in tests/pages, unescaped `'` in NotFoundPage; (5) deployment: Pages workflow, live link; (6) open PR into `routing`.
