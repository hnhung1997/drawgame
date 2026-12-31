import { test, expect } from "@playwright/test";
test("chuyền sổ", async ({ browser }) => {
  const pages = await Promise.all(
    [1280, 390, 820].map(async (width, i) => {
      const p = await browser.newPage({
        viewport: { width, height: 900 },
        hasTouch: i === 1,
      });
      p.on("pageerror", console.error);
      await p.goto("http://localhost:3172");
      await p.getByLabel("Biệt danh").fill("Bạn " + i);
      await p.screenshot({ path: "/tmp/home" + i + ".png" });
      return p;
    }),
  );
  const [a, b, c] = pages;
  await a.getByText("TẠO PHÒNG").click();
  const code = await a.locator("strong").innerText();
  await b.getByPlaceholder("Mã phòng").fill(code);
  await b.getByText("THAM GIA").click();
  await c.goto(a.url());
  await c.getByLabel("Biệt danh").fill("Bạn 2");
  await c.getByText("THAM GIA").click();
  await expect(a.getByText("3/12 họa sĩ")).toBeVisible();
  await a.getByText("Bắt đầu").click();
  for (const [i, p] of pages.entries()) {
    await p.locator("textarea").fill("Gà " + i);
    await p.getByText("Hoàn thành").click();
  }
  for (const [i, p] of pages.entries()) {
    await expect(p.getByText("Vẽ · Gà " + i)).toHaveCount(0);
    const canvas = p.getByLabel("Giấy vẽ");
    await canvas.scrollIntoViewIfNeeded();
    const r = (await canvas.boundingBox())!;
    await p.mouse.move(r.x + 15, r.y + 15);
    await p.mouse.down();
    await p.mouse.move(r.x + 120, r.y + 90, { steps: 8 });
    await p.mouse.up();
    await expect(p.getByText("Hoàn tác")).toBeEnabled();
    if (i === 0) {
      await p.waitForTimeout(450);
      await p.reload();
      await expect(p.getByText("Hoàn tác")).toBeEnabled();
    }
    await p.getByText("Hoàn thành").click();
  }
  for (const p of pages) {
    await p.locator("textarea").fill("Chim");
    await p.getByText("Hoàn thành").click();
  }
  await expect(a.getByText("Tiếp", { exact: true })).toBeVisible();
  await b.getByText("😂", { exact: true }).click();
  await expect(a.getByText("😂 1")).toBeVisible();
  for (let i = 1; i <= 9; i++) {
    await a.getByText("Tiếp", { exact: true }).click();
    if (i < 9)
      await expect(
        b.getByText(
          "Sổ " + (Math.floor(i / 3) + 1) + " · Trang " + ((i % 3) + 1) + "/3",
        ),
      ).toBeVisible();
  }
  await b.getByLabel("Họa sĩ quốc dân").selectOption({ index: 1 });
  await expect(b.getByText("Đã ghi nhận")).toBeVisible();
  await a.getByText("Đóng phiếu").click();
  await expect(c.getByText("Họa sĩ quốc dân")).toBeVisible();
  const dl = a.waitForEvent("download");
  await a.getByText("PNG sổ").click();
  expect((await dl).suggestedFilename()).toBe("ve-di.png");
  await a.getByText("Chơi lại").click();
  await expect(b.locator("textarea")).toHaveValue("");
  for (const p of pages) await p.close();
});
test("cảm ứng và xoay", async ({ browser }) => {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  await p.goto("http://localhost:3172");
  await p.getByText("CHƠI THỬ").click();
  const c = p.locator("canvas");
  await c.tap({ position: { x: 100, y: 80 } });
  await p.getByText("Hoàn tác").click();
  await p.getByText("Làm lại").click();
  await p.getByText("Đổ", { exact: true }).click();
  await c.tap({ position: { x: 10, y: 10 } });
  await p.setViewportSize({ width: 844, height: 390 });
  await expect
    .poll(() =>
      c.evaluate(
        (canvas) =>
          (canvas as HTMLCanvasElement)
            .getContext("2d")!
            .getImageData(5, 5, 1, 1).data[0],
      ),
    )
    .toBe(37);
  await p.close();
});
test("phòng với vòng quay và tải lại", async ({ browser }) => {
  const pages = await Promise.all(
    [0, 1, 2].map(async (i) => {
      const p = await browser.newPage();
      await p.goto("http://localhost:3172");
      await p.getByLabel("Biệt danh").fill("Mèo " + i);
      return p;
    }),
  );
  const [a, b, c] = pages;
  await a.getByText("TẠO PHÒNG").click();
  const code = await a.locator("strong").innerText();
  for (const p of [b, c]) {
    await p.getByPlaceholder("Mã phòng").fill(code);
    await p.getByText("THAM GIA").click();
  }
  await a.getByText("Vòng quay · 0%").click();
  await a.getByLabel("Tần suất").selectOption("100");
  await expect(a.getByText("Vòng quay · 100%")).toBeVisible();
  await a.getByText("Bắt đầu").click();
  for (const p of pages) {
    await p.locator("textarea").fill("Đố bạn");
    await p.getByText("Hoàn thành").click();
  }
  await expect(b.getByText("Vòng quay nghiệp chướng")).toBeVisible();
  await b.reload();
  await expect(b.getByText("Vẽ · Đố bạn")).toBeVisible({ timeout: 12000 });
  await expect(c.getByLabel("Giấy vẽ")).toBeVisible();
  for (const p of pages) await p.close();
});
