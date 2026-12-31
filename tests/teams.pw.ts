import { test, expect, type Page, type Browser } from "@playwright/test";
async function setup(browser: Browser, mode: string, n: number) {
  const pages: Page[] = [];
  for (let i = 0; i < n; i++) {
    const p = await browser.newPage({
      viewport: { width: i === 0 ? 390 : 990, height: 860 },
    });
    pages.push(p);
    p.on("pageerror", console.error);
    await p.goto("http://localhost:3172");
    await p.getByLabel("Biệt danh").fill("Bạn " + i);
    if (!i) {
      await p.getByText("TẠO PHÒNG").click();
      await p.getByLabel("Thể lệ").selectOption(mode);
      await p.getByLabel("Số vòng").selectOption("1");
      await expect(p.getByLabel("Số vòng")).toHaveValue("1");
    } else {
      await p
        .getByPlaceholder("Mã phòng")
        .fill(await pages[0].locator("strong").innerText());
      await p.getByText("THAM GIA").click();
    }
    await p
      .getByRole("button", { name: i < n / 2 ? /^Đỏ ·/ : /^Xanh ·/ })
      .click();
    await expect(
      p.locator("b").filter({ hasText: /Đội (Đỏ|Xanh)/ }),
    ).toHaveCount(i + 1);
  }
  await pages[0].getByRole("button", { name: "Bắt đầu" }).click();
  await Promise.all(
    pages.map((p) => expect(p.getByText("Vòng 1/1")).toBeVisible()),
  );
  return pages;
}
async function drawing(group: Page[]) {
  const p =
    group[
      (
        await Promise.all(
          group.map((p) =>
            p.getByText("Gửi tranh", { exact: true }).isVisible(),
          ),
        )
      ).indexOf(true)
    ];
  const c = p.getByLabel("Giấy vẽ");
  await c.scrollIntoViewIfNeeded();
  const r = (await c.boundingBox())!;
  await p.mouse.move(r.x + 25, r.y + 25);
  await p.mouse.down();
  await p.mouse.move(r.x + 100, r.y + 100, { steps: 5 });
  await p.mouse.up();
  await expect(p.getByText("Hoàn tác")).toBeEnabled();
  return p;
}
test("đồng thuận, đổi phiếu, chat nội bộ và chốt", async ({ browser }) => {
  test.setTimeout(150000);
  const pages = await setup(browser, "consensus", 6);
  for (const group of [pages.slice(0, 3), pages.slice(3)]) {
    const p = await drawing(group);
    const [a, b] = group.filter((q) => q !== p);
    const word = (await p.getByText(/^Vẽ ·/).innerText()).slice(5).trim();
    await expect
      .poll(() =>
        a.locator("canvas").evaluate((c) =>
          (c as HTMLCanvasElement)
            .getContext("2d")!
            .getImageData(0, 0, 800, 600)
            .data.some((x) => x < 255),
        ),
      )
      .toBe(true);
    await p.getByText("Gửi tranh", { exact: true }).click();
    await a.getByPlaceholder("Nhập đáp án").fill(word);
    await a.getByText("Gửi đáp án").click();
    await expect(b.getByText(word, { exact: true })).toHaveCount(0);
    await b.getByPlaceholder("Nhập đáp án").fill("Đi chơi");
    await b.getByText("Gửi đáp án").click();
    await expect(p.locator(".ballot")).toHaveCount(2);
    await expect(p.locator(".ballot").first()).toBeDisabled();
    await a.getByPlaceholder("Nhắn cho đội…").fill("Chọn câu đầu nhé");
    await a.getByText("Gửi", { exact: true }).click();
    await expect(b.getByText(/Chọn câu đầu nhé/)).toBeVisible();
    await expect(
      pages.find((q) => !group.includes(q))!.getByText(/Chọn câu đầu nhé/),
    ).toHaveCount(0);
    await b.getByText("Đi chơi", { exact: true }).click();
    await a.getByText(word, { exact: true }).click();
    await expect(a.getByText("1 phiếu")).toHaveCount(2);
    await b.getByText(word, { exact: true }).click();
    if (group.includes(pages[0]))
      await expect(a.getByText(/Đã chốt/)).toBeVisible();
  }
  await expect(pages[0].getByText(/Vô địch/)).toBeVisible();
  await pages[0].getByText("Chơi lại").click();
  await expect(pages[2].getByText(/Từ khóa gốc/)).toHaveCount(0);
  await Promise.all(pages.map((p) => p.close()));
});
test("chuyền lượt hai đội chẵn", async ({ browser }) => {
  test.setTimeout(150000);
  const pages = await setup(browser, "relay", 8);
  for (const group of [pages.slice(0, 4), pages.slice(4)]) {
    for (let i = 0; i < 2; i++) {
      const p = await drawing(group);
      if (i) await expect(p.getByText("Vẽ · Nhím tím")).toBeVisible();
      await p.getByText("Gửi tranh", { exact: true }).click();
      await expect
        .poll(
          async () =>
            (
              await Promise.all(
                group.map((q) => q.getByPlaceholder("Nhập đáp án").isVisible()),
              )
            ).filter(Boolean).length,
        )
        .toBe(1);
      const q =
        group[
          (
            await Promise.all(
              group.map((q) => q.getByPlaceholder("Nhập đáp án").isVisible()),
            )
          ).indexOf(true)
        ];
      await q.getByPlaceholder("Nhập đáp án").fill("Nhím tím");
      await q.getByText("Gửi đáp án").click();
      if (!i)
        await expect
          .poll(
            async () =>
              (
                await Promise.all(
                  group.map((q) =>
                    q.getByText("Gửi tranh", { exact: true }).isVisible(),
                  ),
                )
              ).filter(Boolean).length,
          )
          .toBe(1);
    }
  }
  await expect(pages[0].getByText(/Vô địch/)).toBeVisible();
  await Promise.all(pages.map((p) => p.close()));
});
