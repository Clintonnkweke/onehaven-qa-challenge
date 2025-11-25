# Bug Report Template

## Bug Information
**Bug ID:** BUG-XXX  
**Reporter:** [Your Name]  
**Date Reported:** [Date]  
**Environment:** [Local/Staging/Production]  
**Module:** [Authentication/Devices/Rules/Reports]  

## Classification
**Severity:** [Critical/High/Medium/Low]  
**Priority:** [P0/P1/P2/P3]  
**Status:** [Open/In Progress/Fixed/Closed]  

## Summary
[One-line description of the issue]

## Description
[Detailed explanation of what's wrong]

## Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]
4. [Result]

## Test Data
```
[Any specific data used to reproduce]
```

## Expected Result
[What should happen]

## Actual Result
[What actually happens]

## Impact
**User Impact:** [How this affects users]  
**Business Impact:** [Business consequences]  
**Frequency:** [Always/Sometimes/Rarely]  
**Workaround:** [If any exists]

## Attachments
- Screenshots: [filename.png]
- Logs: [logfile.txt]
- API Response: [response.json]

## Root Cause Analysis
[Technical explanation if known]

## Suggested Fix
[Potential solution]

## Related Test Cases
- [TC-XXX: Test case that found this bug]

## Notes
[Any additional information]

---

# Sample Bug Reports

## BUG-001

**Bug ID:** BUG-001  
**Reporter:** Clinton Nkweke  
**Date:** November 15, 2025  
**Environment:** Local Mock Server  
**Module:** Authentication  

### Classification
**Severity:** High  
**Priority:** P1  
**Status:** Open  

### Summary
Login endpoint returns 500 Internal Server Error after 3 consecutive failed login attempts

### Description
When a user makes 3 failed login attempts followed by a valid login attempt, the API crashes with a 500 error instead of either authenticating the user or returning a proper rate limit error. This prevents legitimate users from accessing their accounts after making mistakes.

### Steps to Reproduce
1. Send POST to `/api/v1/auth/login` with invalid password:
   ```json
   {
     "email": "parent@example.com",
     "password": "WrongPassword123!"
   }
   ```
2. Repeat step 1 two more times (total 3 failed attempts)
3. Send POST with VALID credentials:
   ```json
   {
     "email": "parent@example.com",
     "password": "Password123!"
   }
   ```
4. Observe server response

### Test Data
- Email: parent@example.com
- Valid Password: Password123!
- Invalid Password: WrongPassword123!

### Expected Result
After 3 failed attempts, the 4th request with valid credentials should:
- Return 200 OK and authenticate user, OR
- Return 429 Too Many Requests if rate limiting is intended
- Provide clear error message about lockout period

### Actual Result
- Returns HTTP 500 Internal Server Error
- Response body:
  ```json
  {
    "error": "Internal server error",
    "message": "Failed to process authentication request"
  }
  ```
- User cannot login even with correct credentials
- Must wait ~15 minutes or clear session to recover

### Impact
**User Impact:** HIGH - Users locked out of their accounts  
**Business Impact:** HIGH - Support tickets, user frustration  
**Frequency:** Always reproducible  
**Workaround:** Clear cookies/session or wait 15 minutes  

### Root Cause Analysis
Server logs show NullPointerException in rate limiting logic. The rate limit validator doesn't properly handle the case where a user transitions from failed attempts to valid credentials.

### Suggested Fix
1. Implement proper rate limiting with 429 status code
2. Return informative error about account lockout
3. Add retry-after header with wait time
4. Fix null pointer in rate limit validation
5. Allow valid credentials to clear failed attempt counter OR enforce lockout properly

### Related Test Cases
- TC-006: Verify rate limiting after failed login attempts (Failed)

### Notes
- Issue does NOT occur with only 1-2 failed attempts
- Occurs consistently after exactly 3 attempts
- Similar to BUG-045 reported for signup endpoint

---

## BUG-002

**Bug ID:** BUG-002  
**Reporter:** Clinton Nkweke  
**Date:** November 15, 2025  
**Environment:** Local Mock Server  
**Module:** Device Linking  

### Classification
**Severity:** CRITICAL  
**Priority:** P0  
**Status:** Open  
**Security Risk:** HIGH ⚠️

### Summary
Device linking API accepts expired verification codes and successfully links devices

### Description
The device linking endpoint (`POST /api/v1/devices/link`) accepts verification codes that are over 15 minutes old (past expiration time) and successfully links devices. This is a major security vulnerability as it bypasses the time-based verification mechanism designed to protect children's accounts.

### Steps to Reproduce
1. Generate device verification code:
   ```
   POST /api/v1/devices/generate-code
   Response: { "code": "ABC123", "expiresAt": "2025-11-15T10:00:00Z" }
   ```
2. Wait 20 minutes (beyond the 15-minute expiration)
3. Attempt to link device using expired code:
   ```json
   POST /api/v1/devices/link
   {
     "deviceId": "device_001",
     "verificationCode": "ABC123",
     "memberName": "Emma Doe",
     "relationship": "Daughter"
   }
   ```
4. Observe that device links successfully

### Test Data
- Verification Code: ABC123
- Generated at: 10:00:00
- Expiration: 10:15:00 (15 min validity)
- Used at: 10:25:00 (10 min past expiration)

### Expected Result
- Should return HTTP 400 Bad Request or 401 Unauthorized
- Error message: "Verification code has expired. Please generate a new code."
- Device should NOT be linked
- Security event should be logged

### Actual Result
- Returns HTTP 201 Created
- Device successfully linked
- Response:
  ```json
  {
    "memberId": "m001",
    "deviceId": "device_001",
    "status": "active",
    "linkedAt": "2025-11-15T10:25:00Z"
  }
  ```

### Impact
**User Impact:** CRITICAL - Unauthorized device access possible  
**Business Impact:** CRITICAL - Security breach, compliance violation  
**Frequency:** Always reproducible  
**Workaround:** None - this is a security flaw  

### Root Cause Analysis
The API endpoint validates that the verification code exists in the database but never checks the `expiresAt` timestamp. The validation logic only performs:
```javascript
if (codeExists) { linkDevice(); }
```
Instead of:
```javascript
if (codeExists && currentTime < expiresAt) { linkDevice(); }
```

### Suggested Fix
1. Add server-side expiration validation checking `expiresAt` field
2. Return 401 Unauthorized with appropriate error message for expired codes
3. Implement cleanup job to remove expired codes from database
4. Add rate limiting to prevent brute force code guessing
5. Log all failed linking attempts for security monitoring
6. Consider reducing code validity period to 5-10 minutes

### Related Test Cases
- TC-009: Verify linking fails with expired code (Failed)

### Notes
- This could be a COPPA compliance issue
- Violates parental control security model
- Highest priority fix required before any production release
- Need to verify this in actual staging environment

---

## BUG-003

**Bug ID:** BUG-003  
**Reporter:** Clinton Nkweke  
**Date:** November 15, 2025  
**Environment:** Local Mock Server  
**Module:** Screen Time Rules  

### Classification
**Severity:** Medium  
**Priority:** P2  
**Status:** Open  

### Summary
Screen time rules API accepts negative values for limitHours parameter

### Description
The screen time rules endpoint accepts negative integer values for the `limitHours` field. This creates invalid data in the system and could cause unexpected behavior in the mobile app when trying to enforce screen time limits.

### Steps to Reproduce
1. Send POST request to `/api/v1/rules`:
   ```json
   {
     "memberId": "m001",
     "limitHours": -5,
     "enabled": true
   }
   ```
2. Observe response

### Test Data
- Invalid values tested: -1, -5, -100, -999
- All accepted without validation error

### Expected Result
- HTTP 400 Bad Request
- Validation error message:
  ```json
  {
    "error": "Validation failed",
    "field": "limitHours",
    "message": "limitHours must be between 0 and 24"
  }
  ```
- Rule should not be created

### Actual Result
- HTTP 201 Created
- Rule created with negative value:
  ```json
  {
    "ruleId": "r123",
    "memberId": "m001",
    "limitHours": -5,
    "enabled": true,
    "createdAt": "2025-11-15T10:30:00Z"
  }
  ```

### Impact
**User Impact:** Medium - Invalid rules may break app functionality  
**Business Impact:** Low - Data integrity issue  
**Frequency:** Always when negative values submitted  
**Workaround:** Frontend validation (not implemented)  

### Root Cause Analysis
Missing input validation on backend API. No checks for:
- Minimum value (should be >= 0)
- Maximum value (should be <= 24)
- Data type validation

### Suggested Fix
1. Add input validation: `limitHours >= 0 AND limitHours <= 24`
2. Return 400 with descriptive error for invalid values
3. Add database constraint to prevent negative values
4. Update API documentation with validation rules
5. Consider adding frontend validation as well

### Related Test Cases
- TC-014: Verify rule rejects negative hours (Failed)
- TC-015: Verify rule rejects hours over 24 (Failed)

### Notes
- Also accepts values > 24 hours (e.g., 48, 100, 999)
- Discovered during boundary value testing
- Both frontend and backend validation needed
