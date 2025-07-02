const { test, expect } = require('@playwright/test');

test.describe('Modular Shiny App Tests', () => {
  const BASE_URL = 'http://localhost:3002';

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    // Wait for dashboard to be ready
    await page.waitForSelector('.main-header', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
  });

  test('should load dashboard with correct structure', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Modular Shiny App/);
    
    // Check dashboard components
    await expect(page.locator('.main-header')).toBeVisible();
    await expect(page.locator('.main-sidebar')).toBeVisible();
    await expect(page.locator('.content-wrapper')).toBeVisible();
    
    // Check sidebar menu items
    await expect(page.locator('[data-value="counters"]')).toBeVisible();
    await expect(page.locator('[data-value="communication"]')).toBeVisible();
    await expect(page.locator('[data-value="summary"]')).toBeVisible();
  });

  test('should navigate between tabs correctly', async ({ page }) => {
    // Start on counters tab (default)
    await expect(page.locator('#counters')).toBeVisible();
    
    // Navigate to communication tab
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator('#communication')).toBeVisible();
    
    // Navigate to summary tab
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator('#summary')).toBeVisible();
    
    // Navigate back to counters
    await page.locator('[data-value="counters"]').click();  
    await page.waitForTimeout(500);
    await expect(page.locator('#counters')).toBeVisible();
  });

  test('should display all counter modules with correct initial values', async ({ page }) => {
    // Check that all counter modules are present
    await expect(page.getByTestId('counter-module-counter1')).toBeVisible();
    await expect(page.getByTestId('counter-module-counter2')).toBeVisible();
    await expect(page.getByTestId('counter-module-counter3')).toBeVisible();
    
    // Check counter titles
    await expect(page.getByTestId('counter-title-counter1')).toContainText('Alpha Counter');
    await expect(page.getByTestId('counter-title-counter2')).toContainText('Beta Counter');
    await expect(page.getByTestId('counter-title-counter3')).toContainText('Gamma Counter');
    
    // Check initial values
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 0');
    await expect(page.getByTestId('counter-value-counter2')).toContainText('Current Value: 10');
    await expect(page.getByTestId('counter-value-counter3')).toContainText('Current Value: -5');
  });

  test('should handle counter interactions in Counter Alpha module', async ({ page }) => {
    // Test increment button
    await page.getByTestId('increment-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 1');
    
    // Test decrement button
    await page.getByTestId('decrement-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 0');
    
    // Test step size change
    await page.locator('#counter1-step_size').fill('5');
    await page.getByTestId('increment-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 5');
    
    // Test double button
    await page.getByTestId('double-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 10');
    
    // Test reset button
    await page.getByTestId('reset-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 0');
  });

  test('should handle counter interactions in Counter Beta module', async ({ page }) => {
    // Counter 2 starts at 10, test increment
    await page.getByTestId('increment-btn-counter2').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter2')).toContainText('Current Value: 11');
    
    // Test with different step size
    await page.locator('#counter2-step_size').fill('10');
    await page.getByTestId('increment-btn-counter2').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter2')).toContainText('Current Value: 21');
    
    // Test boundary condition - counter 2 has max of 100
    await page.locator('#counter2-step_size').fill('1');
    
    // Increment to near maximum
    for (let i = 0; i < 79; i++) {
      await page.getByTestId('increment-btn-counter2').click();
      await page.waitForTimeout(50);
    }
    
    // Should be at 100 (maximum)
    await expect(page.getByTestId('counter-value-counter2')).toContainText('Current Value: 100');
    await expect(page.getByTestId('status-counter2')).toContainText('At maximum value');
  });

  test('should handle counter interactions in Counter Gamma module', async ({ page }) => {
    // Counter 3 starts at -5, test decrement
    await page.getByTestId('decrement-btn-counter3').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter3')).toContainText('Current Value: -6');
    
    // Test increment to positive
    await page.locator('#counter3-step_size').fill('10');
    await page.getByTestId('increment-btn-counter3').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter3')).toContainText('Current Value: 5');
    await expect(page.getByTestId('status-counter3')).toContainText('Positive: 5');
    
    // Test boundary - counter 3 has max of 20
    await page.getByTestId('increment-btn-counter3').click();
    await page.getByTestId('increment-btn-counter3').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter3')).toContainText('Current Value: 20');
    await expect(page.getByTestId('status-counter3')).toContainText('At maximum value');
  });

  test('should show notifications for counter operations', async ({ page }) => {
    // Test notification on reset
    await page.getByTestId('reset-btn-counter1').click();
    
    // Wait for notification
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('Counter counter1 reset to 0');
    
    // Test notification on double
    await page.getByTestId('double-btn-counter2').click();
    await page.waitForTimeout(500);
    
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    await expect(notification).toBeVisible();
  });

  test('should handle global controls', async ({ page }) => {
    // Test global step size input
    await expect(page.locator('#global_step')).toHaveValue('1');
    await page.locator('#global_step').fill('3');
    
    // Test reset all button
    await page.getByTestId('reset-all-btn').click();
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('All counters reset!');
    
    // Test sync all button
    await page.getByTestId('sync-all-btn').click();
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    await expect(notification).toContainText('All counters synced to zero!');
  });

  test('should display inter-module communication on communication tab', async ({ page }) => {
    // Navigate to communication tab
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(1000);
    
    // Check that status summary is visible
    await expect(page.getByTestId('communication-status')).toBeVisible();
    await expect(page.getByTestId('status-summary-container')).toBeVisible();
    
    // Check that operations panel is visible
    await expect(page.getByTestId('operations-panel')).toBeVisible();
    
    // Check initial status summary content
    const statusOutput = page.getByTestId('status-summary-container').locator('pre');
    await expect(statusOutput).toContainText('Alpha Counter: 0');
    await expect(statusOutput).toContainText('Beta Counter: 10');
    await expect(statusOutput).toContainText('Gamma Counter: -5');
    await expect(statusOutput).toContainText('Total Sum: 5');
  });

  test('should perform cross-counter operations', async ({ page }) => {
    // Navigate to communication tab
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(1000);
    
    // Test sum all operation
    await page.getByTestId('sum-all-btn').click();
    await page.waitForTimeout(500);
    
    const operationResult = page.getByTestId('operation-result').locator('pre');
    await expect(operationResult).toContainText('Sum of all counters: 5');
    
    // Test difference operation
    await page.getByTestId('difference-btn').click();
    await page.waitForTimeout(500);
    await expect(operationResult).toContainText('Alpha - Beta = -10');
    
    // Test multiply operation
    await page.getByTestId('multiply-btn').click();
    await page.waitForTimeout(500);
    await expect(operationResult).toContainText('Alpha × Gamma = 0');
  });

  test('should update communication status when counters change', async ({ page }) => {
    // Change counter values first
    await page.getByTestId('increment-btn-counter1').click();
    await page.getByTestId('increment-btn-counter1').click();
    await page.waitForTimeout(500);
    
    // Navigate to communication tab
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(1000);
    
    // Check that status reflects the changes
    const statusOutput = page.getByTestId('status-summary-container').locator('pre');
    await expect(statusOutput).toContainText('Alpha Counter: 2');
    await expect(statusOutput).toContainText('Total Sum: 7');
  });

  test('should display counter history on summary tab', async ({ page }) => {
    // Perform some actions to generate history
    await page.getByTestId('increment-btn-counter1').click();
    await page.getByTestId('reset-btn-counter2').click();
    await page.waitForTimeout(1000);
    
    // Navigate to summary tab
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(1000);
    
    // Check that history table is visible
    await expect(page.getByTestId('history-table-container')).toBeVisible();
    
    // Wait for DataTable to load
    await page.waitForSelector('.dataTables_wrapper', { timeout: 10000 });
    
    // Check that table has data
    const tableRows = page.locator('table.dataTable tbody tr');
    expect(await tableRows.count()).toBeGreaterThan(0);
  });

  test('should display statistics on summary tab', async ({ page }) => {
    // Navigate to summary tab
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(1000);
    
    // Check that statistics panel is visible
    await expect(page.getByTestId('statistics-panel')).toBeVisible();
    await expect(page.getByTestId('statistics-container')).toBeVisible();
    
    // Check statistics content
    const statisticsOutput = page.getByTestId('statistics-container').locator('pre');
    await expect(statisticsOutput).toContainText('Statistics:');
    await expect(statisticsOutput).toContainText('Mean:');
    await expect(statisticsOutput).toContainText('Sum:');
    await expect(statisticsOutput).toContainText('Min:');
    await expect(statisticsOutput).toContainText('Max:');
  });

  test('should handle capture snapshot functionality', async ({ page }) => {
    // Navigate to summary tab
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(1000);
    
    // Click capture snapshot button
    await page.getByTestId('capture-snapshot-btn').click();
    
    // Wait for notification
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('Snapshot captured in history!');
  });

  test('should collapse and expand boxes', async ({ page }) => {
    // Find a collapsible box (should have collapse button)
    const alphaBox = page.locator('.box').filter({ hasText: 'Counter Alpha' });
    await expect(alphaBox).toBeVisible();
    
    // Look for collapse button and click it
    const collapseBtn = alphaBox.locator('[data-widget="collapse"]');
    if (await collapseBtn.count() > 0) {
      await collapseBtn.click();
      await page.waitForTimeout(500);
      
      // Box content should be hidden
      const boxBody = alphaBox.locator('.box-body');
      await expect(boxBody).toBeHidden();
      
      // Click again to expand
      await collapseBtn.click();
      await page.waitForTimeout(500);
      await expect(boxBody).toBeVisible();
    }
  });

  test('should handle module isolation correctly', async ({ page }) => {
    // Change step size in counter1
    await page.locator('#counter1-step_size').fill('3');
    
    // Change step size in counter2  
    await page.locator('#counter2-step_size').fill('5');
    
    // Increment both counters
    await page.getByTestId('increment-btn-counter1').click();
    await page.getByTestId('increment-btn-counter2').click();
    await page.waitForTimeout(500);
    
    // Check that each counter used its own step size
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 3');
    await expect(page.getByTestId('counter-value-counter2')).toContainText('Current Value: 15');
    
    // Check that step sizes are still different
    await expect(page.locator('#counter1-step_size')).toHaveValue('3');
    await expect(page.locator('#counter2-step_size')).toHaveValue('5');
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    
    // Check that dashboard is still functional
    await expect(page.locator('.main-header')).toBeVisible();
    
    // Check that counter modules are still visible (may be stacked)
    await expect(page.getByTestId('counter-module-counter1')).toBeVisible();
    
    // Test navigation still works
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(500);
    await expect(page.locator('#communication')).toBeVisible();
    
    // Test counter interaction still works
    await page.locator('[data-value="counters"]').click();
    await page.waitForTimeout(500);
    await page.getByTestId('increment-btn-counter1').click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('counter-value-counter1')).toContainText('Current Value: 1');
  });

  test('should handle complex interaction sequences', async ({ page }) => {
    // Perform a complex sequence of interactions
    
    // 1. Modify all counters
    await page.getByTestId('increment-btn-counter1').click();
    await page.getByTestId('increment-btn-counter1').click();
    await page.getByTestId('decrement-btn-counter2').click();
    await page.getByTestId('increment-btn-counter3').click();
    await page.waitForTimeout(1000);
    
    // 2. Navigate to communication tab and perform operations
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(500);
    
    await page.getByTestId('sum-all-btn').click();
    await page.getByTestId('difference-btn').click();
    await page.getByTestId('multiply-btn').click();
    await page.waitForTimeout(500);
    
    // 3. Navigate to summary and capture snapshot
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(500);
    
    await page.getByTestId('capture-snapshot-btn').click();
    await page.waitForTimeout(500);
    
    // 4. Go back to counters and reset
    await page.locator('[data-value="counters"]').click();
    await page.waitForTimeout(500);
    
    await page.getByTestId('reset-all-btn').click();
    
    // Should still be functional
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    const notification = page.locator('.shiny-notification');
    await expect(notification).toBeVisible();
  });

}); 