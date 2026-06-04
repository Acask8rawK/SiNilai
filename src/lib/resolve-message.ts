export type AdminMessageContext = "akun" | "siswa" | "guru";

const ENTITY_LABELS: Record<AdminMessageContext, string> = {
  akun: "Akun",
  siswa: "Siswa",
  guru: "Guru",
};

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
