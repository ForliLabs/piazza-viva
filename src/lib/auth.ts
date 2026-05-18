/**
 * @module auth
 * Authentication and session management for PiazzaViva.
 *
 * Uses PBKDF2 (SHA-512, 10K iterations) for password hashing and
 * cryptographically random session tokens stored as httpOnly cookies.
 * Sessions expire after 30 days.
 *
 * Also manages event attendance (going/interested) with group RSVP
 * and opt-in visibility for the "who's going" feature.
 */

import { prisma } from "@/lib/db";
import { isStrongPassword, getPasswordPolicyMessage } from "@/lib/password-policy";
import { cookies } from "next/headers";
import crypto from "crypto";

/** Name of the session cookie set on the client. */
const SESSION_COOKIE = "pv_session";

/** Session duration in milliseconds (30 days). */
const SESSION_MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days
const SESSION_REFRESH_WINDOW = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_ACTIVE_SESSIONS = 5;

/**
 * Hash a password using PBKDF2 with the given salt.
 * @param password - The plaintext password.
 * @param salt - The hex-encoded salt.
 * @returns The hex-encoded hash.
 */
const PASSWORD_ITERATIONS = 10_000;

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, 64, "sha512").toString("hex");
}

/**
 * Generate a cryptographically random 16-byte salt.
 * @returns The hex-encoded salt string.
 */
function generateSalt(): string {
  return crypto.randomBytes(16).toString("hex");
}

/**
 * Verify a plaintext password against a stored `salt:hash` string.
 * @param password - The plaintext password to verify.
 * @param stored - The stored password in `salt:hash` format.
 * @returns `true` if the password matches.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;

  const computed = hashPassword(password, salt);
  if (computed.length !== hash.length) return false;

  return crypto.timingSafeEqual(Buffer.from(computed, "hex"), Buffer.from(hash, "hex"));
}

/**
 * Create a password hash suitable for storage.
 * @param password - The plaintext password to hash.
 * @returns A string in `salt:hash` format.
 */
export function createPasswordHash(password: string): string {
  const salt = generateSalt();
  return `${salt}:${hashPassword(password, salt)}`;
}

/**
 * Create a new session for a user, setting an httpOnly cookie.
 * @param userId - The ID of the user to create a session for.
 * @returns The session token string.
 */
export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE);

  await prisma.session.create({
    data: { userId, token, expiresAt },
  });

  const overflowSessions = await prisma.session.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }],
    skip: MAX_ACTIVE_SESSIONS,
    select: { id: true },
  });

  if (overflowSessions.length > 0) {
    await prisma.session.deleteMany({
      where: { id: { in: overflowSessions.map((session) => session.id) } },
    });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE / 1000,
    path: "/",
  });

  return token;
}

/**
 * Get the currently authenticated user from the session cookie.
 * Automatically cleans up expired sessions.
 * @returns The user record, or `null` if not authenticated.
 */
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } });
      }
      cookieStore.delete(SESSION_COOKIE);
      return null;
    }

    if (session.expiresAt.getTime() - Date.now() <= SESSION_REFRESH_WINDOW) {
      const refreshedExpiry = new Date(Date.now() + SESSION_MAX_AGE);
      await prisma.session.update({
        where: { id: session.id },
        data: { expiresAt: refreshedExpiry },
      });
      cookieStore.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE / 1000,
        path: "/",
      });
    }

    return session.user;
  } catch {
    return null;
  }
}

/**
 * Log out the current user by deleting the session from the database
 * and clearing the session cookie.
 */
export async function logout() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await prisma.session.deleteMany({ where: { token } });
    cookieStore.delete(SESSION_COOKIE);
  }
}

/**
 * Register a new user account with email/password authentication.
 * Automatically creates a session on success.
 * @param email - The user's email address (must be unique).
 * @param password - The plaintext password.
 * @param name - The user's display name.
 * @param role - The requested user role.
 * @returns The created user record.
 * @throws {Error} If email already exists or password is too weak.
 */
export async function registerUser(
  email: string,
  password: string,
  name: string,
  role: "user" | "organizer" = "user",
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("Esiste già un account con questa email.");
  }

  if (!isStrongPassword(password)) {
    throw new Error(getPasswordPolicyMessage(password));
  }

  const passwordHash = createPasswordHash(password);
  const user = await prisma.user.create({
    data: { email, name, passwordHash, role },
  });

  await createSession(user.id);
  return user;
}

/**
 * Authenticate a user by email and password.
 * Creates a new session on success.
 * @param email - The user's email address.
 * @param password - The plaintext password.
 * @returns The user record.
 * @throws {Error} If credentials are invalid.
 */
export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    throw new Error("Email o password non validi.");
  }

  if (!verifyPassword(password, user.passwordHash)) {
    throw new Error("Email o password non validi.");
  }

  await createSession(user.id);
  return user;
}

/**
 * Toggle event attendance for a user.
 *
 * - If no existing attendance: creates one.
 * - If same type and options: removes it (toggle off).
 * - If different type/options: updates it.
 *
 * @param userId - The user's ID.
 * @param eventId - The event's ID.
 * @param type - Attendance type: `"going"` or `"interested"`.
 * @param options - Optional settings.
 * @param options.visible - Opt-in visibility for "who's going" (only for `going`).
 * @param options.groupSize - Group RSVP size (1–12, only for `going`).
 * @returns The attendance record, or `null` if toggled off.
 */
export async function toggleAttendance(
  userId: string,
  eventId: string,
  type: "going" | "interested",
  options?: { visible?: boolean; groupSize?: number },
) {
  const existing = await prisma.eventAttendance.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });

  const visible = type === "going" ? !!options?.visible : false;
  const groupSize = type === "going"
    ? Math.min(12, Math.max(1, options?.groupSize || existing?.groupSize || 1))
    : 1;

  if (existing) {
    if (existing.type === type && existing.visible === visible && existing.groupSize === groupSize) {
      await prisma.eventAttendance.delete({ where: { id: existing.id } });
      return null;
    }
    const updated = await prisma.eventAttendance.update({
      where: { id: existing.id },
      data: { type, visible, groupSize },
    });
    return updated;
  }

  return prisma.eventAttendance.create({
    data: { userId, eventId, type, visible, groupSize },
  });
}

/**
 * Get aggregate attendance counts for an event.
 * @param eventId - The event's ID.
 * @returns An object with `going` and `interested` counts.
 */
export async function getEventAttendance(eventId: string) {
  const [going, interested] = await Promise.all([
    prisma.eventAttendance.count({ where: { eventId, type: "going" } }),
    prisma.eventAttendance.count({ where: { eventId, type: "interested" } }),
  ]);
  return { going, interested };
}

/**
 * Get a specific user's attendance record for an event.
 * @param userId - The user's ID.
 * @param eventId - The event's ID.
 * @returns The attendance record, or `null` if not attending.
 */
export async function getUserAttendance(userId: string, eventId: string) {
  return prisma.eventAttendance.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
}

/**
 * Return the set of event IDs for which the user has an attendance record.
 * Used to hydrate save-button state server-side so cards render with correct
 * initial state and never mislead a returning user.
 *
 * @param userId   - The authenticated user's ID.
 * @param eventIds - Optional allow-list; when provided only checks those IDs
 *                   (avoids a full-table scan on users with many records).
 */
export async function getUserSavedEventIds(
  userId: string,
  eventIds?: string[],
): Promise<Set<string>> {
  const rows = await prisma.eventAttendance.findMany({
    where: {
      userId,
      ...(eventIds?.length ? { eventId: { in: eventIds } } : {}),
    },
    select: { eventId: true },
  });
  return new Set(rows.map((r) => r.eventId));
}
