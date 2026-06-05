import { NextResponse, type NextRequest } from "next/server";
import { isScoreInRange } from "@/lib/grading";
import { createGrade } from "@/lib/grades";
import { requireGuru } from "@/lib/auth";
import { getTeacherProfileForUser } from "@/lib/teacher-profile";

export const dynamic = "force-dynamic";

function redirectTo(path: string, message: string, request: NextRequest) {
  const url = new URL(path, request.url);
  url.searchParams.set("message", message);
  return NextResponse.redirect(url, { status: 303 });
}

function parseScore(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const score = Number(value);
  return Number.isFinite(score) ? score : null;
}

export async function POST(request: NextRequest) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);

  if (!teacher) {
    return redirectTo("/guru/nilai/baru", "unauthorized", request);
  }

  const formData = await request.formData();
  const studentRaw = formData.get("student_id");
  const studentId = typeof studentRaw === "string" ? Number(studentRaw) : NaN;
  const taskScore = parseScore(formData.get("task_score"));
  const utsScore = parseScore(formData.get("uts_score"));
  const uasScore = parseScore(formData.get("uas_score"));

  if (!Number.isInteger(studentId) || studentId <= 0 || taskScore === null || utsScore === null || uasScore === null) {
    return redirectTo("/guru/nilai/baru", "required", request);
  }

  if (!isScoreInRange(taskScore) || !isScoreInRange(utsScore) || !isScoreInRange(uasScore)) {
    return redirectTo("/guru/nilai/baru", "invalid-range", request);
  }

  try {
    await createGrade({
      studentId,
      teacherId: teacher.id,
      taskScore,
      utsScore,
      uasScore,
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "23505") {
      return redirectTo("/guru/nilai/baru", "duplicate", request);
    }
    return redirectTo("/guru/nilai/baru", "error", request);
  }

  return redirectTo("/guru/nilai", "created", request);
}
