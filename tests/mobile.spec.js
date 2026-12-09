import { test, expect } from '@playwright/test';

// Uruchamiany w projekcie "mobile" (emulacja telefonu Pixel 7)
test('menu rozwija się po kliknięciu przycisku na telefonie', async ({ page }) => {
  await page.goto('/');
  const listLink = page.getByRole('link', { name: 'Zgłoszenia', exact: true });

  await expect(listLink).toBeHidden(); // menu jest zwinięte
  await page.getByRole('button', { name: 'Pokaż menu' }).click();
  await expect(listLink).toBeVisible();

  await listLink.click();
  await expect(page).toHaveURL('/zgloszenia');
});
