import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Watch History Feature
 * 
 * CRITICAL: Tests the bug fix for QueryBuilder aliases
 * Verifies that history displays correctly with video data
 */

test.describe('Watch History Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin before each test
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Handle Age Verification Modal first
    const ageModal = page.locator('text=I Confirm - Enter Site');
    if (await ageModal.isVisible({ timeout: 3000 }).catch(() => false)) {
      await ageModal.click();
      // Wait for modal to disappear
      await page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
    
    await page.click('text=Sign In').catch(() => page.click('button:has-text("Login")'));
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    await page.fill('input[placeholder="Enter your email"]', 'admin@velled.com');
    await page.fill('input[placeholder="Enter your password"]', 'admin123');
    await page.locator('[role="dialog"] button:has-text("Sign In")').click();
    
    await page.waitForURL('**/');
    await page.waitForLoadState('networkidle');
  });

  test('should display watch history list', async ({ page }) => {
    await page.goto('/history');
    await page.waitForLoadState('networkidle');
    
    // Should NOT show empty state
    const emptyState = page.locator('text=No watch history yet');
    await expect(emptyState).not.toBeVisible();
    
    // Should display video cards (admin has 9 items in DB)
    const videoCards = page.locator('[data-testid="video-card"]').or(page.locator('article').or(page.locator('.video-card')));
    
    const count = await videoCards.count();
    expect(count).toBeGreaterThan(0);
    
    console.log(`✅ Found ${count} video cards in history`);
  });

  test('should display video data correctly', async ({ page }) => {
    await page.goto('/history');
    await page.waitForLoadState('networkidle');
    
    // Verify first video has title
    const firstVideoTitle = page.locator('h3, h2, [data-testid="video-title"]').first();
    const titleText = await firstVideoTitle.textContent();
    
    expect(titleText).toBeTruthy();
    expect(titleText?.length).toBeGreaterThan(0);
    
    console.log(`✅ First history video: "${titleText}"`);
  });

  test('should NOT have React key prop errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/history');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    const keyPropErrors = consoleErrors.filter(err => 
      err.includes('unique "key" prop') || 
      err.includes('Each child in a list')
    );
    
    expect(keyPropErrors.length).toBe(0);
    
    if (keyPropErrors.length > 0) {
      console.error('❌ React key prop errors found:', keyPropErrors);
    } else {
      console.log('✅ No React key prop errors in history!');
    }
  });
});
