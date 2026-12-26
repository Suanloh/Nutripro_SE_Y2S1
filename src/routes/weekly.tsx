import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Block, Micro, Num, PageHeader, Segmented } from "@/components/app/ui";
import { lastSevenDays } from "@/lib/mock-data";
import { sortByValue } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { totals, useStore } from "@/lib/store";

export const Route = createFileRoute("/weekly")({
  head: () => pageHead("Weekly report", "Seven days of protein and calories against your target, with coach feedback."),
  component: () => (
    <AppShell>
      <Weekly />
    </AppShell>
  ),
});

const METRICS = [
  { value: "protein", label: "Protein" },
  { value: "kcal", label: "Calories" },
] as const;

function Weekly() {
  const { state, today, targets } = useStore();
  const [metric, setMetric] = useState<"protein" | "kcal">("protein");
  const days = lastSevenDays(today).map((date) => {
    const t = totals(state.meals.filter((m) => m.date === date));
    return { date, ...t, label: new Date(`${date}T12:00:00`).toLocaleDateString("en-MY", { weekday: "short" }) };
  });
  const target = metric === "protein" ? targets.protein : targets.kcal;
  const max = Math.max(target * 1.2, ...days.map((d) => d[metric]), 1);
  const unit = metric === "protein" ? "g" : "kcal";

  const hit = days.filter((d) => d.protein >= targets.protein).length;
  const avgProtein = Math.round(days.reduce((s, d) => s + d.protein, 0) / days.length);
  const avgKcal = Math.round(days.reduce((s, d) => s + d.kcal, 0) / days.length);
  // The two weakest completed days; today is still in progress.
  const weakest = [...days.slice(0, -1)].sort((a, b) => a.fiber - b.fiber).slice(0, 2);
  const lowFiber = days.filter((d) => weakest.includes(d) && d.fiber < targets.fiber).map((d) => d.label);
  const spent = days.reduce((s, d) => s + d.price, 0);
  const best = sortByValue(state.dishes.filter((d) => !d.soldOut && d.protein >= 20)).slice(0, 2);
  const fiberDish = [...state.dishes].sort((a, b) => b.fiber - a.fiber)[0];

  return (
    <>
      <PageHeader title="Weekly report" kicker="Last 7 days" back tone="cream" />
      <div className="border-b-2 border-foreground p-4">
        <Segmented label="Chart metric" options={METRICS} value={metric} onChange={setMetric} activeTone={metric === "protein" ? "green" : "ink"} />
      </div>

      <Block tone="white">
        <div className="flex items-baseline justify-between">
          <Micro>{metric === "protein" ? "Protein intake" : "Calorie intake"}</Micro>
          <Micro>
            Target {target} {unit}
          </Micro>
        </div>
        <div className="relative mt-4 flex h-44 items-end gap-2 border-b-2 border-foreground" role="img" aria-label={`${metric} per day for the last 7 days against a target of ${target} ${unit}`}>
          <div className="absolute inset-x-0 border-t-2 border-dashed border-foreground" style={{ bottom: `${(target / max) * 100}%` }} />
          {days.map((d) => (
            <div key={d.date} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <span className="mb-1 text-[10px] font-bold tabular-nums">{d[metric]}</span>
              <div
                className={`w-full border-2 border-b-0 border-foreground ${metric === "protein" ? (d.protein >= target ? "bg-primary" : "bg-streak") : "bg-foreground"}`}
                style={{ height: `${(d[metric] / max) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-2">
          {days.map((d) => (
            <span key={d.date} className="micro min-w-0 flex-1 text-center">
              {d.label}
            </span>
          ))}
        </div>
        {metric === "protein" ? <p className="micro mt-3 text-muted-foreground">Green = target hit · Orange = below target</p> : null}
      </Block>

      <div className="grid grid-cols-3 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-primary p-3">
          <Num className="text-3xl">{avgProtein}</Num>
          <Micro>Avg protein g</Micro>
        </div>
        <div className="border-r-2 border-foreground bg-foreground p-3 text-background">
          <Num className="text-3xl">{avgKcal}</Num>
          <Micro>Avg kcal</Micro>
        </div>
        <div className="bg-alert p-3">
          <Num className="text-3xl">{Math.round(spent)}</Num>
          <Micro>RM spent</Micro>
        </div>
      </div>

      <Block tone="orange">
        <Micro>Coach feedback</Micro>
        <h2 className="mt-1 text-2xl font-bold uppercase leading-tight tracking-tight">
          {hit >= 5 ? "Strong, consistent week." : hit >= 3 ? "Good base. Close the gaps." : "Protein is running low."}
        </h2>
        <p className="mt-2 text-sm font-medium">
          You hit your protein target on {hit} of 7 days and averaged {avgProtein} g against {targets.protein} g. Calories averaged {avgKcal} of {targets.kcal} kcal.
        </p>
        <p className="mt-2 text-sm font-bold">
          {lowFiber.length > 0 ? `Nutritional gap: low fiber on ${lowFiber.join(", ")}.` : "Fiber stayed on track every day."}
        </p>
      </Block>
      <Block tone="white">
        <Micro className="text-muted-foreground">3 tips for next week</Micro>
        <ol className="mt-2 space-y-3 text-sm font-medium">
          <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <span className="grid size-7 place-items-center bg-foreground font-bold text-background">1</span>
            <span>
              Make {best[0]?.name ?? "a high-protein plate"} your default lunch. It is the cheapest protein on campus right now.
            </span>
          </li>
          <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <span className="grid size-7 place-items-center bg-foreground font-bold text-background">2</span>
            <span>Add {fiberDish?.name ?? "a vegetable side"} twice a week to lift your fiber on the low days.</span>
          </li>
          <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <span className="grid size-7 place-items-center bg-foreground font-bold text-background">3</span>
            <span>Start the day with {best[1]?.name ?? "eggs"} instead of roti canai to get ahead on protein before class.</span>
          </li>
        </ol>
      </Block>
    </>
  );
}
