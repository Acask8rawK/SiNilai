import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const BCRYPT_SALT_ROUNDS = 10;

function redirectToSiswa(message: string | null, request: NextRequest) {
  const url = new URL("/admin/siswa", request.url);
  if (message) {
    url.searchParams.set("message", message);
  }
  return NextResponse.redirect(url, { status: 303 });
}

function redirectToEditSiswa(id: number, message: string, request: NextRequest) {
  const url = new URL(`/admin/siswa/${id}/edit`, request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  await requireAdmin();

  const { id: idParam } = await ctx.params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    return redirectToSiswa("notfound", request);
  }

  const formData = await request.formData();
  const actionRaw = formData.get("action");
  const action = typeof actionRaw === "string" ? actionRaw : "update";

  if (action === "delete") {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const lookup = await client.query<{ user_id: number | string }>(
        "SELECT user_id FROM students WHERE id = $1",
        [id],
      );
      const userIdRaw = lookup.rows[0]?.user_id;
      if (userIdRaw === undefined) {
        await client.query("ROLLBACK");
        client.release();
        return redirectToSiswa("notfound", request);
      }
      const userId = Number(userIdRaw);

      const siswaResult = await client.query(
        "DELETE FROM students WHERE id = $1",
        [id],
      );
      if (siswaResult.rowCount === 0) {
        await client.query("ROLLBACK");
        client.release();
        return redirectToSiswa("notfound", request);
      }

      await client.query("DELETE FROM users WHERE id = $1", [userId]);
      await client.query("COMMIT");
    } catch {
      await client.query("ROLLBACK");
      client.release();
      return redirectToSiswa("error", request);
    }
    client.release();
    return redirectToSiswa("deleted", request);
  }

  const usernameRaw = formData.get("username");
  const nisRaw = formData.get("nis");
  const namaRaw = formData.get("nama");
  const kelasRaw = formData.get("kelas");
  const passwordRaw = formData.get("password");

  if (
    typeof usernameRaw !== "string" ||
    typeof nisRaw !== "string" ||
    typeof namaRaw !== "string" ||
    typeof kelasRaw !== "string"
  ) {
    return redirectToEditSiswa(id, "required", request);
  }

  const username = usernameRaw.trim();
  const nis = nisRaw.trim();
  const nama = namaRaw.trim();
  const kelas = kelasRaw.trim();
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!username || !nis || !nama || !kelas) {
    return redirectToEditSiswa(id, "required", request);
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const lookup = await client.query<{ user_id: number | string }>(
      "SELECT user_id FROM students WHERE id = $1",
      [id],
    );
    const userIdRaw = lookup.rows[0]?.user_id;
    if (userIdRaw === undefined) {
      await client.query("ROLLBACK");
      client.release();
      return redirectToSiswa("notfound", request);
    }
    const userId = Number(userIdRaw);

    try {
      if (password) {
        const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
        await client.query(
          "UPDATE users SET username = $1, password_hash = $2, role = 'siswa' WHERE id = $3",
          [username, passwordHash, userId],
        );
      } else {
        await client.query(
          "UPDATE users SET username = $1, role = 'siswa' WHERE id = $2",
          [username, userId],
        );
      }
    } catch (userError) {
      const code = (userError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      client.release();
      if (code === "23505") {
        return redirectToEditSiswa(id, "duplicate", request);
      }
      return redirectToEditSiswa(id, "error", request);
    }

    try {
      await client.query(
        "UPDATE students SET nis = $1, name = $2, class_name = $3 WHERE id = $4",
        [nis, nama, kelas, id],
      );
    } catch (siswaError) {
      const code = (siswaError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      client.release();
      if (code === "23505") {
        return redirectToEditSiswa(id, "duplicate", request);
      }
      return redirectToEditSiswa(id, "error", request);
    }

    await client.query("COMMIT");
  } catch {
    await client.query("ROLLBACK");
    client.release();
    return redirectToEditSiswa(id, "error", request);
  }

  client.release();
  return redirectToSiswa("updated", request);
}
