export type Sex = "male" | "female" | "other";

export function getActivityFactor(level: "sedentary" | "light" | "moderate" | "very_active"): number {
  switch (level) {
    case "sedentary":
      return 1.2;
    case "light":
      return 1.375;
    case "moderate":
      return 1.55;
    case "very_active":
      return 1.725;
    default:
      return 1.2;
  }
}

export function calculateBmr(input: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: Sex;
}): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  if (input.sex === "male") return base + 5;
  if (input.sex === "female") return base - 161;
  return base - 78;
}

export function calculateTdee(bmr: number, factor: number): number {
  return bmr * factor;
}

export function clampStage(score: number): "lean" | "standard" | "fit" | "chubby" {
  if (score <= -220) return "lean";
  if (score >= 260) return "chubby";
  if (score >= 120) return "fit";
  return "standard";
}

export function moodFromDelta(delta: number): "low" | "normal" | "good" | "great" {
  if (delta <= -700 || delta >= 700) return "low";
  if (delta <= -500 || delta >= 450) return "normal";
  if (delta <= -150 || delta >= 180) return "good";
  return "great";
}

export const EXERCISE_MET: Record<string, number> = {
  walking: 3.5,
  jogging: 7,
  cycling: 8,
  swim: 6,
  yoga: 2.5,
  hiit: 9,
  strength: 6,
};

export function estimateBurnedKcal(weightKg: number, minutes: number, met: number): number {
  const hours = minutes / 60;
  return Math.round(met * weightKg * hours);
}
