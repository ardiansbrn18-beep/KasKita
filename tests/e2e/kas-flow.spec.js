// Butuh proyek Supabase nyata + akun uji. Jalankan: TEST_EMAIL=... TEST_PASSWORD=... npm run test:e2e
import { test, expect } from '@playwright/test';

test.skip(!process.env.TEST_EMAIL, 'TEST_EMAIL/TEST_PASSWORD belum diset');

test('login Bendahara lalu membuka dashboard', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.fill('#a_e', process.env.TEST_EMAIL);
  await page.fill('#a_p', process.env.TEST_PASSWORD);
  await page.click('text=Masuk sebagai Bendahara');
  await expect(page.locator('h1')).toBeVisible();
});
