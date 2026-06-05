import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireAdmin } from "@/lib/auth";
import {
  parseReportFilters,
  runReportQuery,
  type ReportDbRow,
  type ReportFilters,
} from "@/lib/report-filters";

export const dynamic = "force-dynamic";

const HEADER_LABELS = [
  "No",
  "NIS",
  "Nama Siswa",
  "Kelas",
  "Guru Pengampu",
  "Mata Pelajaran",
  "Tugas",
  "UTS",
  "UAS",
  "Nilai Akhir",
  "Status",
  "Validasi",
  "Tanggal Validasi",
] as const;

function formatScore(score: number) {
  return Number(score.toFixed(2));
}

function sanitizeFilenameToken(value: string, fallback: string) {
  const cleaned = value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  if (!cleaned) {
    return fallback;
  }

  return cleaned.slice(0, 48);
}

function buildFilterSlug(filters: ReportFilters) {
  const parts: string[] = [];
  if (filters.kelas) {
    parts.push(`kelas-${sanitizeFilenameToken(filters.kelas, "umum")}`);
  }
  if (filters.status) {
    parts.push(`status-${sanitizeFilenameToken(filters.status, "semua")}`);
  }
  if (filters.q) {
    parts.push(`cari-${sanitizeFilenameToken(filters.q, "kueri")}`);
  }
  return parts.length > 0 ? `-${parts.join("-")}` : "";
}

function buildReportFileName(filters: ReportFilters) {
  const slug = buildFilterSlug(filters);
  return `laporan-nilai-admin${slug}.xlsx`;
}

function describeFilters(filters: ReportFilters) {
  const parts: string[] = [];
  if (filters.q) {
    parts.push(`kata kunci "${filters.q}"`);
  }
  if (filters.kelas) {
    parts.push(`kelas ${filters.kelas}`);
  }
  if (filters.status) {
    parts.push(`status ${filters.status}`);
  }
  return parts.length === 0 ? "Tanpa filter tambahan" : parts.join(", ");
}

function buildMetadataRows(filters: ReportFilters, hitCap: boolean, rows: ReportDbRow[]) {
  const totalRows = rows.length;
  const totalSiswa = new Set(rows.map((row) => row.studentId)).size;
  const rataRata =
    totalRows > 0 ? rows.reduce((sum, row) => sum + row.finalScore, 0) / totalRows : 0;
  const lulus = rows.filter((row) => row.status === "Lulus").length;
  const tervalidasi = rows.filter((row) => row.validatedAt !== null).length;
  const generatedAt = new Date().toISOString().replace("T", " ").slice(0, 19);

  return [
    ["SiNilai - Laporan Nilai Admin"],
    ["Dicetak pada", generatedAt + " UTC"],
    ["Filter aktif", describeFilters(filters)],
    ["Jumlah baris", totalRows],
    ["Siswa terlapor", totalSiswa],
    ["Rata-rata nilai akhir", formatScore(rataRata)],
    ["Lulus", lulus],
    ["Tidak Lulus", Math.max(totalRows - lulus, 0)],
    ["Tervalidasi", tervalidasi],
    ["Batas baris tercapai", hitCap ? "Ya" : "Tidak"],
    [],
  ];
}

function buildDetailRows(rows: ReportDbRow[]) {
  return rows.map((row, index) => [
    index + 1,
    row.nis || "-",
    row.studentName || "-",
    row.className || "-",
    row.teacherName || "-",
    row.subject || "-",
    formatScore(row.taskScore),
    formatScore(row.utsScore),
    formatScore(row.uasScore),
    formatScore(row.finalScore),
    row.status,
    row.validatedAt ? "Tervalidasi" : "Belum validasi",
    row.validatedAt ? row.validatedAt.toISOString() : "",
  ]);
}

function buildWorkbook(rows: ReportDbRow[], filters: ReportFilters, hitCap: boolean) {
  const metadata = buildMetadataRows(filters, hitCap, rows);
  const data = buildDetailRows(rows);

  const aoa: (string | number)[][] = [
    ...metadata,
    [...HEADER_LABELS],
    ...data,
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);

  worksheet["!cols"] = [
    { wch: 5 },
    { wch: 12 },
    { wch: 28 },
    { wch: 12 },
    { wch: 24 },
    { wch: 24 },
    { wch: 8 },
    { wch: 8 },
    { wch: 8 },
    { wch: 12 },
    { wch: 12 },
    { wch: 16 },
    { wch: 22 },
  ];

  const headerRowIndex = metadata.length; // 0-based row of the column header
  const firstDetailRow = headerRowIndex + 1;
  const lastDetailRow = firstDetailRow + data.length - 1;
  if (lastDetailRow >= firstDetailRow) {
    worksheet["!autofilter"] = {
      ref: `A${headerRowIndex + 1}:M${lastDetailRow + 1}`,
    };
    worksheet["!freeze"] = { xSplit: 0, ySplit: headerRowIndex + 1 };
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Nilai");

  return workbook;
}

function excelResponse(workbook: XLSX.WorkBook, filename: string) {
  const arrayBuffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  const buffer = Buffer.from(arrayBuffer);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: Request) {
  await requireAdmin();

  const url = new URL(request.url);
  const filters = parseReportFilters(url.searchParams);
  const { rows, hitCap } = await runReportQuery(filters);

  const filename = buildReportFileName(filters);
  const workbook = buildWorkbook(rows, filters, hitCap);

  return excelResponse(workbook, filename);
}
