import { test, expect, type Page } from '@playwright/test';

// Keep tests self-contained: no YouTube, analytics or other third parties.
async function blockThirdParty(page: Page) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort();
  });
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test.beforeEach(async ({ page }) => blockThirdParty(page));

test('home page renders and animations finish', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page).toHaveTitle('EFBH Films & Videography');
  await expect(page.locator('html')).toHaveClass(/w-mod-ix3/);
  await expect(page.locator('h1.hero')).toBeVisible();
  for (const id of ['showreel', 'film-types', 'testimonials', 'press']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test('FAQ opens and closes', async ({ page }) => {
  await page.goto('/');
  const question = page.locator('[data-faq-question]').first();
  const answer = page.locator('.faq1_answer').first();
  await question.scrollIntoViewIfNeeded();
  await expect(answer).toHaveCSS('height', '0px');
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(async () => (await answer.boundingBox())?.height ?? 0).toBeGreaterThan(20);
  await question.click();
  await expect.poll(async () => (await answer.boundingBox())?.height ?? 1).toBe(0);
});

test('testimonials carousel moves', async ({ page }) => {
  await page.goto('/');
  const wrapper = page.locator('.swiper-wrapper.is-team');
  await wrapper.scrollIntoViewIfNeeded();
  const before = await wrapper.evaluate((el) => getComputedStyle(el).transform);
  await page.locator('.swiper-btn-next').click();
  await expect.poll(() => wrapper.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);
});

test('mobile menu opens', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu button only shows on tablet and below');
  await page.goto('/');
  const button = page.locator('.w-nav-button');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.w-nav-overlay .nav-menu')).toBeVisible();
  await page.locator('.w-nav-overlay .nav_link').first().click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('contact form validates and reports when not connected', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/contact/');
  await expect(page.locator('h1')).toContainText('Get in Touch');
  await page.fill('#name', 'Test');
  await page.fill('#email', 'test@example.com');
  await page.fill('#message', 'Hello');
  await page.locator('button[type="submit"]').click();
  // With no PUBLIC_WEB3FORMS_KEY set the form must say it failed, not fake success.
  if (!process.env.PUBLIC_WEB3FORMS_KEY) {
    await expect(page.locator('.w-form-fail')).toBeVisible();
    await expect(page.locator('.w-form-done')).toBeHidden();
  }
  expect(errors).toEqual([]);
});

test('404 page', async ({ page }) => {
  const res = await page.goto('/404.html');
  expect(res?.ok()).toBeTruthy();
  await expect(page.locator('h3')).toHaveText('Page Not Found');
});
