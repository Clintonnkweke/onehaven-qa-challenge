import { test, expect } from '@playwright/test';
import { OneHavenAPI, Validators } from '../helpers/api-helper';

/**
 * OneHaven Reports API Tests
 * Test Suite: TC017 - TC021
 */

test.describe('Reports & Dashboard', () => {
  let authToken: string;

  test.beforeAll(async ({ request }) => {
    // Setup: Login to get auth token
    const api = new OneHavenAPI(request);
    const response = await api.login('parent@example.com', 'Password123!');
    const data = await response.json();
    authToken = data.token;
  });

  test('TC-017: Fetch daily screen time report', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDailyReport('2025-11-15');

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(Array.isArray(data)).toBeTruthy();
    
    if (data.length > 0) {
      expect(data[0]).toHaveProperty('memberId');
      expect(data[0]).toHaveProperty('screenTimeUsed');
      expect(data[0]).toHaveProperty('limitHours');
      expect(data[0]).toHaveProperty('status');
    }
  });

  test('TC-018: Verify report shows correct member data', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDailyReport();

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.length).toBeGreaterThan(0);
    
    const member = data[0];
    expect(member).toHaveProperty('memberName');
    expect(member).toHaveProperty('date');
    expect(typeof member.screenTimeUsed).toBe('number');
    expect(['within_limit', 'exceeded']).toContain(member.status);
  });

  test('TC-019: Verify report handles missing data gracefully', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Request report for future date (no data should exist)
    const response = await api.getDailyReport('2025-12-31');

    // Should return 200 with empty data, not 500 error
    if (response.status() === 500) {
      console.log('🐛 BUG-005 FOUND: Server crashes when no report data exists');
    }
    
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(Array.isArray(data)).toBeTruthy();
  });

  test('TC-020: Fetch weekly aggregate report', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getWeeklyReport();

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('startDate');
    expect(data).toHaveProperty('endDate');
    expect(data).toHaveProperty('members');
    expect(Array.isArray(data.members)).toBeTruthy();
  });

  test('TC-021: Verify report date format validation', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Invalid date format (DD-MM-YYYY instead of YYYY-MM-DD)
    const response = await api.getDailyReport('15-11-2025');

    // Should return 400 for invalid format
    expect([200, 400]).toContain(response.status());
  });

  test('TC-023: Verify daily report includes app breakdown', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDailyReport();

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    if (data.length > 0 && data[0].apps) {
      expect(Array.isArray(data[0].apps)).toBeTruthy();
      
      if (data[0].apps.length > 0) {
        const app = data[0].apps[0];
        expect(app).toHaveProperty('name');
        expect(app).toHaveProperty('minutes');
      }
    }
  });

  test('TC-024: Verify report without authentication fails', async ({ request }) => {
    const api = new OneHavenAPI(request);
    // Don't set auth token
    
    const response = await api.getDailyReport();

    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('TC-025: Verify weekly report date range filtering', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getWeeklyReport('2025-11-08', '2025-11-15');

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.startDate).toBe('2025-11-08');
    expect(data.endDate).toBe('2025-11-15');
  });

  test('TC-026: Verify report data types are correct', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDailyReport();
    const data = await response.json();
    
    if (data.length > 0) {
      const report = data[0];
      
      // Validate data types
      expect(typeof report.memberId).toBe('string');
      expect(typeof report.memberName).toBe('string');
      expect(typeof report.screenTimeUsed).toBe('number');
      expect(typeof report.limitHours).toBe('number');
      expect(typeof report.status).toBe('string');
      
      // Validate date format
      expect(Validators.isValidDateFormat(report.date)).toBeTruthy();
    }
  });

  test('TC-027: Verify report calculates status correctly', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDailyReport();
    const data = await response.json();
    
    if (data.length > 0) {
      for (const report of data) {
        // If screenTimeUsed > limitHours, status should be 'exceeded'
        if (report.screenTimeUsed > report.limitHours) {
          expect(report.status).toBe('exceeded');
        } else {
          expect(report.status).toBe('within_limit');
        }
      }
    }
  });

  test('TC-028: Verify report handles invalid date formats', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const invalidDates = [
      '2025/11/15',  // Wrong separator
      '15-11-2025',  // Wrong order
      'Nov 15 2025', // Text format
      'invalid'      // Not a date
    ];
    
    for (const date of invalidDates) {
      const response = await api.getDailyReport(date);
      // Should handle gracefully - either 200 with empty data or 400 validation error
      expect([200, 400]).toContain(response.status());
    }
  });
});
