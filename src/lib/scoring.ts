export const SCORING = {
  BASE_POINTS: { easy: 5, medium: 10, hard: 20 } as const,
  TIME_BONUS_MULTIPLIER: 0.5,
  WRONG_PENALTY_RATIO: 0.5,
  TIMEOUT_PENALTY_RATIO: 0.25,
  STREAK_THRESHOLDS: [
    { streak: 3, multiplier: 1.2 },
    { streak: 5, multiplier: 1.5 },
    { streak: 10, multiplier: 2.0 },
  ],
} as const;

export type Difficulty = "easy" | "medium" | "hard";

export function calculatePoints(params: {
  difficulty: Difficulty;
  isCorrect: boolean;
  isTimeout: boolean;
  timeTakenMs: number;
  timeLimitMs: number;
  currentStreak: number;
}): number {
  const base = SCORING.BASE_POINTS[params.difficulty];

  if (params.isTimeout) {
    return -Math.round(base * SCORING.TIMEOUT_PENALTY_RATIO);
  }

  if (!params.isCorrect) {
    return -Math.round(base * SCORING.WRONG_PENALTY_RATIO);
  }

  // Correct answer: base + time bonus + streak multiplier
  const timeRatio = Math.max(0, 1 - params.timeTakenMs / params.timeLimitMs);
  const timeBonus = Math.round(base * SCORING.TIME_BONUS_MULTIPLIER * timeRatio);

  let streakMultiplier = 1;
  for (const t of SCORING.STREAK_THRESHOLDS) {
    if (params.currentStreak >= t.streak) streakMultiplier = t.multiplier;
  }

  return Math.round((base + timeBonus) * streakMultiplier);
}

const LEVELS = [
  { min: 0, level: 1, title: "Beginner" },
  { min: 100, level: 2, title: "Learner" },
  { min: 300, level: 3, title: "Scholar" },
  { min: 600, level: 4, title: "Expert" },
  { min: 1000, level: 5, title: "Master" },
  { min: 2000, level: 6, title: "Grandmaster" },
  { min: 5000, level: 7, title: "Legend" },
] as const;

export function getLevel(totalPoints: number): {
  level: number;
  title: string;
  nextLevelAt: number | null;
} {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalPoints >= LEVELS[i].min) {
      return {
        level: LEVELS[i].level,
        title: LEVELS[i].title,
        nextLevelAt: i < LEVELS.length - 1 ? LEVELS[i + 1].min : null,
      };
    }
  }
  return { level: 1, title: "Beginner", nextLevelAt: LEVELS[1].min };
}
