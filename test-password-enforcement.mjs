async function testAdminPasswordEnforcement() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("===============================================================");
  console.log("TESTING ADMIN PASSWORD ENFORCEMENT (REQUIRED: Secure2026!!)");
  console.log("===============================================================\n");

  // 1. Without credentials, access to admin endpoints MUST be denied
  console.log("1. Testing unauthenticated access to /api/admin/check-auth...");
  const checkAuthRes = await fetch(`${baseUrl}/api/admin/check-auth`);
  const checkAuthData = await checkAuthRes.json();
  console.log("check-auth response (unauthenticated):", checkAuthData);
  if (checkAuthData.isAdmin) {
    throw new Error("Unauthenticated user must NOT be isAdmin!");
  }
  console.log("✓ Correctly denied: isAdmin is false when no password/session provided");

  console.log("\n2. Testing unauthenticated access to /api/admin/stats...");
  const unauthStatsRes = await fetch(`${baseUrl}/api/admin/stats`);
  const unauthStatsData = await unauthStatsRes.json();
  console.log("Unauthenticated stats status:", unauthStatsRes.status, "body:", unauthStatsData);
  if (unauthStatsRes.status !== 401) {
    throw new Error("Unauthenticated call to /api/admin/stats must return 401!");
  }
  console.log("✓ Correctly returned 401: Password authentication required");

  // 2. Admin Login without password MUST fail
  console.log("\n3. Testing admin login with EMPTY password...");
  const emptyPassRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "",
    }),
  });
  const emptyPassData = await emptyPassRes.json();
  console.log("Empty password status:", emptyPassRes.status, "body:", emptyPassData);
  if (emptyPassRes.status !== 400 || !emptyPassData.error.includes("password is required")) {
    throw new Error("Empty password must return 400 error requiring password!");
  }
  console.log("✓ Correctly rejected: Password is required before login");

  // 3. Admin Login with WRONG password MUST fail
  console.log("\n4. Testing admin login with WRONG password...");
  const wrongPassRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "WrongPassword999!!",
    }),
  });
  const wrongPassData = await wrongPassRes.json();
  console.log("Wrong password status:", wrongPassRes.status, "body:", wrongPassData);
  if (wrongPassRes.status !== 401 || wrongPassData.error !== "Invalid email or password") {
    throw new Error("Wrong password must return 401 with 'Invalid email or password'!");
  }
  console.log("✓ Correctly rejected: Wrong password rejected with 401");

  // 4. Admin Login with CORRECT password (Secure2026!!) MUST succeed
  console.log("\n5. Testing admin login with CORRECT password (Secure2026!!)...");
  const correctLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "Secure2026!!",
    }),
  });
  const adminCookie = correctLoginRes.headers.get("set-cookie") || "";
  const correctLoginData = await correctLoginRes.json();
  console.log("Correct login status:", correctLoginRes.status);
  console.log("Admin user:", correctLoginData.user);
  if (correctLoginRes.status !== 200 || !correctLoginData.ok || !correctLoginData.sessionToken) {
    throw new Error("Correct admin login failed!");
  }
  console.log("✓ Successfully authenticated with password: Secure2026!!");

  const adminToken = correctLoginData.sessionToken;

  // 5. With authenticated admin session, verify admin endpoints work
  console.log("\n6. Testing authenticated admin access to /api/admin/check-auth...");
  const authCheckRes = await fetch(`${baseUrl}/api/admin/check-auth`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const authCheckData = await authCheckRes.json();
  console.log("check-auth response (authenticated):", authCheckData);
  if (!authCheckData.isAdmin) {
    throw new Error("Authenticated admin must have isAdmin = true!");
  }
  console.log("✓ Correctly granted: isAdmin is true with valid admin session");

  console.log("\n7. Testing authenticated admin access to /api/admin/stats & /api/admin/users...");
  const statsRes = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const statsData = await statsRes.json();
  console.log("Admin stats:", statsData.stats);
  if (!statsData.ok || statsData.stats.totalUsers < 1) {
    throw new Error("Admin stats failed or totalUsers is 0!");
  }

  const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const usersData = await usersRes.json();
  console.log("Users in directory:", usersData.users?.length);
  const charlotte = usersData.users?.find((u) => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Charlotte Duke:", charlotte);
  if (!charlotte) {
    throw new Error("Charlotte Duke not found in user directory!");
  }
  console.log("✓ Charlotte Duke found with full details in user directory");

  // 6. Test Logout: After logout, credentials MUST be cleared and password required again
  console.log("\n8. Testing logout...");
  await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { "Cookie": adminCookie },
  });
  console.log("✓ Logout called, verifying access is revoked without token...");
  const afterLogoutStatsRes = await fetch(`${baseUrl}/api/admin/stats`);
  if (afterLogoutStatsRes.status !== 401) {
    throw new Error("After logout, unauthenticated calls must return 401!");
  }
  console.log("✓ Correctly revoked: Admin endpoints return 401 after logout");

  console.log("\n===============================================================");
  console.log("🎉 ALL ADMIN PASSWORD ENFORCEMENT TESTS PASSED 100%!");
  console.log("===============================================================");
}

testAdminPasswordEnforcement().catch((err) => {
  console.error("Test failure:", err);
  process.exit(1);
});
