import { expect, open, ready, test } from "./fixtures";

const card = (page: import("@playwright/test").Page, title: string) =>
  page.getByRole("region", { name: title });

test("a new goal with steps: tick, add, rename, reload keeps the work", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "New goal" }).click();
  await page.getByLabel("Goal", { exact: true }).fill("Learn to swim");
  await page.getByLabel("First step").fill("Buy goggles");
  await page.getByRole("form", { name: "New goal" }).getByRole("button", { name: "Add" }).click();
  const goal = card(page, "Learn to swim");
  await expect(goal).toBeVisible();
  await expect(goal.getByText("0 of 1 step done")).toBeVisible();

  await goal.getByRole("checkbox", { name: "Done: Buy goggles" }).check({ force: true });
  await expect(goal.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  await expect(goal.getByText("Done", { exact: true })).toBeVisible();

  await goal.getByLabel("Add a step to Learn to swim").fill("Book a lesson");
  await goal.getByLabel("Add a step to Learn to swim").press("Enter");
  await expect(goal.getByLabel("Step 2 of Learn to swim")).toHaveValue("Book a lesson");
  await expect(goal.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
  await goal.getByLabel("Step 2 of Learn to swim").fill("Book two lessons");

  await page.reload();
  await ready(page);
  const again = card(page, "Learn to swim");
  await expect(again.getByLabel("Step 2 of Learn to swim")).toHaveValue("Book two lessons");
  await expect(again.getByRole("checkbox", { name: "Done: Buy goggles" })).toBeChecked();
});

test("keyboard only: open the form, add a goal, add a step, empty step name is repaired", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "New goal" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Goal", { exact: true })).toBeFocused();
  await page.keyboard.type("Save 500 baht");
  await page.keyboard.press("Enter");
  const goal = card(page, "Save 500 baht");
  await expect(goal).toBeVisible();
  await goal.getByLabel("Add a step to Save 500 baht").fill("Open a jar");
  await page.keyboard.press("Enter");
  // A goal started without a first step gets one named "First step"; the typed step follows it.
  await expect(goal.getByLabel("Step 1 of Save 500 baht")).toHaveValue("First step");
  const step = goal.getByLabel("Step 2 of Save 500 baht");
  await expect(step).toHaveValue("Open a jar");
  await step.fill("");
  await step.blur();
  await expect(step).toHaveValue("Untitled step");
});

test("an empty goal name cannot be added", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "New goal" }).click();
  await page.getByLabel("Goal", { exact: true }).fill("   ");
  await expect(
    page.getByRole("form", { name: "New goal" }).getByRole("button", { name: "Add" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("button", { name: "New goal" })).toBeFocused();
});

test("archive and restore move a goal between the lists", async ({ page }) => {
  await open(page);
  const title = "Tidy the home desk";
  await page.getByRole("button", { name: `Archive ${title}` }).click();
  await expect(card(page, title)).toHaveCount(0);
  await page.getByRole("button", { name: /^Archived/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Archived");
  await expect(card(page, title)).toBeVisible();
  await page.reload();
  await ready(page);
  await page.getByRole("button", { name: /^Archived/ }).click();
  await page.getByRole("button", { name: `Restore ${title}` }).click();
  await page.getByRole("button", { name: /^Active/ }).click();
  await expect(card(page, title)).toBeVisible();
});

test("delete a goal and a step, then Undo brings both back in place", async ({ page }) => {
  await open(page);
  const title = "Read two books this month";
  const goal = card(page, title);
  await goal.getByRole("button", { name: "Remove step Choose the two books" }).click();
  await expect(goal.getByLabel(`Step 1 of ${title}`)).toHaveValue("Read 30 minutes a day");
  await goal.getByRole("button", { name: `More actions for ${title}` }).click();
  await page.getByRole("button", { name: `Delete goal ${title}` }).click();
  await expect(goal).toHaveCount(0);
  const undo = page.getByRole("group", { name: "Undo" });
  await expect(undo).toContainText("Removed 2 items");
  await undo.getByRole("button", { name: /Undo/ }).click();
  await expect(goal.getByLabel(`Step 1 of ${title}`)).toHaveValue("Choose the two books");
  await page.reload();
  await ready(page);
  await expect(goal.getByLabel(`Step 1 of ${title}`)).toHaveValue("Choose the two books");
});

test("damaged saved data falls back to the samples; full storage is said, not hidden", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("seeded")) {
      localStorage.setItem("seeded", "1");
      localStorage.setItem("goal-tracker-v2", "{broken");
    }
  });
  await open(page);
  await expect(page.getByRole("heading", { name: "Run 10 km this month" })).toBeVisible();

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  const goal = card(page, "Run 10 km this month");
  await goal.getByLabel("Add a step to Run 10 km this month").fill("Stretch");
  await goal.getByLabel("Add a step to Run 10 km this month").press("Enter");
  await expect(page.locator("main").getByText("Could not save “Stretch”")).toBeVisible();
  await expect(goal.getByLabel("Add a step to Run 10 km this month")).toHaveValue("Stretch");
});

test("the MCP endpoint answers, and a bad call is an error, not a crash", async ({ request }) => {
  const ok = await request.post("/api/mcp", {
    data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_sample_goals" } },
  });
  expect(ok.status()).toBe(200);
  expect(await ok.text()).toContain("Run 10 km this month");
  const bad = await request.post("/api/mcp", {
    data: { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "nope" } },
  });
  expect(await bad.text()).toContain("Unknown tool");
});

test("security headers, and a real 404 page", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
});
