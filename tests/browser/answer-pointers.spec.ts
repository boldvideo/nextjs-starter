import { expect, test, type Page } from "@playwright/test";

// Responses come from tests/fixtures/voice-api.ts, written in the shape of
// Bold's OpenAPI spec (ChatPointer, `pointers` event, 403 video_not_answerable).
const pointerLists = (page: Page) =>
  page.getByRole("region", { name: "Also covers this" }).filter({ visible: true });

async function ask(page: Page, prompt: string) {
  const input = page.getByRole("textbox", { name: /^Ask/ }).filter({ visible: true }).first();
  await input.fill(prompt);
  await input.press("Enter");
  await expect(input).toBeEnabled();
}

async function expectBothPointers(page: Page, list = pointerLists(page).first()) {
  const links = list.getByRole("link");
  await expect(links).toHaveCount(2);
  // Public video: a Mux still at the moment, linked by slug at that second.
  await expect(links.nth(0)).toHaveAttribute("href", "/v/voice-next?t=754");
  await expect(links.nth(0)).toContainText("Build a daily rhythm");
  await expect(links.nth(0)).toContainText("12:34");
  await expect(links.nth(0).locator("img")).toHaveAttribute("src",
    "https://image.mux.com/voice-demo/thumbnail.jpg?width=320&time=754");
  // Signed video without a title on the pointer: the video's own title and poster.
  await expect(links.nth(1)).toHaveAttribute("href", "/v/signed-demo?t=3725");
  await expect(links.nth(1)).toContainText("Make room for your best work");
  await expect(links.nth(1)).toContainText("1:02:05");
  await expect(links.nth(1).locator("img")).toHaveAttribute("src", "/og-static.png");
}

test("Ask: links show on the streamed answer, a follow-up, after reload, and open the video", async ({ page }) => {
  await page.goto("/ask");
  await ask(page, "pointers please");
  await expect(page).toHaveURL(/\/ask\/pointer-history$/);
  await expect(pointerLists(page)).toHaveCount(1);
  await expectBothPointers(page);

  // Pointers only on message_complete; the unpublished video is left out.
  await ask(page, "pointers on complete");
  await expect(pointerLists(page)).toHaveCount(2);
  const followUp = pointerLists(page).nth(1).getByRole("link");
  await expect(followUp).toHaveCount(1);
  await expect(followUp).toHaveAttribute("href", "/v/voice-next?t=754");

  // Reload reads the stored conversation: links on the first answer only.
  await page.reload();
  await expect(page.getByText("And without links?")).toBeVisible();
  await expect(pointerLists(page)).toHaveCount(1);
  await expectBothPointers(page);

  await pointerLists(page).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/v\/voice-next\?t=754$/);
});

test("Ask: an answer without pointers shows nothing extra", async ({ page }) => {
  await page.goto("/ask?q=first");
  await expect(page.getByRole("button", { name: "Good answer", exact: true })).toBeVisible();
  await expect(page.getByText("Also covers this")).toHaveCount(0);
});

test("Video chat: a 403 shows the refusal on its own; a 401 keeps the support message", async ({ page }) => {
  await page.goto("/v/voice-demo");
  const refusal = "The assistant can't answer questions about this video.";
  // Left-out video and account without AI read the same, without the "Error: … Please try again." wrapper.
  for (const prompt of ["refuse", "forbidden"]) {
    await ask(page, prompt);
    await expect(page.getByText(refusal, { exact: true }).filter({ visible: true }).last()).toBeVisible();
  }
  await expect(page.getByText(refusal, { exact: true }).filter({ visible: true })).toHaveCount(2);
  await expect(page.getByText(/This live call|AI is not enabled/)).toHaveCount(0);

  await ask(page, "unauthorized");
  await expect(page.getByText(/^Error: The assistant isn't authorized for this video/).filter({ visible: true })).toBeVisible();
});

test("Video chat: events with nothing to send (message_start, sources) do not stall the answer", async ({ page }) => {
  await page.goto("/v/voice-demo");
  await ask(page, "quiet start");
  await expect(page.getByRole("button", { name: "Good answer", exact: true }).filter({ visible: true })).toHaveCount(1);
});
