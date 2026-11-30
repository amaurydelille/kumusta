/// <reference lib="deno.ns" />

import type { SupabaseClient } from "npm:@supabase/supabase-js@2.57.4";
import { fetchWithTimeout, HttpError, isPlainObject, requiredEnv } from "./http.ts";
import {
  mapRevenueCatV2CustomerInfo,
  type RevenueCatCustomerInfo,
} from "../kumusta-revenuecat-webhook/contract.ts";

/// Reads a customer's entitlements from RevenueCat and mirrors them into
/// `kumusta_entitlements`. Shared by the webhook (event-driven) and by the
/// entitlement check (on demand, when the mirror has no active row).

const maximumCustomerInfoBytes = 524_288;
const maximumRevenueCatPages = 5;
const revenueCatAPIBase = "https://api.revenuecat.com";

export interface MirroredEntitlement {
  entitlement_id: string;
  is_active: boolean;
  product_id: string | null;
  purchased_at: string | null;
}

/** Tries each candidate ID in order and returns the first customer RevenueCat knows. */
export async function fetchRevenueCatCustomer(
  customerIDs: string[],
): Promise<RevenueCatCustomerInfo> {
  const secret = requiredEnv("REVENUECAT_SECRET_API_KEY");
  const projectID = requiredEnv("REVENUECAT_PROJECT_ID");
  for (const customerID of customerIDs) {
    const customerPath = `/v2/projects/${encodeURIComponent(projectID)}/customers/${
      encodeURIComponent(customerID)
    }`;
    try {
      const [activeEntitlements, subscriptions, projectEntitlements] = await Promise.all([
        fetchRevenueCatCollection(`${customerPath}/active_entitlements`, secret),
        fetchRevenueCatCollection(`${customerPath}/subscriptions`, secret),
        // Optional: needs the key's entitlements read permission. Without it,
        // only subscription-backed entitlements can be mapped.
        fetchRevenueCatCollection(
          `/v2/projects/${encodeURIComponent(projectID)}/entitlements`,
          secret,
        ).catch(() => null),
      ]);
      return mapRevenueCatV2CustomerInfo(activeEntitlements, subscriptions, projectEntitlements);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) continue;
      throw error;
    }
  }
  throw new HttpError(503, "revenuecat_customer_not_found", "Please retry.");
}

async function fetchRevenueCatCollection(
  path: string,
  secret: string,
): Promise<{ items: unknown[] }> {
  let url = new URL(`${path}?limit=100`, revenueCatAPIBase);
  const items: unknown[] = [];

  for (let page = 0; page < maximumRevenueCatPages; page += 1) {
    let response: Response;
    try {
      response = await fetchWithTimeout(
        url.toString(),
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${secret}`,
            Accept: "application/json",
          },
        },
        8_000,
      );
    } catch {
      throw new HttpError(503, "revenuecat_unavailable", "Please retry.");
    }

    const declaredLength = Number(
      response.headers.get("content-length") ?? "0",
    );
    if (!response.ok) {
      console.error("revenuecat_customer_fetch_failed", {
        status: response.status,
      });
      if (response.status === 404) {
        throw new HttpError(
          404,
          "revenuecat_customer_not_found",
          "Please retry.",
        );
      }
      throw new HttpError(503, "revenuecat_unavailable", "Please retry.");
    }
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > maximumCustomerInfoBytes
    ) {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }

    const raw = await response.text();
    if (new TextEncoder().encode(raw).byteLength > maximumCustomerInfoBytes) {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }
    if (!isPlainObject(parsed) || !Array.isArray(parsed.items)) {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }
    items.push(...parsed.items);

    if (parsed.next_page == null) return { items };
    if (typeof parsed.next_page !== "string") {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }
    const nextURL = new URL(parsed.next_page, revenueCatAPIBase);
    if (
      nextURL.origin !== revenueCatAPIBase || nextURL.pathname !== path ||
      !nextURL.searchParams.has("starting_after")
    ) {
      throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
    }
    nextURL.searchParams.set("limit", "100");
    url = nextURL;
  }

  throw new HttpError(503, "revenuecat_response_invalid", "Please retry.");
}

/**
 * Writes the customer's complete entitlement state for one learner and marks
 * every mirrored entitlement RevenueCat no longer reports as inactive.
 *
 * `environment` is `null` when the caller knows there is none and `undefined`
 * when it is unknown, in which case a stored value is left untouched.
 */
export async function mirrorEntitlements(
  admin: SupabaseClient,
  userID: string,
  sourceID: string,
  environment: "SANDBOX" | "PRODUCTION" | null | undefined,
  customer: RevenueCatCustomerInfo,
): Promise<MirroredEntitlement[]> {
  const now = Date.now();
  const rows = Object.entries(customer.entitlements)
    .filter(([entitlementID, value]) =>
      entitlementID.length >= 1 &&
      entitlementID.length <= 120 &&
      isPlainObject(value)
    )
    .map(([entitlementID, entitlement]) => {
      const expiry = validDate(entitlement.expires_date);
      const graceExpiry = validDate(entitlement.grace_period_expires_date);
      const effectiveExpiry = latestDate(expiry, graceExpiry);
      const productID = typeof entitlement.product_identifier === "string" &&
          entitlement.product_identifier.length <= 200
        ? entitlement.product_identifier
        : null;
      const subscription = productID ? customer.subscriptions[productID] : undefined;
      // RevenueCat uses explicit null for lifetime. Missing or malformed expiry
      // data must never be interpreted as a lifetime grant.
      const isLifetime = entitlement.expires_date === null;
      const isActive = isLifetime ||
        (effectiveExpiry !== null && effectiveExpiry.getTime() > now);
      return {
        user_id: userID,
        entitlement_id: entitlementID,
        is_active: isActive,
        product_id: productID,
        ...(environment === undefined ? {} : { environment: environment?.toLowerCase() ?? null }),
        purchased_at: validDate(entitlement.purchase_date)?.toISOString() ??
          null,
        expires_at: effectiveExpiry?.toISOString() ?? null,
        will_renew: isActive && effectiveExpiry !== null
          ? isPlainObject(subscription) &&
            subscription.unsubscribe_detected_at == null
          : false,
        last_revenuecat_event_id: sourceID,
        last_synced_at: new Date().toISOString(),
      };
    });

  const { data: existingRows, error: existingError } = await admin
    .from("kumusta_entitlements")
    .select("entitlement_id")
    .eq("user_id", userID);
  if (existingError) {
    throw new HttpError(
      503,
      "entitlement_storage_unavailable",
      "Please retry.",
    );
  }

  if (rows.length > 0) {
    const { error } = await admin
      .from("kumusta_entitlements")
      .upsert(rows, { onConflict: "user_id,entitlement_id" });
    if (error) {
      console.error("entitlement_upsert_failed", { code: error.code });
      throw new HttpError(
        503,
        "entitlement_storage_unavailable",
        "Please retry.",
      );
    }
  }

  const activeIdentifiers = new Set(rows.map((row) => row.entitlement_id));
  const missingIdentifiers = (existingRows ?? [])
    .map((row) => row.entitlement_id)
    .filter((entitlementID): entitlementID is string =>
      typeof entitlementID === "string" && !activeIdentifiers.has(entitlementID)
    );
  for (const entitlementID of missingIdentifiers) {
    const { error } = await admin
      .from("kumusta_entitlements")
      .update({
        is_active: false,
        will_renew: false,
        last_revenuecat_event_id: sourceID,
        last_synced_at: new Date().toISOString(),
      })
      .eq("user_id", userID)
      .eq("entitlement_id", entitlementID);
    if (error) {
      throw new HttpError(
        503,
        "entitlement_storage_unavailable",
        "Please retry.",
      );
    }
  }

  return rows.map((row) => ({
    entitlement_id: row.entitlement_id,
    is_active: row.is_active,
    product_id: row.product_id,
    purchased_at: row.purchased_at,
  }));
}

/**
 * A purchase made under a RevenueCat anonymous ID reaches the webhook with no
 * account to attach to, so its welcome email is never queued. Once the same
 * purchase is recovered for an account, claim that one event: queue the email
 * and clear its error.
 *
 * The event is matched on product and purchase time, and only when exactly one
 * event matches. Returns whether an event was claimed.
 */
export async function adoptUnmappedPurchase(
  admin: SupabaseClient,
  userID: string,
  entitlement: MirroredEntitlement,
): Promise<boolean> {
  const purchasedAt = entitlement.purchased_at ? Date.parse(entitlement.purchased_at) : NaN;
  if (!entitlement.product_id || !Number.isFinite(purchasedAt)) return false;

  const { data, error } = await admin
    .from("kumusta_revenuecat_events")
    .select("event_id,payload")
    .eq("processing_error", "unmapped_customer_identity")
    .eq("event_type", "INITIAL_PURCHASE")
    .eq("environment", "PRODUCTION")
    .gte("received_at", new Date(Date.now() - 30 * 86_400_000).toISOString())
    .limit(50);
  if (error) throw new HttpError(503, "webhook_storage_unavailable", "Please retry.");

  const matches = (data ?? []).filter((row) =>
    typeof row.event_id === "string" && isPlainObject(row.payload) &&
    row.payload.product_id === entitlement.product_id &&
    typeof row.payload.purchased_at_ms === "number" &&
    Math.abs(row.payload.purchased_at_ms - purchasedAt) <= 5_000
  );
  if (matches.length !== 1) return false;
  const eventID = matches[0].event_id as string;

  const { error: emailError } = await admin.from("kumusta_email_jobs").upsert(
    {
      event_id: eventID,
      user_id: userID,
      email_type: "subscription_welcome",
      status: "pending",
      next_attempt_at: new Date().toISOString(),
    },
    { onConflict: "event_id,email_type", ignoreDuplicates: true },
  );
  if (emailError) throw new HttpError(503, "email_queue_unavailable", "Please retry.");

  const { error: updateError } = await admin
    .from("kumusta_revenuecat_events")
    .update({ processing_error: null })
    .eq("event_id", eventID)
    .eq("processing_error", "unmapped_customer_identity");
  if (updateError) throw new HttpError(503, "webhook_storage_unavailable", "Please retry.");
  return true;
}

function validDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function latestDate(left: Date | null, right: Date | null): Date | null {
  if (!left) return right;
  if (!right) return left;
  return left > right ? left : right;
}
