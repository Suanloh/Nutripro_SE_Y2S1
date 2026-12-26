import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app/AppShell";
import { Micro, Num, PageHeader } from "@/components/app/ui";
import { eateryName } from "@/lib/mock-data";
import { costPerGram, proteinPerRM, rm, sortByValue } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/value")({
  head: () => pageHead("Cost per gram of protein", "USM campus meals ranked from best to lowest protein value."),
  component: () => (
    <AppShell>
      <Value />
    </AppShell>
  ),
});

function Value() {
  const { state, setDishId } = useStore();
  const ranked = sortByValue(state.dishes);
  return (
    <>
      <PageHeader title="Protein value" kicker="Cost per gram · best first" back tone="green" />
      <ol>
        {ranked.map((d, i) => {
          const first = i === 0;
          const last = i === ranked.length - 1 && ranked.length > 1;
          return (
            <li key={d.id} className="border-b-2 border-foreground">
              <button type="button" onClick={() => setDishId(d.id)} className={cn("block w-full p-4 text-left", first ? "bg-primary" : last ? "bg-alert" : "bg-card")}>
                <div className="flex items-start justify-between gap-3">
                  <Micro>
                    #{i + 1} · {eateryName(d.eateryId)}
                  </Micro>
                  {first || last ? <span className="micro shrink-0 border-2 border-foreground bg-card px-2 py-0.5">{first ? "Best value" : "Lowest value"}</span> : null}
                </div>
                <p className="mt-1 font-bold">{d.name}</p>
                <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-end gap-4">
                  <span>
                    <Num className="text-4xl">{rm(costPerGram(d.price, d.protein))}</Num>
                    <span className="micro">/g</span>
                  </span>
                  <span className="micro text-right">
                    {proteinPerRM(d.price, d.protein).toFixed(1)} g protein · {Math.round(d.kcal / d.price)} kcal per RM
                    <br />
                    {d.protein} g for {rm(d.price)}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}
