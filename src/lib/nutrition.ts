// Pure nutrition and budget maths for NutriPro Track. No React, no storage.

export type Activity = "sedentary" | "moderate" | "active" | "athlete";
export type Goal = "cut" | "maintain" | "bulk";

export interface Metrics {
  age: number;
  weight: number; // kg
  height: number; // cm
  activity: Activity;
  goal: Goal;
}

export interface Targets {
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  vitaminC: number; // mg
  iron: number; // mg
  calcium: number; // mg
}

export interface Priced {
  id: string;
  name: string;
  price: number;
  protein: number;
  kcal: number;
}

const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};
const GOAL_KCAL: Record<Goal, number> = { cut: -400, maintain: 0, bulk: 350 };
const GOAL_PROTEIN_PER_KG: Record<Goal, number> = { cut: 2.0, maintain: 1.6, bulk: 1.8 };

/** Daily baseline from body metrics (Mifflin-St Jeor, sex-neutral midpoint). */
export function baseline(m: Metrics): Targets {
  const bmr = 10 * m.weight + 6.25 * m.height - 5 * m.age - 78;
  const kcal = Math.max(1200, Math.round((bmr * ACTIVITY_FACTOR[m.activity] + GOAL_KCAL[m.goal]) / 10) * 10);
  const perKg = GOAL_PROTEIN_PER_KG[m.goal] + (m.activity === "athlete" ? 0.2 : 0);
  const protein = Math.round(m.weight * perKg);
  const fats = Math.round((kcal * 0.27) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fats * 9) / 4));
  return {
    kcal,
    protein,
    carbs,
    fats,
    fiber: Math.round((kcal / 1000) * 14),
    vitaminC: m.activity === "athlete" ? 110 : 90,
    iron: 14,
    calcium: 1000,
  };
}

/** RM paid for each gram of protein. */
export function costPerGram(price: number, protein: number): number {
  return protein > 0 ? price / protein : Number.POSITIVE_INFINITY;
}

/** Grams of protein bought with one Ringgit. */
export function proteinPerRM(price: number, protein: number): number {
  return price > 0 ? protein / price : 0;
}

export const PROTEIN_COST_ERROR = "Enter a valid positive price and protein value.";

export interface ProteinCostBreakdown {
  dish: string;
  price: number;
  protein: number;
  costPerGram: number;
  proteinPerRM: number;
  costPer10g: number;
}

export type ProteinCostResult =
  | { ok: true; value: ProteinCostBreakdown }
  | { ok: false; error: string };

/** Calculator form: rejects empty, zero, negative and non-numeric values before dividing. */
export function calculateProteinCost(dish: string, priceText: string, proteinText: string): ProteinCostResult {
  const price = Number(priceText.trim());
  const protein = Number(proteinText.trim());
  if (
    !priceText.trim() ||
    !proteinText.trim() ||
    !Number.isFinite(price) ||
    !Number.isFinite(protein) ||
    price <= 0 ||
    protein <= 0
  ) {
    return { ok: false, error: PROTEIN_COST_ERROR };
  }
  const perGram = costPerGram(price, protein);
  return {
    ok: true,
    value: {
      dish: dish.trim() || "Custom dish",
      price,
      protein,
      costPerGram: perGram,
      proteinPerRM: proteinPerRM(price, protein),
      costPer10g: perGram * 10,
    },
  };
}

export type EfficiencyRating = "high" | "fair" | "low";

export interface EfficiencyRank {
  rank: number; // 1 = cheapest protein per gram
  total: number; // campus dishes plus the calculated dish
  betterThan: number; // campus dishes with a higher cost per gram
  benchmark: number; // average cost per gram of the best five campus dishes
  rating: EfficiencyRating;
}

/** Places a dish's cost per gram alongside the campus dishes and the best-five benchmark. */
export function rankEfficiency(cost: number, items: readonly Priced[]): EfficiencyRank {
  const costs = items.filter((d) => d.price > 0 && d.protein > 0).map((d) => costPerGram(d.price, d.protein));
  const benchmark = benchmarkCost(items);
  const rating: EfficiencyRating =
    benchmark <= 0 || cost <= benchmark ? "high" : cost <= benchmark * 1.5 ? "fair" : "low";
  return {
    rank: costs.filter((c) => c < cost).length + 1,
    total: costs.length + 1,
    betterThan: costs.filter((c) => c > cost).length,
    benchmark,
    rating,
  };
}

export function sortByValue<T extends Priced>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => costPerGram(a.price, a.protein) - costPerGram(b.price, b.protein));
}

/** Realistic campus price of protein: average of the five best-value dishes. */
export function benchmarkCost(items: readonly Priced[]): number {
  const best = sortByValue(items).slice(0, 5);
  if (best.length === 0) return 0.2;
  return best.reduce((s, d) => s + costPerGram(d.price, d.protein), 0) / best.length;
}

export interface Feasibility {
  feasible: boolean;
  minBudget: number; // RM/day needed for the protein target
  adjustedProtein: number; // protein the budget can realistically buy
}

export function checkFeasibility(budget: number, proteinTarget: number, items: readonly Priced[]): Feasibility {
  const cost = benchmarkCost(items);
  const minBudget = Math.ceil(proteinTarget * cost * 2) / 2;
  return {
    feasible: budget >= proteinTarget * cost,
    minBudget,
    adjustedProtein: Math.floor(budget / cost),
  };
}

export interface Combo<T extends Priced> {
  items: T[];
  price: number;
  protein: number;
  kcal: number;
  perRM: number;
  meetsTarget: boolean;
}

/** One- and two-dish combinations that fit the money left, best protein per RM first. */
export function recommendCombos<T extends Priced>(
  items: readonly T[],
  budgetLeft: number,
  proteinLeft: number,
  limit = 4,
): Combo<T>[] {
  const groups: T[][] = [];
  items.forEach((a, i) => {
    groups.push([a]);
    items.slice(i + 1).forEach((b) => groups.push([a, b]));
  });
  return groups
    .map((g) => {
      const price = g.reduce((s, d) => s + d.price, 0);
      const protein = g.reduce((s, d) => s + d.protein, 0);
      return {
        items: g,
        price,
        protein,
        kcal: g.reduce((s, d) => s + d.kcal, 0),
        perRM: proteinPerRM(price, protein),
        meetsTarget: protein >= proteinLeft,
      };
    })
    .filter((c) => c.price <= budgetLeft + 1e-9)
    .sort((a, b) => Number(b.meetsTarget) - Number(a.meetsTarget) || b.perRM - a.perRM)
    .slice(0, limit);
}

export interface Estimate {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  price: number;
}

/** Text-entry estimate: closest known food by shared words, else a generic plate. */
export function estimateFromText(text: string, foods: readonly Estimate[]): Estimate {
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
  let best: Estimate | undefined;
  let bestScore = 0;
  for (const f of foods) {
    const name = f.name.toLowerCase();
    const score = words.filter((w) => name.includes(w)).length;
    if (score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  if (best) return { ...best };
  const label = text.trim();
  return { name: label || "Custom meal", kcal: 450, protein: 18, carbs: 55, fats: 15, price: 6 };
}

export const rm = (n: number) => `RM ${n.toFixed(2)}`;
export const pct = (value: number, target: number) =>
  target > 0 ? Math.max(0, Math.round((value / target) * 100)) : 0;

export type DishField = "name" | "price" | "kcal" | "protein" | "carbs" | "fats";
export type DishDraft = Record<DishField, string>;
export interface DishValues {
  name: string;
  price: number;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
}
export type DishValidation =
  | { ok: true; value: DishValues }
  | { ok: false; errors: Partial<Record<DishField, string>> };

const DISH_LIMITS: Record<Exclude<DishField, "name">, { min: number; max: number; label: string }> = {
  price: { min: 0.5, max: 50, label: "Price must be RM 0.50 to RM 50" },
  kcal: { min: 10, max: 2000, label: "Calories must be 10 to 2000 kcal" },
  protein: { min: 1, max: 150, label: "Protein must be 1 to 150 g" },
  carbs: { min: 0, max: 300, label: "Carbs must be 0 to 300 g" },
  fats: { min: 0, max: 150, label: "Fats must be 0 to 150 g" },
};

/** Vendor menu form: every field checked before a dish reaches the dining directory. */
export function validateDish(d: DishDraft): DishValidation {
  const errors: Partial<Record<DishField, string>> = {};
  const name = d.name.trim();
  if (name.length < 2) errors.name = "Enter a dish name";
  else if (name.length > 60) errors.name = "Keep the name under 60 characters";
  const nums = { price: 0, kcal: 0, protein: 0, carbs: 0, fats: 0 };
  for (const k of ["price", "kcal", "protein", "carbs", "fats"] as const) {
    const raw = d[k].trim();
    const v = Number(raw);
    const lim = DISH_LIMITS[k];
    if (raw === "" || !Number.isFinite(v) || v < lim.min || v > lim.max) errors[k] = lim.label;
    else nums[k] = k === "price" ? Math.round(v * 100) / 100 : Math.round(v);
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, value: { name, ...nums } };
}
