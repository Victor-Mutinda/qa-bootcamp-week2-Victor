import { test, expect } from "@playwright/test";
import { SearchPage } from "../pages/searchPage";
import { ProductPage } from "../pages/productPage";
import { CartPage } from "../pages/cartPage";

const PRODUCT = "Combination Pliers";

// Prices as the cart shows them, e.g. 28.3 -> "$28.30"
const money = (amount: number) => `$${amount.toFixed(2)}`;

test("Changing the quantity in the cart updates the line total and cart total", async ({ page }) => {
    const searchPage = new SearchPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    // Given the shopper has 2 Combination Pliers in the cart (normal site, via baseURL)
    await searchPage.goto("/");
    await searchPage.searchProduct("pliers");
    await expect.poll(() => searchPage.allResultsContain("pliers")).toBe(true);
    await searchPage.openProduct(PRODUCT);
    await expect(productPage.productName).toHaveText(PRODUCT);

    await productPage.setQuantity(2);
    await productPage.addToCart();
    await expect(productPage.addedMessage).toBeVisible();
    await expect(productPage.cartQuantity).toHaveText("2");

    await productPage.openCart();
    await expect(page).toHaveURL(/\/checkout/);
    await expect(cartPage.quantityOf(PRODUCT)).toHaveValue("2");

    const unitPrice = await cartPage.unitPriceOf(PRODUCT);
    await expect(cartPage.lineTotalOf(PRODUCT)).toHaveText(money(unitPrice * 2));
    await expect(cartPage.cartTotal).toHaveText(money(unitPrice * 2));

    // When the shopper changes the quantity to 1
    await cartPage.setQuantity(PRODUCT, 1);

    // Then the line total, the cart total and the cart badge all follow
    await expect(cartPage.quantityOf(PRODUCT)).toHaveValue("1");
    await expect(cartPage.lineTotalOf(PRODUCT)).toHaveText(money(unitPrice));
    await expect(cartPage.cartTotal).toHaveText(money(unitPrice * 2));
    await expect(productPage.cartQuantity).toHaveText("1");
});
