import { db } from "@/lib/db";

export const MAX_REPORT_ROWS = 200;
export const REPORT_QUERY_LIMIT = MAX_REPORT_ROWS + 1;

export const REPORT_STATUS_VALUES = ["Lulus", "Tidak Lulus"] as const;
export type ReportStatus = (typeof REPORT_STATUS_VALUES)[number];

export type ReportFilters = {
  q: string;
  kelas: string;
  status: ReportStatus | null;
};

export type ReportQuery = {
  whereSql: string;
  params: unknown[];
  limit: number;
};

export type ReportClassOption = {
  value: string;
  label: string;
};

export type ReportDbRow = {
  id: number;
  studentId: number;
  nis: string;
  studentName: string;
  className: string;
  teacherId: number;
  teacherName: string;
  teacherCode: string;
  subject: string;
  taskScore: number;
  utsScore: number;
  uasScore: number;
  finalScore: number;
  status: ReportStatus;
  validatedAt: Date | null;
};

export type ReportRun = {
  filters: ReportFilters;
  rows: ReportDbRow[];
  hitCap: boolean;
};

const TRIMMED_SEARCH_MAX_LENGTH = 100;

function readFirstString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function normalizeSearchText(value: string) {
  return value.replace(/[%_]/g, "").trim().slice(0, TRIMMED_SEARCH_MAX_LENGTH);
}

function normalizeClassName(value: string) {
  return value.replace(/[%_]/g, "").trim().slice(0, 40);
}

function isReportStatus(value: string): value is ReportStatus {
  return (REPORT_STATUS_VALUES as readonly string[]).includes(value);
}

export function parseReportFilters(
  source:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | { searchParams?: Promise<Record<string, string | string[] | undefined>> }
    | { searchParams?: Record<string, string | string[] | undefined> }
    | null
    | undefined,
): ReportFilters {
  if (!source) {
    return { q: "", kelas: "", status: null };
  }

  if (source instanceof URLSearchParams) {
    const q = readFirstString(source.get("q") ?? undefined);
    const kelas = readFirstString(source.get("kelas") ?? undefined);
    const status = readFirstString(source.get("status") ?? undefined);
    return normalizeFilters({ q, kelas, status });
  }

  if ("searchParams" in source && source.searchParams) {
    const params = source.searchParams;
    if (params instanceof Promise || typeof (params as Promise<unknown>).then === "function") {
      throw new Error(
        "parseReportFilters menerima objek searchParams yang sudah di-resolve; gunakan await di halaman.",
      );
    }
    return parseReportFilters(params as Record<string, string | string[] | undefined>);
  }

  const q = readFirstString(source.q);
  const kelas = readFirstString(source.kelas);
  const status = readFirstString(source.status);
  return normalizeFilters({ q, kelas, status });
}

function normalizeFilters(input: { q: string; kelas: string; status: string }): ReportFilters {
  const q = normalizeSearchText(input.q);
  const kelas = normalizeClassName(input.kelas);
  const statusCandidate = input.status.trim();
  const status = isReportStatus(statusCandidate) ? statusCandidate : null;

  return { q, kelas, status };
}

export function buildReportQuery(filters: ReportFilters): ReportQuery {
  const where: string[] = ["1 = 1"];
  const params: unknown[] = [];

  if (filters.q) {
    params.push(filters.q);
    const idx = params.length;
    where.push(
      `(s.name ILIKE '%' || $${idx} || '%' OR s.nis ILIKE '%' || $${idx} || '%')`,
    );
  }

  if (filters.kelas) {
    params.push(filters.kelas);
    const idx = params.length;
    where.push(`s.class_name = $${idx}`);
  }

  if (filters.status) {
    params.push(filters.status);
    const idx = params.length;
    where.push(`g.status = $${idx}`);
  }

  return {
    whereSql: where.join(" AND "),
    params,
    limit: REPORT_QUERY_LIMIT,
  };
}

const REPORT_SELECT = `
  SELECT
    g.id,
    g.student_id,
    s.nis,
    s.name AS student_name,
    s.class_name,
    g.teacher_id,
    t.name AS teacher_name,
    t.teacher_id AS teacher_code,
    t.subject,
    g.task_score,
    g.uts_score,
    g.uas_score,
    g.final_score,
    g.status,
    g.validated_at
  FROM grades g
  JOIN students s ON s.id = g.student_id
  LEFT JOIN teachers t ON t.id = g.teacher_id
`;

type ReportRawRow = {
  id: number | string;
  student_id: number | string;
  nis: string;
  student_name: string;
  class_name: string;
  teacher_id: number | string | null;
  teacher_name: string | null;
  teacher_code: string | null;
  subject: string | null;
  task_score: number | string;
  uts_score: number | string;
  uas_score: number | string;
  final_score: number | string;
  status: ReportStatus;
  validated_at: Date | string | null;
};

function toNumber(value: number | string | null | undefined) {
  return Number(value ?? 0);
}

function mapReportRow(row: ReportRawRow): ReportDbRow {
  return {
    id: toNumber(row.id),
    studentId: toNumber(row.student_id),
    nis: row.nis ?? "",
    studentName: row.student_name ?? "",
    className: row.class_name ?? "",
    teacherId: row.teacher_id === null ? 0 : toNumber(row.teacher_id),
    teacherName: row.teacher_name ?? "",
    teacherCode: row.teacher_code ?? "",
    subject: row.subject ?? "",
    taskScore: toNumber(row.task_score),
    utsScore: toNumber(row.uts_score),
    uasScore: toNumber(row.uas_score),
    finalScore: toNumber(row.final_score),
    status: row.status,
    validatedAt: row.validated_at ? new Date(row.validated_at) : null,
  };
}

export async function runReportQuery(filters: ReportFilters): Promise<ReportRun> {
  const query = buildReportQuery(filters);
  const result = await db.query<ReportRawRow>(
    `${REPORT_SELECT}
      WHERE ${query.whereSql}
      ORDER BY s.class_name ASC NULLS LAST, s.name ASC, t.subject ASC NULLS LAST, g.id ASC
      LIMIT ${query.limit}`,
    query.params,
  );

  const fetched = result.rows.map(mapReportRow);
  const hitCap = fetched.length > MAX_REPORT_ROWS;
  const rows = hitCap ? fetched.slice(0, MAX_REPORT_ROWS) : fetched;

  return { filters, rows, hitCap };
}

export async function listReportClassOptions(): Promise<ReportClassOption[]> {
  const result = await db.query<{ class_name: string | null }>(
    `SELECT DISTINCT class_name
       FROM students
      WHERE class_name IS NOT NULL AND class_name <> ''
      ORDER BY class_name ASC
      LIMIT 100`,
  );

  return result.rows
    .map((row) => (row.class_name ?? "").trim())
    .filter((value) => value.length > 0)
    .map((value) => ({ value, label: value }));
}

export function reportFiltersToQueryString(filters: ReportFilters) {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }
  if (filters.kelas) {
    params.set("kelas", filters.kelas);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }

  const text = params.toString();
  return text ? `?${text}` : "";
}
