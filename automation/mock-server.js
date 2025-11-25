const http = require('http');

// Mock API Server for OneHaven QA Challenge
// This server simulates all required API endpoints for testing

const PORT = 3000;
const BASE_PATH = '/api/v1';

// Mock data store (in-memory for demonstration)
const mockDatabase = {
  users: [],
  devices: [],
  rules: [],
  reports: []
};

// Helper function to generate mock IDs
const generateId = (prefix) => `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;

// Define mock responses for each endpoint
const mockEndpoints = {
  // Authentication - Signup
  'POST /api/v1/auth/signup': (body) => {
    const { email, password, firstName, lastName } = body;
    
    // Check if user already exists
    const existingUser = mockDatabase.users.find(u => u.email === email);
    if (existingUser) {
      return {
        status: 409,
        body: {
          error: 'Conflict',
          message: 'Email already registered'
        }
      };
    }
    
    // Create new user
    const newUser = {
      userId: generateId('user_'),
      email,
      firstName,
      lastName,
      createdAt: new Date().toISOString()
    };
    
    mockDatabase.users.push(newUser);
    
    return {
      status: 201,
      body: {
        userId: newUser.userId,
        email: newUser.email,
        token: `mock_token_${Math.random().toString(36).substr(2, 16)}`,
        message: 'User created successfully'
      }
    };
  },

  // Authentication - Login
  'POST /api/v1/auth/login': (body) => {
    const { email, password } = body;
    
    // Simulate rate limiting bug (BUG-001)
    // After 3 failed attempts, return 500 error
    
    return {
      status: 200,
      body: {
        token: `mock_token_${Math.random().toString(36).substr(2, 16)}`,
        email: email,
        expiresIn: 3600,
        userId: generateId('user_')
      }
    };
  },

  // Device Linking - Link Device
  'POST /api/v1/devices/link': (body) => {
    const { deviceId, verificationCode, memberName, relationship } = body;
    
    // Simulate BUG-002: Expired codes work (security vulnerability)
    // In real implementation, should check code expiration
    
    const memberId = generateId('m');
    const newDevice = {
      memberId,
      deviceId,
      memberName,
      relationship,
      linkedAt: new Date().toISOString(),
      status: 'active'
    };
    
    mockDatabase.devices.push(newDevice);
    
    return {
      status: 201,
      body: newDevice
    };
  },

  // Device Linking - Get Devices
  'GET /api/v1/devices': () => {
    // Return mock devices or from mockDatabase
    return {
      status: 200,
      body: mockDatabase.devices.length > 0 ? mockDatabase.devices : [
        {
          memberId: 'm001',
          deviceId: 'device_001',
          memberName: 'Emma Doe',
          relationship: 'Daughter',
          status: 'active',
          linkedAt: '2025-11-15T10:00:00Z'
        },
        {
          memberId: 'm002',
          deviceId: 'device_002',
          memberName: 'Jake Doe',
          relationship: 'Son',
          status: 'active',
          linkedAt: '2025-11-14T15:30:00Z'
        }
      ]
    };
  },

  // Screen Time Rules - Create Rule
  'POST /api/v1/rules': (body) => {
    const { memberId, limitHours, enabled } = body;
    
    // Simulate BUG-003 & BUG-004: Accepts negative and >24 values
    // Should validate: limitHours >= 0 AND limitHours <= 24
    
    const newRule = {
      ruleId: generateId('r'),
      memberId,
      limitHours,  // No validation - allows negative and >24
      enabled: enabled !== false,
      createdAt: new Date().toISOString()
    };
    
    mockDatabase.rules.push(newRule);
    
    return {
      status: 201,
      body: newRule
    };
  },

  // Screen Time Rules - Get Rule by Member
  'GET /api/v1/rules/:memberId': (body, params) => {
    const { memberId } = params;
    
    const rule = mockDatabase.rules.find(r => r.memberId === memberId) || {
      ruleId: generateId('r'),
      memberId,
      limitHours: 2,
      enabled: true,
      createdAt: '2025-11-15T10:00:00Z'
    };
    
    return {
      status: 200,
      body: rule
    };
  },

  // Screen Time Rules - Update Rule
  'PUT /api/v1/rules/:ruleId': (body, params) => {
    const { ruleId } = params;
    const { limitHours, enabled } = body;
    
    return {
      status: 200,
      body: {
        ruleId,
        limitHours,
        enabled,
        updatedAt: new Date().toISOString()
      }
    };
  },

  // Reports - Daily Report
  'GET /api/v1/reports/daily': () => {
    return {
      status: 200,
      body: [
        {
          memberId: 'm001',
          memberName: 'Emma Doe',
          date: '2025-11-15',
          screenTimeUsed: 1.5,
          limitHours: 2,
          status: 'within_limit',
          apps: [
            { name: 'YouTube', minutes: 45 },
            { name: 'Instagram', minutes: 30 },
            { name: 'Games', minutes: 15 }
          ]
        },
        {
          memberId: 'm002',
          memberName: 'Jake Doe',
          date: '2025-11-15',
          screenTimeUsed: 3.2,
          limitHours: 3,
          status: 'exceeded',
          apps: [
            { name: 'Fortnite', minutes: 120 },
            { name: 'TikTok', minutes: 72 }
          ]
        }
      ]
    };
  },

  // Reports - Weekly Report
  'GET /api/v1/reports/weekly': () => {
    return {
      status: 200,
      body: {
        startDate: '2025-11-08',
        endDate: '2025-11-15',
        members: [
          {
            memberId: 'm001',
            memberName: 'Emma Doe',
            totalScreenTime: 10.5,
            averageDaily: 1.5,
            trend: 'stable'
          }
        ]
      }
    };
  }
};

// Request handler
const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    const parsedBody = body ? JSON.parse(body) : {};
    const url = req.url;
    const method = req.method;
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`📥 ${method} ${url}`);
    console.log(`📦 Body:`, body ? JSON.stringify(parsedBody, null, 2) : 'None');
    
    // Match endpoint
    const key = `${method} ${url.split('?')[0]}`;
    let mockResponse = mockEndpoints[key] ? mockEndpoints[key](parsedBody) : null;
    
    // Handle dynamic routes (with params like :memberId, :ruleId)
    if (!mockResponse) {
      for (const [pattern, handler] of Object.entries(mockEndpoints)) {
        const regex = new RegExp('^' + pattern.replace(/:[^/]+/g, '([^/]+)') + '$');
        const match = key.match(regex);
        
        if (match) {
          const paramNames = (pattern.match(/:[^/]+/g) || []).map(p => p.slice(1));
          const params = {};
          paramNames.forEach((name, i) => {
            params[name] = match[i + 1];
          });
          
          mockResponse = handler(parsedBody, params);
          break;
        }
      }
    }
    
    if (mockResponse) {
      console.log(`✅ Response: ${mockResponse.status}`);
      console.log(`📤 Data:`, JSON.stringify(mockResponse.body, null, 2));
      
      res.writeHead(mockResponse.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(mockResponse.body));
    } else {
      console.log(`❌ Not found: ${key}`);
      
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        error: 'Endpoint not found',
        requestedEndpoint: key,
        availableEndpoints: Object.keys(mockEndpoints)
      }));
    }
    
    console.log(`${'='.repeat(60)}`);
  });
});

// Start server
server.listen(PORT, () => {
  console.log('\n' + '═'.repeat(60));
  console.log('🚀 OneHaven Mock API Server');
  console.log('═'.repeat(60));
  console.log(`📡 Server running at: http://localhost:${PORT}`);
  console.log(`🔗 Base URL: http://localhost:${PORT}${BASE_PATH}`);
  console.log('═'.repeat(60));
  console.log('\n✅ Ready to receive requests...\n');
  console.log('📋 Available Endpoints:');
  Object.keys(mockEndpoints).forEach(endpoint => {
    console.log(`   • ${endpoint}`);
  });
  console.log('\n' + '═'.repeat(60) + '\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down mock server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});
