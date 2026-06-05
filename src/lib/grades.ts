import { db } from "@/lib/db";
import { computeFinalScore, computeStatus } from "@/lib/grading";

export const MAX_GRADE_ROWS = 200;
export const GRADE_QUERY_LIMIT = MAX_GRADE_ROWS + 1;

export type GradeRow = {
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
  status: "Lulus" | "Tidak Lulus";
  validatedAt: Date | null;
  validatedBy: number | null;
};

export type GradeSummary = {
  total: number;
  validated: number;
  passed: number;
  failed: number;
};

type GradeDbRow = {
  id: number | string;
  student_id: number | string;
  nis: string;
  student_name: string;
  class_name: string;
  teacher_id: number | string;
  teacher_name: string;
  teacher_code: string;
  subject: string;
  task_score: number | string;
  uts_score: number | string;
  uas_score: number | string;
  final_score: number | string;
  status: "Lulus" | "Tidak Lulus";
  validated_at: Date | string | null;
  validated_by: number | string | null;
};

type SummaryRow = {
  total: number | string;
  validated: number | string;
  passed: number | string;
  failed: number | string;
};

function toNumber(value: number | string | null | undefined) {
  return Number(value ?? 0);
}

function mapGradeRow(row: GradeDbRow): GradeRow {
  return {
    id: toNumber(row.id),
    studentId: toNumber(row.student_id),
    nis: row.nis ?? "",
    studentName: row.student_name ?? "",
    className: row.class_name ?? "",
    teacherId: toNumber(row.teacher_id),
    teacherName: row.teacher_name ?? "",
    teacherCode: row.teacher_code ?? "",
    subject: row.subject ?? "",
    taskScore: toNumber(row.task_score),
    utsScore: toNumber(row.uts_score),
    uasScore: toNumber(row.uas_score),
    finalScore: toNumber(row.final_score),
    status: row.status,
    validatedAt: row.validated_at ? new Date(row.validated_at) : null,
    validatedBy: row.validated_by === null ? null : toNumber(row.validated_by),
  };
}

const GRADE_SELECT = `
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
    g.validated_at,
    g.validated_by
  FROM grades g
  JOIN students s ON s.id = g.student_id
  LEFT JOIN teachers t ON t.id = g.teacher_id
`;

export async function listGradesForTeacher(teacherId: number, query: string) {
  const result = await db.query<GradeDbRow>(
    `${GRADE_SELECT}
       WHERE g.teacher_id = $1
         AND ($2::text IS NULL OR s.name ILIKE '%' || $2 || '%' OR s.nis ILIKE '%' || $2 || '%')
       ORDER BY s.name ASC
       LIMIT ${GRADE_QUERY_LIMIT}`,
    [teacherId, query ? query : null],
  );

  return result.rows.map(mapGradeRow);
}

export async function listAllGrades(query: string) {
  const result = await db.query<GradeDbRow>(
    `${GRADE_SELECT}
       WHERE ($1::text IS NULL
          OR s.name ILIKE '%' || $1 || '%'
          OR s.nis ILIKE '%' || $1 || '%'
          OR t.name ILIKE '%' || $1 || '%')
       ORDER BY s.name ASC, t.name ASC
       LIMIT ${GRADE_QUERY_LIMIT}`,
    [query ? query : null],
  );

  return result.rows.map(mapGradeRow);
}

export async function getGradeByIdForTeacher(id: number, teacherId: number) {
  const result = await db.query<GradeDbRow>(
    `${GRADE_SELECT}
       WHERE g.id = $1 AND g.teacher_id = $2
       LIMIT 1`,
    [id, teacherId],
  );
  const row = result.rows[0];
  return row ? mapGradeRow(row) : null;
}

export async function createGrade({
  studentId,
  teacherId,
  taskScore,
  utsScore,
  uasScore,
}: {
  studentId: number;
  teacherId: number;
  taskScore: number;
  utsScore: number;
  uasScore: number;
}) {
  const finalScore = computeFinalScore(taskScore, utsScore, uasScore);
  const status = computeStatus(finalScore);

  await db.query(
    `INSERT INTO grades (student_id, teacher_id, task_score, uts_score, uas_score, final_score, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [studentId, teacherId, taskScore, utsScore, uasScore, finalScore, status],
  );
}

export async function updateGrade({
  id,
  teacherId,
  taskScore,
  utsScore,
  uasScore,
}: {
  id: number;
  teacherId: number;
  taskScore: number;
  utsScore: number;
  uasScore: number;
}) {
  const finalScore = computeFinalScore(taskScore, utsScore, uasScore);
  const status = computeStatus(finalScore);

  const result = await db.query(
    `UPDATE grades
        SET task_score = $1,
            uts_score = $2,
            uas_score = $3,
            final_score = $4,
            status = $5
      WHERE id = $6 AND teacher_id = $7 AND validated_at IS NULL`,
    [taskScore, utsScore, uasScore, finalScore, status, id, teacherId],
  );

  return result.rowCount ?? 0;
}

export async function validateGrade(id: number, teacherId: number, userId: number) {
  const grade = await getGradeByIdForTeacher(id, teacherId);
  if (!grade) return { status: "notfound" as const };

  const finalScore = computeFinalScore(grade.taskScore, grade.utsScore, grade.uasScore);
  const status = computeStatus(finalScore);

  const result = await db.query(
    `UPDATE grades
        SET final_score = $1,
            status = $2,
            validated_at = NOW(),
            validated_by = $3
      WHERE id = $4 AND teacher_id = $5 AND validated_at IS NULL`,
    [finalScore, status, userId, id, teacherId],
  );

  if ((result.rowCount ?? 0) === 0) {
    return { status: "locked" as const };
  }

  return { status: "ok" as const };
}

export async function reopenGrade(id: number, teacherId: number) {
  const result = await db.query(
    `UPDATE grades
        SET validated_at = NULL,
            validated_by = NULL
      WHERE id = $1 AND teacher_id = $2`,
    [id, teacherId],
  );

  return result.rowCount ?? 0;
}

export async function getGradeSummaryForTeacher(teacherId: number, query: string): Promise<GradeSummary> {
  const result = await db.query<SummaryRow>(
    `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE validated_at IS NOT NULL)::int AS validated,
        COUNT(*) FILTER (WHERE status = 'Lulus')::int AS passed,
        COUNT(*) FILTER (WHERE status = 'Tidak Lulus')::int AS failed
       FROM grades g
       JOIN students s ON s.id = g.student_id
      WHERE g.teacher_id = $1
        AND ($2::text IS NULL OR s.name ILIKE '%' || $2 || '%' OR s.nis ILIKE '%' || $2 || '%')`,
    [teacherId, query ? query : null],
  );
  const row = result.rows[0];

  return {
    total: toNumber(row?.total),
    validated: toNumber(row?.validated),
    passed: toNumber(row?.passed),
    failed: toNumber(row?.failed),
  };
}

export async function listStudentsForGradeForm(): Promise<{ rows: { id: number; nis: string; name: string; className: string }[]; hitCap: boolean }> {
  const result = await db.query<{
    id: number | string;
    nis: string;
    name: string;
    class_name: string;
  }>(
    "SELECT id, nis, name, class_name FROM students ORDER BY name ASC LIMIT 501",
  );

  const fetched = result.rows.map((row) => ({
    id: toNumber(row.id),
    nis: row.nis ?? "",
    name: row.name ?? "",
    className: row.class_name ?? "",
  }));
  const hitCap = fetched.length > 500;
  const rows = hitCap ? fetched.slice(0, 500) : fetched;

  return { rows, hitCap };
}
