import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import { requireSiswa } from "@/lib/auth";
import {
  getStudentReportByUserId,
  type StudentReportRow,
} from "@/lib/student-report";

export const dynamic = "force-dynamic";

const PAGE_MARGIN_X = 14;
const PAGE_MARGIN_Y = 16;
const PAGE_WIDTH = 210; // A4 portrait width in mm
const PAGE_HEIGHT = 297; // A4 portrait height in mm
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN_X * 2;
const ROW_HEIGHT = 9;
const HEADER_HEIGHT = 10;
const TABLE_BOTTOM_LIMIT = PAGE_HEIGHT - 24;

function formatScore(score: number) {
  return score.toFixed(2);
}

function sanitizeFilenameToken(value: string, fallback: string) {
  const trimmed = value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  if (!trimmed) {
    return fallback;
  }

  return trimmed.slice(0, 48);
}

function buildReportFileName(
  nis: string | null,
  studentName: string | null,
  username: string,
) {
  const nisToken = sanitizeFilenameToken(nis ?? "", "");
  const nameToken = sanitizeFilenameToken(studentName ?? username, "siswa");
  const base = nisToken ? `laporan-nilai-${nisToken}` : `laporan-nilai-${nameToken}`;
  return `${base}.pdf`;
}

function buildHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("SiNilai", PAGE_MARGIN_X, PAGE_MARGIN_Y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text("Laporan Nilai Pribadi Siswa", PAGE_MARGIN_X, PAGE_MARGIN_Y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(title, PAGE_MARGIN_X, PAGE_MARGIN_Y + 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, PAGE_MARGIN_X, PAGE_MARGIN_Y + 17);

  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(PAGE_MARGIN_X, PAGE_MARGIN_Y + 20, PAGE_WIDTH - PAGE_MARGIN_X, PAGE_MARGIN_Y + 20);
}

type Column = {
  key: string;
  label: string;
  width: number;
  align?: "left" | "right" | "center";
};

const TABLE_COLUMNS: Column[] = [
  { key: "no", label: "No", width: 8, align: "center" },
  { key: "subject", label: "Mata Pelajaran", width: 42, align: "left" },
  { key: "teacher", label: "Guru Pengampu", width: 38, align: "left" },
  { key: "task", label: "Tugas", width: 14, align: "right" },
  { key: "uts", label: "UTS", width: 14, align: "right" },
  { key: "uas", label: "UAS", width: 14, align: "right" },
  { key: "final", label: "Akhir", width: 16, align: "right" },
  { key: "status", label: "Status", width: 24, align: "center" },
];

function drawTableHeader(doc: jsPDF, y: number) {
  let x = PAGE_MARGIN_X;
  doc.setFillColor(241, 245, 249);
  doc.rect(PAGE_MARGIN_X, y, CONTENT_WIDTH, HEADER_HEIGHT, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);

  for (const column of TABLE_COLUMNS) {
    const cellX = x + 2;
    const cellY = y + 6.5;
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

function drawRow(doc: jsPDF, row: StudentReportRow, index: number, y: number) {
  if (index % 2 === 0) {
    doc.setFillColor(248, 250, 252);
    doc.rect(PAGE_MARGIN_X, y, CONTENT_WIDTH, ROW_HEIGHT, "F");
  }

  let x = PAGE_MARGIN_X;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);

  const cells: Record<string, { text: string; align?: "left" | "right" | "center" }> = {
    no: { text: String(index + 1), align: "center" },
    subject: { text: row.subject || "Mata pelajaran belum diatur", align: "left" },
    teacher: { text: row.teacherName || "Guru belum diatur", align: "left" },
    task: { text: formatScore(row.taskScore), align: "right" },
    uts: { text: formatScore(row.utsScore), align: "right" },
    uas: { text: formatScore(row.uasScore), align: "right" },
    final: { text: formatScore(row.finalScore), align: "right" },
    status: { text: row.status, align: "center" },
  };

  for (const column of TABLE_COLUMNS) {
    const cell = cells[column.key];
    const cellX = x + 2;
    const cellY = y + 6;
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

function buildReportPdf(report: Awaited<ReturnType<typeof getStudentReportByUserId>>) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const student = report.student;

  const generatedAt = new Date().toISOString().replace("T", " ").slice(0, 19);
  const headerTitle = student ? student.studentName : "Siswa";
  const headerSubtitle = `Dicetak pada ${generatedAt} UTC`;

  buildHeader(doc, headerTitle, headerSubtitle);

  const summaryY = PAGE_MARGIN_Y + 26;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Identitas Siswa", PAGE_MARGIN_X, summaryY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const identityLines: string[] = [
    `Nama: ${student?.studentName ?? "Belum terhubung"}`,
    `NIS: ${student?.nis ?? "Belum terhubung"}`,
    `Kelas: ${student?.className ?? "Belum terhubung"}`,
  ];

  identityLines.forEach((line, index) => {
    doc.text(line, PAGE_MARGIN_X, summaryY + 6 + index * 5);
  });

  const summaryRightX = PAGE_WIDTH - PAGE_MARGIN_X;
  const totalMapel = report.rows.length;
  const rataRata =
    totalMapel > 0
      ? report.rows.reduce((sum, row) => sum + row.finalScore, 0) / totalMapel
      : 0;
  const jumlahLulus = report.rows.filter((row) => row.status === "Lulus").length;
  const jumlahTervalidasi = report.rows.filter((row) => row.validatedAt !== null).length;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("Ringkasan Nilai", summaryRightX, summaryY, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const summaryLines = [
    `Jumlah Mata Pelajaran: ${totalMapel}`,
    `Rata-rata Nilai Akhir: ${formatScore(rataRata)}`,
    `Status Lulus: ${jumlahLulus} dari ${totalMapel}`,
    `Nilai Tervalidasi: ${jumlahTervalidasi} dari ${totalMapel}`,
  ];

  summaryLines.forEach((line, index) => {
    doc.text(line, summaryRightX, summaryY + 6 + index * 5, { align: "right" });
  });

  const tableTop = summaryY + 6 + identityLines.length * 5 + 8;
  drawTableHeader(doc, tableTop);

  let cursorY = tableTop + HEADER_HEIGHT;

  if (report.rows.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Belum ada nilai yang dapat dicetak untuk siswa ini.",
      PAGE_MARGIN_X,
      cursorY + 8,
    );
  } else {
    report.rows.forEach((row, index) => {
      if (cursorY + ROW_HEIGHT > TABLE_BOTTOM_LIMIT) {
        doc.addPage();
        buildHeader(doc, headerTitle, headerSubtitle);
        const continuedY = PAGE_MARGIN_Y + 30;
        drawTableHeader(doc, continuedY);
        cursorY = continuedY + HEADER_HEIGHT;
      }

      drawRow(doc, row, index, cursorY);
      cursorY += ROW_HEIGHT;
    });
  }

  const footerY = PAGE_HEIGHT - 12;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Laporan ini dihasilkan otomatis oleh portal siswa SiNilai dan hanya menampilkan data nilai milik akun siswa yang sedang login.",
    PAGE_MARGIN_X,
    footerY,
  );

  if (report.hitCap) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(217, 119, 6);
    doc.text(
      "Catatan: data nilai melebihi 200 baris sehingga hanya 200 baris pertama yang dicetak.",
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

export async function GET() {
  const session = await requireSiswa();
  const report = await getStudentReportByUserId(session.userId);
  const filename = buildReportFileName(
    report.student?.nis ?? null,
    report.student?.studentName ?? null,
    session.username,
  );
  const doc = buildReportPdf(report);

  return pdfResponse(doc, filename);
}
