# Shiny Apps Testing with Playwright - Demo Repository

This repository demonstrates how to test R Shiny applications using Playwright, showcasing different complexity levels and testing strategies.

> **🤖 AI-Generated Repository**: This entire demo was created using **Cursor IDE** + **Claude 4** + **MCP (Model Context Protocol)**, demonstrating the power of AI-assisted software development. Every line of code, test, documentation, and presentation was generated through AI collaboration.

## Repository Structure

```
├── README.md                          # This file
├── simple-app/                        # Simple Shiny app with basic controls
│   ├── app.R                         # Single-file Shiny app
│   └── tests/                        # Playwright tests for simple app
│       └── simple-app.spec.js
├── modular-app/                       # Complex Shiny app using modules
│   ├── app.R                         # Main app file
│   ├── modules/                      # Shiny modules
│   │   └── counter_module.R          # Reusable counter module
│   └── tests/                        # Playwright tests for modular app
│       └── modular-app.spec.js
├── presentation/                      # R Markdown presentation
│   ├── shiny-playwright-presentation.Rmd
│   └── screenshots/                  # Screenshots for presentation
├── package.json                      # Node.js dependencies for Playwright
└── playwright.config.js              # Playwright configuration
```

## Prerequisites

### R Dependencies
```r
install.packages(c("shiny", "shinydashboard", "DT", "plotly"))
```

### Node.js and Playwright
```bash
npm install
npx playwright install
```

## Screenshots

### Simple App
A comprehensive form-based application with reactive outputs:

![Simple App Interface](presentation/screenshots/simple-app-interface.png)
*Clean interface with various input controls*

![Simple App with Data](presentation/screenshots/simple-app-form-filled.png)
*Form filled with data showing reactive updates*

![Simple App Mobile](presentation/screenshots/simple-app-mobile.png)
*Mobile responsive design*

### Modular App
A complex dashboard application using Shiny modules:

![Modular App Dashboard](presentation/screenshots/modular-app-dashboard.png)
*Dashboard with multiple counter modules*

![Modular App Communication](presentation/screenshots/modular-app-communication.png)
*Inter-module communication and cross-counter operations*

![Modular App Summary](presentation/screenshots/modular-app-summary.png)
*History tracking and statistics*

## Running the Apps

### Simple App
```bash
cd simple-app
Rscript -e "shiny::runApp('app.R', port = 3001, host = '0.0.0.0')"
```

### Modular App
```bash
cd modular-app
Rscript -e "shiny::runApp('app.R', port = 3002, host = '0.0.0.0')"
```

## Running Tests

### All Tests
```bash
npx playwright test
```

### Specific App Tests
```bash
npx playwright test simple-app
npx playwright test modular-app
```

### Running Tests with UI
```bash
npx playwright test --ui
```

## Key Concepts Demonstrated

### Simple App Testing
- Basic input controls (text, numeric, select)
- Button interactions
- Output validation
- Screenshot comparisons

### Modular App Testing
- Testing reusable modules
- Complex interaction patterns
- Dynamic content validation
- Cross-module communication

### Best Practices
- Page Object Model for Shiny apps
- Waiting strategies for reactive content
- Data-testid usage for reliable selectors
- Environment-specific configurations

## Presentation

The R Markdown presentation in `presentation/` covers:
- Introduction to Playwright for Shiny testing
- Comparison with other testing approaches
- Live demo of test execution
- Best practices and common pitfalls

## Contributing

Feel free to extend this demo with additional examples or improvements! 