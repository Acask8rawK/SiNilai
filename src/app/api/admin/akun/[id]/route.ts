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

function redirectToEdit(id: number, message: string, request: NextRequest) {
  const url = new URL(`/admin/akun/${id}/edit`, request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id: idParam } = await ctx.params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    return redirectToAkun("notfound", request);
  }

  const formData = await request.formData();
  const actionRaw = formData.get("action");
  const action = typeof actionRaw === "string" ? actionRaw : "update";

  if (action === "delete") {
    try {
      const result = await db.query("DELETE FROM users WHERE id = $1", [id]);
      if (result.rowCount === 0) {
        return redirectToAkun("notfound", request);
      }
    } catch {
      return redirectToAkun("error", request);
    }
    return redirectToAkun("deleted", request);
  }

  const usernameRaw = formData.get("username");
  const roleRaw = formData.get("role");
  const passwordRaw = formData.get("password");

  if (typeof usernameRaw !== "string" || typeof roleRaw !== "string") {
    return redirectToEdit(id, "required", request);
  }

  const username = usernameRaw.trim();
  const role = roleRaw.trim();
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!username || !role) {
    return redirectToEdit(id, "required", request);
  }

  if (!isUserRole(role)) {
    return redirectToEdit(id, "invalid", request);
  }

  try {
    if (password) {
      const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
      const result = await db.query(
        "UPDATE users SET username = $1, role = $2, password_hash = $3 WHERE id = $4",
        [username, role, passwordHash, id],
      );
      if (result.rowCount === 0) {
        return redirectToAkun("notfound", request);
      }
    } else {
      const result = await db.query(
        "UPDATE users SET username = $1, role = $2 WHERE id = $3",
        [username, role, id],
      );
      if (result.rowCount === 0) {
        return redirectToAkun("notfound", request);
      }
    }
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return redirectToEdit(id, "duplicate", request);
    }
    return redirectToEdit(id, "error", request);
  }

  return redirectToAkun("updated", request);
}
