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

function redirectToBuatSiswa(message: string, request: NextRequest) {
  const url = new URL("/admin/siswa/baru", request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  await requireAdmin();

  const formData = await request.formData();
  const usernameRaw = formData.get("username");
  const passwordRaw = formData.get("password");
  const nisRaw = formData.get("nis");
  const namaRaw = formData.get("nama");
  const kelasRaw = formData.get("kelas");

  if (
    typeof usernameRaw !== "string" ||
    typeof passwordRaw !== "string" ||
    typeof nisRaw !== "string" ||
    typeof namaRaw !== "string" ||
    typeof kelasRaw !== "string"
  ) {
    return redirectToBuatSiswa("required", request);
  }

  const username = usernameRaw.trim();
  const password = passwordRaw;
  const nis = nisRaw.trim();
  const nama = namaRaw.trim();
  const kelas = kelasRaw.trim();

  if (!username || !password || !nis || !nama || !kelas) {
    return redirectToBuatSiswa("required", request);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query<{ id: number | string }>(
      "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, 'siswa') RETURNING id",
      [username, passwordHash],
    );
    const userId = Number(userResult.rows[0]?.id);

    try {
      await client.query(
        "INSERT INTO students (user_id, nis, name, class_name) VALUES ($1, $2, $3, $4)",
        [userId, nis, nama, kelas],
      );
    } catch (innerError) {
      const code = (innerError as { code?: string } | null)?.code;
      await client.query("ROLLBACK");
      if (code === "23505") {
        return redirectToBuatSiswa("duplicate", request);
      }
      return redirectToBuatSiswa("error", request);
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return redirectToBuatSiswa("duplicate", request);
    }
    return redirectToBuatSiswa("error", request);
  } finally {
    client.release();
  }

  return redirectToSiswa("created", request);
}
