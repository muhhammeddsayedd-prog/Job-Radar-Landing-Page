const MAX_JSON_BYTES = 16 * 1024;

export function setNoStore(response) {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  response.setHeader("X-Content-Type-Options", "nosniff");
}

export function sendJson(response, status, body) {
  setNoStore(response);
  response.status(status).json(body);
}

export function redirect(response, location, status = 303) {
  setNoStore(response);
  response.setHeader("Location", location);
  response.status(status).end();
}

export async function readJson(request) {
  const contentLength = Number(request.headers?.["content-length"] || 0);
  if (contentLength > MAX_JSON_BYTES) {
    const error = new Error("Request body is too large");
    error.statusCode = 413;
    throw error;
  }

  if (request.body && typeof request.body === "object") {
    return request.body;
  }
  if (typeof request.body === "string") {
    if (Buffer.byteLength(request.body, "utf8") > MAX_JSON_BYTES) {
      const error = new Error("Request body is too large");
      error.statusCode = 413;
      throw error;
    }
    return JSON.parse(request.body);
  }

  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw, "utf8") > MAX_JSON_BYTES) {
      const error = new Error("Request body is too large");
      error.statusCode = 413;
      throw error;
    }
  }
  return raw ? JSON.parse(raw) : {};
}

export function requestIp(request) {
  const forwarded = request.headers?.["x-forwarded-for"];
  const firstForwarded = Array.isArray(forwarded) ? forwarded[0] : String(forwarded || "").split(",")[0];
  return firstForwarded.trim()
    || request.headers?.["x-real-ip"]
    || request.socket?.remoteAddress
    || "unknown";
}

export function requestCountry(request) {
  const value = request.headers?.["x-vercel-ip-country"];
  return typeof value === "string" && /^[A-Z]{2}$/.test(value) ? value : "unknown";
}

export function enforceSameOrigin(request, config) {
  const origin = request.headers?.origin;
  if (!origin) return;

  const host = request.headers?.host;
  const forwardedProtocol = request.headers?.["x-forwarded-proto"] || "https";
  const requestOrigin = host ? forwardedProtocol + "://" + host : "";
  if (origin !== config.siteUrl && origin !== requestOrigin) {
    const error = new Error("Origin is not allowed");
    error.statusCode = 403;
    throw error;
  }
}

export function parseCookies(request) {
  const header = request.headers?.cookie || "";
  return header.split(";").reduce((cookies, part) => {
    const separator = part.indexOf("=");
    if (separator === -1) return cookies;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
    return cookies;
  }, {});
}

export function sessionCookie(value, secure) {
  const attributes = [
    "jr_waitlist_session=" + encodeURIComponent(value),
    "Max-Age=604800",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}
