# Screenshots for Presentation

This directory will contain screenshots taken during the presentation to demonstrate the Shiny apps and test results.

## Taking Screenshots During Presentation

### Manual Screenshots with Playwright

1. **Start the Shiny apps:**
```bash
# Terminal 1 - Simple app
cd simple-app
Rscript -e "shiny::runApp('app.R', port = 3001, host = '0.0.0.0')"

# Terminal 2 - Modular app  
cd modular-app
Rscript -e "shiny::runApp('app.R', port = 3002, host = '0.0.0.0')"
```

2. **Take screenshots using Playwright:**
```bash
# Install dependencies first
npm install
npx playwright install

# Take screenshots
npx playwright test --headed simple-app/tests/simple-app.spec.js --grep "should load app"
npx playwright test --headed modular-app/tests/modular-app.spec.js --grep "should load dashboard"
```

### Automated Screenshot Script

You can also use this JavaScript snippet to take screenshots programmatically:

```javascript
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Simple app screenshot
  await page.goto('http://localhost:3001');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ 
    path: 'presentation/screenshots/simple-app-interface.png',
    fullPage: true 
  });
  
  // Modular app screenshot
  await page.goto('http://localhost:3002');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ 
    path: 'presentation/screenshots/modular-app-dashboard.png',
    fullPage: true 
  });
  
  // Test results screenshot
  await page.goto('http://localhost:9323'); // Playwright test results
  await page.screenshot({ 
    path: 'presentation/screenshots/test-results.png',
    fullPage: true 
  });
  
  await browser.close();
})();
```

## Screenshot Guidelines

- **Resolution:** Use 1920x1080 or higher for crisp display
- **Format:** PNG for best quality
- **Content:** Focus on key UI elements and test results
- **Timing:** Take screenshots when apps are fully loaded
- **Organization:** Name files descriptively (e.g., `simple-app-form-filled.png`)

## Expected Screenshots

1. `simple-app-interface.png` - Main interface of the simple app
2. `simple-app-form-filled.png` - App with form data entered
3. `modular-app-dashboard.png` - Dashboard view of modular app
4. `modular-app-counters.png` - Counter modules in action
5. `test-results-summary.png` - Playwright test results
6. `test-execution-headed.png` - Tests running in headed mode
7. `playwright-ui-mode.png` - Playwright UI test runner

## Live Demo Flow

During the presentation, follow this flow:

1. **Show simple app** → Take screenshot
2. **Run simple app tests** → Take screenshot of results
3. **Show modular app** → Take screenshot
4. **Run modular app tests** → Take screenshot of results
5. **Show test execution modes** → Take screenshots of different modes
6. **Show Playwright UI** → Take screenshot of interactive test runner

## Notes

- Screenshots will be embedded in the presentation slides
- Keep file sizes reasonable (< 2MB each)
- Ensure screenshots are clear and demonstrate key concepts
- Consider taking multiple screenshots of complex workflows 