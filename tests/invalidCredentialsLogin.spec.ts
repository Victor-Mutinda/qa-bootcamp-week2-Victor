import { test, expect } from '@playwright/test';

//  { page } - used as a built in fixture that gives a fresh isolated browser page for each test it runs
// if i omit => and start my test block with test("Invalid login" , async function({page}) {} it would run. But omitting the arrow and failing to include the function keyword would also make it fail


test("Invalid login" , async({page}) => {
    await page.goto("https://practicesoftwaretesting.com/auth/login");

    await page.getByRole("textbox", {name:"Email address *"}).fill("victormutinda01@gmail.com");
    await page.getByRole("textbox", {name:"Password *"}).fill("Qwertyuiop123.?");

    await page.getByRole("button", {name:"Login"}).click();

    await expect(page.getByText("Invalid email or password", {exact:true})).toBeVisible();


})