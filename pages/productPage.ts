import { type Page, type Locator } from "@playwright/test";

export class ProductPage {
    readonly productName: Locator;
    readonly quantityInput: Locator;
    readonly addToCartButton: Locator;
    readonly addedMessage: Locator;
    readonly cartQuantity: Locator;
    readonly cartLink: Locator;

    constructor(readonly page: Page) {
        this.productName = page.getByRole("heading", { level: 1 });
        this.quantityInput = page.getByTestId("quantity");
        this.addToCartButton = page.getByRole("button", { name: "Add to cart" });
        this.addedMessage = page.getByText("Product added to shopping cart");
        // Header items: the cart badge and the link to the cart
        this.cartQuantity = page.getByTestId("cart-quantity");
        this.cartLink = page.getByTestId("nav-cart");
    }

    async setQuantity(quantity: number) {
        await this.quantityInput.fill(String(quantity));
    }

    async addToCart() {
        await this.addToCartButton.click();
    }

    async openCart() {
        await this.cartLink.click();
    }
}
