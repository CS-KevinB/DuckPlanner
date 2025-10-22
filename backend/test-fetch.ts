import fetch from "node-fetch";

async function testFetch() {
  try {
    const res = await fetch("http://localhost:5000/api/auth/get-session", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // TypeScript requires explicit type assertion
      credentials: "include" as RequestCredentials,
    });

    console.log("Status:", res.status);
    const body = await res.text();
    console.log("Body:", body);
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

testFetch();
