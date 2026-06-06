import "dotenv/config";

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "ia01_media_for_you_23061_secret_key";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function extractBearerToken(req) {
  const authorization = req.headers.authorization || "";
  if (!authorization) return null;

  const [scheme, token] = authorization.split(" ");
  if (!token && scheme) return scheme;
  if (scheme?.toLowerCase() !== "bearer") return null;
  return token;
}

export function getCurrentUserId(req) {
  const token = extractBearerToken(req);
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload.sub || null;
  } catch {
    return null;
  }
}
