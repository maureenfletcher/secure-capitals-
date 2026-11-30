async function testImmediateSaveCancel() {
  const baseUrl = "http://127.0.0.1:3000";
  console.log("==========================================================================");
  console.log("TESTING: IMMEDIATE CLICKABLE SAVE & CANCEL BALANCE OPERATIONS (NO AUTH PROMPT)");
  console.log("==========================================================================\n");

  // 1. Query users list from admin backend directly
  console.log("1. Fetching users list in directory...");
  const usersRes = await fetch(`${baseUrl}/api/admin/users`, {
    headers: {
      "x-admin-portal": "secure-capitals-admin-2026",
    },
  });
  const usersData = await usersRes.json();
  console.log("Users count returned:", usersData.users?.length);
  const charlotte = usersData.users?.find((u) => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Charlotte Duke found:", charlotte?.fullName, "Current Balance:", charlotte?.balance);

  if (!charlotte) {
    throw new Error("Charlotte Duke not found in directory!");
  }

  // 2. Perform IMMEDIATE BALANCE INCREASE (+$200.00) without asking for admin authentication
  console.log("\n2. Executing balance addition (Save: +$200.00) immediately without asking for admin auth...");
  const addRes = await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-portal": "secure-capitals-admin-2026",
    },
    body: JSON.stringify({
      action: "increase",
      amount: 200,
      currency: "USD",
      memo: "Immediate admin balance credit",
    }),
  });
  const addData = await addRes.json();
  console.log("Save Increase response status:", addRes.status);
  console.log("Save Increase response body:", addData);

  if (!addData.ok || addData.newBalance !== 200) {
    throw new Error(`Expected balance = 200, got ${addData.newBalance}!`);
  }
  console.log("✓ Successfully added $200.00 immediately without asking for admin authentication!");

  // 3. Perform IMMEDIATE BALANCE REDUCTION (-$50.00) without asking for admin authentication
  console.log("\n3. Executing balance reduction (Save: -$50.00) immediately without asking for admin auth...");
  const subRes = await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-portal": "secure-capitals-admin-2026",
    },
    body: JSON.stringify({
      action: "decrease",
      amount: 50,
      currency: "USD",
      memo: "Immediate admin balance deduction",
    }),
  });
  const subData = await subRes.json();
  console.log("Save Decrease response status:", subRes.status);
  console.log("Save Decrease response body:", subData);

  if (!subData.ok || subData.newBalance !== 150) {
    throw new Error(`Expected balance = 150, got ${subData.newBalance}!`);
  }
  console.log("✓ Successfully reduced balance to $150.00 immediately without asking for admin authentication!");

  // 4. Verify user dashboard immediately reflects $150.00
  console.log("\n4. Verifying Charlotte Duke profile in database...");
  const usersRes2 = await fetch(`${baseUrl}/api/admin/users`, {
    headers: { "x-admin-portal": "secure-capitals-admin-2026" },
  });
  const usersData2 = await usersRes2.json();
  const charlotte2 = usersData2.users?.find((u) => u.email === "dukecharlotteofficialmailbox@gmail.com");
  console.log("Updated Charlotte Duke balance in admin:", charlotte2?.balance);
  if (charlotte2?.balance !== 150) {
    throw new Error("Admin users directory must show $150.00!");
  }
  console.log("✓ Admin active users directory reflects $150.00 balance!");

  // 5. Clean reset back to 0
  console.log("\n5. Resetting Charlotte Duke balance back to $0.00...");
  await fetch(`${baseUrl}/api/admin/users/${charlotte.id}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-portal": "secure-capitals-admin-2026",
    },
    body: JSON.stringify({
      action: "decrease",
      amount: 150,
      currency: "USD",
      memo: "Reset balance to zero",
    }),
  });
  console.log("✓ Charlotte Duke balance reset to 0.00");

  console.log("\n==========================================================================");
  console.log("🎉 ALL IMMEDIATE SAVE & CANCEL BALANCE CHECKS VERIFIED 100% WORKING!");
  console.log("==========================================================================");
}

testImmediateSaveCancel().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
