import { Buffer } from "node:buffer";

export function getJwtRoleClaim(key) {
  const parts = key.split(".");
  if (parts.length !== 3 || parts[1].length > 16_384) {
    return null;
  }

  try {
    const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof claims.role === "string" ? claims.role : null;
  } catch {
    return null;
  }
}
