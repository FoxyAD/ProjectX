import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Authentication Flow
 * 
 * CRITICAL: Tests login/logout functionality
 */

test.describe('Authentication', () => {
  test('should login successfully with admin credentials', async ({ page }) => {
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
    
    // Click login button (look for Sign In or user icon)
    await page.click('text=Sign In').catch(() => page.click('[data-testid="login-button"]').catch(() => page.click('button:has-text("Login")')));
    
    // Wait for login modal to appear
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    
    // Fill credentials (use placeholder selectors)
    await page.fill('input[placeholder="Enter your email"]', 'admin@velled.com');
    await page.fill('input[placeholder="Enter your password"]', 'admin123');
    
    // Submit form - click the Sign In button INSIDE the modal (not the header one)
    await page.locator('[role="dialog"] button:has-text("Sign In")').click();
    
    // Wait for redirect
    await page.waitForURL('**/');
    await page.waitForLoadState('networkidle');
    
    // Verify logged in (should show user menu or logout button)
    const userIndicator = page.locator('text=admin').or(page.locator('text=Logout'));
    await expect(userIndicator.first()).toBeVisible({ timeout: 10000 });
    
    console.log('✅ Login successful!');
  });

  test('should fail with wrong password', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Handle Age Verification Modal
    const ageModal = page.locator('text=I Confirm - Enter Site');
    if (await ageModal.isVisible({ timeout: 3000 }).catch(() => false)) {
      await ageModal.click();
      await page.waitForLoadState('networkidle');
    }
    
    await page.click('text=Sign In').catch(() => page.click('button:has-text("Login")'));
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    await page.fill('input[placeholder="Enter your email"]', 'admin@velled.com');
    await page.fill('input[placeholder="Enter your password"]', 'wrongpassword');
    await page.locator('[role="dialog"] button:has-text("Sign In")').click();
    
    // Should show error message
    const errorMessage = page.locator('text=Invalid').or(page.locator('text=incorrect')).or(page.locator('text=failed'));
    await expect(errorMessage.first()).toBeVisible({ timeout: 5000 });
    
    console.log('✅ Login correctly rejected wrong password');
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Handle Age Verification Modal
    const ageModal = page.locator('text=I Confirm - Enter Site');
    if (await ageModal.isVisible({ timeout: 3000 }).catch(() => false)) {
      await ageModal.click();
      await page.waitForLoadState('networkidle');
    }
    
    await page.click('text=Sign In').catch(() => page.click('button:has-text("Login")'));
    await page.waitForSelector('input[placeholder="Enter your email"]', { timeout: 5000 });
    await page.fill('input[placeholder="Enter your email"]', 'admin@velled.com');
    await page.fill('input[placeholder="Enter your password"]', 'admin123');
    await page.locator('[role="dialog"] button:has-text("Sign In")').click();
    await page.waitForTimeout(3000);
    
    // Click logout
    await page.click('text=Logout');
    await page.waitForLoadState('networkidle');
    
    // Should show login button again
    const loginButton = page.locator('text=Login');
    await expect(loginButton).toBeVisible();
    
    console.log('✅ Logout successful!');
  });
});
