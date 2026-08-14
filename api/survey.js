import { enforceSameOrigin, parseCookies, readJson, sendJson } from "../server/http.js";
import { getRuntime } from "../server/runtime.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return sendJson(response, 405, { ok: false, message: "Method not allowed." });
  }

  try {
    const runtime = getRuntime();
    enforceSameOrigin(request, runtime.config);
    const sessionToken = parseCookies(request).jr_waitlist_session;
    const payload = await readJson(request);
    const result = await runtime.service.completeSurvey(sessionToken, payload);
    return sendJson(response, result.status, result.body);
  } catch (error) {
    console.error("[waitlist-survey] request failed", { code: error.code || "request_failed" });
    return sendJson(response, error.statusCode || 503, {
      ok: false,
      message: "The survey could not be saved. Your answers are still on this page; please try again.",
    });
  }
}
