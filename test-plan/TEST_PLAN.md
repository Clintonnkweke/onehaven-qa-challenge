# OneHaven QA Test Plan

**Project:** OneHaven Parental Control System  
**Version:** 1.0  
**Date:** November 2025  
**Prepared by:** Clinton Nkweke  
**Role:** QA Engineer

---

## 1. Test Objectives

### Primary Objectives
- Validate core functionality of OneHaven caregiver and protected member system
- Ensure authentication flows work securely and reliably
- Verify device linking mechanisms function correctly
- Validate screen time rule enforcement logic
- Test reporting and dashboard data accuracy

### Quality Goals
- Achieve 95%+ pass rate on critical user flows
- Zero critical/blocker bugs in production
- All security vulnerabilities identified and addressed
- Complete test coverage for all 4 core modules

---

## 2. Scope

### In Scope

**Module 1: Authentication Flow**
- User signup with email/password validation
- Login with token generation and persistence
- Password recovery simulation
- Session management and token expiration
- Input validation and error handling

**Module 2: Device Linking**
- Linking protected member's device with verification code
- Viewing list of linked devices
- Failed linking attempts (invalid/expired tokens)
- Device unlinking functionality
- Multi-device management per member

**Module 3: Screen Time Rules**
- Creating screen time rules with hour limits
- Updating existing rules
- Rule enforcement validation via API
- Enabling/disabling rules
- Input validation (boundary testing)

**Module 4: Reports & Dashboard**
- Fetching daily screen time reports
- Fetching weekly aggregate reports
- Error handling for missing/unavailable data
- Data accuracy validation
- Date format and timezone handling

### Out of Scope
- Mobile app UI testing (testing API layer only)
- Performance/load testing (basic functionality focus)
- Cross-browser compatibility (API-first approach)
- Integration with third-party services
- Production environment testing

---

## 3. Test Strategy

### Testing Approach
We will use a hybrid testing approach combining manual and automated testing:

**Manual Testing (40%)**
- Exploratory testing for edge cases
- Usability validation
- Test case design and documentation
- Initial bug triage and verification

**Automated Testing (60%)**
- API endpoint regression testing
- Authentication flow automation
- Data validation checks
- CI/CD integration

### Test Types

**Functional Testing**
- Positive scenarios: Valid inputs, expected workflows
- Negative scenarios: Invalid inputs, error conditions
- Boundary testing: Min/max values, edge cases

**Non-Functional Testing**
- Security: Authentication, authorization, input validation
- Usability: Error messages, API response clarity
- Data integrity: Consistency across endpoints

**Regression Testing**
- Automated test suite runs on every code change
- Verification of previously fixed bugs
- Smoke tests before full regression

---

## 4. Test Environment

### Environment Setup

**Local Development Environment**
- Mock API server running on `localhost:3000`
- Node.js v18+ for mock server
- Playwright v1.40+ for automation

**Testing Infrastructure**
- OS: macOS / Linux / Windows
- Browser: Chromium (Playwright default)
- API Client: Postman, Playwright API Testing

**Mock API Configuration**
- Base URL: `http://localhost:3000/api/v1`
- Mock server simulates all required endpoints
- Returns realistic response data
- Supports all HTTP methods (GET, POST, PUT, DELETE)

### Data Management

**Test Data Strategy**
- Synthetic test data for all user personas
- Predefined device IDs and member IDs
- Known valid/invalid verification codes
- Boundary value test data sets

**Sample Test Data**
```json
{
  "users": [
    {"email": "parent@example.com", "password": "Test@1234"},
    {"email": "guardian@example.com", "password": "Secure@5678"}
  ],
  "devices": [
    {"deviceId": "device_001", "memberName": "Emma Doe", "relationship": "Daughter"},
    {"deviceId": "device_002", "memberName": "Jake Doe", "relationship": "Son"}
  ],
  "rules": [
    {"memberId": "m001", "limitHours": 2},
    {"memberId": "m002", "limitHours": 3}
  ]
}
```

---

## 5. Entry and Exit Criteria

### Entry Criteria
✅ Test plan approved by stakeholders  
✅ Mock API server setup and running  
✅ Test environment configured and accessible  
✅ Test data prepared and validated  
✅ Automation framework (Playwright) installed  
✅ Test cases documented and reviewed  

### Exit Criteria
✅ All planned test cases executed (100%)  
✅ 95%+ pass rate on critical test scenarios  
✅ Zero P0/P1 (Critical/High) open bugs  
✅ All automation tests passing  
✅ Test results documented with screenshots  
✅ Bug reports created for all defects found  
✅ Regression test suite integrated into CI/CD  

---

## 6. Test Deliverables

1. **Test Plan** (this document)
2. **Test Case Document** - Excel/CSV with 15+ detailed test cases
3. **Automated Test Suite** - Playwright scripts covering key flows
4. **Test Results** - Execution reports with pass/fail status
5. **Bug Reports** - Detailed defect documentation
6. **Test Summary Report** - Overall results and metrics
7. **README Documentation** - Setup and execution instructions

---

## 7. Test Schedule

| Phase | Duration | Activities |
|-------|----------|-----------|
| **Planning** | 1 day | Test plan creation, environment setup |
| **Design** | 1 day | Test case design, test data preparation |
| **Execution (Manual)** | 1 day | Manual test execution, bug logging |
| **Automation** | 2 days | Test automation development |
| **Regression** | 0.5 day | Full regression suite execution |
| **Reporting** | 0.5 day | Results compilation, documentation |
| **Total** | **6 days** | Complete test cycle |

---

## 8. Test Cases Summary

### Module Breakdown
- **Authentication:** 5 test cases (signup, login, validation, errors)
- **Device Linking:** 5 test cases (link, view, invalid codes, unlinking)
- **Screen Time Rules:** 5 test cases (create, update, validation, boundaries)
- **Reports:** 5 test cases (daily, weekly, errors, edge cases)

**Total: 20 test cases** (exceeds 10-12 minimum requirement)

### Test Case Priority Distribution
- **P0 (Critical):** 8 test cases - Core happy paths
- **P1 (High):** 7 test cases - Important flows and security
- **P2 (Medium):** 5 test cases - Edge cases and validation

---

## 9. Risk Assessment

### High Risk Areas

**Risk 1: Authentication Security**
- **Impact:** High
- **Probability:** Medium
- **Mitigation:** 
  - Comprehensive security testing (SQL injection, XSS)
  - Token expiration validation
  - Password strength enforcement testing
  - Rate limiting verification

**Risk 2: Device Linking Verification**
- **Impact:** Critical
- **Probability:** Medium
- **Mitigation:**
  - Test expired verification codes
  - Validate code uniqueness
  - Test concurrent linking attempts
  - Verify authorization checks

**Risk 3: Data Validation**
- **Impact:** Medium
- **Probability:** High
- **Mitigation:**
  - Extensive boundary value testing
  - Negative number validation
  - Special character handling
  - Data type mismatch testing

**Risk 4: API Error Handling**
- **Impact:** Medium
- **Probability:** Medium
- **Mitigation:**
  - Test all error scenarios
  - Verify appropriate status codes
  - Check error message clarity
  - Validate graceful degradation

### Medium Risk Areas
- Mock server reliability
- Test data consistency
- CI/CD pipeline integration
- Documentation completeness

---

## 10. Automation Strategy

### Automation Framework
- **Tool:** Playwright (TypeScript)
- **Why Playwright:**
  - Modern, fast, reliable
  - Built-in API testing capabilities
  - Excellent reporting
  - Easy CI/CD integration

### Automation Coverage
**Automated Flows:**
1. Complete authentication flow (signup → login)
2. Device linking with valid/invalid codes
3. Screen time rule CRUD operations
4. Reports fetching and validation

**Automation Goals:**
- 70% of test cases automated
- All regression scenarios automated
- Daily automated runs via CI/CD
- <5 minute execution time

### Framework Structure
```
automation/
├── tests/
│   ├── auth.api.spec.ts           # Authentication tests
│   ├── devices.api.spec.ts        # Device linking tests
│   ├── rules.api.spec.ts          # Screen time rules tests
│   └── reports.api.spec.ts        # Reports tests
├── helpers/
│   └── api-helper.ts              # Reusable API functions
├── mock-server.js                 # Local mock API server
├── playwright.config.ts           # Test configuration
└── package.json                   # Dependencies
```

---

## 11. Defect Management

### Bug Reporting Process
1. **Discovery:** Bug found during testing
2. **Logging:** Create detailed bug report
3. **Triage:** Assign severity and priority
4. **Assignment:** Developer assigned
5. **Fix:** Developer implements fix
6. **Verification:** QA retests and closes

### Severity Levels
- **Critical (P0):** System crash, data loss, security breach
- **High (P1):** Major functionality broken, no workaround
- **Medium (P2):** Feature not working as expected, workaround exists
- **Low (P3):** Minor issues, cosmetic problems

### Bug Report Template
```markdown
**Title:** [Brief description]
**Severity:** [P0/P1/P2/P3]
**Module:** [Authentication/Devices/Rules/Reports]

**Steps to Reproduce:**
1. Step 1
2. Step 2
3. Step 3

**Expected:** [What should happen]
**Actual:** [What actually happens]
**Impact:** [User/business impact]
**Attachments:** [Screenshots, logs]
```

---

## 12. Tools and Technologies

### Testing Tools
- **Playwright:** API automation and E2E testing
- **Postman:** Manual API testing and collection management
- **Node.js:** Mock server implementation
- **Jest:** Assertion library (built into Playwright)

### Supporting Tools
- **Git/GitHub:** Version control and repository management
- **VS Code:** IDE for test development
- **GitHub Actions:** CI/CD automation
- **Excel/Google Sheets:** Test case management

### Reporting Tools
- **Playwright HTML Reporter:** Test execution reports
- **GitHub Actions:** CI/CD pipeline results
- **Markdown:** Documentation

---

## 13. Communication Plan

### Stakeholders
- **QA Team:** Daily standup updates
- **Development Team:** Bug reports, test results
- **Product Manager:** Weekly status reports
- **Recruiters:** Final submission with complete deliverables

### Status Reporting
- **Daily:** Test execution progress
- **End of Cycle:** Final test summary report
- **Ad-hoc:** Critical bug discoveries

---

## 14. Assumptions and Dependencies

### Assumptions
- Mock API accurately represents production behavior
- Test data is sufficient for all scenarios
- No breaking API changes during test cycle
- Local environment matches staging/production

### Dependencies
- Mock server availability
- Playwright framework stability
- Test data availability
- GitHub repository access

---

## 15. Test Metrics

### Key Metrics to Track
- **Test Coverage:** % of requirements covered
- **Pass Rate:** Tests passed / total tests
- **Defect Density:** Bugs found per module
- **Automation Coverage:** Automated vs manual tests
- **Execution Time:** Time to run full suite

### Success Criteria
- ✅ 100% test case execution
- ✅ >95% pass rate on critical paths
- ✅ All P0/P1 bugs resolved
- ✅ Automation suite running in CI/CD
- ✅ Complete documentation delivered

---

## 16. Lessons Learned and Improvements

### Future Enhancements
- Add performance testing for high-load scenarios
- Implement contract testing for API versioning
- Expand security testing (OWASP Top 10)
- Add visual regression testing for dashboards
- Integrate with test management tool (Jira/TestRail)

### Continuous Improvement
- Regular review of test effectiveness
- Update test cases based on production issues
- Refactor automation for maintainability
- Expand test data coverage

---

## Appendix

### Glossary
- **API:** Application Programming Interface
- **CRUD:** Create, Read, Update, Delete
- **CI/CD:** Continuous Integration/Continuous Deployment
- **P0/P1/P2/P3:** Priority levels (Critical to Low)
- **UAT:** User Acceptance Testing

### References
- OneHaven QA Challenge Assignment Document
- Playwright Documentation: https://playwright.dev
- OWASP API Security Top 10
- Test Case Design Best Practices

---

**Document Status:** Final  
**Last Updated:** November 2025  
**Next Review:** Post-submission feedback
