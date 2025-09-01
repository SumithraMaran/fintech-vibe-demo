"use client";
import LDClient from "launchdarkly-js-client-sdk";

let client: ReturnType<typeof LDClient.initialize> | null = null;

function getOrCreateAnonKey() {
  try {
    const k = localStorage.getItem("ld_anon_key");
    if (k) return k;
    const newKey = crypto.randomUUID();
    localStorage.setItem("ld_anon_key", newKey);
    return newKey;
  } catch {
    return crypto.randomUUID();
  }
}

export function getLD() {
  if (typeof window === "undefined") return null;
  if (client) return client;

  const sdkKey = process.env.NEXT_PUBLIC_LD_CLIENT_KEY;
  if (!sdkKey) {
    console.error("[LD] Missing NEXT_PUBLIC_LD_CLIENT_KEY");
    return null;
  }

  const userKey = getOrCreateAnonKey();
  console.log("[LD] Using Client-side ID:", sdkKey);
  console.log("[LD] Using user key:", userKey);

  client = LDClient.initialize(sdkKey, { key: userKey });
  return client;
}
export function getCurrentUserKey(): string | null {
  try {
    return localStorage.getItem("ld_anon_key");
  } catch { return null; }
}
export async function getFlag(flagKey: string, fallback: boolean) {
  const ld = getLD();
  if (!ld) return fallback;
  await ld.waitForInitialization();

  // Get detail to see WHY it evaluated this way
  // @ts-ignore variationDetail exists in JS client
  const detail = ld.variationDetail?.(flagKey, fallback);
  const value = detail?.value ?? ld.variation(flagKey, fallback);
  console.log("[LD] variationDetail:", detail || "(no detail available)");

  return !!value;
}
