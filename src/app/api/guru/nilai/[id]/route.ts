import { NextResponse, type NextRequest } from "next/server";
import { isScoreInRange } from "@/lib/grading";
import { getGradeByIdForTeacher, reopenGrade, updateGrade, validateGrade } from "@/lib/grades";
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

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);

  if (!teacher) {
    return redirectTo("/guru/nilai", "unauthorized", request);
  }

  const { id: idParam } = await ctx.params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    return redirectTo("/guru/nilai", "notfound", request);
  }

  const formData = await request.formData();
  const actionRaw = formData.get("action");
  const action = typeof actionRaw === "string" ? actionRaw : "update";

  if (action === "validate") {
    const grade = await getGradeByIdForTeacher(id, teacher.id);
    if (!grade) return redirectTo("/guru/nilai", "notfound", request);
    if (!isScoreInRange(grade.taskScore) || !isScoreInRange(grade.utsScore) || !isScoreInRange(grade.uasScore)) {
      return redirectTo("/guru/nilai", "incomplete", request);
    }

    const result = await validateGrade(id, teacher.id, session.userId);
    if (result.status === "locked") {
      return redirectTo("/guru/nilai", "locked", request);
    }
    if (result.status === "notfound") {
      return redirectTo("/guru/nilai", "notfound", request);
    }
    return redirectTo("/guru/nilai", "validated", request);
  }

  if (action === "reopen") {
    const changed = await reopenGrade(id, teacher.id);
    return redirectTo("/guru/nilai", changed > 0 ? "reopened" : "notfound", request);
  }

  const existing = await getGradeByIdForTeacher(id, teacher.id);
  if (!existing) {
    return redirectTo("/guru/nilai", "notfound", request);
  }
  if (existing.validatedAt) {
    return redirectTo(`/guru/nilai/${id}/edit`, "locked", request);
  }

  const taskScore = parseScore(formData.get("task_score"));
  const utsScore = parseScore(formData.get("uts_score"));
  const uasScore = parseScore(formData.get("uas_score"));

  if (taskScore === null || utsScore === null || uasScore === null) {
    return redirectTo(`/guru/nilai/${id}/edit`, "required", request);
  }

  if (!isScoreInRange(taskScore) || !isScoreInRange(utsScore) || !isScoreInRange(uasScore)) {
    return redirectTo(`/guru/nilai/${id}/edit`, "invalid-range", request);
  }

  try {
    const changed = await updateGrade({ id, teacherId: teacher.id, taskScore, utsScore, uasScore });
    if (changed > 0) {
      return redirectTo("/guru/nilai", "updated", request);
    }
  } catch {
    return redirectTo(`/guru/nilai/${id}/edit`, "error", request);
  }

  const after = await getGradeByIdForTeacher(id, teacher.id);
  if (!after) {
    return redirectTo("/guru/nilai", "notfound", request);
  }
  return redirectTo(`/guru/nilai/${id}/edit`, "locked", request);
}
