const { test, expect } = require('@playwright/test');

test.describe('Simple Shiny App Tests', () => {
  const BASE_URL = 'http://localhost:3001';

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    // Wait for Shiny to be ready
    await page.waitForSelector('[data-testid="inputs-header"]');
    await page.waitForLoadState('networkidle');
  });

  test('should load app with correct title and initial state', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Simple Shiny App/);
    
    // Check that main sections are visible
    await expect(page.getByTestId('inputs-header')).toBeVisible();
    await expect(page.getByTestId('outputs-header')).toBeVisible();
    await expect(page.getByTestId('status-header')).toBeVisible();
    
    // Check initial form values
    await expect(page.locator('#text_input')).toHaveValue('Hello World');
    await expect(page.locator('#numeric_input')).toHaveValue('42');
    await expect(page.locator('#select_input')).toHaveValue('opt1');
    await expect(page.locator('#slider_input')).toHaveValue('50');
    
    // Check initial checkbox state
    const checkboxA = page.locator('input[type="checkbox"][value="a"]');
    await expect(checkboxA).toBeChecked();
  });

  test('should update form summary when inputs change', async ({ page }) => {
    // Change text input
    await page.fill('#text_input', 'Playwright Test');
    
    // Change numeric input
    await page.fill('#numeric_input', '25');
    
    // Change select input
    await page.selectOption('#select_input', 'opt2');
    
    // Wait for reactive update
    await page.waitForTimeout(500);
    
    // Check form summary output
    const summaryOutput = page.getByTestId('form-summary-container').locator('pre');
    await expect(summaryOutput).toContainText('Text: Playwright Test');
    await expect(summaryOutput).toContainText('Number: 25');
    await expect(summaryOutput).toContainText('Selection: opt2');
  });

  test('should handle slider interactions', async ({ page }) => {
    // Move slider to a specific value
    const slider = page.locator('#slider_input');
    await slider.fill('75');
    
    // Wait for reactive update
    await page.waitForTimeout(500);
    
    // Check that form summary reflects the change
    const summaryOutput = page.getByTestId('form-summary-container').locator('pre');
    await expect(summaryOutput).toContainText('Slider: 75');
  });

  test('should handle checkbox group interactions', async ({ page }) => {
    // Uncheck option A
    await page.uncheck('input[type="checkbox"][value="a"]');
    
    // Check option B and C
    await page.check('input[type="checkbox"][value="b"]');
    await page.check('input[type="checkbox"][value="c"]');
    
    // Wait for reactive update
    await page.waitForTimeout(500);
    
    // Check form summary
    const summaryOutput = page.getByTestId('form-summary-container').locator('pre');
    await expect(summaryOutput).toContainText('Checkboxes: b, c');
  });

  test('should handle submit button interaction', async ({ page }) => {
    // Click submit button
    await page.getByTestId('submit-button').click();
    
    // Wait for notification to appear
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    
    // Check notification content
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('Form submitted successfully!');
    
    // Notification should disappear after some time
    await page.waitForSelector('.shiny-notification', { state: 'hidden', timeout: 10000 });
  });

  test('should reset form when reset button is clicked', async ({ page }) => {
    // Change some values first
    await page.fill('#text_input', 'Changed Text');
    await page.fill('#numeric_input', '99');
    await page.selectOption('#select_input', 'opt3');
    
    // Click reset button
    await page.getByTestId('reset-button').click();
    
    // Wait for notification
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    
    // Check that notification appears
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('Form reset to defaults');
    
    // Wait a bit for the reset to take effect
    await page.waitForTimeout(1000);
    
    // Check that values are reset to defaults
    await expect(page.locator('#text_input')).toHaveValue('Hello World');
    await expect(page.locator('#numeric_input')).toHaveValue('42');
    await expect(page.locator('#select_input')).toHaveValue('opt1');
  });

  test('should display interactive plot', async ({ page }) => {
    // Wait for plot to load
    await page.waitForSelector('.plotly', { timeout: 10000 });
    
    // Check that plot container is visible
    await expect(page.getByTestId('plot-container')).toBeVisible();
    
    // Check that plotly element exists
    const plotlyElement = page.locator('.plotly');
    await expect(plotlyElement).toBeVisible();
    
    // Change numeric input to affect plot
    await page.fill('#numeric_input', '10');
    
    // Wait for plot to update
    await page.waitForTimeout(2000);
    
    // Plot should still be visible after update
    await expect(plotlyElement).toBeVisible();
  });

  test('should display and interact with data table', async ({ page }) => {
    // Wait for DataTable to load
    await page.waitForSelector('.dataTables_wrapper', { timeout: 10000 });
    
    // Check that table container is visible
    await expect(page.getByTestId('table-container')).toBeVisible();
    
    // Check that DataTable elements exist
    await expect(page.locator('.dataTables_wrapper')).toBeVisible();
    await expect(page.locator('table.dataTable')).toBeVisible();
    
    // Check that table has data
    const tableRows = page.locator('table.dataTable tbody tr');
    expect(await tableRows.count()).toBeGreaterThan(0);
    
    // Test search functionality
    const searchInput = page.locator('.dataTables_filter input');
    await searchInput.fill('A');
    
    // Wait for search to filter
    await page.waitForTimeout(1000);
    
    // Clear search
    await searchInput.fill('');
    await page.waitForTimeout(500);
  });

  test('should handle edge cases with numeric input', async ({ page }) => {
    const numericInput = page.locator('#numeric_input');
    
    // Test minimum value
    await numericInput.fill('0');
    await page.waitForTimeout(500);
    
    let summaryOutput = page.getByTestId('form-summary-container').locator('pre');
    await expect(summaryOutput).toContainText('Number: 0');
    
    // Test maximum value
    await numericInput.fill('100');
    await page.waitForTimeout(500);
    
    await expect(summaryOutput).toContainText('Number: 100');
    
    // Test invalid input (should be handled by browser/Shiny)
    await numericInput.fill('-5');
    await page.waitForTimeout(500);
    
    // Input should be constrained by min/max
    const inputValue = await numericInput.inputValue();
    expect(parseInt(inputValue)).toBeGreaterThanOrEqual(0);
  });

  test('should have proper accessibility attributes', async ({ page }) => {
    // Check that form inputs have proper labels
    const textInput = page.locator('#text_input');
    const textLabel = page.locator('label[for="text_input"]');
    await expect(textLabel).toBeVisible();
    
    const numericInput = page.locator('#numeric_input');
    const numericLabel = page.locator('label[for="numeric_input"]');
    await expect(numericLabel).toBeVisible();
    
    // Check that buttons have proper text
    await expect(page.getByTestId('submit-button')).toContainText('Submit');
    await expect(page.getByTestId('reset-button')).toContainText('Reset');
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Wait for layout to adjust
    await page.waitForTimeout(1000);
    
    // Check that key elements are still visible and usable
    await expect(page.getByTestId('inputs-header')).toBeVisible();
    await expect(page.getByTestId('submit-button')).toBeVisible();
    await expect(page.getByTestId('reset-button')).toBeVisible();
    
    // Test that form inputs are still functional
    await page.fill('#text_input', 'Mobile Test');
    await page.waitForTimeout(500);
    
    const summaryOutput = page.getByTestId('form-summary-container').locator('pre');
    await expect(summaryOutput).toContainText('Text: Mobile Test');
  });

  test('should handle rapid interactions without errors', async ({ page }) => {
    // Rapidly change multiple inputs
    for (let i = 0; i < 5; i++) {
      await page.fill('#text_input', `Test ${i}`);
      await page.fill('#numeric_input', `${10 + i}`);
      await page.selectOption('#select_input', i % 2 === 0 ? 'opt1' : 'opt2');
      await page.waitForTimeout(200);
    }
    
    // Check that the app is still responsive
    await page.getByTestId('submit-button').click();
    
    // Should still get notification
    await page.waitForSelector('.shiny-notification', { timeout: 5000 });
    const notification = page.locator('.shiny-notification');
    await expect(notification).toContainText('Form submitted successfully!');
  });

}); 