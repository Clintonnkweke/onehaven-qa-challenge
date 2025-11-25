import { defineConfig } from '@playwright/test';

/**
 * Playwright Test Configuration for OneHaven QA Challenge
 * API Testing Focus
 */
export default defineConfig({
  testDir: './tests',
  
  /* Maximum time one test can run for */
  timeout: 30 * 1000,
  
  /* Run tests sequentially for API tests */
  fullyParallel: false,
  
  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,
  
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  
  /* Run tests sequentially */
  workers: 1,
  
  /* Reporter to use */
  reporter: [
    ['html', { outputFolder: '../results/playwright-report' }],
    ['json', { outputFile: '../results/test-results.json' }],
    ['list']
  ],
  
  /* Shared settings for all tests */
  use: {
    /* Base URL for API testing */
    baseURL: 'http://localhost:3000/api/v1',
    
    /* Collect trace when retrying the failed test */
    trace: 'on-first-retry',
    
    /* API request headers */
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
    },
    
    /* API request timeout */
    actionTimeout: 10 * 1000,
  },

  /* Run local mock server before starting the tests */
  //webServer: {
    //command: 'node mock-server.js',
    //url: 'http://localhost:3000',
    //reuseExistingServer: !process.env.CI,
    //timeout: 120 * 1000,
  //},
});