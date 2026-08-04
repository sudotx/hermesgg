export type Difficulty = "easy" | "medium" | "hard" | "hardcore";

/**
 * Traffic per difficulty, in the arena's design units.
 * `speed` is units/second; `gap` is the clear road left between two cars, so a
 * gap of G at speed S gives the player a window of G / S seconds to get across.
 * A crossing takes ~460ms, so the tightest gaps on hardcore are barely makeable
 * — that is the difficulty, not a dice roll.
 */
export const TRAFFIC: Record<Difficulty, { speed: number; gap: [number, number]; label: string }> = {
	easy: { speed: 130, gap: [420, 760], label: "Light traffic" },
	medium: { speed: 190, gap: [300, 520], label: "Steady traffic" },
	hard: { speed: 260, gap: [215, 380], label: "Heavy traffic" },
	// even the tightest hardcore gap stays wider than a crossing, so a perfectly
	// timed run always exists — the punishment is how little room there is to miss
	hardcore: { speed: 340, gap: [210, 340], label: "Relentless" },
};

/** Payout for reaching each lane. */
export const TABLES: Record<Difficulty, number[]> = {
	easy: [1.01, 1.03, 1.06, 1.1, 1.15, 1.19, 1.24, 1.3, 1.35],
	medium: [1.09, 1.24, 1.42, 1.63, 1.88, 2.18, 2.55, 3.0, 3.6],
	hard: [1.24, 1.58, 2.05, 2.7, 3.6, 4.9, 6.8, 9.6, 14.0],
	hardcore: [1.63, 2.8, 4.95, 9.0, 17.0, 33.0, 66.0, 140, 300],
};

export const DIFFICULTIES = Object.keys(TABLES) as Difficulty[];
export const LANES = TABLES.easy.length;
