import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app/AppShell";
import { Block, Chip, Micro, Num, PageHeader, SearchBar } from "@/components/app/ui";
import { lastSevenDays, type Meal } from "@/lib/mock-data";
import { rm } from "@/lib/nutrition";
import { mergeSearch, pageHead, pickSearch } from "@/lib/search";
import { totals, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  validateSearch: (s: Record<string, unknown>) => pickSearch(s, ["d", "f", "q"] as const),
  head: () => pageHead("Meal history", "Browse past days and filter your logged meals."),
  component: () => (
    <AppShell>
      <History />
    </AppShell>
  ),
});

const FILTERS: { id: string; label: string; test: (m: Meal) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "breakfast", label: "Breakfast", test: (m) => m.type === "breakfast" },
  { id: "lunch", label: "Lunch", test: (m) => m.type === "lunch" },
  { id: "dinner", label: "Dinner", test: (m) => m.type === "dinner" },
  { id: "hp", label: "High protein", test: (m) => m.protein >= 25 },
  { id: "u8", label: "Under RM 8", test: (m) => m.price < 8 },
];

function History() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state, today } = useStore();
  const set = (patch: { d?: string; f?: string; q?: string }) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true, resetScroll: false });

  const days = lastSevenDays(today);
  const day = search.d === "all" ? "all" : days.includes(search.d ?? "") ? (search.d ?? today) : today;
  const filter = FILTERS.find((f) => f.id === search.f) ?? FILTERS[0];
  const q = (search.q ?? "").trim().toLowerCase();

  const dayMeals = state.meals.filter((m) => day === "all" || m.date === day);
  const shown = dayMeals
    .filter((m) => (filter ? filter.test(m) : true) && (!q || m.name.toLowerCase().includes(q) || m.place.toLowerCase().includes(q)))
    .sort((a, b) => b.date.localeCompare(a.date));
  const t = totals(dayMeals);
  const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-MY", o);

  return (
    <>
      <PageHeader title="Meal history" kicker="Previous meals" back />
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b-2 border-foreground p-4" role="group" aria-label="Day">
        {["all", ...days].map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={day === d}
            onClick={() => set({ d: d === today ? "" : d })}
            className={cn("grid size-14 shrink-0 place-items-center border-2 border-foreground", day === d ? "bg-foreground text-background" : "bg-card")}
          >
            {d === "all" ? (
              <span className="micro">All</span>
            ) : (
              <span className="text-center">
                <span className="micro block">{fmt(d, { weekday: "short" })}</span>
                <Num className="text-lg">{fmt(d, { day: "numeric" })}</Num>
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-foreground p-3 text-background">
          <Num className="text-2xl">{t.kcal}</Num>
          <Micro>kcal</Micro>
        </div>
        <div className="border-r-2 border-foreground bg-primary p-3">
          <Num className="text-2xl">{t.protein} g</Num>
          <Micro>Protein</Micro>
        </div>
        <div className="bg-alert p-3">
          <Num className="text-2xl">{rm(t.price)}</Num>
          <Micro>Spent</Micro>
        </div>
      </div>

      <div className="space-y-3 border-b-2 border-foreground p-4">
        <SearchBar value={search.q ?? ""} onChange={(v) => set({ q: v })} placeholder="Search logged meals" />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter?.id === f.id} onClick={() => set({ f: f.id === "all" ? "" : f.id })}>
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <Block tone="white">
          <p className="text-sm font-medium">No meals match on {day === "all" ? "any day" : fmt(day, { weekday: "long" })}.</p>
        </Block>
      ) : (
        <ul className="border-b-2 border-foreground">
          {shown.map((m, i) => (
            <li key={m.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3", i > 0 && "border-t-2 border-foreground")}>
              <span className="min-w-0">
                <span className="micro block text-muted-foreground">
                  {day === "all" ? `${fmt(m.date, { weekday: "short", day: "numeric" })} · ` : ""}
                  {m.type}
                </span>
                <span className="block truncate font-bold">{m.name}</span>
                <span className="micro">
                  {m.kcal} kcal · {m.place}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <Num className="block text-lg">{m.protein} g</Num>
                <span className="micro">{rm(m.price)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
