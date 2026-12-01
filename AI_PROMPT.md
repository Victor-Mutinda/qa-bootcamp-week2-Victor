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
