import { createFileRoute } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Block, Btn, Chip, Field, Micro, PageHeader } from "@/components/app/ui";
import { EATERIES, eateryName } from "@/lib/mock-data";
import { costPerGram, rm } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/vendor")({
  head: () => pageHead("Vendor view", "Manage a campus stall's menu, prices and availability."),
  component: () => (
    <AppShell>
      <Vendor />
    </AppShell>
  ),
});

const EMPTY = { name: "", price: "", kcal: "", protein: "", carbs: "", fats: "" };
const n = (v: string) => {
  const x = Number.parseFloat(v);
  return Number.isFinite(x) && x > 0 ? x : 0;
};

function Vendor() {
  const { state, updateDish, addDish, removeDish } = useStore();
  const [stall, setStall] = useState(EATERIES[0]?.id ?? "bakti");
  const [form, setForm] = useState(EMPTY);
  const menu = state.dishes.filter((d) => d.eateryId === stall);
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid = form.name.trim().length > 1 && n(form.price) > 0 && n(form.protein) > 0;

  return (
    <>
      <PageHeader title="Vendor view" kicker="Manage your stall menu" back tone="ink" />
      <div className="border-b-2 border-foreground p-4">
        <Micro className="mb-2">Your stall</Micro>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {EATERIES.map((e) => (
            <Chip key={e.id} active={stall === e.id} onClick={() => setStall(e.id)}>
              {e.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="border-b-2 border-foreground bg-campus px-4 py-2 text-campus-foreground">
        <Micro>
          {eateryName(stall)} · {menu.length} dishes
        </Micro>
      </div>
      {menu.length === 0 ? (
        <Block tone="white">
          <p className="text-sm font-medium">No dishes yet. Add the first one below.</p>
        </Block>
      ) : (
        <ul className="border-b-2 border-foreground">
          {menu.map((d, i) => (
            <li key={d.id} className={`bg-card p-4 ${i > 0 ? "border-t-2 border-foreground" : ""}`}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{d.name}</p>
                  <Micro className="text-muted-foreground">
                    {d.protein} g protein · {rm(costPerGram(d.price, d.protein))}/g
                  </Micro>
                </div>
                <button type="button" onClick={() => removeDish(d.id)} aria-label={`Remove ${d.name}`} className="grid size-10 shrink-0 place-items-center border-2 border-foreground bg-destructive text-destructive-foreground">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 items-end gap-3">
                <Field
                  label={`Price for ${d.name}`}
                  suffix="RM"
                  inputMode="decimal"
                  defaultValue={d.price.toFixed(2)}
                  onBlur={(e) => {
                    const v = n(e.target.value);
                    if (v > 0) updateDish(d.id, { price: v });
                  }}
                />
                <Btn tone={d.soldOut ? "red" : "green"} aria-pressed={d.soldOut} onClick={() => updateDish(d.id, { soldOut: !d.soldOut })}>
                  {d.soldOut ? "Sold out" : "Available"}
                </Btn>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Block tone="yellow">
        <Micro>Add a dish</Micro>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Dish name" value={form.name} onChange={set("name")} className="col-span-2" />
          <Field label="Price" suffix="RM" inputMode="decimal" value={form.price} onChange={set("price")} />
          <Field label="Calories" suffix="kcal" inputMode="numeric" value={form.kcal} onChange={set("kcal")} />
          <Field label="Protein" suffix="g" inputMode="numeric" value={form.protein} onChange={set("protein")} />
          <Field label="Carbs" suffix="g" inputMode="numeric" value={form.carbs} onChange={set("carbs")} />
          <Field label="Fats" suffix="g" inputMode="numeric" value={form.fats} onChange={set("fats")} className="col-span-2" />
        </div>
        <Btn
          tone="ink"
          className="mt-4 w-full"
          disabled={!valid}
          onClick={() => {
            addDish({
              eateryId: stall, name: form.name.trim(), type: "lunch", price: n(form.price), kcal: Math.round(n(form.kcal)),
              protein: Math.round(n(form.protein)), carbs: Math.round(n(form.carbs)), fats: Math.round(n(form.fats)), fiber: 3, halal: true, vegetarian: false,
            });
            setForm(EMPTY);
          }}
        >
          Add to menu
        </Btn>
      </Block>
    </>
  );
}
