import { prisma } from "@/lib/db";
import { cookies } from "next/headers";
import crypto from "crypto";

const SESSION_COOKIE = "pv_session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

function generateSalt(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  return hashPassword(password, salt) === hash;
}

export function createPasswordHash(password: string): string {
  const salt = generateSalt();
  return `${salt}:${hashPassword(password, salt)}`;
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE);

  await prisma.session.create({
    data: { userId, token, expiresAt },
  });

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
      return null;
    }

    return session.user;
  } catch {
    return null;
  }
}

export async function logout() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await prisma.session.deleteMany({ where: { token } });
    cookieStore.delete(SESSION_COOKIE);
  }
}

export async function registerUser(email: string, password: string, name: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("Esiste già un account con questa email.");
  }

  if (password.length < 6) {
    throw new Error("La password deve avere almeno 6 caratteri.");
  }

  const passwordHash = createPasswordHash(password);
  const user = await prisma.user.create({
    data: { email, name, passwordHash },
  });

  await createSession(user.id);
  return user;
}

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

export async function toggleAttendance(userId: string, eventId: string, type: "going" | "interested") {
  const existing = await prisma.eventAttendance.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });

  if (existing) {
    if (existing.type === type) {
      await prisma.eventAttendance.delete({ where: { id: existing.id } });
      return null;
    }
    const updated = await prisma.eventAttendance.update({
      where: { id: existing.id },
      data: { type },
    });
    return updated;
  }

  return prisma.eventAttendance.create({
    data: { userId, eventId, type },
  });
}

export async function getEventAttendance(eventId: string) {
  const [going, interested] = await Promise.all([
    prisma.eventAttendance.count({ where: { eventId, type: "going" } }),
    prisma.eventAttendance.count({ where: { eventId, type: "interested" } }),
  ]);
  return { going, interested };
}

export async function getUserAttendance(userId: string, eventId: string) {
  return prisma.eventAttendance.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
}
