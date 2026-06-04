import { db } from "@/lib/db";
import { ROLE_LABELS, type UserRole } from "@/lib/auth";

export type AdminStats = {
  totalSiswa: number;
  totalGuru: number;
  siswaLulus: number;
  siswaTidakLulus: number;
};

export type RoleDashboardCopy = {
  role: UserRole;
  roleLabel: string;
  title: string;
  description: string;
  entryHeading?: string;
  entryBody?: string;
  comingSoonLabel?: string;
};

const DEFAULT_ADMIN_STATS: AdminStats = {
  totalSiswa: 0,
  totalGuru: 0,
  siswaLulus: 0,
  siswaTidakLulus: 0,
};

function countFromRows(rows: unknown[]) {
  const firstRow = rows[0] as { count?: string | number } | undefined;
  return Number(firstRow?.count ?? 0);
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [students, teachers, passed, failed] = await Promise.all([
      db.query("SELECT COUNT(*)::int AS count FROM students"),
      db.query("SELECT COUNT(*)::int AS count FROM teachers"),
      db.query(
        "SELECT COUNT(*)::int AS count FROM grades WHERE LOWER(COALESCE(status, '')) = 'lulus'",
      ),
      db.query(
        "SELECT COUNT(*)::int AS count FROM grades WHERE LOWER(COALESCE(status, '')) = 'tidak lulus'",
      ),
    ]);

    return {
      totalSiswa: countFromRows(students.rows),
      totalGuru: countFromRows(teachers.rows),
      siswaLulus: countFromRows(passed.rows),
      siswaTidakLulus: countFromRows(failed.rows),
    };
  } catch {
    return DEFAULT_ADMIN_STATS;
  }
}

export function getRoleDashboardCopy(role: UserRole): RoleDashboardCopy {
  const shared = {
    role,
    roleLabel: ROLE_LABELS[role],
    comingSoonLabel: "Akan tersedia pada phase berikutnya",
  };

  switch (role) {
    case "admin":
      return {
        ...shared,
        title: "Dashboard Admin",
        description:
          "Pantau ringkasan siswa, guru, dan status kelulusan dari satu tempat.",
      };
    case "guru":
      return {
        ...shared,
        title: "Dashboard Guru",
        description: "Kelola alur nilai siswa sesuai peran guru.",
        entryHeading: "Pengolahan Nilai",
        entryBody: "Masuk ke alur input, validasi, dan rekap nilai siswa.",
      };
    case "siswa":
      return {
        ...shared,
        title: "Dashboard Siswa",
        description: "Lihat informasi nilai dan laporan belajar pribadi.",
        entryHeading: "Nilai Saya",
        entryBody: "Lihat nilai pribadi, nilai akhir, status kelulusan, dan laporan.",
      };
  }
}
