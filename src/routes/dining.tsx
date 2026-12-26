import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, MapPin } from "lucide-react";

import { AppShell } from "@/components/app/AppShell";
import { Block, Chip, Micro, Num, PageHeader, SearchBar, Segmented } from "@/components/app/ui";
import { EATERIES, eateryName, hourLabel, isOpen, type Dish } from "@/lib/mock-data";
import { costPerGram, recommendCombos, rm } from "@/lib/nutrition";
import { mergeSearch, pageHead, pickSearch } from "@/lib/search";
import { totals, useStore } from "@/lib/store";

export const Route = createFileRoute("/dining")({
  validateSearch: (s: Record<string, unknown>) => pickSearch(s, ["q", "f", "v", "e"] as const),
  head: () => pageHead("Campus dining", "USM cafeterias and stalls, filtered by protein, price and diet."),
  component: () => (
    <AppShell>
      <Dining />
    </AppShell>
  ),
});

const VIEWS = [
  { value: "dishes", label: "Dishes" },
  { value: "eateries", label: "Eateries" },
  { value: "budget", label: "Budget picks" },
] as const;
type View = (typeof VIEWS)[number]["value"];

const FILTERS: { id: string; label: string; test: (d: Dish) => boolean }[] = [
  { id: "hp", label: "High protein (≥25g)", test: (d) => d.protein >= 25 },
  { id: "u8", label: "Under RM 8", test: (d) => d.price < 8 },
  { id: "u10", label: "Under RM 10", test: (d) => d.price < 10 },
  { id: "halal", label: "Halal", test: (d) => d.halal },
  { id: "veg", label: "Vegetarian", test: (d) => d.vegetarian },
];

function DishRow({ d, onOpen }: { d: Dish; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3 text-left">
      <span className="min-w-0">
        <span className="micro block text-muted-foreground">
          {eateryName(d.eateryId)}
          {d.soldOut ? " · Sold out" : ""}
        </span>
        <span className="block truncate font-bold">{d.name}</span>
        <span className="micro">
          {d.kcal} kcal · {rm(costPerGram(d.price, d.protein))}/g
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-right">
        <span>
          <Num className="block text-lg">{d.protein} g</Num>
          <span className="micro">{rm(d.price)}</span>
        </span>
        <ChevronRight className="size-4" aria-hidden />
      </span>
    </button>
  );
}

function Dining() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state, targets, todayMeals, setDishId } = useStore();
  const set = (patch: { q?: string; f?: string; v?: string; e?: string }) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true, resetScroll: false });

  const view: View = VIEWS.find((v) => v.value === search.v)?.value ?? "dishes";
  const q = (search.q ?? "").toLowerCase();
  const active = (search.f ?? "").split(",").filter(Boolean);
  const toggle = (id: string) => set({ f: (active.includes(id) ? active.filter((a) => a !== id) : [...active, id]).join(",") });
  const hour = new Date().getHours();

  const dishes = state.dishes.filter(
    (d) =>
      (!search.e || d.eateryId === search.e) &&
      (!q || d.name.toLowerCase().includes(q) || eateryName(d.eateryId).toLowerCase().includes(q)) &&
      FILTERS.every((f) => !active.includes(f.id) || f.test(d)),
  );
  const eateries = EATERIES.filter((e) => !q || e.name.toLowerCase().includes(q) || e.area.toLowerCase().includes(q));

  const t = totals(todayMeals);
  const budgetLeft = Math.max(0, state.profile.budget - t.price);
  const proteinLeft = Math.max(0, targets.protein - t.protein);
  const combos = recommendCombos(state.dishes.filter((d) => !d.soldOut), budgetLeft, proteinLeft);

  return (
    <>
      <PageHeader title="Campus dining" kicker="USM main campus" tone="blue" />
      <div className="space-y-3 border-b-2 border-foreground p-4">
        <Segmented label="Dining view" options={VIEWS} value={view} onChange={(v) => set({ v: v === "dishes" ? "" : v })} activeTone="blue" />
        {view === "budget" ? null : (
          <SearchBar value={search.q ?? ""} onChange={(v) => set({ q: v })} placeholder={view === "dishes" ? "Search dishes or stalls" : "Search eateries"} />
        )}
        {view === "dishes" ? (
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {FILTERS.map((f) => (
              <Chip key={f.id} active={active.includes(f.id)} onClick={() => toggle(f.id)}>
                {f.label}
              </Chip>
            ))}
          </div>
        ) : null}
      </div>

      {view === "dishes" ? (
        <>
          <div className="flex items-center justify-between gap-3 border-b-2 border-foreground bg-foreground px-4 py-2 text-background">
            <Micro>
              {dishes.length} {dishes.length === 1 ? "dish" : "dishes"}
              {search.e ? ` at ${eateryName(search.e)}` : ""}
            </Micro>
            {search.e ? (
              <button type="button" className="micro underline underline-offset-4" onClick={() => set({ e: "" })}>
                All stalls
              </button>
            ) : null}
          </div>
          {dishes.length === 0 ? (
            <Block tone="white">
              <p className="text-sm font-medium">No dishes match. Remove a filter or clear the search.</p>
            </Block>
          ) : (
            <ul className="border-b-2 border-foreground">
              {dishes.map((d, i) => (
                <li key={d.id} className={i > 0 ? "border-t-2 border-foreground" : ""}>
                  <DishRow d={d} onOpen={() => setDishId(d.id)} />
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}

      {view === "eateries" ? (
        eateries.length === 0 ? (
          <Block tone="white">
            <p className="text-sm font-medium">No eatery matches that search.</p>
          </Block>
        ) : (
          <ul className="border-b-2 border-foreground">
            {eateries.map((e, i) => {
              const open = isOpen(e, hour);
              return (
                <li key={e.id} className={i > 0 ? "border-t-2 border-foreground" : ""}>
                  <button type="button" onClick={() => set({ v: "", e: e.id, q: "" })} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3 text-left">
                    <span className="min-w-0">
                      <span className="block truncate text-lg font-bold">{e.name}</span>
                      <span className="micro flex items-center gap-1 text-muted-foreground">
                        <MapPin className="size-3 shrink-0" aria-hidden />
                        <span className="truncate">
                          {e.area} · {e.distance >= 1000 ? `${(e.distance / 1000).toFixed(1)} km` : `${e.distance} m`}
                        </span>
                      </span>
                      <span className="micro">
                        {hourLabel(e.open)} – {hourLabel(e.close)} · {state.dishes.filter((d) => d.eateryId === e.id).length} dishes
                      </span>
                    </span>
                    <span className={`micro shrink-0 border-2 border-foreground px-2 py-1 ${open ? "bg-primary" : "bg-foreground text-background"}`}>
                      {open ? "Open" : "Closed"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )
      ) : null}

      {view === "budget" ? (
        <>
          <Block tone="blue">
            <Micro>Budget meal recommender</Micro>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <Num className="text-4xl">{rm(budgetLeft)}</Num>
                <Micro>Left of {rm(state.profile.budget)} today</Micro>
              </div>
              <div>
                <Num className="text-4xl">{proteinLeft} g</Num>
                <Micro>Protein still to hit</Micro>
              </div>
            </div>
          </Block>
          {combos.length === 0 ? (
            <Block tone="yellow">
              <p className="text-sm font-bold">Nothing on campus fits what is left of today's budget. Raise it in Profile → Budget optimizer.</p>
            </Block>
          ) : (
            <ol className="border-b-2 border-foreground">
              {combos.map((c, i) => (
                <li key={c.items.map((d) => d.id).join("+")} className={`bg-card p-4 ${i > 0 ? "border-t-2 border-foreground" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <Micro>
                      #{i + 1} · {c.perRM.toFixed(1)} g protein per RM
                    </Micro>
                    {c.meetsTarget ? <span className="micro shrink-0 border-2 border-foreground bg-primary px-2 py-0.5">Hits goal</span> : null}
                  </div>
                  <ul className="mt-2 space-y-1">
                    {c.items.map((d) => (
                      <li key={d.id}>
                        <button type="button" onClick={() => setDishId(d.id)} className="block w-full text-left font-bold underline underline-offset-4">
                          {d.name}
                        </button>
                        <span className="micro text-muted-foreground">{eateryName(d.eateryId)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex gap-4">
                    <span>
                      <Num className="text-2xl">{c.protein} g</Num> <span className="micro">protein</span>
                    </span>
                    <span>
                      <Num className="text-2xl">{rm(c.price)}</Num>
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      ) : null}
    </>
  );
}
