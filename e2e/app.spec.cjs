const { test, expect } = require("@playwright/test");
for (const width of [360, 768, 1440])
  test("cashback " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    async function check(name) {
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (width === 1440)
        await page.screenshot({
          path: "docs/screens/" + name + ".png",
          fullPage: true,
        });
    }
    const click = (t) => page.getByText(t, { exact: true }).first().click();
    await page.goto("/");
    await expect(page.getByText("Simulated leakage ₹100")).toBeVisible();
    await check("landing");
    await page.getByLabel("Reverse ineligible cashback").check();
    await expect(page.getByText("Simulated leakage ₹0")).toBeVisible();
    await page.getByText("Start testing your offer").click();
    await expect(page.getByText(/AI offline/)).toBeVisible();
    await check("studio");
    await click("Load demo offer");
    await expect(page.getByText("Check the fine print.")).toBeVisible();
    await check("review");
    await page.getByText("Confirm rules & run lab").click();
    await expect(page.getByText("Exposure ₹100")).toBeVisible();
    await check("lab");
    await click("Restart");
    await click("Next");
    await click("Unusual");
    await click("Leaking");
    await page.reload();
    await expect(page.getByText("Exposure ₹100")).toBeVisible();
    await page.getByText("Fix & retest").click();
    await click("Confirm new version & retest");
    await expect(page.getByText(/Leakage decreased/)).toBeVisible();
    await expect(page.getByText("Leak ₹0", { exact: true })).toBeVisible();
    await check("fix");
    await click("History");
    await expect(page.getByText(/Version 2 · No leak/).first()).toBeVisible();
    await check("history");
    await page
      .getByText(/Version 1 ·/)
      .first()
      .click();
    await expect(page.getByText("Exposure ₹100")).toBeVisible();
    expect(errors).toEqual([]);
  });
test("manual entry and validation", async ({ page }) => {
  await page.goto("/studio");
  await page.getByLabel("Offer name").fill("Keyboard");
  await page.getByLabel("Minimum spend").fill("999.99");
  await page.getByLabel("Cashback (₹)").fill("5.001");
  await page.getByLabel("After partial").selectOption("keep");
  await page.getByLabel("After cancellation").selectOption("reverse");
  const button = page.getByRole("button", { name: /Review rules/ });
  await expect(button).toBeDisabled();
  await page.getByLabel("Cashback (₹)").fill("5.01");
  await button.press("Enter");
  await expect(page.getByText("Check the fine print.")).toBeVisible();
  await expect(page.getByLabel("Minimum spend")).toHaveValue("999.99");
  await page.getByLabel("Cashback (₹)").fill("7");
  await page.getByRole("button", { name: /Confirm rules/ }).press("Enter");
  await expect(page.getByText("Exposure ₹7")).toBeVisible();
});
test("unavailable API", async ({ page }) => {
  await page.route("**/api/**", (r) => r.abort());
  await page.goto("/history");
  await expect(page.getByRole("alert")).toBeVisible();
});
