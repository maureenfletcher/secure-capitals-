async function runVerification() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("=================================================");
  console.log("RUNNING COMPREHENSIVE LOGIN & ADMIN VERIFICATION");
  console.log("=================================================\n");

  // TEST 1: USER SIGNUP
  console.log("--- TEST 1: User Signup ---");
  const testEmail = "test_user_" + Date.now() + "@securecapitals.com";
  const testName = "Jonathan Reynolds";
  const testPass = "ReynoldsPassword2026!";

  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: testName,
      email: testEmail,
      phone: "+1 415 555 2671",
      country: "United States",
      city: "San Francisco",
      password: testPass,
    }),
  });

  const signupCookie = signupRes.headers.get("set-cookie") || "";
  const signupData = await signupRes.json();
  console.log("Signup Status:", signupRes.status);
  console.log("Signup Response:", signupData);

  if (signupRes.status !== 201 || !signupData.ok) {
    throw new Error("Signup failed!");
  }

  const userId = signupData.user.id;
  const userAcct = signupData.user.accountNumber;
  const userToken = signupData.sessionToken;

  console.log("✓ User created: ID =", userId, "Account # =", userAcct, "Balance =", signupData.user.balance);

  // TEST 2: DASHBOARD ACCESS
  console.log("\n--- TEST 2: Dashboard Access on Initial Signup & Refresh ---");
  const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Cookie": signupCookie,
      "Authorization": `Bearer ${userToken}`,
    },
  });
  const dashData = await dashRes.json();
  console.log("Dashboard Status:", dashRes.status);
  console.log("Welcome Name:", dashData.profile?.fullName);
  console.log("Account Number:", dashData.profile?.accountNumber);
  console.log("Balance:", dashData.profileBalance);

  if (dashData.profile?.fullName !== testName) {
    throw new Error("Dashboard full name mismatch!");
  }
  if (dashData.profileBalance !== 0) {
    throw new Error("Initial balance should be 0!");
  }
  console.log("✓ Dashboard shows Welcome,", dashData.profile.fullName, "Account #", dashData.profile.accountNumber, "Balance $", dashData.profileBalance);

  // TEST 3: USER LOGIN WITH WRONG PASSWORD
  console.log("\n--- TEST 3: User Login with WRONG Password ---");
  const wrongLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      password: "WrongPassword999!",
    }),
  });
  const wrongLoginData = await wrongLoginRes.json();
  console.log("Wrong Password Status:", wrongLoginRes.status);
  console.log("Wrong Password Error Message:", wrongLoginData.error);

  if (wrongLoginRes.status !== 401 || wrongLoginData.error !== "Invalid email or password") {
    throw new Error("Wrong password must return 401 with Invalid email or password!");
  }
  console.log("✓ Wrong password correctly shows red error: Invalid email or password");

  // TEST 4: USER LOGIN WITH CORRECT PASSWORD
  console.log("\n--- TEST 4: User Login with CORRECT Password ---");
  const correctLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: testEmail,
      password: testPass,
    }),
  });
  const correctLoginData = await correctLoginRes.json();
  console.log("Correct Login Status:", correctLoginRes.status);
  console.log("Correct Login Result:", correctLoginData.user);

  if (correctLoginRes.status !== 200 || !correctLoginData.ok) {
    throw new Error("Valid user login failed!");
  }
  console.log("✓ User login succeeded, redirectUrl:", correctLoginData.redirectUrl);

  // TEST 5: ADMIN LOGIN WITH WRONG PASSWORD
  console.log("\n--- TEST 5: Admin Login with WRONG Password ---");
  const adminWrongRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "WrongAdminPass!",
    }),
  });
  const adminWrongData = await adminWrongRes.json();
  console.log("Admin Wrong Password Status:", adminWrongRes.status);
  console.log("Admin Wrong Password Error:", adminWrongData.error);

  if (adminWrongRes.status !== 401 || adminWrongData.error !== "Invalid email or password") {
    throw new Error("Admin wrong password must return 401 with Invalid email or password!");
  }
  console.log("✓ Admin wrong password correctly rejected with red error");

  // TEST 6: ADMIN LOGIN WITH SECURE2026!!
  console.log("\n--- TEST 6: Admin Login with Secure2026!! ---");
  const adminLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "Secure2026!!",
    }),
  });
  const adminLoginCookie = adminLoginRes.headers.get("set-cookie") || "";
  const adminLoginData = await adminLoginRes.json();
  console.log("Admin Login Status:", adminLoginRes.status);
  console.log("Admin Login Data:", adminLoginData);

  if (adminLoginRes.status !== 200 || !adminLoginData.ok || !adminLoginData.user?.isAdmin) {
    throw new Error("Admin login with Secure2026!! failed!");
  }
  console.log("✓ Admin login successful with Secure2026!!");

  const adminToken = adminLoginData.sessionToken;

  // TEST 7: ADMIN STATS & USER LIST
  console.log("\n--- TEST 7: Admin Dashboard Stats & User Search ---");
  const statsRes = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
  });
  const statsData = await statsRes.json();
  console.log("Admin Stats:", statsData.stats);

  const usersRes = await fetch(`${baseUrl}/api/admin/users?q=${encodeURIComponent(testEmail)}`, {
    headers: {
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
  });
  const usersData = await usersRes.json();
  const targetUser = usersData.users?.find((u) => u.id === userId);
  console.log("Found User via Search:", targetUser);

  if (!targetUser) {
    throw new Error("Admin could not find newly created user!");
  }
  console.log("✓ User found in admin user directory");

  // TEST 8: ADMIN OPERATIONS ON USER
  console.log("\n--- TEST 8: Admin Operations (Add/Remove Balance, Block, Deactivate, Suspend) ---");

  // 8a: Add Balance ($100)
  console.log("8a: Adding $100 balance...");
  const addBalRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: "add_balance",
      amount: 100,
      currency: "USD",
    }),
  });
  const addBalData = await addBalRes.json();
  console.log("Add Balance Response:", addBalData);
  if (addBalData.newBalance !== 100) {
    throw new Error("Balance after addition should be 100!");
  }
  console.log("✓ Balance increased to $100");

  // 8b: Remove Balance ($25)
  console.log("8b: Removing $25 balance...");
  const remBalRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: "remove_balance",
      amount: 25,
      currency: "USD",
    }),
  });
  const remBalData = await remBalRes.json();
  console.log("Remove Balance Response:", remBalData);
  if (remBalData.newBalance !== 75) {
    throw new Error("Balance after removal should be 75!");
  }
  console.log("✓ Balance decreased to $75");

  // 8c: Block User
  console.log("8c: Blocking user...");
  const blockRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "block" }),
  });
  const blockData = await blockRes.json();
  console.log("Block Response:", blockData);
  if (blockData.status !== "blocked") throw new Error("Status should be blocked!");
  console.log("✓ User status set to blocked");

  // 8d: Deactivate User Account
  console.log("8d: Deactivating user account...");
  const deactRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "deactivate" }),
  });
  const deactData = await deactRes.json();
  console.log("Deactivate Response:", deactData);
  if (deactData.status !== "deactivated") throw new Error("Status should be deactivated!");
  console.log("✓ User status set to deactivated");

  // 8e: Suspend User Account
  console.log("8e: Suspend user account...");
  const suspRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "suspend" }),
  });
  const suspData = await suspRes.json();
  console.log("Suspend Response:", suspData);
  if (suspData.status !== "suspended") throw new Error("Status should be suspended!");
  console.log("✓ User status set to suspended");

  // 8f: Restore User Account
  console.log("8f: Reactivating user account...");
  const actRes = await fetch(`${baseUrl}/api/admin/users/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminLoginCookie,
      "Authorization": `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "activate" }),
  });
  const actData = await actRes.json();
  console.log("Activate Response:", actData);
  if (actData.status !== "active") throw new Error("Status should be active!");
  console.log("✓ User status restored to active");

  // TEST 9: VERIFY USER DASHBOARD REFLECTS $75 BALANCE
  console.log("\n--- TEST 9: Verify User Dashboard Reflects Updated $75 Balance ---");
  const finalDashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Cookie": signupCookie,
      "Authorization": `Bearer ${userToken}`,
    },
  });
  const finalDashData = await finalDashRes.json();
  console.log("User Final Dashboard Balance:", finalDashData.profileBalance);
  console.log("User USD Wallet Balance:", finalDashData.wallets?.find((w) => w.currency === "USD")?.balance);

  if (finalDashData.profileBalance !== 75) {
    throw new Error("Dashboard balance should be exactly 75!");
  }
  console.log("✓ User dashboard reflects exact updated balance of $75.00");

  console.log("\n=================================================");
  console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! EVERYTHING FUNCTIONAL!");
  console.log("=================================================");
}

runVerification().catch((err) => {
  console.error("Test failure:", err);
  process.exit(1);
});
