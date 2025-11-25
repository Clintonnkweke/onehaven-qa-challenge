import { APIRequestContext } from '@playwright/test';

/**
 * OneHaven API Helper Class
 * Provides reusable methods for API testing
 */
export class OneHavenAPI {
  private request: APIRequestContext;
  private baseURL: string;
  private authToken: string | null = null;

  constructor(request: APIRequestContext, baseURL: string = 'http://localhost:3000/api/v1') {
    this.request = request;
    this.baseURL = baseURL;
  }

  /**
   * Set authentication token for subsequent requests
   */
  setToken(token: string) {
    this.authToken = token;
  }

  /**
   * Get auth headers with token
   */
  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    
    return headers;
  }

  // ============================================
  // AUTHENTICATION ENDPOINTS
  // ============================================

  /**
   * User signup
   */
  async signup(email: string, password: string, firstName: string, lastName: string) {
    return await this.request.post(`${this.baseURL}/auth/signup`, {
      headers: this.getAuthHeaders(),
      data: { email, password, firstName, lastName }
    });
  }

  /**
   * User login
   */
  async login(email: string, password: string) {
    const response = await this.request.post(`${this.baseURL}/auth/login`, {
      headers: this.getAuthHeaders(),
      data: { email, password }
    });
    
    // Auto-set token if login successful
    if (response.ok()) {
      const data = await response.json();
      if (data.token) {
        this.setToken(data.token);
      }
    }
    
    return response;
  }

  // ============================================
  // DEVICE LINKING ENDPOINTS
  // ============================================

  /**
   * Link a device
   */
  async linkDevice(
    deviceId: string,
    verificationCode: string,
    memberName: string,
    relationship: string
  ) {
    return await this.request.post(`${this.baseURL}/devices/link`, {
      headers: this.getAuthHeaders(),
      data: { deviceId, verificationCode, memberName, relationship }
    });
  }

  /**
   * Get list of linked devices
   */
  async getDevices() {
    return await this.request.get(`${this.baseURL}/devices`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Unlink a device
   */
  async unlinkDevice(deviceId: string) {
    return await this.request.delete(`${this.baseURL}/devices/${deviceId}`, {
      headers: this.getAuthHeaders()
    });
  }

  // ============================================
  // SCREEN TIME RULES ENDPOINTS
  // ============================================

  /**
   * Create screen time rule
   */
  async createRule(memberId: string, limitHours: number, enabled: boolean = true) {
    return await this.request.post(`${this.baseURL}/rules`, {
      headers: this.getAuthHeaders(),
      data: { memberId, limitHours, enabled }
    });
  }

  /**
   * Get rule by member ID
   */
  async getRuleByMember(memberId: string) {
    return await this.request.get(`${this.baseURL}/rules/${memberId}`, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Update screen time rule
   */
  async updateRule(ruleId: string, limitHours: number, enabled?: boolean) {
    const data: any = { limitHours };
    if (enabled !== undefined) {
      data.enabled = enabled;
    }
    
    return await this.request.put(`${this.baseURL}/rules/${ruleId}`, {
      headers: this.getAuthHeaders(),
      data
    });
  }

  /**
   * Delete screen time rule
   */
  async deleteRule(ruleId: string) {
    return await this.request.delete(`${this.baseURL}/rules/${ruleId}`, {
      headers: this.getAuthHeaders()
    });
  }

  // ============================================
  // REPORTS ENDPOINTS
  // ============================================

  /**
   * Get daily report
   */
  async getDailyReport(date?: string) {
    const url = date 
      ? `${this.baseURL}/reports/daily?date=${date}`
      : `${this.baseURL}/reports/daily`;
      
    return await this.request.get(url, {
      headers: this.getAuthHeaders()
    });
  }

  /**
   * Get weekly report
   */
  async getWeeklyReport(startDate?: string, endDate?: string) {
    let url = `${this.baseURL}/reports/weekly`;
    const params = [];
    
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    return await this.request.get(url, {
      headers: this.getAuthHeaders()
    });
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  /**
   * Validate response status
   */
  validateStatus(response: any, expectedStatus: number): boolean {
    return response.status() === expectedStatus;
  }

  /**
   * Extract JSON from response
   */
  async getJSON(response: any) {
    return await response.json();
  }

  /**
   * Check if response is successful (2xx)
   */
  isSuccess(response: any): boolean {
    const status = response.status();
    return status >= 200 && status < 300;
  }

  /**
   * Generate random email for testing
   */
  generateTestEmail(): string {
    return `test_${Date.now()}_${Math.random().toString(36).substr(2, 5)}@example.com`;
  }

  /**
   * Generate random device ID
   */
  generateDeviceId(): string {
    return `device_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
  }

  /**
   * Wait for a specified time (for testing timeouts/delays)
   */
  async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Validation helper functions
 */
export class Validators {
  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate password strength
   */
  static isStrongPassword(password: string): boolean {
    // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongPasswordRegex.test(password);
  }

  /**
   * Validate limit hours range
   */
  static isValidLimitHours(hours: number): boolean {
    return hours >= 0 && hours <= 24;
  }

  /**
   * Validate date format (ISO 8601)
   */
  static isValidDateFormat(date: string): boolean {
    const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
    return isoDateRegex.test(date);
  }
}
