import { test, expect } from '@playwright/test';
import { OneHavenAPI } from '../helpers/api-helper';

/**
 * OneHaven Device Linking API Tests
 * Test Suite: TC007 - TC011
 */

test.describe('Device Linking', () => {
  let authToken: string;

  test.beforeAll(async ({ request }) => {
    // Setup: Login to get auth token
    const api = new OneHavenAPI(request);
    const response = await api.login('parent@example.com', 'Password123!');
    const data = await response.json();
    authToken = data.token;
  });

  test('TC-007: Verify device linking with valid code', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const deviceId = api.generateDeviceId();
    const response = await api.linkDevice(
      deviceId,
      'ABC123',
      'Emma Doe',
      'Daughter'
    );

    expect(response.status()).toBe(201);
    
    const data = await response.json();
    expect(data).toHaveProperty('memberId');
    expect(data.deviceId).toBe(deviceId);
    expect(data.memberName).toBe('Emma Doe');
    expect(data.status).toBe('active');
  });

  test('TC-008: Verify viewing list of linked devices', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.getDevices();

    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(Array.isArray(data)).toBeTruthy();
    
    if (data.length > 0) {
      expect(data[0]).toHaveProperty('deviceId');
      expect(data[0]).toHaveProperty('memberName');
      expect(data[0]).toHaveProperty('status');
    }
  });

  test('TC-009: Verify linking fails with expired code', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Use a code that should be expired
    const response = await api.linkDevice(
      api.generateDeviceId(),
      'EXPIRED_CODE_XYZ789',
      'Test Member',
      'Child'
    );

    // Should return 400 or 401, but due to BUG-002 it returns 201
    if (response.status() === 201) {
      console.log('🐛 BUG-002 FOUND: Expired verification code accepted (SECURITY ISSUE)');
    }
    
    expect([400, 401]).toContain(response.status());
  });

  test('TC-010: Verify linking fails with invalid code', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    const response = await api.linkDevice(
      api.generateDeviceId(),
      'INVALID999',
      'Test Member',
      'Child'
    );

    expect([400, 404]).toContain(response.status());
    
    const data = await response.json();
    expect(data).toHaveProperty('error');
  });

  test('TC-011: Verify device data structure completeness', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Link a device
    const deviceId = api.generateDeviceId();
    await api.linkDevice(deviceId, 'VALID_CODE', 'Test Child', 'Son');
    
    // Get devices and verify structure
    const response = await api.getDevices();
    const devices = await response.json();
    
    expect(devices.length).toBeGreaterThan(0);
    
    const device = devices[0];
    expect(device).toHaveProperty('memberId');
    expect(device).toHaveProperty('deviceId');
    expect(device).toHaveProperty('memberName');
    expect(device).toHaveProperty('status');
  });

  test('TC-012: Verify linking without authentication fails', async ({ request }) => {
    const api = new OneHavenAPI(request);
    // Don't set auth token
    
    const response = await api.linkDevice(
      api.generateDeviceId(),
      'ABC123',
      'Test Member',
      'Child'
    );

    // Should require authentication
    expect(response.status()).toBeGreaterThanOrEqual(401);
  });

  test('TC-013: Verify linking with missing required fields', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Missing deviceId
    const response = await request.post('http://localhost:3000/api/v1/devices/link', {
      headers: api.getAuthHeaders(),
      data: {
        verificationCode: 'ABC123',
        memberName: 'Test',
        relationship: 'Child'
        // deviceId missing
      }
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test('TC-014: Verify multiple devices can be linked to same account', async ({ request }) => {
    const api = new OneHavenAPI(request);
    api.setToken(authToken);
    
    // Link first device
    const device1 = api.generateDeviceId();
    const response1 = await api.linkDevice(device1, 'CODE1', 'Child One', 'Daughter');
    expect(response1.status()).toBe(201);
    
    // Link second device
    const device2 = api.generateDeviceId();
    const response2 = await api.linkDevice(device2, 'CODE2', 'Child Two', 'Son');
    expect(response2.status()).toBe(201);
    
    // Verify both devices in list
    const listResponse = await api.getDevices();
    const devices = await listResponse.json();
    expect(devices.length).toBeGreaterThanOrEqual(2);
  });
});
