import { test, expect } from '@playwright/test';
import { OneHavenAPI } from '../helpers/api-helper';

/**
 * OneHaven Screen Time Rules API Tests
 * Test Suite: TC012 - TC016
 */

test.describe('Screen Time Rules Management', () => {
  let authToken: string;
  let testMemberId: string;

  test.beforeAll(async ({ request }) => {
    // Setup: Login and link a device
    const api = new OneHavenAPI(request);
    const loginResponse = await api.login('parent@example.com', 'Password123!');
    const loginData = await loginResponse.json();
    authToken = loginData.token;
    
    // Link a device to get memberId
    api.setToken(authToken);
    const deviceResponse = await api.linkDevice(
      api.generateDeviceId(),
      'SETUP_CODE',
      'Test Member',
      'Child'
    );
    const deviceData = await deviceResponse.json();
    testMemberId = deviceData.memberId;
  });

  test('TC-012: Create screen time rule with valid parameters', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.createRule(testMemberId, 2, true);

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data).toHaveProperty('ruleId');
    expect(data.memberId).toBe(testMemberId);
    expect(data.limitHours).toBe(2);
    expect(data.enabled).toBe(true);
  });

  test('TC-013: Update existing screen time rule', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Create rule first
    const createResponse = await api.createRule(testMemberId, 2, true);
    const createData = await createResponse.json();
    const ruleId = createData.ruleId;
    
    // Update rule
    const updateResponse = await api.updateRule(ruleId, 3, true);

    expect(updateResponse.status()).toBe(200);
    
    const updateData = await updateResponse.json();
    expect(updateData.limitHours).toBe(3);
  });

  test('TC-014: Verify rule rejects negative hours', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.createRule(testMemberId, -5, true);

    // Should return 400, but due to BUG-003 it returns 201
    if (response.status() === 201) {
      console.log('🐛 BUG-003 FOUND: Negative limitHours accepted (-5)');
    }
    
    expect(response.status()).toBe(400);
  });

  test('TC-015: Verify rule rejects hours over 24', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.createRule(testMemberId, 48, true);

    // Should return 400, but due to BUG-004 it returns 201
    if (response.status() === 201) {
      console.log('🐛 BUG-004 FOUND: limitHours over 24 accepted (48 hours)');
    }
    
    expect(response.status()).toBe(400);
  });

  test('TC-016: Verify disabled rule can be created', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.createRule(testMemberId, 2, false);

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data.enabled).toBe(false);
  });

  test('TC-017: Verify rule with zero hours is accepted', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Zero hours might mean "no screen time allowed"
    const response = await api.createRule(testMemberId, 0, true);

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data.limitHours).toBe(0);
  });

  test('TC-018: Verify rule with 24 hours is accepted', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // 24 hours is maximum valid value
    const response = await api.createRule(testMemberId, 24, true);

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data.limitHours).toBe(24);
  });

  test('TC-019: Verify getting rule by member ID', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Create a rule first
    await api.createRule(testMemberId, 3, true);
    
    // Get the rule
    const response = await api.getRuleByMember(testMemberId);

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.memberId).toBe(testMemberId);
    expect(data).toHaveProperty('limitHours');
  });

  test('TC-020: Verify boundary values for limitHours', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Test boundaries
    const testCases = [
      { hours: -1, shouldFail: true },
      { hours: 0, shouldFail: false },
      { hours: 12, shouldFail: false },
      { hours: 24, shouldFail: false },
      { hours: 25, shouldFail: true },
      { hours: 100, shouldFail: true }
    ];
    
    for (const testCase of testCases) {
      const response = await api.createRule(testMemberId, testCase.hours, true);
      
      if (testCase.shouldFail) {
        if (response.status() === 201) {
          console.log(`🐛 BUG FOUND: Invalid hours ${testCase.hours} accepted`);
        }
        expect(response.status()).toBeGreaterThanOrEqual(400);
      } else {
        expect(response.status()).toBe(201);
      }
    }
  });

  test('TC-021: Verify rule creation without authentication fails', async ({ request }) => {
    const api = new OneHavenAPI(request);
    // Don't set auth token
    
    const response = await api.createRule(testMemberId, 2, true);

    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('TC-022: Verify decimal hours are handled', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Test with decimal - 2.5 hours (2 hours 30 minutes)
    const response = await api.createRule(testMemberId, 2.5, true);

    // Should either accept or reject gracefully
    expect([200, 201, 400]).toContain(response.status());
  });
});
