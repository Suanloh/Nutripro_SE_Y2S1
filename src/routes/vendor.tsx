import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Banner, Block, Btn, BTN, Chip, Field, Micro, PageHeader, TONE } from "@/components/app/ui";
import { EATERIES, eateryName, type Dish } from "@/lib/mock-data";
import { costPerGram, rm, validateDish, type DishDraft, type DishField, type DishValues } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/vendor")({
  head: () => pageHead("Vendor portal", "Manage a campus stall's menu, prices and macro estimates."),
  component: () => (
    <AppShell>
      <Vendor />
    </AppShell>
  ),
});

const EMPTY: DishDraft = { name: "", price: "", kcal: "", protein: "", carbs: "", fats: "" };
const toDraft = (d: Dish): DishDraft => ({
  name: d.name, price: d.price.toFixed(2), kcal: String(d.kcal), protein: String(d.protein), carbs: String(d.carbs), fats: String(d.fats),
});

const FIELDS: { key: DishField; label: string; suffix?: string; wide?: boolean; mode: "text" | "decimal" | "numeric" }[] = [
  { key: "name", label: "Dish name", wide: true, mode: "text" },
  { key: "price", label: "Price", suffix: "RM", mode: "decimal" },
  { key: "kcal", label: "Calories", suffix: "kcal", mode: "numeric" },
  { key: "protein", label: "Protein", suffix: "g", mode: "numeric" },
  { key: "carbs", label: "Carbs", suffix: "g", mode: "numeric" },
  { key: "fats", label: "Fats", suffix: "g", wide: true, mode: "numeric" },
];

/** Add or edit a dish; errors show under each field after the first save attempt. */
function DishForm({ initial, submit, onSave, onCancel }: { initial: DishDraft; submit: string; onSave: (v: DishValues) => void; onCancel?: () => void }) {
  const [draft, setDraft] = useState(initial);
  const [tried, setTried] = useState(false);
  const res = validateDish(draft);
  const errors = tried && !res.ok ? res.errors : {};

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!res.ok) {
          setTried(true);
          return;
        }
        onSave(res.value);
        setDraft(initial);
        setTried(false);
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((f) => {
          const err = errors[f.key];
          return (
            <div key={f.key} className={f.wide ? "col-span-2" : ""}>
              <Field
                label={f.label}
                inputMode={f.mode}
                value={draft[f.key]}
                aria-invalid={err ? true : undefined}
                onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                {...(f.suffix ? { suffix: f.suffix } : {})}
              />
              {err ? (
                <p role="alert" className="micro mt-1 border-2 border-foreground bg-destructive px-2 py-1 text-destructive-foreground">
                  {err}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className={cn("mt-4 grid gap-3", onCancel ? "grid-cols-2" : "grid-cols-1")}>
        {onCancel ? (
          <Btn tone="white" onClick={onCancel}>
            Cancel
          </Btn>
        ) : null}
        <Btn type="submit" tone="ink">
          {submit}
        </Btn>
      </div>
    </form>
  );
}

function Vendor() {
  const { state, updateDish, addDish, removeDish } = useStore();
  const [stall, setStall] = useState(EATERIES[0]?.id ?? "bakti");
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const menu = state.dishes.filter((d) => d.eateryId === stall);

  return (
    <>
      <PageHeader title="Vendor portal" kicker="Vendor mode · Stall management" back tone="ink" />
      {notice ? (
        <Banner tone="yellow" onClose={() => setNotice(null)}>
          {notice} Live in the student Dining directory.
        </Banner>
      ) : null}
      <div className="border-b-2 border-foreground p-4">
        <Micro className="mb-2">Your stall</Micro>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {EATERIES.map((e) => (
            <Chip key={e.id} active={stall === e.id} onClick={() => { setStall(e.id); setEditing(null); }}>
              {e.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="border-b-2 border-foreground bg-campus px-4 py-2 text-campus-foreground">
        <Micro>
          {eateryName(stall)} · {menu.length} {menu.length === 1 ? "dish" : "dishes"}
        </Micro>
      </div>
      {menu.length === 0 ? (
        <Block tone="white">
          <p className="text-sm font-medium">No dishes yet. Add the first one below.</p>
        </Block>
      ) : (
        <ul className="border-b-2 border-foreground">
          {menu.map((d, i) => (
            <li key={d.id} className={cn("bg-card p-4", i > 0 && "border-t-2 border-foreground")}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{d.name}</p>
                  <Micro className="text-muted-foreground">
                    {rm(d.price)} · {d.kcal} kcal · {d.protein} g protein · {rm(costPerGram(d.price, d.protein))}/g
                  </Micro>
                </div>
                <button type="button" onClick={() => { removeDish(d.id); setNotice(`${d.name} removed.`); }} aria-label={`Remove ${d.name}`} className="grid size-10 shrink-0 place-items-center border-2 border-foreground bg-destructive text-destructive-foreground">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              {editing === d.id ? (
                <div className="mt-3 border-2 border-foreground bg-background p-3">
                  <DishForm
                    initial={toDraft(d)}
                    submit="Save changes"
                    onCancel={() => setEditing(null)}
                    onSave={(v) => {
                      updateDish(d.id, v);
                      setEditing(null);
                      setNotice(`${v.name} updated.`);
                    }}
                  />
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Btn tone="white" aria-label={`Edit ${d.name}`} onClick={() => setEditing(d.id)}>
                    Edit dish
                  </Btn>
                  <Btn tone={d.soldOut ? "red" : "green"} aria-pressed={d.soldOut} aria-label={`${d.name}: ${d.soldOut ? "sold out" : "available"}`} onClick={() => updateDish(d.id, { soldOut: !d.soldOut })}>
                    {d.soldOut ? "Sold out" : "Available"}
                  </Btn>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Block tone="yellow">
        <Micro className="mb-3">Add a new dish</Micro>
        <DishForm
          key={stall}
          initial={EMPTY}
          submit="Add to menu"
          onSave={(v) => {
            addDish({ ...v, eateryId: stall, type: "lunch", fiber: 3, halal: true, vegetarian: false });
            setNotice(`${v.name} added.`);
          }}
        />
      </Block>
      <div className="grid grid-cols-2 gap-3 p-4">
        <Link to="/dining" className={cn(BTN, TONE.blue)}>
          View in Dining
        </Link>
        <Link to="/profile" className={cn(BTN, TONE.white)}>
          Student mode
        </Link>
      </div>
    </>
  );
}
