import assert from "node:assert/strict";

const origin = new URL(process.argv[2] || "https://easycare2.vercel.app");
if (origin.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(origin.hostname)) {
  throw new Error("Use HTTPS for remote checks.");
}

async function check(path, status, verify) {
  const response = await fetch(new URL(path, origin), {
    headers: { Accept: "application/json" }, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, status, path + " returned " + response.status);
  assert.match(response.headers.get("content-type") ?? "", /^application\/json/i, path + " must return JSON");
  const body = await response.json();
  if (verify) verify(body, response);
  console.log("PASS", path, status);
}

await check("/api/v1/health", 200, (body) => assert.equal(body.data?.status, "ready"));
await check("/api/v1/auth/csrf-token", 200, (body, response) => {
  assert.ok(typeof body.data?.csrf_token === "string" && body.data.csrf_token.length > 0);
  assert.ok(response.headers.has("set-cookie"), "Missing session cookie");
  assert.match(response.headers.get("cache-control") ?? "", /no-store/i);
});
for (const path of ["auth/me", "patients", "attendance/mine", "notifications", "stock/catalog/drugs", "billing/catalog/services"]) {
  await check("/api/v1/" + path, 401);
}
