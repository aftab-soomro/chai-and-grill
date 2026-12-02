// Small fetch wrapper for client components.
// Every API route returns { success, data } or { success: false, error },
// so this returns `data` or throws an Error carrying the friendly message.
export async function api(url, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Can't reach the server. Check your internet connection and try again.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.error || "Something went wrong. Please try again.");
    error.status = response.status;
    throw error;
  }
  return payload.data;
}
