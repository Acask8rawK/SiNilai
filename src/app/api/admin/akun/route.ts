import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isUserRole, requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const BCRYPT_SALT_ROUNDS = 10;

function redirectToAkun(message: string | null, request: NextRequest) {
  const url = new URL("/admin/akun", request.url);
  if (message) {
    url.searchParams.set("message", message);
  }
  return NextResponse.redirect(url, { status: 303 });
}

function redirectToBuat(message: string) {
  const url = new URL("/admin/akun/baru", process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  await requireAdmin();

  const formData = await request.formData();
  const usernameRaw = formData.get("username");
  const passwordRaw = formData.get("password");
  const roleRaw = formData.get("role");

  if (typeof usernameRaw !== "string" || typeof passwordRaw !== "string" || typeof roleRaw !== "string") {
    return redirectToBuat("required");
  }

  const username = usernameRaw.trim();
  const password = passwordRaw;
  const role = roleRaw.trim();

  if (!username || !password || !role) {
    return redirectToBuat("required");
  }

  if (!isUserRole(role)) {
    return redirectToBuat("invalid");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  try {
    await db.query(
      "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)",
      [username, passwordHash, role],
    );
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return redirectToBuat("duplicate");
    }
    return redirectToBuat("error");
  }

  return redirectToAkun("created", request);
}
