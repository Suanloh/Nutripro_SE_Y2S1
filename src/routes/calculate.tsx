import { createFileRoute } from "@tanstack/react-router";
import { Calculator as CalculatorIcon } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Block, Btn, Field, Micro, Num, PageHeader, type Tone } from "@/components/app/ui";
import { calculateProteinCost, pct, rankEfficiency, rm, type EfficiencyRating } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/calculate")({
  head: () => pageHead("Calculate", "Work out the cost per gram of protein and rank a dish's protein efficiency."),
  component: () => (
    <AppShell>
      <Calculate />
    </AppShell>
  ),
});

const RATING: Record<EfficiencyRating, { label: string; tone: Tone }> = {
  high: { label: "High efficiency", tone: "green" },
  fair: { label: "Fair efficiency", tone: "yellow" },
  low: { label: "Low efficiency", tone: "red" },
};

export function Calculate() {
  const { state, targets } = useStore();
  const [dish, setDish] = useState("");
  const [price, setPrice] = useState("");
  const [protein, setProtein] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof calculateProteinCost> | null>(null);

  const edit = (setter: (value: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    setError(null);
    setResult(null);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = calculateProteinCost(dish, price, protein);
    if (!next.ok) {
      setError(next.error);
      setResult(null);
      return;
    }
    setError(null);
    setResult(next);
  };

  const calc = result?.ok ? result.value : null;
  const rank = calc ? rankEfficiency(calc.costPerGram, state.dishes.filter((d) => !d.soldOut)) : null;

  return (
    <>
      <PageHeader title="Calculate" kicker="Cost per gram of protein" tone="green" />
      <form onSubmit={submit} noValidate className="space-y-3 border-b-2 border-foreground p-4">
        <Field label="Dish" placeholder="e.g. Chicken Rice" value={dish} onChange={edit(setDish)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price" suffix="RM" inputMode="decimal" placeholder="6.50" value={price} onChange={edit(setPrice)} />
          <Field label="Protein" suffix="g" inputMode="decimal" placeholder="28" value={protein} onChange={edit(setProtein)} />
        </div>
        <Btn type="submit" tone="green" className="w-full">
          <CalculatorIcon className="size-4" aria-hidden />
          Calculate Cost/Protein
        </Btn>
      </form>

      {error ? (
        <div role="alert" className="border-b-2 border-foreground bg-destructive p-4 text-destructive-foreground">
          <Micro>Invalid input</Micro>
          <p className="mt-1 text-sm font-bold">{error}</p>
        </div>
      ) : null}

      {calc && rank ? (
        <>
          <Block tone="green">
            <Micro>Result · {calc.dish}</Micro>
            <div className="mt-1 flex items-end gap-2">
              <Num className="text-5xl">{rm(calc.costPerGram)}</Num>
              <span className="micro pb-1">/ g protein</span>
            </div>
            <p className="mt-2 text-sm font-medium">
              {calc.protein} g protein for {rm(calc.price)} · {calc.proteinPerRM.toFixed(1)} g per RM ·{" "}
              {pct(calc.protein, targets.protein)}% of your {targets.protein} g daily target
            </p>
          </Block>

          <div className="border-b-2 border-foreground bg-foreground px-4 py-2 text-background">
            <Micro>Nutrient density breakdown</Micro>
          </div>
          <div className="grid grid-cols-2 border-b-2 border-foreground">
            <div className="border-b-2 border-r-2 border-foreground bg-card p-4">
              <Micro>Protein per RM</Micro>
              <Num className="text-3xl">{calc.proteinPerRM.toFixed(1)} g</Num>
            </div>
            <div className="border-b-2 border-foreground bg-campus p-4 text-campus-foreground">
              <Micro>Cost per 10 g</Micro>
              <Num className="text-3xl">{rm(calc.costPer10g)}</Num>
            </div>
            <div className="border-b-2 border-r-2 border-foreground bg-alert p-4">
              <Micro>Cost to hit daily target</Micro>
              <Num className="text-3xl">{rm(calc.costPerGram * targets.protein)}</Num>
              <Micro>{targets.protein} g target</Micro>
            </div>
            <div className="border-b-2 border-foreground bg-card p-4">
              <Micro>Efficiency rank</Micro>
              <Num className="text-3xl">
                #{rank.rank} / {rank.total}
              </Num>
              <Micro>vs campus dishes</Micro>
            </div>
          </div>

          <Block tone={RATING[rank.rating].tone}>
            <Micro>Efficiency · {RATING[rank.rating].label}</Micro>
            <p className="mt-1 text-sm font-medium">
              Better value than {rank.betterThan} of {rank.total - 1} campus dishes. The campus benchmark is{" "}
              {rm(rank.benchmark)}/g (average of the best 5 dishes); this dish is{" "}
              {calc.costPerGram <= rank.benchmark ? "at or below" : "above"} it.
            </p>
          </Block>
        </>
      ) : null}
    </>
  );
}
