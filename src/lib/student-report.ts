import { db } from "@/lib/db";
import type { GradeStatus } from "@/lib/grading";

export const MAX_REPORT_ROWS = 200;
const REPORT_QUERY_LIMIT = MAX_REPORT_ROWS + 1;

export type StudentReportIdentity = {
  studentId: number;
  userId: number;
  nis: string;
  studentName: string;
  className: string;
};

export type StudentReportRow = {
  id: number;
  studentId: number;
  nis: string;
  studentName: string;
  className: string;
  teacherId: number | null;
  teacherName: string;
  teacherCode: string;
  subject: string;
  taskScore: number;
  utsScore: number;
  uasScore: number;
  finalScore: number;
  status: GradeStatus;
  validatedAt: Date | null;
};

export type StudentReportResult = {
  student: StudentReportIdentity | null;
  rows: StudentReportRow[];
  hitCap: boolean;
};

type StudentIdentityRow = {
  id: number | string;
  user_id: number | string;
  nis: string;
  student_name: string;
  class_name: string;
};

type StudentReportDbRow = {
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
  status: GradeStatus;
  validated_at: Date | string | null;
};

function toNumber(value: number | string | null | undefined) {
  return Number(value ?? 0);
}

function mapStudentIdentity(row: StudentIdentityRow): StudentReportIdentity {
  return {
    studentId: toNumber(row.id),
    userId: toNumber(row.user_id),
    nis: row.nis ?? "",
    studentName: row.student_name ?? "",
    className: row.class_name ?? "",
  };
}

function mapStudentReportRow(row: StudentReportDbRow): StudentReportRow {
  return {
    id: toNumber(row.id),
    studentId: toNumber(row.student_id),
    nis: row.nis ?? "",
    studentName: row.student_name ?? "",
    className: row.class_name ?? "",
    teacherId: row.teacher_id === null ? null : toNumber(row.teacher_id),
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

export async function getStudentReportByUserId(userId: number): Promise<StudentReportResult> {
  const studentResult = await db.query<StudentIdentityRow>(
    `SELECT s.id, s.user_id, s.nis, s.name AS student_name, s.class_name
       FROM students s
      WHERE s.user_id = $1
      LIMIT 1`,
    [userId],
  );

  const studentRow = studentResult.rows[0];

  if (!studentRow) {
    return {
      student: null,
      rows: [],
      hitCap: false,
    };
  }

  const reportResult = await db.query<StudentReportDbRow>(
    `SELECT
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
      WHERE s.user_id = $1
      ORDER BY t.subject ASC NULLS LAST, t.name ASC NULLS LAST, g.id ASC
      LIMIT ${REPORT_QUERY_LIMIT}`,
    [userId],
  );

  const fetchedRows = reportResult.rows.map(mapStudentReportRow);
  const hitCap = fetchedRows.length > MAX_REPORT_ROWS;

  return {
    student: mapStudentIdentity(studentRow),
    rows: hitCap ? fetchedRows.slice(0, MAX_REPORT_ROWS) : fetchedRows,
    hitCap,
  };
}
