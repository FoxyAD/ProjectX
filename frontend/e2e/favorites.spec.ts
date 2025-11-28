import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Favorites Feature
 * 
 * CRITICAL: Tests the bug fix for QueryBuilder aliases
 * Verifies that favorites display correctly with video data
 */

test.describe('Favorites Page', () => {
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
    
    // Click login button in header
    await page.click('text=Sign In').catch(() => page.click('button:has-text("Login")'));
    
    // Wait for login modal
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    
    // Fill login form (use placeholder selectors)
    await page.fill('input[placeholder="Enter your email"]', 'admin@velled.com');
    await page.fill('input[placeholder="Enter your password"]', 'admin123');
    
    // Submit - click Sign In button INSIDE modal
    await page.locator('[role="dialog"] button:has-text("Sign In")').click();
    
    // Wait for login to complete
    await page.waitForURL('**/');
    await page.waitForLoadState('networkidle');
  });

  test('should display favorites list', async ({ page }) => {
    // Navigate to favorites
    await page.goto('/favorites');
    await page.waitForLoadState('networkidle');
    
    // Should NOT show empty state
    const emptyState = page.locator('text=No favorites yet');
    await expect(emptyState).not.toBeVisible();
    
    // Should display video cards
    const videoCards = page.locator('[data-testid="video-card"]').or(page.locator('article').or(page.locator('.video-card')));
    
    // Verify at least 1 video is displayed (admin has 3 favorites in DB)
    const count = await videoCards.count();
    expect(count).toBeGreaterThan(0);
    
    console.log(`✅ Found ${count} video cards in favorites`);
  });

  test('should display video titles', async ({ page }) => {
    await page.goto('/favorites');
    await page.waitForLoadState('networkidle');
    
    // Get first video title
    const firstVideo = page.locator('h3, h2, [data-testid="video-title"]').first();
    
    // Should have text content
    const titleText = await firstVideo.textContent();
    expect(titleText).toBeTruthy();
    expect(titleText?.length).toBeGreaterThan(0);
    
    console.log(`✅ First video title: "${titleText}"`);
  });

  test('should NOT have React key prop errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    
    // Listen for console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/favorites');
    await page.waitForLoadState('networkidle');
    
    // Wait a bit for any delayed errors
    await page.waitForTimeout(2000);
    
    // Check for React key prop warnings
    const keyPropErrors = consoleErrors.filter(err => 
      err.includes('unique "key" prop') || 
      err.includes('Each child in a list')
    );
    
    expect(keyPropErrors.length).toBe(0);
    
    if (keyPropErrors.length > 0) {
      console.error('❌ React key prop errors found:', keyPropErrors);
    } else {
      console.log('✅ No React key prop errors!');
    }
  });

  test('should have valid video IDs', async ({ page }) => {
    await page.goto('/favorites');
    await page.waitForLoadState('networkidle');
    
    // Check if videos have valid hrefs/links
    const videoLinks = page.locator('a[href*="/watch/"]');
    const count = await videoLinks.count();
    
    expect(count).toBeGreaterThan(0);
    
    // Verify first link has UUID in href
    const firstHref = await videoLinks.first().getAttribute('href');
    expect(firstHref).toMatch(/\/watch\/[a-f0-9-]{36}/);
    
    console.log(`✅ Found ${count} valid video links`);
  });
});
