const BASE_URL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_BASE_URL || "";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (
      typeof window !== "undefined" &&
      res.status === 403 &&
      (data?.code === "TIER_LIMIT" ||
        data?.error === "TIER_LIMIT" ||
        String(data?.error || data?.message || "").toUpperCase().includes("TIER_LIMIT"))
    ) {
      window.dispatchEvent(
        new CustomEvent("procurelink:tier-limit", {
          detail: {
            feature: data?.feature || "this feature",
            tier: data?.tier,
          },
        })
      );
    }
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}
