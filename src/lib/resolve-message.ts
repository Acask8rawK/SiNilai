export type AdminMessageContext = "akun" | "siswa" | "guru";

const ENTITY_LABELS: Record<AdminMessageContext, string> = {
  akun: "Akun",
  siswa: "Siswa",
  guru: "Guru",
};

export function resolveGradeMessage(message: string | string[] | undefined) {
  const code = Array.isArray(message) ? message[0] : message;

  switch (code) {
    case "created":
      return "Nilai berhasil dibuat.";
    case "updated":
      return "Nilai berhasil diperbarui.";
    case "validated":
      return "Nilai berhasil divalidasi.";
    case "reopened":
      return "Nilai berhasil dibuka kembali.";
    case "required":
      return "Nilai tugas, UTS, dan UAS wajib diisi.";
    case "invalid-range":
      return "Nilai harus antara 0 dan 100.";
    case "duplicate":
      return "Nilai untuk siswa ini sudah ada. Gunakan Ubah untuk memperbarui.";
    case "locked":
      return "Nilai sudah divalidasi. Buka kembali jika perlu mengubah.";
    case "incomplete":
      return "Lengkapi semua nilai (tugas, UTS, UAS) sebelum validasi.";
    case "unauthorized":
      return "Anda tidak memiliki akses ke nilai ini.";
    case "notfound":
      return "Nilai tidak ditemukan.";
    case "error":
      return "Gagal memproses nilai. Coba lagi.";
    default:
      return null;
  }
}

export function resolveAdminMessage(
  message: string | string[] | undefined,
  context: AdminMessageContext = "akun",
) {
  const code = Array.isArray(message) ? message[0] : message;
  const entity = ENTITY_LABELS[context];

  switch (code) {
    case "created":
      return `${entity} berhasil dibuat.`;
    case "updated":
      return `${entity} berhasil diperbarui.`;
    case "deleted":
      return `${entity} berhasil dihapus.`;
    case "duplicate":
      if (context === "siswa") return "NIS sudah dipakai.";
      if (context === "guru") return "ID guru sudah dipakai.";
      return "Username sudah dipakai. Gunakan username lain.";
    case "required":
      if (context === "siswa") return "NIS, nama, dan kelas wajib diisi.";
      if (context === "guru") return "ID guru, nama, dan mata pelajaran wajib diisi.";
      return "Username dan password wajib diisi.";
    case "invalid":
      return "Data yang dikirim tidak valid. Periksa kembali isian Anda.";
    case "notfound":
      return `${entity} tidak ditemukan.`;
    case "error":
      return "Gagal memproses permintaan. Coba lagi.";
    default:
      return null;
  }
}
