const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// Ensure screenshots directory exists
const screenshotsDir = path.join(__dirname, 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

async function takeScreenshots() {
  console.log('🎬 Starting screenshot capture for presentation...');
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Set viewport for consistent screenshots
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  try {
    // Screenshot 1: Simple App Interface
    console.log('📸 Taking screenshot of Simple App...');
    await page.goto('http://localhost:3001');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="inputs-header"]', { timeout: 10000 });
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'simple-app-interface.png'),
      fullPage: true 
    });
    
    // Screenshot 2: Simple App with Form Filled
    console.log('📸 Taking screenshot of Simple App with form data...');
    await page.fill('#text_input', 'Playwright Demo');
    await page.fill('#numeric_input', '25');
    
    // Handle selectized dropdown
    await page.click('.selectize-input');
    await page.waitForSelector('.selectize-dropdown-content', { timeout: 5000 });
    await page.click('[data-value="opt2"]');
    
    // Handle range slider
    const sliderHandle = page.locator('.irs-handle');
    const sliderBar = page.locator('.irs-line');
    await sliderHandle.dragTo(sliderBar, { targetPosition: { x: 240, y: 0 } });
    await page.check('input[type="checkbox"][value="b"]');
    await page.check('input[type="checkbox"][value="c"]');
    await page.waitForTimeout(1000); // Wait for reactive updates
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'simple-app-form-filled.png'),
      fullPage: true 
    });
    
    // Screenshot 3: Modular App Dashboard
    console.log('📸 Taking screenshot of Modular App dashboard...');
    await page.goto('http://localhost:3002');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('.main-header', { timeout: 10000 });
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'modular-app-dashboard.png'),
      fullPage: true 
    });
    
    // Screenshot 4: Modular App - Communication Tab
    console.log('📸 Taking screenshot of Communication tab...');
    await page.locator('[data-value="communication"]').click();
    await page.waitForTimeout(1000);
    await page.getByTestId('sum-all-btn').click();
    await page.waitForTimeout(500);
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'modular-app-communication.png'),
      fullPage: true 
    });
    
    // Screenshot 5: Modular App - Summary Tab  
    console.log('📸 Taking screenshot of Summary tab...');
    await page.locator('[data-value="summary"]').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('.dataTables_wrapper', { timeout: 10000 });
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'modular-app-summary.png'),
      fullPage: true 
    });
    
    // Screenshot 6: Mobile View - Simple App
    console.log('📸 Taking screenshot of mobile view...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3001');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="inputs-header"]', { timeout: 10000 });
    await page.screenshot({ 
      path: path.join(screenshotsDir, 'simple-app-mobile.png'),
      fullPage: true 
    });
    
    console.log('✅ All screenshots captured successfully!');
    console.log(`📂 Screenshots saved to: ${screenshotsDir}`);
    
  } catch (error) {
    console.error('❌ Error taking screenshots:', error);
  } finally {
    await browser.close();
  }
}

async function checkApps() {
  console.log('🔍 Checking if Shiny apps are running...');
  
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  try {
    // Check simple app
    console.log('Checking Simple App (port 3001)...');
    await page.goto('http://localhost:3001', { timeout: 5000 });
    console.log('✅ Simple App is running');
    
    // Check modular app
    console.log('Checking Modular App (port 3002)...');
    await page.goto('http://localhost:3002', { timeout: 5000 });
    console.log('✅ Modular App is running');
    
    return true;
  } catch (error) {
    console.error('❌ One or more apps are not running:');
    console.error('Make sure to start the apps first:');
    console.error('  Terminal 1: cd simple-app && Rscript -e "shiny::runApp(\'app.R\', port = 3001)"');
    console.error('  Terminal 2: cd modular-app && Rscript -e "shiny::runApp(\'app.R\', port = 3002)"');
    return false;
  } finally {
    await browser.close();
  }
}

// Main execution
(async () => {
  const appsRunning = await checkApps();
  
  if (appsRunning) {
    await takeScreenshots();
  } else {
    process.exit(1);
  }
})();

// Export for use in other scripts
module.exports = { takeScreenshots, checkApps }; 