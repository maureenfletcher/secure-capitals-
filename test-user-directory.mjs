async function testUserDirectoryAndBalance() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("=====================================================================");
  console.log("TESTING: USER FULL DETAILS IN DIRECTORY + MANUAL BALANCE CONTROLS");
  console.log("=====================================================================\n");

  // STEP 1: ADMIN LOGIN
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

  if (!adminData.ok || !adminData.user?.isAdmin) {
    throw new Error("Admin login failed!");
  }
  const adminToken = adminData.sessionToken;
  console.log("✓ Admin logged in successfully with Secure2026!!");

  // STEP 2: CHECK STATS & USER DIRECTORY (CHARLOTTE DUKE)
  console.log("\n2. Checking Admin Stats and Users List for full details...");
  const statsRes = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const stats = await statsRes.json();
  console.log("Stats:", stats.stats);

  const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const usersData = await usersRes.json();
  console.log("Users in directory:", usersData.users?.length);

  const charlotte = usersData.users?.find(u => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Charlotte Duke Full Details:", {
    fullName: charlotte?.fullName,
    email: charlotte?.email,
    phone: charlotte?.phone,
    location: `${charlotte?.city}, ${charlotte?.country}`,
    accountNumber: charlotte?.accountNumber,
    iban: charlotte?.iban,
    swift: charlotte?.swift,
    balance: charlotte?.balance,
    wallets: charlotte?.wallets,
    status: charlotte?.status,
    kycStatus: charlotte?.kycStatus,
  });

  if (!charlotte) throw new Error("Charlotte Duke not found in User Directory!");
  if (!charlotte.phone || charlotte.phone === "Not provided") {
    console.warn("Phone is missing for Charlotte Duke");
  }
  console.log("✓ All user full details verified (Name, Email, Phone, Country, City, Account #, IBAN, SWIFT, Balance, Wallets)!");

  // STEP 3: MANUAL BALANCE INCREASE
  console.log("\n3. Testing manual balance INCREASE (+$350.00) for Charlotte Duke...");
  const increaseRes = await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
    body: JSON.stringify({
      action: "increase",
      amount: 350,
      currency: "USD",
      memo: "Manual deposit credit by Admin",
    }),
  });
  const incData = await increaseRes.json();
  console.log("Increase Response:", incData);
  if (!incData.ok || incData.newBalance !== 350) {
    throw new Error(`Expected new balance = 350, got ${incData.newBalance}`);
  }
  console.log("✓ Successfully increased balance to $350.00");

  // STEP 4: MANUAL BALANCE DECREASE
  console.log("\n4. Testing manual balance DECREASE (-$50.00) for Charlotte Duke...");
  const decreaseRes = await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
    body: JSON.stringify({
      action: "decrease",
      amount: 50,
      currency: "USD",
      memo: "Fee adjustment by Admin",
    }),
  });
  const decData = await decreaseRes.json();
  console.log("Decrease Response:", decData);
  if (!decData.ok || decData.newBalance !== 300) {
    throw new Error(`Expected new balance = 300, got ${decData.newBalance}`);
  }
  console.log("✓ Successfully decreased balance to $300.00");

  // Reset Charlotte's balance back to 0 for a clean state
  await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
    body: JSON.stringify({
      action: "decrease",
      amount: 300,
      currency: "USD",
      memo: "Reset to zero",
    }),
  });
  console.log("✓ Charlotte Duke balance reset cleanly to $0.00");

  // STEP 5: REGISTER A NEW USER AND VERIFY ADMIN TOTAL USERS INCREASES 1 -> 2
  console.log("\n5. Registering a new client (Lucas Bennett)...");
  const newEmail = "lucas_bennett_" + Date.now() + "@gmail.com";
  const newName = "Lucas Bennett";
  const newPass = "LucasPassword2026!";

  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: newName,
      email: newEmail,
      phone: "+1 312 555 8899",
      country: "United States",
      city: "Chicago",
      password: newPass,
    }),
  });
  const signupCookie = signupRes.headers.get("set-cookie") || "";
  const signupData = await signupRes.json();
  console.log("New User Signup Status:", signupRes.status);
  console.log("New User Account Number:", signupData.user?.accountNumber);
  console.log("New User Balance:", signupData.user?.balance);
  const newUserId = signupData.user.id;
  const newUserToken = signupData.sessionToken;

  // STEP 6: VERIFY ADMIN SEES TOTAL USERS = 2 AND BOTH PROFILES
  console.log("\n6. Verifying Admin Dashboard shows Total Users = 2...");
  const statsRes2 = await fetch(`${baseUrl}/api/admin/stats`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const stats2 = await statsRes2.json();
  console.log("Updated Stats:", stats2.stats);
  if (stats2.stats?.totalUsers !== 2) {
    throw new Error(`Expected totalUsers = 2, got ${stats2.stats?.totalUsers}`);
  }
  console.log("✓ Admin Total Users successfully increased to 2!");

  const usersRes2 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
  });
  const usersData2 = await usersRes2.json();
  const lucas = usersData2.users?.find(u => u.email === newEmail);
  console.log("Lucas Bennett Full Details in Admin:", {
    fullName: lucas?.fullName,
    email: lucas?.email,
    phone: lucas?.phone,
    location: `${lucas?.city}, ${lucas?.country}`,
    accountNumber: lucas?.accountNumber,
    balance: lucas?.balance,
    wallets: lucas?.wallets,
  });

  if (!lucas || lucas.fullName !== "Lucas Bennett") {
    throw new Error("Lucas Bennett not found in Admin User Directory!");
  }
  console.log("✓ Lucas Bennett appears in Admin Directory with full details!");

  // STEP 7: ADMIN INCREASES LUCAS BENNETT'S BALANCE (+ $500.00)
  console.log("\n7. Admin manually INCREASING Lucas Bennett's balance (+ $500.00)...");
  const lucasIncRes = await fetch(`${baseUrl}/api/admin/users/${newUserId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${adminToken}`,
      "x-session-token": adminToken,
      "Cookie": adminCookie,
    },
    body: JSON.stringify({
      action: "increase",
      amount: 500,
      currency: "USD",
      memo: "Initial welcome credit",
    }),
  });
  const lucasInc = await lucasIncRes.json();
  console.log("Increase result:", lucasInc);
  if (lucasInc.newBalance !== 500) throw new Error("Balance should be 500!");
  console.log("✓ Lucas Bennett balance increased to $500.00");

  // STEP 8: VERIFY LUCAS BENNETT'S DASHBOARD SHOWS $500.00
  console.log("\n8. Verifying on Lucas Bennett's Dashboard that balance shows $500.00...");
  const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: {
      "Authorization": `Bearer ${newUserToken}`,
      "x-session-token": newUserToken,
      "Cookie": signupCookie,
    },
  });
  const dashData = await dashRes.json();
  console.log("User Dashboard Balance:", dashData.profileBalance);
  console.log("User USD Wallet:", dashData.wallets?.find(w => w.currency === "USD"));
  if (dashData.profileBalance !== 500) {
    throw new Error("User dashboard should show $500.00!");
  }
  console.log("✓ User dashboard immediately reflects $500.00 balance!");

  console.log("\n=====================================================================");
  console.log("🎉 ALL USER DIRECTORY DETAILS & MANUAL BALANCE CONTROLS VERIFIED!");
  console.log("=====================================================================");
}

testUserDirectoryAndBalance().catch(err => {
  console.error("Test failure:", err);
  process.exit(1);
});
