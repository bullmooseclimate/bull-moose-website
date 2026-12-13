
const ISSUER =
  "https://sweet-sun-8b33.cloudflareaccess.com";

const AUDIENCE =
  "7b5f4c1b221d2a7757b240d1551f0657c38ad048323c9cf60a35132dd212ae24";

const ALLOWED_EMAIL =
  "bullmooseclimate@gmail.com";

function decodeBase64Url(value) {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    "="
  );

  return Uint8Array.from(
    atob(padded),
    character => character.charCodeAt(0)
  );
}

function decodeJSON(value) {
  return JSON.parse(
    new TextDecoder().decode(
      decodeBase64Url(value)
    )
  );
}

async function verifyToken(token) {
  const parts = token.split(".");

  if (parts.length !== 3) return false;

  const [header, payload, signature] = parts;

  const metadata = decodeJSON(header);
  const claims = decodeJSON(payload);
  const now = Math.floor(Date.now() / 1000);

  if (metadata.alg !== "RS256") return false;
  if (!metadata.kid) return false;

  if (claims.iss !== ISSUER) return false;

  if (
    !Array.isArray(claims.aud) ||
    !claims.aud.includes(AUDIENCE)
  ) return false;

  if (
    typeof claims.exp !== "number" ||
    claims.exp <= now
  ) return false;

  if (
    claims.nbf !== undefined &&
    (
      typeof claims.nbf !== "number" ||
      claims.nbf > now
    )
  ) return false;

  if (
    String(claims.email || "").toLowerCase()
      !== ALLOWED_EMAIL
  ) return false;

  const response = await fetch(
    `${ISSUER}/cdn-cgi/access/certs`
  );

  if (!response.ok) return false;

  const certificates = await response.json();

  const jwk = certificates.keys?.find(
    key => key.kid === metadata.kid
  );

  if (!jwk) return false;

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256"
    },
    false,
    ["verify"]
  );

  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    decodeBase64Url(signature),
    new TextEncoder().encode(
      `${header}.${payload}`
    )
  );
}

export async function onRequest(context) {
  const token = context.request.headers.get(
    "cf-access-jwt-assertion"
  );

  try {
    if (token && await verifyToken(token)) {
      return context.next();
    }
  } catch (error) {
    console.error("Admin authentication failed");
  }

  return new Response("Unauthorized", {
    status: 401,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
