import { test, expect } from '@playwright/test';
import { OneHavenAPI } from '../helpers/api-helper';

/**
 * OneHaven Authentication API Tests
 * Test Suite: TC001 - TC006
 */

test.describe('Authentication Flow', () => {
  let apiHelper: OneHavenAPI;

  test.beforeAll(async ({ request }) => {
    apiHelper = new OneHavenAPI(request);
  });

  test('TC-001: Verify user signup with valid credentials', async ({ request }) => {
    const api = new OneHavenAPI(request);
    const email = api.generateTestEmail();
    
    const response = await api.signup(
      email,
      'Test@1234',
      'John',
      'Doe'
    );

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data).toHaveProperty('userId');
    expect(data).toHaveProperty('token');
    expect(data.email).toBe(email);
  });

  test('TC-002: Verify login with correct credentials', async ({ request }) => {
    const api = new OneHavenAPI(request);
    
    const response = await api.login(
      'parent@example.com',
      'Password123!'
    );

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data).toHaveProperty('token');
    expect(data).toHaveProperty('email');
    expect(data.token).toBeTruthy();
  });

  test('TC-003: Verify signup rejects duplicate email', async ({ request }) => {
    const api = new OneHavenAPI(request);
    const email = 'duplicate@example.com';
    
    // First signup
    await api.signup(email, 'Test@1234', 'First', 'User');
    
    // Attempt duplicate signup
    const response = await api.signup(email, 'Test@5678', 'Second', 'User');

    expect([400, 409]).toContain(response.status());
    
    const data = await response.json();
    expect(data).toHaveProperty('error');
    expect(data.message.toLowerCase()).toContain('already');
  });

  test('TC-004: Verify login fails with wrong password', async ({ request }) => {
    const api = new OneHavenAPI(request);
    
    const response = await api.login(
      'parent@example.com',
      'WrongPassword999!'
    );

    expect(response.status()).toBe(401);
  });

  test('TC-005: Verify password validation on signup', async ({ request }) => {
    const api = new OneHavenAPI(request);
    
    // Test weak password - too short
    const response1 = await api.signup(
      api.generateTestEmail(),
      '123',
      'Test',
      'User'
    );
    expect(response1.status()).toBeGreaterThanOrEqual(400);

    // Test weak password - no special characters
    const response2 = await api.signup(
      api.generateTestEmail(),
      'Password123',
      'Test',
      'User'
    );
    expect(response2.status()).toBeGreaterThanOrEqual(400);

    // Test strong password - should succeed
    const response3 = await api.signup(
      api.generateTestEmail(),
      'Pass@123',
      'Test',
      'User'
    );
    expect([200, 201]).toContain(response3.status());
  });

  test('TC-006: Verify rate limiting after failed login attempts', async ({ request }) => {
    const api = new OneHavenAPI(request);
    const email = 'test@example.com';
    
    // Make 3 failed login attempts
    for (let i = 0; i < 3; i++) {
      await api.login(email, 'WrongPassword!');
    }
    
    // 4th attempt with valid credentials should either:
    // - Succeed (200) if no rate limiting
    // - Return 429 if rate limited
    // - Should NOT return 500 (this is BUG-001)
    const response = await api.login(email, 'Password123!');
    
    // Document the bug if it occurs
    if (response.status() === 500) {
      console.log('🐛 BUG-001 FOUND: Server returns 500 after 3 failed attempts');
    }
    
    expect([200, 429]).toContain(response.status());
  });

  test('TC-007: Verify authentication token format', async ({ request }) => {
    const api = new OneHavenAPI(request);
    
    const response = await api.login(
      'parent@example.com',
      'Password123!'
    );

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(typeof data.token).toBe('string');
    expect(data.token.length).toBeGreaterThan(10);
  });

  test('TC-008: Verify signup validates email format', async ({ request }) => {
    const api = new OneHavenAPI(request);
    
    // Invalid email formats
    const invalidEmails = ['notanemail', 'test@', '@example.com', 'test @example.com'];
    
    for (const email of invalidEmails) {
      const response = await api.signup(
        email,
        'Test@1234',
        'Test',
        'User'
      );
      
      expect(response.status()).toBeGreaterThanOrEqual(400);
    }
  });
});
