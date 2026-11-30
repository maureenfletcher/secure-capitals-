async function testPromptRequirements() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("===============================================================");
  console.log("TESTING: ADMIN TOTAL USERS + CHARLOTTE DUKE + NEW SIGNUP FLOW");
  console.log("===============================================================\n");

  // STEP 1: ADMIN LOGIN
  console.log("1. Testing Admin Login with Secure2026!!...");
  const adminLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "Secure2026!!",
    }),
  });
  const adminCookie = adminLoginRes.headers.get("set-cookie") || "";
  const adminLoginData = await adminLoginRes.json();
  console.log("Admin Login Status:", adminLoginRes.status);
  console.log("Admin User:", adminLoginData.user);

  if (adminLoginRes.status !== 200 || !adminLoginData.ok || !adminLoginData.user?.isAdmin) {
    throw new Error("Admin login failed!");
  }
  const adminToken = adminLoginData.sessionToken;
  console.log("✓ Admin logged in successfully with Secure2026!!");

  // STEP 2: CHECK ADMIN STATS (EXPECTED: TOTAL USERS = 1 for Charlotte Duke)
  console.log("\n2. Checking Admin Stats before new signup...");
  const statsRes1 = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Cookie": adminCookie,
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
    },
  });
  const statsData1 = await statsRes1.json();
  console.log("Stats Response:", statsData1.stats);

  if (statsData1.stats?.totalUsers !== 1) {
    throw new Error(`Expected initial totalUsers = 1 (Charlotte Duke), got ${statsData1.stats?.totalUsers}`);
  }
  console.log(`✓ Initial Total Users = ${statsData1.stats.totalUsers} (Charlotte Duke)`);

  // STEP 3: CHECK USER LIST CONTAINS CHARLOTTE DUKE
  console.log("\n3. Checking Admin Users List for Charlotte Duke...");
  const usersRes1 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Cookie": adminCookie,
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
    },
  });
  const usersData1 = await usersRes1.json();
  console.log("Total users returned:", usersData1.users?.length);
  const charlotte = usersData1.users?.find(u => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Charlotte Duke Record:", charlotte);

  if (!charlotte || charlotte.fullName !== "Charlotte Duke") {
    throw new Error("Charlotte Duke not found in Admin User List!");
  }
  console.log("✓ Charlotte Duke found in Admin List! Account #:", charlotte.accountNumber, "Balance:", charlotte.balance);

  // STEP 4: SIGNUP A NEW USER
  console.log("\n4. Registering a new user (Lucas Bennett)...");
  const newEmail = "lucas_bennett_" + Date.now() + "@gmail.com";
  const newName = "Lucas Bennett";
  const newPass = "BennettSecure2026!!";

  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: newName,
      email: newEmail,
      phone: "+1 312 555 9812",
      country: "United States",
      city: "Chicago",
      password: newPass,
    }),
  });

  const signupCookie = signupRes.headers.get("set-cookie") || "";
  const signupData = await signupRes.json();
  console.log("Signup Status:", signupRes.status);
  console.log("Signup User Object:", signupData.user);

  if (signupRes.status !== 201 || !signupData.ok) {
    throw new Error("New user signup failed!");
  }
  const newUserId = signupData.user.id;
  const newUserToken = signupData.sessionToken;
  console.log(`✓ New user created: ${newName} (${newEmail}), Account #: ${signupData.user.accountNumber}, Balance: $${signupData.user.balance}`);

  // STEP 5: VERIFY USER DASHBOARD
  console.log("\n5. Verifying User Dashboard...");
  const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Cookie": signupCookie,
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
    },
  });
  const dashData = await dashRes.json();
  console.log("Dashboard Welcome Name:", dashData.profile?.fullName || dashData.user?.fullName);
  console.log("Dashboard Account #:", dashData.profile?.accountNumber || dashData.user?.accountNumber);
  console.log("Dashboard Balance:", dashData.profileBalance);

  if ((dashData.profile?.fullName || dashData.user?.fullName) !== newName) {
    throw new Error("Dashboard welcome name mismatch!");
  }
  if (dashData.profileBalance !== 0) {
    throw new Error("New user starting balance should be $0.00!");
  }
  console.log("✓ User dashboard displays: Welcome, Lucas Bennett, Account #", dashData.profile?.accountNumber, "and Balance $0.00");

  // STEP 6: VERIFY ADMIN TOTAL USERS INCREASED FROM 1 TO 2
  console.log("\n6. Checking Admin Stats after new signup (Must increase to 2)...");
  const statsRes2 = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Cookie": adminCookie,
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
    },
  });
  const statsData2 = await statsRes2.json();
  console.log("Stats Response after signup:", statsData2.stats);

  if (statsData2.stats?.totalUsers !== 2) {
    throw new Error(`Expected totalUsers = 2 after new signup, got ${statsData2.stats?.totalUsers}`);
  }
  console.log(`✓ Total Users successfully increased from 1 to ${statsData2.stats.totalUsers}!`);

  // STEP 7: VERIFY ADMIN USER LIST CONTAINS BOTH USERS
  console.log("\n7. Checking Admin User List contains both Charlotte Duke & Lucas Bennett...");
  const usersRes2 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Cookie": adminCookie,
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
    },
  });
  const usersData2 = await usersRes2.json();
  console.log("User list count:", usersData2.users?.length);
  const foundCharlotte = usersData2.users?.find(u => u.email === "dukecharlotteofficialmailbox@gmail.com");
  const foundLucas = usersData2.users?.find(u => u.email === newEmail);

  if (!foundCharlotte || !foundLucas) {
    throw new Error("Admin user list does not contain both users!");
  }
  console.log("✓ Both users verified in Admin User List:", [foundCharlotte.fullName, foundLucas.fullName]);

  // STEP 8: ADMIN ADDS $150 BALANCE TO LUCAS BENNETT
  console.log("\n8. Admin adding $150 balance to Lucas Bennett...");
  const addBalRes = await fetch(`${baseUrl}/api/admin/users/${newUserId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": adminCookie,
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
    },
    body: JSON.stringify({
      action: "add_balance",
      amount: 150,
      currency: "USD",
    }),
  });
  const addBalData = await addBalRes.json();
  console.log("Add balance response:", addBalData);

  if (addBalData.newBalance !== 150) {
    throw new Error("New balance should be 150!");
  }
  console.log("✓ Added $150 to user balance");

  // STEP 9: VERIFY LUCAS BENNETT'S DASHBOARD REFLECTS $150
  console.log("\n9. Verifying updated balance on user dashboard...");
  const dashRes2 = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Cookie": signupCookie,
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
    },
  });
  const dashData2 = await dashRes2.json();
  console.log("Updated Dashboard Balance:", dashData2.profileBalance);

  if (dashData2.profileBalance !== 150) {
    throw new Error("Dashboard should show 150!");
  }
  console.log("✓ User dashboard immediately reflects $150.00 balance!");

  // STEP 10: TEST WRONG PASSWORD ON USER & ADMIN LOGIN
  console.log("\n10. Testing wrong password error messages...");
  const wrongUserRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: newEmail, password: "BadPassword123!" }),
  });
  const wrongUserData = await wrongUserRes.json();
  console.log("User wrong password status:", wrongUserRes.status, "Error:", wrongUserData.error);
  if (wrongUserRes.status !== 401 || wrongUserData.error !== "Invalid email or password") {
    throw new Error("Expected 401 with 'Invalid email or password'");
  }

  const wrongAdminRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "securecapitalsinternational@gmail.com", password: "BadAdminPassword!" }),
  });
  const wrongAdminData = await wrongAdminRes.json();
  console.log("Admin wrong password status:", wrongAdminRes.status, "Error:", wrongAdminData.error);
  if (wrongAdminRes.status !== 401 || wrongAdminData.error !== "Invalid email or password") {
    throw new Error("Expected 401 with 'Invalid email or password'");
  }
  console.log("✓ Both login forms correctly reject wrong passwords with 'Invalid email or password'!");

  console.log("\n===============================================================");
  console.log("🎉 ALL TESTS COMPLETED & VERIFIED 100% WORKING!");
  console.log("===============================================================");
}

testPromptRequirements().catch(err => {
  console.error("Test failure:", err);
  process.exit(1);
});
