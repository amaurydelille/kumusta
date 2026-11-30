import { requireActiveEntitlement } from "./auth.ts";
import { HttpError } from "./http.ts";

const userID = "0cda1b93-0000-4000-8000-000000000001";

interface FakeState {
  entitlements: Record<string, unknown>[];
  quotaAllowed: boolean;
  quotaCalls: number;
  events?: Record<string, unknown>[];
  emailJobs?: Record<string, unknown>[];
}

/** Minimal stand-in for the service-role client used by the entitlement check. */
// deno-lint-ignore no-explicit-any
function fakeAdmin(state: FakeState): any {
  const tables: Record<string, { rows: Record<string, unknown>[]; key: string[] }> = {
    kumusta_entitlements: { rows: state.entitlements, key: ["user_id", "entitlement_id"] },
    kumusta_revenuecat_events: { rows: state.events ??= [], key: ["event_id"] },
    kumusta_email_jobs: { rows: state.emailJobs ??= [], key: ["event_id", "email_type"] },
  };
  return {
    rpc(name: string) {
      if (name !== "kumusta_consume_api_quota") throw new Error(`unexpected rpc ${name}`);
      state.quotaCalls += 1;
      return Promise.resolve({ data: state.quotaAllowed, error: null });
    },
    from(name: string) {
      const table = tables[name];
      if (!table) throw new Error(`unexpected table ${name}`);
      const filters: Record<string, unknown> = {};
      let patch: Record<string, unknown> | null = null;
      const matching = () =>
        table.rows.filter((row) =>
          Object.entries(filters).every(([key, value]) => row[key] === value)
        );
      const query = {
        select() {
          return query;
        },
        eq(column: string, value: unknown) {
          filters[column] = value;
          return query;
        },
        gte() {
          return query;
        },
        limit() {
          return query;
        },
        maybeSingle() {
          return Promise.resolve({ data: matching()[0] ?? null, error: null });
        },
        update(values: Record<string, unknown>) {
          patch = values;
          return query;
        },
        upsert(input: Record<string, unknown> | Record<string, unknown>[]) {
          for (const row of Array.isArray(input) ? input : [input]) {
            const existing = table.rows.find((candidate) =>
              table.key.every((column) => candidate[column] === row[column])
            );
            if (existing) Object.assign(existing, row);
            else table.rows.push({ ...row });
          }
          return Promise.resolve({ error: null });
        },
        then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
          const rows = matching();
          if (patch) { for (const row of rows) Object.assign(row, patch); }
          return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

/** Serves the three RevenueCat v2 collections for one customer. */
function stubRevenueCat(
  handler: (path: string) => { status: number; body: unknown },
): { calls: string[]; restore: () => void } {
  const original = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = ((input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    calls.push(url.pathname);
    const { status, body } = handler(url.pathname);
    return Promise.resolve(
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
    );
  }) as typeof fetch;
  return { calls, restore: () => (globalThis.fetch = original) };
}

const purchasedAtMs = Date.now() - 60_000;

function activeCustomer(path: string): { status: number; body: unknown } {
  const expiresAt = Date.now() + 86_400_000;
  if (path.endsWith("/active_entitlements")) {
    return {
      status: 200,
      body: { items: [{ entitlement_id: "entl1", expires_at: expiresAt }], next_page: null },
    };
  }
  if (path.endsWith("/subscriptions")) {
    return {
      status: 200,
      body: {
        items: [{
          product_id: "kumusta.pro.yearly",
          current_period_ends_at: expiresAt,
          starts_at: purchasedAtMs,
          auto_renewal_status: "will_renew",
          gives_access: true,
          entitlements: { items: [{ id: "entl1", lookup_key: "kumusta_pro" }] },
        }],
        next_page: null,
      },
    };
  }
  return {
    status: 200,
    body: { items: [{ id: "entl1", lookup_key: "kumusta_pro" }], next_page: null },
  };
}

function withRevenueCatSecrets(): () => void {
  Deno.env.set("REVENUECAT_SECRET_API_KEY", "test-secret");
  Deno.env.set("REVENUECAT_PROJECT_ID", "proj_test");
  Deno.env.delete("KUMUSTA_DEVELOPMENT_BYPASS_ENTITLEMENT");
  return () => {
    Deno.env.delete("REVENUECAT_SECRET_API_KEY");
    Deno.env.delete("REVENUECAT_PROJECT_ID");
  };
}

async function rejection(promise: Promise<unknown>): Promise<HttpError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof HttpError) return error;
    throw error;
  }
  throw new Error("expected the entitlement check to reject");
}

function assertEquals(actual: unknown, expected: unknown): void {
  if (actual !== expected) {
    throw new Error(`expected ${String(expected)}, got ${String(actual)}`);
  }
}

Deno.test("A mirrored active entitlement is accepted without calling RevenueCat", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = {
      entitlements: [{
        user_id: userID,
        entitlement_id: "kumusta_pro",
        is_active: true,
        expires_at: new Date(Date.now() + 86_400_000).toISOString(),
        will_renew: true,
      }],
      quotaAllowed: true,
      quotaCalls: 0,
    };
    await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");
    assertEquals(revenueCat.calls.length, 0);
    assertEquals(state.quotaCalls, 0);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A purchase RevenueCat never reported by webhook is recovered and mirrored", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    // The purchase was made under a RevenueCat anonymous ID and later aliased
    // to the account, so no webhook ever wrote this learner's mirror row.
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");

    assertEquals(state.entitlements.length, 1);
    assertEquals(state.entitlements[0].is_active, true);
    assertEquals(state.entitlements[0].product_id, "kumusta.pro.yearly");
    assertEquals(
      revenueCat.calls.every((path) => path.includes(userID) || path.endsWith("/entitlements")),
      true,
    );

    // The next request is served from the mirror.
    const callsAfterRecovery = revenueCat.calls.length;
    await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");
    assertEquals(revenueCat.calls.length, callsAfterRecovery);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A stale expired mirror is refreshed when RevenueCat still grants access", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = {
      entitlements: [{
        user_id: userID,
        entitlement_id: "kumusta_pro",
        is_active: true,
        expires_at: new Date(Date.now() - 86_400_000).toISOString(),
        will_renew: false,
        environment: "production",
      }],
      quotaAllowed: true,
      quotaCalls: 0,
    };
    await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");
    assertEquals(new Date(String(state.entitlements[0].expires_at)).getTime() > Date.now(), true);
    assertEquals(state.entitlements[0].environment, "production");
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A learner RevenueCat does not know stays locked out", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(() => ({ status: 404, body: { type: "not_found" } }));
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    const error = await rejection(
      requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro"),
    );
    assertEquals(error.status, 403);
    assertEquals(error.code, "premium_required");
    assertEquals(state.entitlements.length, 0);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A customer without an active entitlement stays locked out", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(() => ({ status: 200, body: { items: [], next_page: null } }));
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    const error = await rejection(
      requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro"),
    );
    assertEquals(error.status, 403);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("The live check is throttled and never calls RevenueCat past its quota", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: false, quotaCalls: 0 };
    const error = await rejection(
      requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro"),
    );
    assertEquals(error.status, 403);
    assertEquals(state.quotaCalls, 1);
    assertEquals(revenueCat.calls.length, 0);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A RevenueCat outage is reported as retryable, not as a missing subscription", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(() => ({ status: 500, body: {} }));
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    const error = await rejection(
      requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro"),
    );
    assertEquals(error.status, 503);
    assertEquals(error.code, "entitlement_unavailable");
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("Without RevenueCat secrets the check keeps its original closed behaviour", async () => {
  Deno.env.delete("REVENUECAT_SECRET_API_KEY");
  Deno.env.delete("REVENUECAT_PROJECT_ID");
  Deno.env.delete("KUMUSTA_DEVELOPMENT_BYPASS_ENTITLEMENT");
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    const error = await rejection(
      requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro"),
    );
    assertEquals(error.status, 403);
    assertEquals(revenueCat.calls.length, 0);
  } finally {
    revenueCat.restore();
  }
});

function unmappedPurchase(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    event_id: "EVENT-ANON-1",
    event_type: "INITIAL_PURCHASE",
    environment: "PRODUCTION",
    processing_error: "unmapped_customer_identity",
    payload: { product_id: "kumusta.pro.yearly", purchased_at_ms: purchasedAtMs },
    ...overrides,
  };
}

Deno.test("Recovering an anonymous purchase queues the welcome email it never got", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = {
      entitlements: [],
      quotaAllowed: true,
      quotaCalls: 0,
      events: [unmappedPurchase()],
    };
    await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");

    assertEquals(state.emailJobs?.length, 1);
    assertEquals(state.emailJobs?.[0].event_id, "EVENT-ANON-1");
    assertEquals(state.emailJobs?.[0].user_id, userID);
    assertEquals(state.emailJobs?.[0].email_type, "subscription_welcome");
    assertEquals(state.events?.[0].processing_error, null);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("An unrelated or ambiguous unmapped purchase is never claimed", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    for (
      const events of [
        [unmappedPurchase({
          payload: { product_id: "kumusta.pro.weekly", purchased_at_ms: purchasedAtMs },
        })],
        [unmappedPurchase({
          payload: { product_id: "kumusta.pro.yearly", purchased_at_ms: purchasedAtMs - 3_600_000 },
        })],
        [unmappedPurchase(), unmappedPurchase({ event_id: "EVENT-ANON-2" })],
      ]
    ) {
      const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0, events };
      await requireActiveEntitlement(fakeAdmin(state), userID, "kumusta_pro");
      assertEquals(state.emailJobs?.length, 0);
      assertEquals(state.events?.[0].processing_error, "unmapped_customer_identity");
    }
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});

Deno.test("A failure while queuing the welcome email never blocks the recovered learner", async () => {
  const restoreEnv = withRevenueCatSecrets();
  const revenueCat = stubRevenueCat(activeCustomer);
  try {
    const state: FakeState = { entitlements: [], quotaAllowed: true, quotaCalls: 0 };
    const admin = fakeAdmin(state);
    const from = admin.from;
    admin.from = (name: string) => {
      if (name === "kumusta_revenuecat_events") throw new Error("storage offline");
      return from(name);
    };
    await requireActiveEntitlement(admin, userID, "kumusta_pro");
    assertEquals(state.entitlements[0].is_active, true);
  } finally {
    revenueCat.restore();
    restoreEnv();
  }
});
