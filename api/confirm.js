import { redirect, sessionCookie } from "../server/http.js";
import { getRuntime } from "../server/runtime.js";

function firstQueryValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).end();
  }

  try {
    const runtime = getRuntime();
    const result = await runtime.service.confirm(firstQueryValue(request.query?.token));
    if (result.outcome === "confirmed" || result.outcome === "already_confirmed") {
      response.setHeader("Set-Cookie", sessionCookie(result.sessionToken, runtime.config.secureCookies));
      return redirect(response, "/confirm?status=confirmed");
    }
    return redirect(response, "/confirm?status=" + (result.outcome === "expired" ? "expired" : "invalid"));
  } catch (error) {
    console.error("[waitlist-confirm] request failed", { code: error.code || "request_failed" });
    return redirect(response, "/confirm?status=unavailable");
  }
}
