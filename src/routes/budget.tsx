import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Block, Btn, BTN, Micro, Num, PageHeader, Segmented, TONE } from "@/components/app/ui";
import { Slider } from "@/components/ui/slider";
import { baseline, benchmarkCost, checkFeasibility, rm } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/budget")({
  head: () => pageHead("Budget optimizer", "Check whether your food budget can cover your protein goal on campus."),
  component: () => (
    <AppShell>
      <Budget />
    </AppShell>
  ),
});

const PERIODS = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
] as const;

function Budget() {
  const { state, targets, setBudget, setProteinOverride } = useStore();
  const [period, setPeriod] = useState<"day" | "week">("day");
  const budget = state.profile.budget;
  const mult = period === "week" ? 7 : 1;
  const available = state.dishes.filter((d) => !d.soldOut);
  const f = checkFeasibility(budget, targets.protein, available);
  const base = baseline(state.profile).protein;

  return (
    <>
      <PageHeader title="Budget optimizer" kicker="Cost-effective nutrient goals" back tone="blue" />
      <Block tone="white">
        <Segmented label="Budget period" options={PERIODS} value={period} onChange={setPeriod} activeTone="blue" />
        <Micro className="mt-4">{period === "day" ? "Daily" : "Weekly"} food budget</Micro>
        <Num className="text-6xl">{rm(budget * mult)}</Num>
        <Slider className="mt-5" min={8} max={40} step={1} value={[budget]} onValueChange={(v) => setBudget(v[0] ?? budget)} aria-label="Daily food budget" />
        <div className="micro mt-2 flex justify-between">
          <span>{rm(8 * mult)}</span>
          <span>{period === "week" ? `${rm(budget)} / day` : `${rm(budget * 7)} / week`}</span>
          <span>{rm(40 * mult)}</span>
        </div>
      </Block>

      <div className="grid grid-cols-2 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-primary p-4">
          <Micro>Protein target</Micro>
          <Num className="text-4xl">{targets.protein} g</Num>
          {state.proteinOverride !== null ? <Micro>Adjusted from {base} g</Micro> : null}
        </div>
        <div className="bg-background p-4">
          <Micro>Campus protein price</Micro>
          <Num className="text-4xl">{rm(benchmarkCost(available))}</Num>
          <Micro>per gram, best 5 dishes</Micro>
        </div>
      </div>

      {f.feasible ? (
        <>
          <Block tone="green">
            <Micro>Feasible</Micro>
            <h2 className="mt-1 text-2xl font-bold uppercase leading-tight tracking-tight">Your budget covers your protein goal.</h2>
            <p className="mt-2 text-sm font-medium">
              {targets.protein} g of protein needs about {rm(f.minBudget)} a day on campus. You have {rm(budget)}.
            </p>
          </Block>
          <div className="grid grid-cols-2">
            <div className="border-b-2 border-r-2 border-foreground bg-foreground p-4 text-background">
              <Micro>Calories</Micro>
              <Num className="text-3xl">{targets.kcal}</Num>
            </div>
            <div className="border-b-2 border-foreground bg-primary p-4">
              <Micro>Protein</Micro>
              <Num className="text-3xl">{targets.protein} g</Num>
            </div>
            <div className="border-b-2 border-r-2 border-foreground bg-campus p-4 text-campus-foreground">
              <Micro>Carbs</Micro>
              <Num className="text-3xl">{targets.carbs} g</Num>
            </div>
            <div className="border-b-2 border-foreground bg-streak p-4">
              <Micro>Fats</Micro>
              <Num className="text-3xl">{targets.fats} g</Num>
            </div>
          </div>
          <div className="space-y-3 p-4">
            <Link to="/dining" search={{ v: "budget" }} className={cn(BTN, TONE.blue, "w-full")}>
              View recommended meals
            </Link>
            {state.proteinOverride !== null ? (
              <Btn tone="white" className="w-full" onClick={() => setProteinOverride(null)}>
                Restore {base} g target
              </Btn>
            ) : null}
          </div>
        </>
      ) : (
        <Block tone="yellow">
          <Micro>Warning · Budget too low</Micro>
          <h2 className="mt-1 text-2xl font-bold uppercase leading-tight tracking-tight">{rm(budget)} a day will not reach {targets.protein} g.</h2>
          <p className="mt-2 text-sm font-medium">
            You need about {rm(f.minBudget)} a day, or a target near {f.adjustedProtein} g that this budget can buy.
          </p>
          <Btn tone="ink" className="mt-4 w-full" onClick={() => setProteinOverride(f.adjustedProtein)}>
            Suggest adjusted target
          </Btn>
        </Block>
      )}
    </>
  );
}
