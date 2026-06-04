import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const BCRYPT_SALT_ROUNDS = 10;

function redirectToGuru(message: string | null, request: NextRequest) {
  const url = new URL("/admin/guru", request.url);
  if (message) {
    url.searchParams.set("message", message);
  }
  return NextResponse.redirect(url, { status: 303 });
}

function redirectToEditGuru(id: number, message: string, request: NextRequest) {
  const url = new URL(`/admin/guru/${id}/edit`, request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id: idParam } = await ctx.params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    return redirectToGuru("notfound", request);
  }

  const formData = await request.formData();
  const actionRaw = formData.get("action");
  const action = typeof actionRaw === "string" ? actionRaw : "update";

  if (action === "delete") {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const lookup = await client.query<{ user_id: number | string }>(
        "SELECT user_id FROM teachers WHERE id = $1",
        [id],
      );
      const userIdRaw = lookup.rows[0]?.user_id;
      if (userIdRaw === undefined) {
        await client.query("ROLLBACK");
        client.release();
        return redirectToGuru("notfound", request);
      }
      const userId = Number(userIdRaw);

      const guruResult = await client.query(
        "DELETE FROM teachers WHERE id = $1",
        [id],
      );
      if (guruResult.rowCount === 0) {
        await client.query("ROLLBACK");
        client.release();
        return redirectToGuru("notfound", request);
      }

      await client.query("DELETE FROM users WHERE id = $1", [userId]);
      await client.query("COMMIT");
    } catch {
      await client.query("ROLLBACK");
      client.release();
      return redirectToGuru("error", request);
    }
    client.release();
    return redirectToGuru("deleted", request);
  }

  const usernameRaw = formData.get("username");
  const idGuruRaw = formData.get("id_guru");
  const namaRaw = formData.get("nama");
  const mataPelajaranRaw = formData.get("mata_pelajaran");
  const passwordRaw = formData.get("password");

  if (
    typeof usernameRaw !== "string" ||
    typeof idGuruRaw !== "string" ||
    typeof namaRaw !== "string" ||
    typeof mataPelajaranRaw !== "string"
  ) {
    return redirectToEditGuru(id, "required", request);
  }

  const username = usernameRaw.trim();
  const idGuru = idGuruRaw.trim();
  const nama = namaRaw.trim();
  const mataPelajaran = mataPelajaranRaw.trim();
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!username || !idGuru || !nama || !mataPelajaran) {
    return redirectToEditGuru(id, "required", request);
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const lookup = await client.query<{ user_id: number | string }>(
      "SELECT user_id FROM teachers WHERE id = $1",
      [id],
    );
    const userIdRaw = lookup.rows[0]?.user_id;
    if (userIdRaw === undefined) {
      await client.query("ROLLBACK");
      client.release();
      return redirectToGuru("notfound", request);
    }
    const userId = Number(userIdRaw);

    try {
      if (password) {
        const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
        await client.query(
          "UPDATE users SET username = $1, password_hash = $2, role = 'guru' WHERE id = $3",
          [username, passwordHash, userId],
        );
      } else {
        await client.query(
          "UPDATE users SET username = $1, role = 'guru' WHERE id = $2",
          [username, userId],
        );
      }
    } catch (userError) {
      const code = (userError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      client.release();
      if (code === "23505") {
        return redirectToEditGuru(id, "duplicate", request);
      }
      return redirectToEditGuru(id, "error", request);
    }

    try {
      await client.query(
        "UPDATE teachers SET id_guru = $1, nama = $2, mata_pelajaran = $3 WHERE id = $4",
        [idGuru, nama, mataPelajaran, id],
      );
    } catch (guruError) {
      const code = (guruError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      client.release();
      if (code === "23505") {
        return redirectToEditGuru(id, "duplicate", request);
      }
      return redirectToEditGuru(id, "error", request);
    }

    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    client.release();
    return redirectToEditGuru(id, "error", request);
  }

  client.release();
  return redirectToGuru("updated", request);
}
