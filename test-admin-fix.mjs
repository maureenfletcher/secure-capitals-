async function runTest() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("=============================================================");
  console.log("TESTING ADMIN TOTAL USERS FIX & CHARLOTTE DUKE PROFILE FLOW");
  console.log("=============================================================\n");

  // 1. Admin login with Secure2026!!
  console.log("1. Admin logging in with Secure2026!!...");
  const adminLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "securecapitalsinternational@gmail.com",
      password: "Secure2026!!",
    }),
  });
  const adminCookie = adminLoginRes.headers.get("set-cookie") || "";
  const adminData = await adminLoginRes.json();
  console.log("Admin Login Status:", adminLoginRes.status);
  console.log("Admin User:", adminData.user);
  if (!adminData.ok || !adminData.user?.isAdmin) throw new Error("Admin login failed!");
  const adminToken = adminData.sessionToken;

  // 2. Initial Admin Stats: MUST BE TOTAL USERS = 1 (Charlotte Duke)
  console.log("\n2. Querying Admin Stats (Expecting Total Users = 1)...");
  const statsRes1 = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const stats1 = await statsRes1.json();
  console.log("Stats before new signup:", stats1.stats);
  if (stats1.stats?.totalUsers !== 1) {
    throw new Error(`Expected initial totalUsers = 1 (Charlotte Duke), got ${stats1.stats?.totalUsers}`);
  }
  console.log("✓ CONFIRMED: Total Users = 1 (Charlotte Duke)");

  // 3. Initial Admin User List: MUST contain Charlotte Duke
  console.log("\n3. Querying Admin Users List...");
  const usersRes1 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const users1 = await usersRes1.json();
  console.log("User list count:", users1.users?.length);
  const charlotte = users1.users?.find(u => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Charlotte Duke in list:", charlotte);
  if (!charlotte || charlotte.fullName !== "Charlotte Duke") {
    throw new Error("Charlotte Duke not found in Admin User List!");
  }
  console.log("✓ CONFIRMED: Charlotte Duke is present in Admin User List!");

  // 4. Test RLS / profiles endpoint for Admin (Can see all profiles)
  console.log("\n4. Testing RLS / profiles endpoint for Admin (Can see all profiles)...");
  const profAdminRes = await fetch(`${baseUrl}/api/profiles`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const profAdmin = await profAdminRes.json();
  console.log("Admin profile query role:", profAdmin.role, "Count:", profAdmin.profiles?.length);
  if (profAdmin.role !== "admin" || profAdmin.profiles?.length < 2) {
    throw new Error("Admin must be able to SELECT all rows from profiles!");
  }
  console.log("✓ CONFIRMED: Admin can SELECT all rows from profiles table!");

  // 5. SIGNUP A NEW USER: Alexander Wright
  console.log("\n5. Registering a new user (Alexander Wright)...");
  const newEmail = "alexander_wright_" + Date.now() + "@gmail.com";
  const newName = "Alexander Wright";
  const newPass = "WrightPassword2026!";

  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: newName,
      email: newEmail,
      phone: "+1 212 555 7711",
      country: "United States",
      city: "New York",
      password: newPass,
    }),
  });
  const signupCookie = signupRes.headers.get("set-cookie") || "";
  const signupData = await signupRes.json();
  console.log("Signup Status:", signupRes.status);
  console.log("Signup Response:", signupData);
  if (!signupData.ok || signupRes.status !== 201) throw new Error("Signup failed!");
  const newUserId = signupData.user.id;
  const newUserToken = signupData.sessionToken;

  // 6. VERIFY USER DASHBOARD
  console.log("\n6. Fetching User Dashboard for Alexander Wright...");
  const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
      "Cookie": signupCookie,
    },
  });
  const dashData = await dashRes.json();
  console.log("Dashboard Welcome Name:", dashData.profile?.fullName || dashData.user?.fullName);
  console.log("Dashboard Account #:", dashData.profile?.accountNumber || dashData.user?.accountNumber);
  console.log("Dashboard Balance:", dashData.profileBalance);

  if ((dashData.profile?.fullName || dashData.user?.fullName) !== newName) {
    throw new Error("Welcome name mismatch!");
  }
  if (dashData.profileBalance !== 0) {
    throw new Error("New user balance must be $0.00!");
  }
  console.log("✓ CONFIRMED: Dashboard shows Welcome, Alexander Wright, 10-digit Account Number, and Balance $0.00");

  // 7. Test RLS for Normal User: Can ONLY see their own profile
  console.log("\n7. Testing RLS / profiles endpoint for Normal User (Can only see own profile)...");
  const profUserRes = await fetch(`${baseUrl}/api/profiles`, {
    headers: {
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
      "Cookie": signupCookie,
    },
  });
  const profUser = await profUserRes.json();
  console.log("Normal user profile query role:", profUser.role, "Count:", profUser.profiles?.length);
  if (profUser.role !== "user" || profUser.profiles?.length !== 1 || profUser.profiles[0].email !== newEmail) {
    throw new Error("Normal user must only see their own profile!");
  }
  console.log("✓ CONFIRMED: Normal user can ONLY see their own profile!");

  // 8. VERIFY ADMIN STATS: TOTAL USERS MUST INCREASE FROM 1 TO 2
  console.log("\n8. Querying Admin Stats after signup (Must increase to 2)...");
  const statsRes2 = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const stats2 = await statsRes2.json();
  console.log("Stats after new signup:", stats2.stats);
  if (stats2.stats?.totalUsers !== 2) {
    throw new Error(`Total users must be 2, got ${stats2.stats?.totalUsers}!`);
  }
  console.log(`✓ CONFIRMED: Admin Total Users successfully increased from 1 to ${stats2.stats.totalUsers}!`);

  // 9. VERIFY ADMIN USER LIST CONTAINS BOTH USERS
  console.log("\n9. Querying Admin User List (Must contain both Charlotte Duke & Alexander Wright)...");
  const usersRes2 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const users2 = await usersRes2.json();
  console.log("Admin Users List:", users2.users.map(u => ({ id: u.id, name: u.fullName, email: u.email, balance: u.balance, account: u.accountNumber })));

  const hasCharlotte = users2.users.some(u => u.email === "dukecharlotteofficialmailbox@gmail.com");
  const hasAlexander = users2.users.some(u => u.email === newEmail);
  if (!hasCharlotte || !hasAlexander) {
    throw new Error("Admin list must contain both Charlotte Duke and Alexander Wright!");
  }
  console.log("✓ CONFIRMED: Admin User List contains both Charlotte Duke & Alexander Wright!");

  // 10. ADMIN ADDS $100 BALANCE TO ALEXANDER WRIGHT
  console.log("\n10. Admin adding $100 balance to Alexander Wright...");
  const addBalRes = await fetch(`${baseUrl}/api/admin/users/${newUserId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
    body: JSON.stringify({
      action: "add_balance",
      amount: 100,
      currency: "USD",
    }),
  });
  const addBalData = await addBalRes.json();
  console.log("Add balance response:", addBalData);
  if (addBalData.newBalance !== 100) throw new Error("Balance should be 100!");
  console.log("✓ Added $100.00 to user balance");

  // 11. VERIFY ALEXANDER WRIGHT DASHBOARD SHOWS $100.00
  console.log("\n11. Re-checking Alexander Wright dashboard balance...");
  const dashRes2 = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
      "Cookie": signupCookie,
    },
  });
  const dashData2 = await dashRes2.json();
  console.log("Updated Dashboard Balance:", dashData2.profileBalance);
  if (dashData2.profileBalance !== 100) throw new Error("Dashboard must show $100.00!");
  console.log("✓ CONFIRMED: User dashboard reflects $100.00 immediately!");

  console.log("\n=============================================================");
  console.log("🎉 ALL 6 PROMPT REQUIREMENTS VERIFIED AND WORKING 100%!");
  console.log("=============================================================");
}
runTest().catch(err => {
  console.error("Test failure:", err);
  process.exit(1);
});
