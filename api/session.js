import { parseCookies, sendJson } from "../server/http.js";
import { getRuntime } from "../server/runtime.js";

export default async function handler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return sendJson(response, 405, { ok: false, message: "Method not allowed." });
  }

  try {
    const runtime = getRuntime();
    const sessionToken = parseCookies(request).jr_waitlist_session;
    const session = await runtime.service.getSession(sessionToken);
    if (!session) return sendJson(response, 401, { ok: false });
    return sendJson(response, 200, {
      ok: true,
      referralCode: session.referral_code,
      surveyCompletedAt: session.survey_completed_at,
    });
  } catch (error) {
    console.error("[waitlist-session] request failed", { code: error.code || "request_failed" });
    return sendJson(response, 503, { ok: false });
  }
}
