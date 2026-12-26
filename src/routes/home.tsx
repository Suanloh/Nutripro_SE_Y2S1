import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Flame } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Banner, Bar, Block, Btn, BTN, Micro, Num, Sheet, TONE } from "@/components/app/ui";
import type { Meal } from "@/lib/mock-data";
import { pct, rm } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { totals, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/home")({
  head: () => pageHead("Today", "Your calories, protein, carbs, fats and food budget for today."),
  component: () => (
    <AppShell>
      <Home />
    </AppShell>
  ),
});

function Home() {
  const { state, today, targets, todayMeals, removeMeal, setLogOpen } = useStore();
  const [open, setOpen] = useState<Meal | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const t = totals(todayMeals);
  const left = state.profile.budget - t.price;
  const dateLabel = new Date(`${today}T12:00:00`).toLocaleDateString("en-MY", { weekday: "long", day: "numeric", month: "short" });

  return (
    <>
      <header className="flex items-end justify-between gap-3 border-b-2 border-foreground px-4 py-3">
        <div className="min-w-0">
          <Micro>{dateLabel}</Micro>
          <h1 className="truncate text-2xl font-bold uppercase leading-tight tracking-tight">Hi, {state.profile.name.split(" ")[0]}</h1>
        </div>
        <Link to="/social" className="flex shrink-0 items-center gap-1 border-2 border-foreground bg-streak px-2 py-1">
          <Flame className="size-4" aria-hidden />
          <Num className="text-lg">{state.proteinStreak}</Num>
          <span className="micro">days</span>
        </Link>
      </header>

      {state.celebratedDate === today && !dismissed ? (
        <Banner tone="yellow" onClose={() => setDismissed(true)}>
          <p className="text-lg uppercase leading-tight">Protein goal smashed!</p>
          <p className="font-medium">Your protein streak is now {state.proteinStreak} days. See it in Social.</p>
        </Banner>
      ) : null}

      <Block tone="ink">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Micro>Daily calories</Micro>
            <Num className="text-6xl">{t.kcal}</Num>
          </div>
          <p className="micro pb-1 text-right">
            of {targets.kcal} kcal
            <br />
            {pct(t.kcal, targets.kcal)}%
          </p>
        </div>
        <div className="mt-3">
          <Bar label="Calories" value={t.kcal} max={targets.kcal} tone="yellow" />
        </div>
      </Block>

      <Block tone="green">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Micro>Protein</Micro>
            <Num className="text-6xl">{t.protein}</Num> <span className="micro">g</span>
          </div>
          <p className="micro pb-1 text-right">
            of {targets.protein} g<br />
            {Math.max(0, targets.protein - t.protein)} g to go
          </p>
        </div>
        <div className="mt-3">
          <Bar label="Protein" value={t.protein} max={targets.protein} tone="ink" />
        </div>
      </Block>

      <div className="grid grid-cols-2 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-campus p-4 text-campus-foreground">
          <Micro>Carbs</Micro>
          <Num className="text-4xl">{t.carbs}</Num> <span className="micro">/ {targets.carbs} g</span>
          <div className="mt-3">
            <Bar label="Carbs" value={t.carbs} max={targets.carbs} tone="ink" />
          </div>
        </div>
        <div className="bg-streak p-4">
          <Micro>Fats</Micro>
          <Num className="text-4xl">{t.fats}</Num> <span className="micro">/ {targets.fats} g</span>
          <div className="mt-3">
            <Bar label="Fats" value={t.fats} max={targets.fats} tone="ink" />
          </div>
        </div>
      </div>

      <Block tone="yellow">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Micro>Budget spent</Micro>
            <Num className="text-3xl">{rm(t.price)}</Num>
          </div>
          <div className="text-right">
            <Micro>{left >= 0 ? "Remaining" : "Over budget"}</Micro>
            <Num className="text-3xl">{rm(Math.abs(left))}</Num>
          </div>
        </div>
        <div className="mt-3">
          <Bar label="Budget spent" value={t.price} max={state.profile.budget} tone={left >= 0 ? "ink" : "red"} />
        </div>
      </Block>

      <section className="border-b-2 border-foreground">
        <div className="flex items-center justify-between border-b-2 border-foreground px-4 py-2">
          <Micro>Today's meals · {todayMeals.length}</Micro>
          <button type="button" className="micro underline underline-offset-4" onClick={() => setLogOpen(true)}>
            + Log meal
          </button>
        </div>
        {todayMeals.length === 0 ? (
          <p className="bg-card p-4 text-sm font-medium">Nothing logged yet. Tap the green button to add your first meal.</p>
        ) : (
          <ul>
            {todayMeals.map((m, i) => (
              <li key={m.id} className={i > 0 ? "border-t-2 border-foreground" : ""}>
                <button type="button" onClick={() => setOpen(m)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3 text-left">
                  <span className="min-w-0">
                    <span className="micro block text-muted-foreground">{m.type}</span>
                    <span className="block truncate font-bold">{m.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-right">
                    <span>
                      <Num className="block text-lg">{m.protein} g</Num>
                      <span className="micro">{rm(m.price)}</span>
                    </span>
                    <ChevronRight className="size-4" aria-hidden />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 p-4">
        <Link to="/weekly" className={cn(BTN, TONE.white)}>
          Weekly report
        </Link>
        <Link to="/history" className={cn(BTN, TONE.white)}>
          Meal history
        </Link>
      </div>

      {open ? (
        <Sheet title="Logged meal" onClose={() => setOpen(null)}>
          <Block tone="white">
            <Micro>
              {open.type} · {open.place}
            </Micro>
            <h3 className="mt-1 text-2xl font-bold leading-tight">{open.name}</h3>
          </Block>
          <div className="grid grid-cols-2">
            <div className="border-b-2 border-r-2 border-foreground bg-foreground p-4 text-background">
              <Micro>Calories</Micro>
              <Num className="text-4xl">{open.kcal}</Num>
            </div>
            <div className="border-b-2 border-foreground bg-primary p-4">
              <Micro>Protein</Micro>
              <Num className="text-4xl">{open.protein} g</Num>
            </div>
            <div className="border-b-2 border-r-2 border-foreground bg-campus p-4 text-campus-foreground">
              <Micro>Carbs</Micro>
              <Num className="text-4xl">{open.carbs} g</Num>
            </div>
            <div className="border-b-2 border-foreground bg-streak p-4">
              <Micro>Fats</Micro>
              <Num className="text-4xl">{open.fats} g</Num>
            </div>
          </div>
          <Block tone="yellow">
            <Micro>Price</Micro>
            <Num className="text-3xl">{rm(open.price)}</Num>
          </Block>
          <div className="p-4">
            <Btn
              tone="red"
              className="w-full"
              onClick={() => {
                removeMeal(open.id);
                setOpen(null);
              }}
            >
              Remove from today
            </Btn>
          </div>
        </Sheet>
      ) : null}
    </>
  );
}
