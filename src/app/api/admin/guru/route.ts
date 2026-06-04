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

function redirectToBuatGuru(message: string, request: NextRequest) {
  const url = new URL("/admin/guru/baru", request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  await requireAdmin();

  const formData = await request.formData();
  const usernameRaw = formData.get("username");
  const passwordRaw = formData.get("password");
  const idGuruRaw = formData.get("id_guru");
  const namaRaw = formData.get("nama");
  const mataPelajaranRaw = formData.get("mata_pelajaran");

  if (
    typeof usernameRaw !== "string" ||
    typeof passwordRaw !== "string" ||
    typeof idGuruRaw !== "string" ||
    typeof namaRaw !== "string" ||
    typeof mataPelajaranRaw !== "string"
  ) {
    return redirectToBuatGuru("required", request);
  }

  const username = usernameRaw.trim();
  const password = passwordRaw;
  const idGuru = idGuruRaw.trim();
  const nama = namaRaw.trim();
  const mataPelajaran = mataPelajaranRaw.trim();

  if (!username || !password || !idGuru || !nama || !mataPelajaran) {
    return redirectToBuatGuru("required", request);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query<{ id: number | string }>(
      "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, 'guru') RETURNING id",
      [username, passwordHash],
    );
    const userId = Number(userResult.rows[0]?.id);

    try {
      await client.query(
        "INSERT INTO teachers (user_id, id_guru, nama, mata_pelajaran) VALUES ($1, $2, $3, $4)",
        [userId, idGuru, nama, mataPelajaran],
      );
    } catch (innerError) {
      const code = (innerError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      if (code === "23505") {
        return redirectToBuatGuru("duplicate", request);
      }
      return redirectToBuatGuru("error", request);
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return redirectToBuatGuru("duplicate", request);
    }
    return redirectToBuatGuru("error", request);
  } finally {
    client.release();
  }

  return redirectToGuru("created", request);
}
