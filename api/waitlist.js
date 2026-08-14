import { enforceSameOrigin, readJson, requestCountry, requestIp, sendJson } from "../server/http.js";
import { getRuntime } from "../server/runtime.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { ok: false, message: "Method not allowed." });
  }

  try {
    const runtime = getRuntime();
    enforceSameOrigin(request, runtime.config);
    const payload = await readJson(request);
    const result = await runtime.service.submit(payload, {
      ip: requestIp(request),
      country: requestCountry(request),
    });
    return sendJson(response, result.status, result.body);
  } catch (error) {
    console.error("[waitlist] request failed", { code: error.code || "request_failed" });
    const status = error.statusCode || 503;
    const message = status === 413
      ? "The request is too large."
      : "The waitlist is temporarily unavailable. Please try again shortly.";
    return sendJson(response, status, { ok: false, message });
  }
}
