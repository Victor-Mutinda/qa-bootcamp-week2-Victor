
import { type Page, type Locator } from "@playwright/test";

export class SearchPage {
    readonly SearchInputField: Locator;
    readonly SearchButton: Locator;
    readonly productNames: Locator;

    constructor(readonly page: Page) {
        this.SearchInputField = page.getByTestId("search-query");
        // data-test is the same on both sites; the visible label is "Search" or "Serch" (with-bugs)
        this.SearchButton = page.getByTestId("search-submit");
        this.productNames = page.getByRole("heading", { level: 5 });
    }

    // Defaults to the with-bugs site so existing tests keep their behaviour.
    // Pass "/" to use baseURL (the normal site).
    async goto(url = "https://with-bugs.practicesoftwaretesting.com") {
        await this.page.goto(url);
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

    // Opens the product whose name matches exactly ("Pliers", not "Combination Pliers")
    async openProduct(productName: string) {
        await this.productNames.filter({ hasText: exactName(productName) }).click();
    }
}

export function exactName(name: string): RegExp {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`^\\s*${escaped}\\s*$`);
}
