import { db } from "@/lib/db";

export type TeacherProfile = {
  id: number;
  teacherId: string;
  name: string;
  subject: string;
};

type TeacherProfileRow = {
  id: number | string;
  teacher_id: string;
  name: string;
  subject: string;
};

export async function getTeacherProfileForUser(userId: number): Promise<TeacherProfile | null> {
  const result = await db.query<TeacherProfileRow>(
    "SELECT id, teacher_id, name, subject FROM teachers WHERE user_id = $1 LIMIT 1",
    [userId],
  );
  const row = result.rows[0];

  if (!row) {
    return null;
  }

  return {
    id: Number(row.id),
    teacherId: row.teacher_id ?? "",
    name: row.name ?? "",
    subject: row.subject ?? "",
  };
}
