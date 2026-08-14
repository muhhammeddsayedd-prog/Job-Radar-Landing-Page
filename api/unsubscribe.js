import { getRuntime } from "../server/runtime.js";
import { redirect, sendJson } from "../server/http.js";

function firstQueryValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function handler(request, response) {
  if (request.method !== "GET" && request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return sendJson(response, 405, { ok: false, message: "Method not allowed." });
  }

  try {
    const runtime = getRuntime();
    await runtime.service.unsubscribe(firstQueryValue(request.query?.token));
    if (request.method === "POST") {
      response.setHeader("Cache-Control", "no-store, max-age=0");
      return response.status(200).end();
    }
    return redirect(response, "/unsubscribe?status=success");
  } catch (error) {
    console.error("[waitlist-unsubscribe] request failed", { code: error.code || "request_failed" });
    if (request.method === "POST") return response.status(202).end();
    return redirect(response, "/unsubscribe?status=unavailable");
  }
}
