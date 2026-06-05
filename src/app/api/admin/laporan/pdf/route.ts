import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { requireAdmin } from "@/lib/auth";
import {
  parseReportFilters,
  runReportQuery,
  type ReportDbRow,
  type ReportFilters,
} from "@/lib/report-filters";

export const dynamic = "force-dynamic";

const PAGE_MARGIN_X = 12;
const PAGE_MARGIN_Y = 16;
const PAGE_WIDTH = 297; // A4 landscape width in mm
const PAGE_HEIGHT = 210; // A4 landscape height in mm
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN_X * 2;
const ROW_HEIGHT = 8;
const HEADER_HEIGHT = 9;
const TABLE_BOTTOM_LIMIT = PAGE_HEIGHT - 16;

type Column = {
  key: string;
  label: string;
  width: number;
  align?: "left" | "right" | "center";
};

const TABLE_COLUMNS: Column[] = [
  { key: "no", label: "No", width: 10, align: "center" },
  { key: "nis", label: "NIS", width: 22, align: "left" },
  { key: "nama", label: "Nama Siswa", width: 36, align: "left" },
  { key: "kelas", label: "Kelas", width: 18, align: "left" },
  { key: "guru", label: "Guru Pengampu", width: 30, align: "left" },
  { key: "mapel", label: "Mata Pelajaran", width: 32, align: "left" },
  { key: "tugas", label: "Tugas", width: 16, align: "right" },
  { key: "uts", label: "UTS", width: 16, align: "right" },
  { key: "uas", label: "UAS", width: 16, align: "right" },
  { key: "akhir", label: "Akhir", width: 18, align: "right" },
  { key: "status", label: "Status", width: 22, align: "center" },
  { key: "validasi", label: "Validasi", width: 24, align: "center" },
];

function formatScore(score: number) {
  return score.toFixed(2);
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
  return `laporan-nilai-admin${slug}.pdf`;
}

function buildHeader(doc: jsPDF, title: string, subtitle: string, filterLine: string) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("SiNilai - Laporan Nilai Admin", PAGE_MARGIN_X, PAGE_MARGIN_Y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Rekap nilai siswa hasil pengolahan guru", PAGE_MARGIN_X, PAGE_MARGIN_Y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(title, PAGE_MARGIN_X, PAGE_MARGIN_Y + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, PAGE_MARGIN_X, PAGE_MARGIN_Y + 16);
  doc.text(filterLine, PAGE_MARGIN_X, PAGE_MARGIN_Y + 21);

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(PAGE_MARGIN_X, PAGE_MARGIN_Y + 24, PAGE_WIDTH - PAGE_MARGIN_X, PAGE_MARGIN_Y + 24);
}

function drawTableHeader(doc: jsPDF, y: number) {
  let x = PAGE_MARGIN_X;
  doc.setFillColor(241, 245, 249);
  doc.rect(PAGE_MARGIN_X, y, CONTENT_WIDTH, HEADER_HEIGHT, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  for (const column of TABLE_COLUMNS) {
    const cellX = x + 2;
    const cellY = y + 6;
    if (column.align === "right") {
      doc.text(column.label, x + column.width - 2, cellY, { align: "right" });
    } else if (column.align === "center") {
      doc.text(column.label, x + column.width / 2, cellY, { align: "center" });
    } else {
      doc.text(column.label, cellX, cellY);
    }
    x += column.width;
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(PAGE_MARGIN_X, y + HEADER_HEIGHT, PAGE_WIDTH - PAGE_MARGIN_X, y + HEADER_HEIGHT);
}

function drawRow(doc: jsPDF, row: ReportDbRow, index: number, y: number) {
  if (index % 2 === 0) {
    doc.setFillColor(248, 250, 252);
    doc.rect(PAGE_MARGIN_X, y, CONTENT_WIDTH, ROW_HEIGHT, "F");
  }

  let x = PAGE_MARGIN_X;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);

  const cells: Record<string, { text: string; align?: "left" | "right" | "center" }> = {
    no: { text: String(index + 1), align: "center" },
    nis: { text: row.nis || "-", align: "left" },
    nama: { text: row.studentName || "-", align: "left" },
    kelas: { text: row.className || "-", align: "left" },
    guru: { text: row.teacherName || "-", align: "left" },
    mapel: { text: row.subject || "-", align: "left" },
    tugas: { text: formatScore(row.taskScore), align: "right" },
    uts: { text: formatScore(row.utsScore), align: "right" },
    uas: { text: formatScore(row.uasScore), align: "right" },
    akhir: { text: formatScore(row.finalScore), align: "right" },
    status: { text: row.status, align: "center" },
    validasi: { text: row.validatedAt ? "Tervalidasi" : "Belum validasi", align: "center" },
  };

  for (const column of TABLE_COLUMNS) {
    const cell = cells[column.key];
    const cellX = x + 2;
    const cellY = y + 5.5;
    const align = cell.align ?? column.align ?? "left";
    const availableWidth = column.width - 4;
    const truncated = doc.splitTextToSize(cell.text, availableWidth)[0] ?? "";

    if (align === "right") {
      doc.text(truncated, x + column.width - 2, cellY, { align: "right" });
    } else if (align === "center") {
      doc.text(truncated, x + column.width / 2, cellY, { align: "center" });
    } else {
      doc.text(truncated, cellX, cellY);
    }

    x += column.width;
  }

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.2);
  doc.line(PAGE_MARGIN_X, y + ROW_HEIGHT, PAGE_WIDTH - PAGE_MARGIN_X, y + ROW_HEIGHT);
}

function buildReportPdf(rows: ReportDbRow[], filters: ReportFilters, hitCap: boolean) {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });

  const generatedAt = new Date().toISOString().replace("T", " ").slice(0, 19);
  const title = "Rekap Nilai Siswa";
  const subtitle = `Dicetak pada ${generatedAt} UTC`;
  const filterLine = `Filter aktif: ${describeFilters(filters)}`;

  buildHeader(doc, title, subtitle, filterLine);

  const totalRows = rows.length;
  const totalSiswa = new Set(rows.map((row) => row.studentId)).size;
  const rataRata =
    totalRows > 0 ? rows.reduce((sum, row) => sum + row.finalScore, 0) / totalRows : 0;
  const jumlahLulus = rows.filter((row) => row.status === "Lulus").length;
  const jumlahTervalidasi = rows.filter((row) => row.validatedAt !== null).length;

  const summaryY = PAGE_MARGIN_Y + 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Ringkasan Laporan", PAGE_MARGIN_X, summaryY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const summaryLines = [
    `Jumlah baris nilai: ${totalRows}`,
    `Siswa terlapor: ${totalSiswa}`,
    `Rata-rata nilai akhir: ${formatScore(rataRata)}`,
    `Lulus: ${jumlahLulus} | Tidak Lulus: ${Math.max(totalRows - jumlahLulus, 0)} | Tervalidasi: ${jumlahTervalidasi}`,
  ];
  summaryLines.forEach((line, index) => {
    doc.text(line, PAGE_MARGIN_X, summaryY + 5 + index * 4.5);
  });

  const tableTop = summaryY + 5 + summaryLines.length * 4.5 + 4;
  drawTableHeader(doc, tableTop);

  let cursorY = tableTop + HEADER_HEIGHT;

  if (rows.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Tidak ada baris nilai yang cocok dengan filter aktif. Sesuaikan filter untuk menampilkan data.",
      PAGE_MARGIN_X,
      cursorY + 8,
    );
  } else {
    rows.forEach((row, index) => {
      if (cursorY + ROW_HEIGHT > TABLE_BOTTOM_LIMIT) {
        doc.addPage();
        buildHeader(doc, title, subtitle, filterLine);
        const continuedY = PAGE_MARGIN_Y + 30;
        drawTableHeader(doc, continuedY);
        cursorY = continuedY + HEADER_HEIGHT;
      }

      drawRow(doc, row, index, cursorY);
      cursorY += ROW_HEIGHT;
    });
  }

  const footerY = PAGE_HEIGHT - 10;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Laporan admin ini dihasilkan otomatis oleh SiNilai dari data nilai yang sudah tersimpan di database.",
    PAGE_MARGIN_X,
    footerY,
  );

  if (hitCap) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(217, 119, 6);
    doc.text(
      "Catatan: hasil difilter mencapai batas 200 baris sehingga hanya baris terlapor yang dicetak.",
      PAGE_MARGIN_X,
      footerY - 4,
    );
  }

  return doc;
}

function pdfResponse(doc: jsPDF, filename: string) {
  const arrayBuffer = doc.output("arraybuffer");
  const buffer = Buffer.from(arrayBuffer);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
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
  const doc = buildReportPdf(rows, filters, hitCap);

  return pdfResponse(doc, filename);
}
