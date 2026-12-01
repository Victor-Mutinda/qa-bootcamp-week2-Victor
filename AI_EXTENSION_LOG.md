# Extending the Suite with AI

## 1. The case (picked from gap #1 in SUITE_MAP.md)

**Add four Pliers to the cart (UI).**
The shopper searches for "pliers", opens the Pliers product page, sets the quantity to 4 and clicks "Add to cart".
The site should confirm the item was added and the cart icon should show 4.
When the shopper opens the cart, it should hold one line for Pliers with quantity 4.

**Why this case:** it's the main money path of the shop and nothing tests it end to end. A Gherkin spec for it already exists in `features/cart.feature`, so the expected behaviour is agreed on and the AI's test can be checked against it.

---

## 2. Prompt to paste into ChatGPT / Claude

> Copy everything between the lines. Paste the real file contents where it says `<paste …>`.

---
I have a Playwright Test suite in TypeScript for the Toolshop demo site (https://practicesoftwaretesting.com). Write ONE new test that fits this suite.

**The case:**
The shopper searches for "pliers", opens the Pliers product page, sets the quantity to 4 and clicks "Add to cart". The site should confirm the item was added and the cart icon should show 4. When the shopper opens the cart, it should hold one line for Pliers with quantity 4.

**The suite you must fit into:**

playwright.config.ts:
```ts
<paste playwright.config.ts>
```

The only page object, pages/searchPage.ts:
```ts
<paste pages/searchPage.ts>
```

An existing test, as a style example (tests/searchProductPOM.spec.ts):
```ts
<paste tests/searchProductPOM.spec.ts>
```

The Gherkin spec for this case (features/cart.feature):
```gherkin
<paste features/cart.feature>
```

**Rules:**
1. Reuse `SearchPage` for the search step. Don't rewrite what it already does.
2. Import only from `@playwright/test` and files I've shown you. Don't invent helpers, fixtures or methods. If you think a new page object is worth adding, show it as a separate file and say so.
3. No `waitForTimeout` or fixed sleeps. Use web-first assertions (`toHaveText`, `toHaveValue`, `toBeVisible`) or `expect.poll`.
4. Prefer `getByRole`, `getByText` or `data-test` locators. You can't see the live page, so **list every locator you're guessing** so I can check it.
5. Assert the outcome (quantity 4 in the cart), not just that clicks didn't fail.
6. After the code, list any risks or edge cases you see with this test.
---

### Why I asked this way
- **I gave it the real files.** The AI only knows what I paste. Without the page object it would invent its own, and that would duplicate code the suite already has.
- **I gave it a style example** so the new test looks like the others (naming, `expect.poll`, POM usage).
- **I gave it the feature file** so the test checks the agreed behaviour, not the AI's guess.
- **I made it name its guessed locators.** It can't see the site, so any selector it writes is a guess. Making it say so turns hidden guesses into a checklist.
- **I banned invented imports and sleeps.** Those are the two most common AI mistakes in test code.
- **I asked for risks** to get ideas I may have missed (this feeds the "one thing the AI raised" log item).

---

## 3. Review checklist (go through it line by line BEFORE running)

| # | Check | How to check it |
|---|---|---|
| 1 | **Imports exist**: only `@playwright/test` and `../pages/searchPage` (or a new file it actually shows you) | Compare with the file tree. Flag anything like `../fixtures`, `../helpers`, `../pages/cartPage` that isn't in the answer |
| 2 | **Methods exist**: on `SearchPage` it only calls `goto`, `searchProduct`, `getSearchedProducts`, `allResultsContain` | Look for invented ones like `openProduct()`, `addToCart()`, `getCartCount()` called on `SearchPage` |
| 3 | **No duplication**: it doesn't re-fill the search box or redefine the search locators | If you see `[data-test="search-query"]` or the h5 headings in the new test, it's repeating the page object |
| 4 | **Which site?** `SearchPage.goto()` opens the **with-bugs** site | Decide on purpose whether the cart test should run there. A failure may be a planted bug, not your test |
| 5 | **The "Serch" button**: reusing `searchProduct()` inherits this possible typo | If the test fails at the search click, it's this, not the new code |
| 6 | **Picks the right product**: it opens "Pliers" exactly, not "the first result" (results include "Combination Pliers", "Slip Joint Pliers"…) | Look for `.first()` or `nth(0)` on product cards |
| 7 | **Locators are real** | Open the site with `npx playwright codegen https://practicesoftwaretesting.com` and confirm each guessed locator |
| 8 | **No hard waits** | Search for `waitForTimeout`, `setTimeout` |
| 9 | **Asserts the outcome**: quantity 4 in the cart, and the product name | Each `Then` line in `cart.feature` should match an `expect` |
| 10 | **Independent**: doesn't rely on another test or leftover cart state | It should start with `goto` in a fresh page |
| 11 | **Can fail**: after it passes, change the expected 4 to 3 and confirm it goes red | A test that can't fail proves nothing |

### Problems found in the AI's first answer

The full answer is in Appendix A. Reviewed line by line against items 1–11 before running anything.

| # | Line / snippet | Problem | Checklist item |
|---|---|---|---|
| 1 | `await searchPage.goto();` | The test runs on **with-bugs**.practicesoftwaretesting.com, but my case and prompt said practicesoftwaretesting.com. The AI noticed this in its risks but wrote the test there anyway. A red result can't tell "my test is wrong" from "the site has a planted bug". | 4 |
| 2 | `page.locator("table tbody tr")` | A CSS path that depends on page structure. It breaks rule 4 of my prompt (use role / text / data-test). If the cart stops being an HTML table, the test breaks even though the cart still works. | 7 |
| 3 | `page.getByRole("alert")` | Too broad. Any other alert on the page (a second toast, a validation error) makes Playwright's strict mode fail with "resolved to 2 elements". The toast is also short-lived, so this is the likeliest flaky line. A safer option is `getByText("Product added to shopping cart")`. | 7 |
| 4 | `searchPage.productNames.filter(...).click()` | The test reaches inside the page object and clicks one of its locators directly. "Open a product by name" is a page action, so it belongs in `SearchPage` as a method, e.g. `openProduct(name)`. | 3 |
| 5 | The whole product-page and cart section | Nine raw locators sit in the test, while the suite's pattern is Page Object Model. The AI chose "keep it to one file" even though my prompt allowed a new page object. A `ProductPage` / `CartPage` would make these steps reusable by the next cart test. | 3 |
| 6 | `[data-test="cart-quantity"]` → `"4"` | Unresolved ambiguity: the badge may count lines (1) or items (4). The AI flagged it but still hard-coded 4. Confirm on the live site before trusting this check. | 9 |
| 7 | The guessed locators: `h1` Pliers, `quantity`, `Add to cart`, `cart-quantity`, `nav-cart`, `/checkout`, `product-title`, `product-quantity` | **Not verified.** Each needs checking in `npx playwright codegen` (this needs Node ≥ 20; this machine has 18). | 7 |

**Checked and OK:**
- **Imports (1):** only `@playwright/test` and `../pages/searchPage`, both of which exist.
- **Methods (2):** it only calls `goto`, `searchProduct` and `allResultsContain`. `productNames` is a real public property. Nothing is invented.
- **No re-typed search locators (3):** the search box and Search button are never redefined.
- **Exact product (6):** the regex `^\s*Pliers\s*$` avoids "Combination Pliers".
- **No hard waits (8).**
- **Outcome asserted (9):** name and quantity 4 in the cart.
- **Independent (10):** fresh page, starts with `goto`.
- **Repeated assertion:** `expect.poll(allResultsContain("pliers"))` repeats what `searchPliers.spec.ts` already checks. Here it's acceptable because it works as a *wait*: it stops the test from clicking the home-page Pliers card before the results load.
- **Can fail (11):** done. See run results below.

### Run results (after the review, Node 22)

| What I ran | Result | What it tells me |
|---|---|---|
| Existing suite, `npm test` | 7/7 passed | My setup works. `searchProductPOM` passing means the with-bugs site really labels its button "Serch": a planted bug, not a typo in the page object |
| AI test, unchanged (with-bugs site) | **Failed** at the toast check: the site showed "Oeps, something went wrong." after Add to cart | **Problem 1 confirmed.** A follow-up run showed the item **is** added: the badge shows 4 and the cart holds Pliers ×4 (stored in the browser's sessionStorage, no API call). So the planted bug is a **false error message**, not a broken Add to cart. The test's red result showed where it stopped, not what went wrong; I had to look at the cart to find out. The steps before the failure passed, so these locators are real: search, the exact Pliers card, `h1`, `quantity`, the Add to cart button |
| Same steps on the normal site (temporary probe file, deleted after) | Passed | **Problem 7 resolved:** every guessed locator exists. **Problem 6 resolved:** the cart badge counts items, so it shows 4. The cart quantity is an `<input>`, so `toHaveValue` is correct |
| Probe with the expected cart quantity changed from 4 to 3 | **Failed**: Expected "3", Received "4" | Checklist 11 passed: the test really checks the quantity and can go red |

**Bugs the AI's test would miss on with-bugs:** in the cart, the Pliers line total shows **$00.00** instead of $48.04, while the overall total ($48.04) is correct. The test never checks prices, so it can't see this. A stronger version would also assert the line total (4 × $12.01 = $48.04).

**Still open:** problems 2 to 5 (fragile `table tbody tr`, broad `getByRole("alert")`, reaching into `SearchPage`, no page objects for the new pages). Also, `SearchPage` only works on the with-bugs site because of the "Serch" label, so the cart test can't reuse it on the normal site without a change.

---

## 4. AI log

**Prompts used (copied verbatim):**
1. Single prompt, sent once with no follow-ups (also saved as `AI_PROMPT.md`):

````text
I have a Playwright Test suite in TypeScript for the Toolshop demo site (https://practicesoftwaretesting.com). Write ONE new test that fits this suite.

**The case:**
The shopper searches for "pliers", opens the Pliers product page, sets the quantity to 4 and clicks "Add to cart". The site should confirm the item was added and the cart icon should show 4. When the shopper opens the cart, it should hold one line for Pliers with quantity 4.

**The suite you must fit into:**

playwright.config.ts:
```ts
import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

export default defineConfig({
  testDir: "./tests",
  reporter: "html",
  use: {
    baseURL: process.env.TOOLSHOP_URL ?? "https://practicesoftwaretesting.com",
    trace: "on"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});

```

The only page object, pages/searchPage.ts:
```ts

import { type Page, type Locator } from "@playwright/test";

export class SearchPage {
    readonly SearchInputField: Locator;
    readonly SearchButton: Locator;
    readonly productNames: Locator;

    constructor(readonly page: Page) {
        this.SearchInputField = page.locator('[data-test="search-query"]');
        this.SearchButton = page.getByRole("button", { name: "Serch" });
        this.productNames = page.getByRole("heading", { level: 5 });
    }

    async goto() {
        await this.page.goto("https://with-bugs.practicesoftwaretesting.com");
    }

    async searchProduct(productName: string) {
        await this.SearchInputField.fill(productName);
        await this.SearchButton.click();
    }

    async getSearchedProducts(): Promise<string[]> {
        return await this.productNames.allTextContents();
    }

    async allResultsContain(productName: string): Promise<boolean> {
        const names = await this.getSearchedProducts();

        return names.length > 0 &&
            names.every(name =>
                name.toLowerCase().includes(productName.toLowerCase())
            );
    }
}

```

An existing test, as a style example (tests/searchProductPOM.spec.ts):
```ts

import { test, expect } from "@playwright/test";
import { SearchPage } from "../pages/searchPage";

test("Search products using different cases", async ({ page }) => {
    const pliersProduct = new SearchPage(page);

    await pliersProduct.goto();

    await pliersProduct.searchProduct("PLIers");

    // Wait until all displayed products contain "pliers".
    await expect.poll(() =>
        pliersProduct.allResultsContain("pliers")
    ).toBe(true);
});

```

The Gherkin spec for this case (features/cart.feature):
```gherkin

Feature: Add products to the shopping cart

  Background:
    Given the shopper is on the Toolshop home page

  Scenario: Add four Pliers to the shopping cart
    Given the shopper has opened the Pliers product page
    When the shopper enters a quantity of 4
    And the shopper clicks the "Add to cart" button
    Then the cart should contain 4 Pliers
```

**Rules:**
1. Reuse `SearchPage` for the search step. Don't rewrite what it already does.
2. Import only from `@playwright/test` and files I've shown you. Don't invent helpers, fixtures or methods. If you think a new page object is worth adding, show it as a separate file and say so.
3. No `waitForTimeout` or fixed sleeps. Use web-first assertions (`toHaveText`, `toHaveValue`, `toBeVisible`) or `expect.poll`.
4. Prefer `getByRole`, `getByText` or `data-test` locators. You can't see the live page, so **list every locator you're guessing** so I can check it.
5. Assert the outcome (quantity 4 in the cart), not just that clicks didn't fail.
6. After the code, list any risks or edge cases you see with this test.
````

**Why I asked that way:** see section 2. In short: the AI only knows what I paste, so I gave it the real files and a style example. I set rules against the usual AI mistakes, and I made it admit its guesses.

**One thing the AI raised that I hadn't thought of:**
`getByTestId()` would silently find nothing in this suite. By default it looks for `data-testid`, but the Toolshop uses `data-test`, and our config doesn't set `testIdAttribute`. That's why it used `page.locator('[data-test="..."]')`. One line in `playwright.config.ts` (`testIdAttribute: "data-test"`) would let every test use the cleaner `getByTestId`.

**One thing the AI got wrong or missed:**
It spotted that `SearchPage.goto()` sends the test to the with-bugs site, but it wrote the test against that site anyway. So the test's result is ambiguous from the start. It also broke my own locator rule with `table tbody tr`. **Lesson:** an AI flagging a risk is not the same as the AI handling it. The reviewer still has to make the call.

---

## 5. Exploring the site with Playwright MCP (Week 3)

**Set-up:** Claude Code in VS Code, with Playwright MCP configured in the project's `.mcp.json` (`npx @playwright/mcp@latest`, Chrome). It needed Node ≥ 20, so I upgraded the system Node from 18 to 22. Playwright MCP prints "requires Node.js 20 or higher" and quits on 18, which shows up as "Connection closed".

**Journey I gave the agent:** search "pliers" → open Combination Pliers → set quantity 2 → Add to cart → open the cart → change quantity to 1 → remove the item. Site: practicesoftwaretesting.com (the normal site, not with-bugs). Guest user, no login.

### What the agent did and claimed

| # | Action (locator it used) | Agent's claim | Checked by me |
|---|---|---|---|
| 1–2 | Filled `[data-test="search-query"]`, pressed Enter | 4 results: Combination Pliers $14.15, Pliers $12.01, Long Nose Pliers $14.24, Slip Joint Pliers $9.17 | ☐ |
| 3 | Clicked `[data-test="product-01M8Q0PJYEK95XBGTRDJ8GYD10"]` | Product page: $14.15, category Pliers, brand ForgeFlex Tools | ☐ |
| 4 | `[data-test="increase-quantity"]` once, then `[data-test="add-to-cart"]` | Quantity 2, toast "Product added to shopping cart.", cart badge 2 | ☐ |
| 5 | `[data-test="nav-cart"]` → `/checkout` | One line: qty 2 × $14.15 = $28.30, cart Total $28.30 | ☐ |
| 6 | Filled `[data-test="product-quantity"]` with 1, pressed Tab | Line total $14.15, Total $14.15, badge 1, but only after a delay (see finding 1) | ☐ |
| 7 | Clicked `.btn.btn-danger` (the red ✕) | Toast "Product deleted.", "The cart is empty. Nothing to display.", badge gone | ☐ |

### What the agent found on the site

1. **Cart Total lags the line total.** After changing the quantity from 2 to 1, the page briefly showed line total $14.15 next to Total $28.30. It fixed itself within a few seconds. Open question: does a fast "Proceed to checkout" carry the stale total?
2. **Console errors on the cart page.** `TypeError: Cannot read properties of null (reading 'cart_items')` is logged 5 times as the cart opens. The page renders before the cart data has loaded. Users can't see it, but it's a real defect.
3. **The remove ✕ has no accessible name or button role.** Screen readers can't announce it, and `getByRole("button", { name: ... })` can't find it. The agent had to fall back to `.btn.btn-danger`, a fragile CSS selector (the same problem as `table tbody tr` in section 3, problem 2).
4. **Version mismatch.** The page title says "Toolshop – v5.0", but the footer says "v2.5 | Built 2026-11-26".

Not a bug: the 401 errors on `/users/me` happen because I'm a guest user.

### What the agent got wrong

- **It passed a check too early.** To confirm the Total updated, it waited for "$28.30" to disappear. Playwright only watched the *first* "$28.30" on the page (the line total), so the check passed while the Total row still said $28.30. The agent caught it only by re-reading the page. **Lesson:** a `getByText(...).first()` wait proves one element changed, not the one you care about. Scope the check to the Total cell.
- **It hit a loading hang.** On the first search, the product cards stayed as grey placeholders and the API calls never answered in that browser, although `curl` showed the API was fine. A reload fixed it. An AI-written test from this run would need web-first waits on the real content, not on a heading that appears before the results.

### How this compares with Week 2 (section 3)
- Week 2 found a **wrong line total ($00.00) on the with-bugs site**. Today, on the normal site, the line totals were right, but the **overall Total was briefly stale**. Both say a cart test should assert the line total *and* the Total, not just the quantity.
- The agent's locators match what section 3 confirmed: `search-query`, `add-to-cart`, `nav-cart`, `product-quantity`. New ones it found: `increase-quantity` and the product card's `data-test="product-<id>"`.
- Doing the journey live answered the open questions from section 3 problem 6 straight away. The badge counts items (2, not 1), and the cart quantity is an input. With no live site, the Week 2 AI could only guess these.

---

## Appendix A – AI's first answer (test code, unchanged)

```ts
import { test, expect } from "@playwright/test";
import { SearchPage } from "../pages/searchPage";

test("Add four Pliers to the cart", async ({ page }) => {
    const searchPage = new SearchPage(page);

    // Given the shopper is on the Toolshop home page
    await searchPage.goto();

    // And has opened the Pliers product page
    await searchPage.searchProduct("pliers");
    await expect.poll(() => searchPage.allResultsContain("pliers")).toBe(true);

    // Pick "Pliers" exactly, not "Combination Pliers" or "Slip Joint Pliers"
    await searchPage.productNames.filter({ hasText: /^\s*Pliers\s*$/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Pliers", exact: true })).toBeVisible();

    // When the shopper enters a quantity of 4
    const quantity = page.locator('[data-test="quantity"]');
    await quantity.fill("4");
    await expect(quantity).toHaveValue("4");

    // And clicks "Add to cart"
    await page.getByRole("button", { name: "Add to cart" }).click();

    // The confirmation is a short-lived toast, so check it right away
    await expect(page.getByRole("alert")).toContainText("Product added to shopping cart");

    // The cart icon shows 4
    await expect(page.locator('[data-test="cart-quantity"]')).toHaveText("4");

    // Then the cart should contain 4 Pliers, on one line
    await page.locator('[data-test="nav-cart"]').click();
    await expect(page).toHaveURL(/\/checkout/);

    const cartRows = page.locator("table tbody tr");
    await expect(cartRows).toHaveCount(1);
    await expect(cartRows.first().locator('[data-test="product-title"]')).toHaveText(/^\s*Pliers\s*$/);
    await expect(cartRows.first().locator('[data-test="product-quantity"]')).toHaveValue("4");
});
```
