import jwt, { type SignOptions } from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "sinilai_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export const ROLE_LABELS = {
  admin: "Admin",
  guru: "Guru",
  siswa: "Siswa",
} as const;

export type UserRole = keyof typeof ROLE_LABELS;

export type SessionPayload = {
  userId: number;
  username: string;
  role: UserRole;
};

type JwtSessionPayload = SessionPayload & jwt.JwtPayload;

const VALID_ROLES = new Set<UserRole>(["admin", "guru", "siswa"]);

function getSessionSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET belum dikonfigurasi untuk sesi SiNilai.");
  }

  return secret;
}

export function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && VALID_ROLES.has(role as UserRole);
}

export function dashboardPathForRole(role: UserRole) {
  return `/${role}`;
}

export function createSessionToken(payload: SessionPayload) {
  const options: SignOptions = { expiresIn: SESSION_MAX_AGE_SECONDS };

  return jwt.sign(payload, getSessionSecret(), options);
}

function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, getSessionSecret()) as JwtSessionPayload;

    if (
      typeof decoded.userId !== "number" ||
      typeof decoded.username !== "string" ||
      !isUserRole(decoded.role)
    ) {
      return null;
    }

    return {
      userId: decoded.userId,
      username: decoded.username,
      role: decoded.role,
    };
  } catch {
    return null;
  }
}

export async function readSessionToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function requireSessionRole(allowedRoles: UserRole | UserRole[]) {
  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const session = await readSessionToken();

  if (!session) {
    redirect("/?message=session-expired");
  }

  if (!allowed.includes(session.role)) {
    redirect(`${dashboardPathForRole(session.role)}?message=unauthorized`);
  }

  return session;
}

export async function requireAdmin() {
  return requireSessionRole("admin");
}

export async function requireGuru() {
  return requireSessionRole("guru");
}

export async function requireSiswa() {
  return requireSessionRole("siswa");
}

export function resolveAuthMessage(message: string | string[] | undefined) {
  const code = Array.isArray(message) ? message[0] : message;

  switch (code) {
    case "invalid":
      return "Username atau password salah. Periksa kembali data login Anda.";
    case "session-expired":
      return "Sesi Anda berakhir. Silakan masuk kembali.";
    case "unauthorized":
      return "Anda tidak memiliki akses ke halaman tersebut.";
    default:
      return null;
  }
}
