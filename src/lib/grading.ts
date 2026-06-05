export const WEIGHT_TASK = 0.3;
export const WEIGHT_UTS = 0.3;
export const WEIGHT_UAS = 0.4;
export const PASSING_SCORE_THRESHOLD = 70;

export type GradeStatus = "Lulus" | "Tidak Lulus";

export function computeFinalScore(taskScore: number, utsScore: number, uasScore: number) {
  const rawScore = taskScore * WEIGHT_TASK + utsScore * WEIGHT_UTS + uasScore * WEIGHT_UAS;
  return Math.round(rawScore * 100) / 100;
}

export function computeStatus(finalScore: number): GradeStatus {
  return finalScore >= PASSING_SCORE_THRESHOLD ? "Lulus" : "Tidak Lulus";
}

export function isScoreInRange(score: number) {
  return Number.isFinite(score) && score >= 0 && score <= 100;
}
