import { describe, expect, it } from "vitest";

import { DISHES } from "@/lib/mock-data";
import { baseline, checkFeasibility, costPerGram, recommendCombos, sortByValue, validateDish } from "@/lib/nutrition";

describe("nutrition rules", () => {
  it("prices protein per gram: RM 7.50 for 30 g is RM 0.25/g", () => {
    expect(costPerGram(7.5, 30)).toBeCloseTo(0.25);
  });

  it("sorts campus meals from best value to lowest value", () => {
    const costs = sortByValue(DISHES).map((d) => costPerGram(d.price, d.protein));
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });

  it("raises protein and calories when the goal moves from cut to bulk", () => {
    const m = { age: 21, weight: 68, height: 172, activity: "moderate" as const };
    const cut = baseline({ ...m, goal: "cut" });
    const bulk = baseline({ ...m, goal: "bulk" });
    expect(bulk.kcal).toBeGreaterThan(cut.kcal);
    expect(baseline({ ...m, weight: 80, goal: "cut" }).protein).toBeGreaterThan(cut.protein);
  });

  it("flags a budget that is too low and suggests a target the budget can buy", () => {
    const low = checkFeasibility(8, 150, DISHES);
    expect(low.feasible).toBe(false);
    expect(low.adjustedProtein).toBeLessThan(150);
    expect(checkFeasibility(8, low.adjustedProtein, DISHES).feasible).toBe(true);
    expect(checkFeasibility(40, 150, DISHES).feasible).toBe(true);
  });

  it("only recommends meal combinations that fit the money left", () => {
    const combos = recommendCombos(DISHES, 9, 40);
    expect(combos.length).toBeGreaterThan(0);
    for (const c of combos) expect(c.price).toBeLessThanOrEqual(9);
    expect(recommendCombos(DISHES, 1, 40)).toEqual([]);
  });

  it("rejects a vendor dish with a missing name, zero price or non-numeric macros", () => {
    const ok = { name: "Ayam Bakar Rice", price: "7.00", kcal: "610", protein: "40", carbs: "66", fats: "18" };
    expect(validateDish(ok)).toEqual({ ok: true, value: { name: "Ayam Bakar Rice", price: 7, kcal: 610, protein: 40, carbs: 66, fats: 18 } });
    const bad = validateDish({ ...ok, name: " ", price: "0", protein: "abc" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(Object.keys(bad.errors).sort()).toEqual(["name", "price", "protein"]);
  });
});
