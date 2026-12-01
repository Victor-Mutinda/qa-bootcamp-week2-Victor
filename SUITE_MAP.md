# Test Suite Map – Toolshop Playwright Suite

Target: https://practicesoftwaretesting.com (UI) and https://api.practicesoftwaretesting.com (API)
Runner: Playwright Test, 1 project (Chromium / Desktop Chrome), HTML reporter, trace always on.

## 1. Page objects

| Page object | File | Actions it offers |
|---|---|---|
| `SearchPage` | `pages/searchPage.ts` | `goto()` opens the home page (the **with-bugs** version of the site) · `searchProduct(name)` types into the search box and clicks Search · `getSearchedProducts()` returns every product title shown (the `h5` headings) · `allResultsContain(name)` returns true only if at least one result is shown and every title contains `name` (not case-sensitive) |

There is only one page object. The other UI tests find elements directly inside the test.

## 2. Helpers and fixtures

| Item | What it does |
|---|---|
| `page` fixture (built into Playwright) | Gives each UI test a fresh, isolated browser page |
| `request` fixture (built into Playwright) | Gives each API test an HTTP client (no browser) |
| `playwright.config.ts` | Sets the tests folder, Chromium project, HTML report, trace on every run, and `baseURL` from `TOOLSHOP_URL` |
| `dotenv` + `.env` / `.env.example` | Loads `TOOLSHOP_URL` and `TOOLSHOP_API_URL` so URLs aren't hard-coded in config |
| `scripts/check.ts` (`npm run check`) | Pre-flight smoke check: calls `GET /products` and prints the Node version, the HTTP status and the product count, then PASS. If the call fails it prints a hint (missing env var, 404, 429, 5xx) |
| `features/cart.feature` | Gherkin scenario "add 4 Pliers to cart". It's a written spec only: no step definitions, so it never runs |

No custom fixtures, no shared test-data helpers, no global setup or teardown.

## 3. Tests

| Test | Type | What it checks |
|---|---|---|
| `title.spec.ts` – Title is displaying | UI | The home page title is exactly "Practice Software Testing - Toolshop - v5.0" |
| `invalidCredentialsLogin.spec.ts` – Invalid login | UI | Logging in with a wrong password shows "Invalid email or password" |
| `searchPliers.spec.ts` – Search for pliers | UI | Searching "pliers" returns at least one product, and every product title contains "pliers" |
| `searchProductPOM.spec.ts` – Search using different cases | UI (POM) | On the with-bugs site, searching "PLIers" (mixed case) still returns only pliers products |
| `getProducts.spec.ts` – GET products | API | `GET /products` returns 200 and the first product has a `name` field |
| `cartApiResponse.spec.ts` – Create cart and add product | API | Creating a cart returns 201 with an `id`. Adding product #1 (quantity 2) returns 200 with "item added or updated". The cart is then deleted (204) |
| `nonExistentCart.spec.ts` – 404 for missing cart | API | `GET /carts/<invalid id>` returns 404 |

## 4. Two things the suite doesn't cover

1. **The cart through the UI, end to end.** `cart.feature` describes adding 4 Pliers to the cart, but nothing automates it. No test checks that a shopper can add an item, see the right quantity and total in the cart, or check out. That's the main money path of the shop.
2. **Successful login and anything behind it.** Only the failure case is tested. Nothing checks that a valid user can log in or reach their account, and no API test covers auth (getting a token, or calling a protected endpoint with and without one).

## 5. Observations (risks found while mapping)

- `SearchPage` finds the button by the name **"Serch"**. A live run confirmed that this matches the with-bugs site, where the misspelling is a planted bug. So the page object only works on the with-bugs site; on the normal site the button is "Search".
- `nonExistentCart` builds its URL with `${!cartId}`, which becomes `/carts/false`. The 404 is real, but it comes from an accident, not a deliberate fake ID. Creating a real cart first isn't needed for this test.
- Every test hard-codes its full URL, so the configured `baseURL` / `TOOLSHOP_URL` is never used.
- In the two cart API tests, the `expect` inside `finally` can hide the real failure if the cleanup also fails.
- The login test uses a real-looking personal email. Test data should be clearly fake or come from env.
