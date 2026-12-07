// Concurrency test: many people try to buy the same stock at the same time.
const BASE = "http://localhost:3000";

// Settings
const STORE_ID = 1;
const PRODUCT_ID = 9;
const STOCK = 5; // how many items are in stock
const TRIES = 20; // how many orders at the same time

const ADMIN = {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
};
if (!ADMIN.email || !ADMIN.password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD, then run again.");
  process.exit(1);
}
const BUYER = {
  email: "buyer000@example.com",
  password: "buyer000",
  name: "Buyer",
};

// ★ BLANK TO FILL: copy the order body from your orders.ts
// It must order exactly 1 piece of PRODUCT_ID from STORE_ID.
const orderBody = {
  storeId: STORE_ID,
  items: [{ productId: PRODUCT_ID, quantity: 1 }],
};

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function login(user) {
  const r = await call("POST", "/auth/login", {
    email: user.email,
    password: user.password,
  });
  if (r.status !== 200)
    throw new Error(
      `login failed for ${user.email}: ${JSON.stringify(r.data)}`,
    );
  return r.data.token;
}

// 1) Get tokens (buyer is created if it does not exist; 409 means it already exists)
const adminToken = await login(ADMIN);
await call("POST", "/auth/register", BUYER);
const buyerToken = await login(BUYER);

// 2) Set stock to exactly STOCK
const setStock = await call(
  "PUT",
  "/admin/inventory",
  { storeId: STORE_ID, productId: PRODUCT_ID, quantity: STOCK },
  adminToken,
);
console.log("stock set:", setStock.data);

// 3) Fire all orders at the same time
console.log(`sending ${TRIES} orders at once...`);
const results = await Promise.all(
  Array.from({ length: TRIES }, () =>
    call("POST", "/orders", orderBody, buyerToken),
  ),
);

// 4) Count results by status code
const count = {};
for (const r of results) count[r.status] = (count[r.status] ?? 0) + 1;
console.log("status counts:", count);

const ok = count[201] ?? 0;
console.log(
  ok === STOCK
    ? `PASS: exactly ${STOCK} orders succeeded`
    : `FAIL: expected ${STOCK}, got ${ok}`,
);

// Show one failure message so we can see why they were rejected
const firstFail = results.find((r) => r.status !== 201);
if (firstFail)
  console.log("example rejection:", firstFail.status, firstFail.data);
