import { type Page, type Locator } from "@playwright/test";
import { exactName } from "./searchPage";

export class CartPage {
    readonly productTitles: Locator;
    readonly cartTotal: Locator;

    constructor(readonly page: Page) {
        // One product-title per cart line
        this.productTitles = page.getByTestId("product-title");
        // The "Total" cell under the cart lines
        this.cartTotal = page.getByTestId("cart-total");
    }

    // The cart row for one product, found by its exact name
    line(productName: string): Locator {
        return this.page.getByRole("row").filter({
            has: this.page.getByTestId("product-title").filter({ hasText: exactName(productName) }),
        });
    }

    quantityOf(productName: string): Locator {
        return this.line(productName).getByTestId("product-quantity");
    }

    async unitPriceOf(productName: string): Promise<number> {
        return toNumber(await this.line(productName).getByTestId("product-price").innerText());
    }

    async linePriceOf(productName: string): Promise<number> {
        return toNumber(await this.line(productName).getByTestId("line-price").innerText());
    }

    // A locator (not a number), so web-first assertions retry until the total updates
    lineTotalOf(productName: string): Locator {
        return this.line(productName).getByTestId("line-price");
    }

    // The cart only recalculates when the quantity field loses focus
    async setQuantity(productName: string, quantity: number) {
        const input = this.quantityOf(productName);
        await input.fill(String(quantity));
        await input.press("Tab");
    }
}

function toNumber(price: string): number {
    return Number(price.replace(/[^0-9.]/g, ""));
}
