// Helpers for filters and tabs kept in the URL. Every field is an optional string; "" clears it.

export function pickSearch<K extends string>(
  raw: Record<string, unknown>,
  keys: readonly K[],
): Partial<Record<K, string>> {
  const out: Partial<Record<K, string>> = {};
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === "string" && v) out[k] = v;
    else if (typeof v === "number") out[k] = String(v);
  }
  return out;
}

export function mergeSearch<T extends Partial<Record<string, string>>>(prev: T, patch: { [K in keyof T]?: string }): T {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...prev, ...patch })) {
    if (typeof v === "string" && v) out[k] = v;
  }
  return out as T;
}

export function pageHead(title: string, description: string) {
  const full = `${title} · NutriPro Track`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
