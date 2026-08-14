import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";

export function sha256Hex(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function hmacHex(secret, value) {
  return createHmac("sha256", secret).update(value, "utf8").digest("hex");
}

export function deriveToken(secret, purpose, entryId, version) {
  const suffix = version == null ? "" : ":" + String(version);
  return createHmac("sha256", secret)
    .update(purpose + ":" + entryId + suffix, "utf8")
    .digest("base64url");
}

export function createOpaqueToken() {
  return randomBytes(32).toString("base64url");
}

export function createEntryId() {
  return randomUUID();
}
