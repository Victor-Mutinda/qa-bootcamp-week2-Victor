import { test, expect } from "@playwright/test";
import { SearchPage } from "../pages/searchPage";
import { ProductPage } from "../pages/productPage";
import { CartPage } from "../pages/cartPage";

test("Add four Pliers to the cart", async ({ page }) => {
    const searchPage = new SearchPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    // Given the shopper is on the Toolshop home page (the normal site, via baseURL)
    await searchPage.goto("/");

    // And has opened the Pliers product page
    await searchPage.searchProduct("pliers");
    await expect.poll(() => searchPage.allResultsContain("pliers")).toBe(true);
    await searchPage.openProduct("Pliers");
    await expect(productPage.productName).toHaveText("Pliers");

    // When the shopper enters a quantity of 4
    await productPage.setQuantity(4);
    await expect(productPage.quantityInput).toHaveValue("4");

    // And clicks the "Add to cart" button
    await productPage.addToCart();
    await expect(productPage.addedMessage).toBeVisible();
    await expect(productPage.cartQuantity).toHaveText("4");

    // Then the cart should contain 4 Pliers, on one line, with the right line total
    await productPage.openCart();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(cartPage.productTitles).toHaveCount(1);
    await expect(cartPage.quantityOf("Pliers")).toHaveValue("4");

    const unitPrice = await cartPage.unitPriceOf("Pliers");
    expect(await cartPage.linePriceOf("Pliers")).toBeCloseTo(unitPrice * 4, 2);
});
