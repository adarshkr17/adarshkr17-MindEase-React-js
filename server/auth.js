import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { credentialsSchema } from "../src/lib/validation.js";
import connectToDatabase from "../src/lib/mongodb.js";
import User from "../src/models/User.js";

const COOKIE = "mindease_session";
if (!process.env.AUTH_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("AUTH_SECRET is required in production.");
}
const SECRET = process.env.AUTH_SECRET || "local-development-secret-change-before-deploy";

function sign(value) {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

export function issueSession(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user._id.toString(),
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
  })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifySession(token) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString());
    return session.exp > Date.now() / 1000 ? session : null;
  } catch {
    return null;
  }
}

export function setSessionCookie(res, user) {
  res.cookie(COOKIE, issueSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: "lax", path: "/" });
}

export async function getSessionUser(req) {
  const session = verifySession(req.cookies?.[COOKIE]);
  if (!session?.id) return null;
  await connectToDatabase();
  const user = await User.findById(session.id)
    .select("name username phoneNumber email role timezone disabledAt")
    .lean();
  if (!user || user.disabledAt) return null;
  return {
    id: user._id.toString(), name: user.name, username: user.username || "",
    phoneNumber: user.phoneNumber || "", email: user.email, role: user.role,
    timezone: user.timezone || "UTC",
  };
}

export function requireUser(...roles) {
  return async (req, res, next) => {
    try {
      const user = await getSessionUser(req);
      if (!user) return res.status(401).json({ error: "Please sign in to continue." });
      if (roles.length && !roles.includes(user.role)) return res.status(403).json({ error: "You do not have access to this page." });
      req.user = user;
      return next();
    } catch (error) { return next(error); }
  };
}

export async function authenticate(email, password) {
  const parsed = credentialsSchema.safeParse({ email, password });
  if (!parsed.success) return null;
  await connectToDatabase();
  const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
  if (!user || user.disabledAt || !await bcrypt.compare(parsed.data.password, user.passwordHash)) return null;
  return user;
}

export function toPublicUser(user) {
  return { id: user.id, name: user.name, username: user.username, phoneNumber: user.phoneNumber, email: user.email, role: user.role, timezone: user.timezone };
}
