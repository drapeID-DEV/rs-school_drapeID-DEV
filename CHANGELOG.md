# Decision log — Mini-shop (Task 3)

## 2026-12-23 — Store foundation (student-written, coach review)

- **Did:** Student implemented, before any decision was logged: Redux Toolkit store (`setupStore` with `preloadedState` from `localStorage` + `store.subscribe` saving cart), `products` slice with `fetchProducts` createAsyncThunk (FakeStore API), `cart` slice (`addItem` / `decreaseQuantity` / `removeItem`, items stored as `{ productId, quantity }`), selectors (`selectCartDetails`, `selectCartTotalPrice`), typed hooks, and a runtime guard for data read from `localStorage`. `App.tsx` is a temporary harness. Coach reviewed the code; no code written by coach.
- **Options considered:** Redux Toolkit vs Zustand (boilerplate, selective subscriptions, immutability, persistence, testing; `docs/state-management.md`). Cart item as id + quantity vs product copy. Persistence via store subscription vs middleware vs custom hook. Not yet confirmed that the student weighed these.
- **Decision & justification:** Declined by student (so far) — chose Redux Toolkit, cart as `{ productId, quantity }`, derived totals via selectors, and a store subscription for persistence, but no justifications given yet. Justification still owed for each. Logged retroactively because the code predates the log.
- **Concepts explained:** None yet. Review questions raised: (1) why `productId` + `quantity` rather than a product copy; (2) `selectCartTotalQuantity` is not memoized and `selectCartItemQuantity` takes an extra argument — how would a component subscribe to one item's quantity; (3) cart items whose product is missing from the product list are silently dropped in `selectCartDetails` — intended?; (4) `store.subscribe` vs persistence middleware — what runs on every unrelated action; (5) `decreaseQuantity` stops at 1 — intended?; (6) `fetchProducts` casts `response.json()` to `IProduct[]` without validation, while `localStorage` data is validated — why the difference; (7) `useEffect` fetching on mount under `StrictMode` — what happens in dev; (8) `@types/react-redux` is installed though react-redux v9 ships its own types.
- **TODO:** Student answers review questions and gives justifications; then store-shape confirmation, theme Context, cart summary/flyout, router decision, tests, README rationale (Feature 6), deployment.

## 2026-12-23 — Store review follow-up

- **Did:** Student answered the review questions and fixed two items: `fetchProducts` now validates the response with a new `products.guard.ts` (rejects with "Invalid product data"), and the unneeded `@types/react-redux` dependency was removed. Coach verified both; `pnpm lint` still reports errors (unused `PayloadAction` import and `action` param in `productsSlice.ts`, missing `key` in `App.tsx` cart list) plus warnings (effect deps, callback references in guards, `App` length) — left for the student.
- **Options considered:** Same as the previous entry (cart item shape; persistence via subscription vs middleware vs hook).
- **Decision & justification:** Cart as ids + quantity — "not to have two copies of product data; matching id to product is simple with selectors." Persistence via `store.subscribe` — the reference check means no rewrites when the cart hasn't changed. `decreaseQuantity` floors at 1 with a separate remove button — student's UX choice. Redux Toolkit itself is still without a stated reason (justification still owed).
- **Concepts explained:** Selective subscription via a per-product selector returning a primitive (student's explanation, correct). StrictMode double-invokes effects in dev, so two fetches is expected (student's explanation, correct). Missing-product cart items are not handled yet.
- **TODO:** Handle cart items with no matching product after products load (student: "handle separately"); decide whether to dedupe the dev double fetch; give the Redux Toolkit justification; fix lint errors; next decision: Context vs store for theme.

## 2026-12-23 — State library justification

- **Did:** Nothing implemented; justification for the earlier Redux Toolkit choice recorded.
- **Options considered:** Redux Toolkit vs Zustand (docs/state-management.md; Task 4 pairing mentioned neutrally).
- **Decision & justification:** Redux Toolkit — student: "more popular in production in my opinion and I've worked with it before." Justification given is familiarity/popularity; criteria such as selective subscriptions and testing were not cited.
- **Concepts explained:** None.
- **TODO:** Next decision: Context vs store for theme.

## 2026-12-24 — Theme: Context vs store

- **Did:** Nothing implemented yet; decision logged so the student can build the theme provider.
- **Options considered:** React Context vs Redux store for the theme (criteria: change frequency, number of readers, no selective subscription in Context, persistence and testing; reading docs/context-api.md, Understanding Context API).
- **Decision & justification:** React Context — student: "simpler to change one state value and share it across components; Context re-renders consumers while Redux re-renders only subscribers, but that's not critical since the theme changes infrequently."
- **Concepts explained:** Coach clarified that Context re-renders every _consumer_ of the provider's value (not every component in the app).
- **TODO:** Student implements ThemeContext/provider and switch at the top; theme attribute toggled on <html> inside useEffect only; decide whether to persist the theme; fix remaining lint errors.

## 2026-12-24 — UI + theme review (student-written, coach review)

- **Did:** Student implemented ThemeProvider/useTheme (theme + toggle, data-theme on <html> in useEffect, CSS variables), Header/ThemeToggle, product list/cards, cart flyout (CartItem, CartSummary, CartButton badge), RootLayout, styles, one App test. Coach reviewed; no code written by coach.
- **Options considered:** Context value shape (theme + toggle); custom useTheme hook with provider check; CSS variables for theming.
- **Decision & justification:** Context holds only theme + toggle; useTheme avoids repeating useContext/null handling in every consumer; theme applied through CSS variables on the root — student's reasons. Router decision (React Router / TanStack Router / none) was never made or logged — the app currently has no router.
- **Concepts explained:** Context consumers re-render on value change; a new value object is created each provider render.
- **TODO:** (1) pnpm lint still has errors in CartFlyout (clickable overlay/aside a11y, prefer <dialog>); (2) cart flyout is an overlay opened on demand — confirm it meets 'persists across navigation' and log the router decision; (3) 'Your cart is empty' keys off total quantity, but items whose product is missing from the list are hidden — still unhandled; (4) theme is not persisted and ignores prefers-color-scheme — decide; (5) flyout has no Escape key/focus handling; (6) Header logo uses a plain <a href> (full reload); (7) Features 6, 8, 9 outstanding: context-vs-store rationale, store/component/theme unit tests + coverage, Playwright e2e in e2e/; (8) deployment; (9) lucide-react added — confirm it is acceptable (icons only, not a component library).

## 2026-12-24 — Router, theme default, partial updates, Context-vs-store rationale

- **Did:** Nothing implemented; student's decisions and written rationale (Feature 6) recorded verbatim.
- **Options considered:** Router: React Router / TanStack Router / none (criteria: what 'persists across navigation' requires, setup cost; docs/router.md). Theme initial value: fixed default / prefers-color-scheme / saved choice.
- **Decision & justification:** No router — student: "adds more complexity for the app and since the cart is just a flyout I can do it with one state variable." Theme starts light, not persisted — student: "the simplest way; there is no requirement for theme persistence." ProductCard deliberately does not subscribe to the cart — student: "quantity management lives only inside CartFlyout; selective subscriptions are demonstrated by the cart counter and summary, which subscribe only to the values they need."
- **Concepts explained:** None new.
- **TODO:** Still open from the previous review: lint errors in CartFlyout, missing-product handling in the cart, Features 8 and 9, deployment, testing and E2E decisions.

### Context vs store rationale (Feature 6, student-written)

I chose Context API for theme management because it is simple global UI state that changes infrequently.

Redux Toolkit is used for products and cart management because they require more complex state transitions, selective subscriptions, and derived data. Unlike Context, Redux allows components to subscribe to specific state values, helping prevent unnecessary re-renders.

## 2026-12-24 — Cart states fix (student-written, coach review)

- **Did:** Student added loading/failed/empty/ready states to CartFlyout and switched it to a <dialog>. Coach re-ran pnpm lint: two errors remain in CartFlyout.tsx — useAppSelector is called after the early 'if (!isOpen) return null' (rules-of-hooks; this can throw 'rendered more hooks' when the flyout opens) and role=status should be <output>. Warnings remain (guards callback references, unicode regex in App.test.tsx, function length).
- **Options considered:** None new.
- **Decision & justification:** Testing-strategy decision not yet made — student said 'will do tests now' without choosing scope/mocking approach. Unresolved until the student answers.
- **Concepts explained:** Hooks must run in the same order every render, so they go above any early return.
- **TODO:** Fix the two lint errors; log testing strategy (store vs component vs theme tests, how to mock fetch, reset between tests) and E2E scope; Features 8, 9, deployment.

## 2026-12-24 — Testing strategy and E2E scope

- **Did:** Nothing implemented; decisions logged before tests are written.
- **Options considered:** Store-level vs component-level vs theme-context tests; mocking fetch with Vitest vs a mock server; isolation between tests; E2E journeys and API stubbing (page.route vs real API). Reading: Vitest / RTL / Playwright links in docs/README.md.
- **Decision & justification:** Unit tests first on business logic: adding an existing product increments quantity, decreasing respects the minimum of one, cart total price is calculated correctly; afterwards removal, persistence, validation guards, async thunk states, theme context, UI components. API mocked with Vitest so tests are deterministic and independent of external services. Each test gets a fresh Redux store, cleared localStorage and restored mocks, for isolation. Playwright E2E covers add/remove, quantity changes, cart persistence, theme switching. Network handling for E2E (page.route stub vs real API) not yet stated — still to decide.
- **Concepts explained:** None.
- **TODO:** Decide E2E network handling and spec organization (inline selectors vs page-object helper) and whether E2E runs against pnpm build + preview; E2E must verify persistence across reload; check coverage thresholds; fix the remaining CartFlyout lint errors.

## 2026-12-25 — Tests review (student-written, coach review)

- **Did:** Student wrote 14 Vitest/RTL files (cart/products slices, selectors, storage, store wiring, thunk states with stubbed fetch, guards, ThemeProvider, CartFlyout/CartItem/CartButton/ProductCard, App) and Playwright specs in e2e/shop.spec.ts (add/increase/decrease/remove, persistence across reload, theme toggle, saved cart when products fail) with page.route stubbing the products API. Coach ran them: 126 unit tests pass, coverage 92.9% statements / 88.3% branches / 89.8% functions / 93.7% lines; 5 E2E tests pass against the built app; pnpm lint clean.
- **Options considered:** As in the testing-strategy entry.
- **Decision & justification:** E2E network handling: page.route stub (student's code; justification in words still owed). Specs use inline selectors, not a page object (justification owed).
- **Concepts explained:** Playwright gives each test a fresh browser context, so localStorage starts empty per test.
- **TODO:** No tests for CartSummary, ProductsList and RootLayout (0%/partial coverage); E2E locates the summary by CSS class (.cart-summary) rather than a user-visible role/text; confirm the coverage thresholds are configured in the Vitest config; deployment and live link; README/PR.
