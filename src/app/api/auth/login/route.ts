import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  createSessionToken,
  dashboardPathForRole,
  isUserRole,
  setSessionCookie,
  type SessionPayload,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

type UserRow = {
  id: number | string;
  username: string;
  password_hash: string;
  role: string;
};

function invalidCredentialsResponse() {
  const url = new URL("/", process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
  url.searchParams.set("message", "invalid");
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const usernameRaw = formData.get("username");
  const passwordRaw = formData.get("password");

  if (typeof usernameRaw !== "string" || typeof passwordRaw !== "string") {
    return invalidCredentialsResponse();
  }

  const username = usernameRaw.trim();
  const password = passwordRaw;

  if (!username || !password) {
    return invalidCredentialsResponse();
  }

  let user: UserRow | undefined;

  try {
    const result = await db.query<UserRow>(
      "SELECT id, username, password_hash, role FROM users WHERE username = $1 LIMIT 1",
      [username],
    );
    user = result.rows[0];
  } catch {
    return invalidCredentialsResponse();
  }

  if (!user) {
    return invalidCredentialsResponse();
  }

  let passwordValid = false;

  try {
    passwordValid = await bcrypt.compare(password, user.password_hash);
  } catch {
    passwordValid = false;
  }

  if (!passwordValid || !isUserRole(user.role)) {
    return invalidCredentialsResponse();
  }

  const session: SessionPayload = {
    userId: Number(user.id),
    username: user.username,
    role: user.role,
  };

  const token = createSessionToken(session);
  const redirectUrl = new URL(dashboardPathForRole(session.role), request.url);
  const response = NextResponse.redirect(redirectUrl, { status: 303 });
  setSessionCookie(response, token);

  return response;
}
