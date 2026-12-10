import { expect, test, type Locator } from "@playwright/test";

const scrollTo = (scroller: Locator, fraction: number) =>
  scroller.evaluate((element, part) => {
    element.scrollTop = (element.scrollHeight - element.clientHeight) * part;
  }, fraction);

// The name of the row whose control sits nearest the middle of the scroller, once the window
// has settled on that position.
const nameInView = async (scroller: Locator, prefix: string) => {
  let last = "";
  await expect
    .poll(async () => {
      const name = await scroller.evaluate((element, start) => {
        const frame = element.getBoundingClientRect();
        const middle = frame.top + frame.height / 2;
        let best = "";
        let distance = Infinity;
        for (const button of element.querySelectorAll("button")) {
          const text = button.textContent ?? "";
          if (!text.startsWith(start)) continue;
          const box = button.getBoundingClientRect();
          const away = Math.abs(box.top + box.height / 2 - middle);
          if (away < distance) [best, distance] = [text.slice(start.length), away];
        }
        return best;
      }, prefix);
      const settled = name !== "" && name === last;
      last = name;
      return settled;
    })
    .toBe(true);
  return last;
};

test("a pointer press opens row menus, popovers and dropdowns in windowed rows", async ({
  page
}) => {
  await page.goto("visual.html?page=table&theme=light");
  await expect(page.locator("[data-visual-loading]")).toHaveCount(0, { timeout: 30_000 });
  const example = page.locator('[data-example="table/windowed-row-controls"]');
  await example.scrollIntoViewIfNeeded();

  const dataScroller = example.locator("[data-windowed-page]");
  await expect(dataScroller.locator("tbody tr[data-spacer]").first()).toBeAttached();
  for (const fraction of [0, 0.5, 1]) {
    await scrollTo(dataScroller, fraction);
    const name = await nameInView(dataScroller, "Account options for ");
    await dataScroller.getByRole("button", { name: `Account options for ${name}` }).click();
    await expect(page.getByRole("menuitem", { name: `Rotate ${name}` })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }

  const scroller = example.locator('[data-slot="scroll-area-viewport"]');
  await expect(scroller.locator("tbody tr[data-spacer]").first()).toBeAttached();
  for (const fraction of [0, 0.5, 1]) {
    await scrollTo(scroller, fraction);
    const name = await nameInView(scroller, "Details for ");
    await scroller.getByRole("button", { name: `Details for ${name}` }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await scroller.getByRole("button", { name: `Options for ${name}` }).click();
    await page.getByRole("menuitem", { name: `Rotate ${name}` }).click();
    await expect(example.getByText(`Last picked: ${name}.`)).toBeVisible();
  }
});
