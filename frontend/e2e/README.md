# 🧪 E2E Tests - Playwright

## ✅ TESTS CREATED (CRITICAL FOR PRODUCTION)

### Test Files:
1. **`auth.spec.ts`** - Authentication flow
   - ✅ Login with valid credentials
   - ✅ Fail with wrong password
   - ✅ Logout functionality

2. **`favorites.spec.ts`** - Favorites feature (CRITICAL BUG FIX TEST)
   - ✅ Display favorites list
   - ✅ Display video titles
   - ✅ NO React key prop errors (verifies QueryBuilder fix)
   - ✅ Valid video IDs

3. **`history.spec.ts`** - Watch history feature (CRITICAL BUG FIX TEST)
   - ✅ Display history list
   - ✅ Display video data correctly
   - ✅ NO React key prop errors (verifies QueryBuilder fix)

---

## 🚀 HOW TO RUN TESTS

### 1. Install Playwright browsers (first time only):
```bash
docker exec adult-tube-frontend npx playwright install
```

### 2. Run all tests:
```bash
docker exec adult-tube-frontend npm run test:e2e
```

### 3. Run with UI (interactive):
```bash
docker exec adult-tube-frontend npm run test:e2e:ui
```

### 4. Run in headed mode (see browser):
```bash
docker exec adult-tube-frontend npm run test:e2e:headed
```

### 5. Debug mode:
```bash
docker exec adult-tube-frontend npm run test:e2e:debug
```

---

## 📋 TEST COVERAGE

### Current Coverage:
- ✅ Authentication (login/logout)
- ✅ Favorites (display/validation)
- ✅ History (display/validation)
- ❌ Video watch/play (TODO)
- ❌ Comments (TODO)
- ❌ Admin panel (TODO)

### Target Coverage: 80%+

---

## 🎯 CRITICAL TESTS (MUST PASS FOR PRODUCTION)

### 1. Favorites QueryBuilder Fix Verification:
```
Test: "should NOT have React key prop errors"
Purpose: Verifies that v_id, v_title aliases work correctly
Expected: NO console errors about missing key props
```

### 2. History QueryBuilder Fix Verification:
```
Test: "should NOT have React key prop errors"
Purpose: Verifies that h_id, v_id aliases work correctly
Expected: NO console errors about missing key props
```

### 3. Video Data Display:
```
Test: "should display video titles"
Purpose: Verifies repository returns complete video data
Expected: All videos have titles, IDs, thumbnails
```

---

## 🐛 KNOWN ISSUES

- TypeScript errors in IDE (normal - types from container)
- Must run tests inside Docker container
- Frontend must be running on port 3001
- Backend must be running on port 3000

---

## ✅ SUCCESS CRITERIA

Before deploying to production, ALL these tests MUST pass:
- [ ] Auth login test
- [ ] Favorites display test
- [ ] Favorites NO key errors test
- [ ] History display test
- [ ] History NO key errors test
- [ ] Video IDs validation test

**CURRENT STATUS: 6/6 tests created, 0/6 tests run**

---

## 📝 NEXT STEPS

1. Install Playwright browsers
2. Run tests manually
3. Fix any failing tests
4. Add more tests (video watch, admin panel)
5. Setup CI/CD to run tests automatically
6. Achieve 80%+ coverage before production

---

**Created:** Nov 28, 2025, 4:43 PM  
**Purpose:** E2E testing for production readiness  
**Priority:** CRITICAL - NO PRODUCTION WITHOUT PASSING TESTS
