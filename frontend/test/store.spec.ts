import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

const user = { id: "11111111-1111-4111-8111-111111111111", name: "Customer", email: "customer@example.com", role: "user" };
const product = { id: "22222222-2222-4222-8222-222222222222", name: "Everyday chair", description: "A comfortable everyday chair", category: "Living", price: 25, stock: 5, imageUrl: null };

async function session(page: Page, role = "user") {
  await page.addInitScript(() => {
    sessionStorage.setItem("accessToken", "test-token");
    sessionStorage.setItem("userId", "11111111-1111-4111-8111-111111111111");
  });
  await page.route("**/api/v1/**", async route => {
    const url = new URL(route.request().url());
    const json = url.pathname.includes("/users/") ? { ...user, role }
      : url.pathname.endsWith("/cart") ? { items: [], subtotal: "0.00", totalQuantity: 0 }
      : { products: [product], total: 1, page: 1, totalPages: 1, categories: ["Living"] };
    await route.fulfill({ json });
  });
}

test("admins can checkout, view their order, and open their order history", async ({ page }) => {
  await session(page, "admin");
  const order = {
    id: "44444444-4444-4444-8444-444444444444",
    createdAt: "2026-12-12T10:00:00Z",
    totalAmount: "25.00",
    status: "placed",
    shippingAddress: "12 Main Street, Lahore, Pakistan",
    items: [{ id: "line-1", productId: product.id, name: product.name, imageUrl: null, quantity: 1, unitPrice: "25.00" }],
  };
  let purchased = false;
  await page.route("**/api/v1/cart", route => route.fulfill({ json: {
    id: "cart-1",
    items: purchased ? [] : [{ id: "item-1", product, quantity: 1, lineTotal: "25.00", available: true }],
    totalQuantity: purchased ? 0 : 1,
    subtotal: purchased ? "0.00" : "25.00",
  } }));
  await page.route("**/api/v1/orders/checkout", async route => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({ shippingAddress: order.shippingAddress });
    purchased = true;
    await route.fulfill({ status: 201, json: order });
  });
  await page.route(`**/api/v1/orders/${order.id}`, route => route.fulfill({ json: order }));
  await page.route("**/api/v1/orders?*", route => route.fulfill({ json: {
    orders: [order], total: 1, page: 1, limit: 48, totalPages: 1,
  } }));
  await page.goto("/checkout");
  await page.getByRole("textbox").fill(order.shippingAddress);
  await page.getByRole("button", { name: "Place order", exact: true }).click();
  await expect(page).toHaveURL(`/orders/${order.id}`);
  await expect(page.getByRole("heading", { name: "Your order.", exact: true })).toBeVisible();
  await expect(page.getByText(order.shippingAddress, { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "My orders", exact: true }).click();
  await expect(page).toHaveURL("/orders");
  await expect(page.getByRole("link", { name: "View order", exact: true })).toBeVisible();
});

test("temporary profile failure preserves the session and can be retried", async ({ page }) => {
  await session(page);
  let attempts = 0;
  await page.route("**/api/v1/users/*", async route => {
    attempts++;
    await route.fulfill({ status: attempts === 1 ? 503 : 200, json: attempts === 1 ? { message: "Unavailable" } : user });
  });
  await page.goto("/home");
  await expect(page.getByRole("heading", { name: "A little pause." })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("accessToken"))).toBe("test-token");
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.getByRole("heading", { name: "A little pause." })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "My orders" })).toBeVisible();
  expect(attempts).toBe(2);
});

test("an invalid session clears credentials", async ({ page }) => {
  await session(page);
  await page.route("**/api/v1/users/*", route => route.fulfill({ status: 401, json: { message: "Unauthorized" } }));
  await page.goto("/home");
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => sessionStorage.getItem("accessToken"))).toBeNull();
});

test("orders request pagination and sorting from the backend", async ({ page }) => {
  await session(page);
  const queries: string[] = [];
  await page.route("**/api/v1/orders?*", async route => {
    const url = new URL(route.request().url());
    queries.push(url.search);
    const number = Number(url.searchParams.get("page"));
    await route.fulfill({ json: { orders: [{ id: `order-${number}`, createdAt: "2026-12-12T10:00:00Z", totalAmount: "25.00", status: "placed", shippingAddress: "Test address", items: [] }], total: 49, page: number, limit: 48, totalPages: 2 } });
  });
  await page.goto("/orders");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Page 2 of 2")).toBeVisible();
  await page.getByLabel("Sort orders").selectOption("total-high");
  await expect.poll(() => queries.at(-1)).toContain("page=1&limit=48&sort=total-high");
  await page.getByLabel("Orders per page").selectOption("12");
  await expect.poll(() => queries.at(-1)).toContain("limit=12");
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("admin metadata edits omit stock and explicit stock edits send the expected value", async ({ page }) => {
  await session(page, "admin");
  const updates: Record<string, unknown>[] = [];
  await page.route(`**/api/v1/products/${product.id}`, async route => {
    updates.push(route.request().postDataJSON());
    await route.fulfill({ json: product });
  });
  await page.goto("/admin/products");
  await page.getByRole("button", { name: "Edit Everyday chair" }).click();
  await page.locator('input[name="name"]').fill("Updated chair");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect.poll(() => updates.length).toBe(1);
  expect(updates[0]).not.toHaveProperty("stock");
  expect(updates[0]).not.toHaveProperty("expectedStock");
  await expect(page.getByRole("button", { name: "Save changes", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Edit Everyday chair" }).click();
  await page.locator('input[name="stock"]').fill("8");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect.poll(() => updates.length).toBe(2);
  expect(updates[1]).toMatchObject({ stock: 8, expectedStock: 5 });
});

test("a failed product save discards its unreferenced image upload", async ({ page }) => {
  await session(page, "admin");
  let discarded = false;
  await page.route("**/api/v1/products/images", route => route.fulfill({ status: 201, json: { imageUrl: `${new URL(page.url()).origin}/api/v1/products/images/33333333-3333-4333-8333-333333333333.webp` } }));
  await page.route("**/api/v1/products/**", async route => {
    if (route.request().url().endsWith("/images")) return route.fallback();
    if (route.request().method() === "DELETE") {
      discarded = true;
      await route.fulfill({ json: { message: "Removed" } });
    } else await route.fulfill({ status: 500, json: { message: "Save failed" } });
  });
  await page.goto("/admin/products");
  await page.getByRole("button", { name: "Edit Everyday chair" }).click();
  await page.getByLabel("Upload product image").setInputFiles({ name: "image.png", mimeType: "image/png", buffer: Buffer.from("test-image") });
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect.poll(() => discarded).toBe(true);
  await expect(page.getByRole("button", { name: "Save changes", exact: true })).toBeEnabled();
});

test("admin inventory requests backend pages and resets pagination when searching", async ({ page }) => {
  await session(page, "admin");
  const queries: string[] = [];
  await page.route("**/api/v1/products?*", async route => {
    const url = new URL(route.request().url());
    queries.push(url.search);
    await route.fulfill({ json: { products: [product], total: 25, page: Number(url.searchParams.get("page")), totalPages: 2, categories: ["Living"] } });
  });
  await page.goto("/admin/products");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect.poll(() => queries.at(-1)).toContain("page=2");
  await page.getByLabel("Search inventory").fill("chair");
  await expect.poll(() => queries.at(-1)).toContain("search=chair&page=1&limit=24");
});

test('logout revokes the session before clearing browser credentials', async ({ page }) => {
  await session(page);
  let completeLogout!: () => void;
  const release = new Promise<void>(resolve => { completeLogout = resolve; });
  await page.route('**/api/v1/users/logout', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers().authorization).toBe('Bearer test-token');
    await release;
    await route.fulfill({ json: { message: 'Signed out successfully.' } });
  });
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Sign out', exact: true }).last().click();
  await expect(page.getByRole('button', { name: 'Sign out', exact: true }).first()).toBeDisabled();
  expect(await page.evaluate(() => sessionStorage.getItem('accessToken'))).toBe('test-token');
  completeLogout();
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => sessionStorage.getItem('accessToken'))).toBeNull();
});

test('failed logout preserves the session and offers a retry', async ({ page }) => {
  await session(page);
  await page.route('**/api/v1/users/logout', route => route.fulfill({ status: 503, json: { message: 'Unavailable' } }));
  await page.goto('/profile');
  await page.getByRole('button', { name: 'Sign out', exact: true }).last().click();
  await expect(page.getByText('Could not sign out', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('accessToken'))).toBe('test-token');
  await expect(page.getByRole('button', { name: 'Sign out', exact: true }).last()).toBeEnabled();
});
