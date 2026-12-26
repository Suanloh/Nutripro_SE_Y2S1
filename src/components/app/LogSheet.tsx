import { useNavigate } from "@tanstack/react-router";
import { Camera, Loader } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { GENERIC_FOODS, type MealType } from "@/lib/mock-data";
import { estimateFromText, type Estimate } from "@/lib/nutrition";
import { useStore } from "@/lib/store";

import { Block, Btn, Field, INPUT, Micro, Segmented, Sheet } from "./ui";

const TABS = [
  { value: "photo", label: "AI photo scan" },
  { value: "text", label: "Text entry" },
] as const;
const TYPES = [
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
] as const;
const SCAN_RESULT: Estimate = { name: "Nasi Campur with Ayam Bakar & Telur", kcal: 640, protein: 42, carbs: 68, fats: 20, price: 7.5 };

type Draft = Record<"name" | "kcal" | "protein" | "carbs" | "fats" | "price", string>;
const toDraft = (e: Estimate): Draft => ({
  name: e.name, kcal: String(e.kcal), protein: String(e.protein), carbs: String(e.carbs), fats: String(e.fats), price: e.price.toFixed(2),
});
const num = (v: string) => {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function LogSheet() {
  const { state, setLogOpen, addMeal } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"photo" | "text">("photo");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [text, setText] = useState("");
  const [type, setType] = useState<MealType>(() => {
    const h = new Date().getHours();
    return h < 11 ? "breakfast" : h < 16 ? "lunch" : "dinner";
  });
  const timer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const foods = useMemo<Estimate[]>(() => [...state.dishes, ...GENERIC_FOODS], [state.dishes]);
  const suggestions = useMemo(() => {
    const q = text.trim().toLowerCase();
    return q.length < 2 ? [] : foods.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 4);
  }, [text, foods]);

  const analyze = (result: () => Estimate, ms: number) => {
    setDraft(null);
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      setDraft(toDraft(result()));
    }, ms);
  };
  const switchTab = (t: "photo" | "text") => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setBusy(false);
    setDraft(null);
    setTab(t);
  };
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setDraft((d) => (d ? { ...d, [k]: e.target.value } : d));

  const save = () => {
    if (!draft || !draft.name.trim()) return;
    addMeal({
      type, name: draft.name.trim(), place: tab === "photo" ? "AI photo scan" : "Text entry",
      kcal: Math.round(num(draft.kcal)), protein: Math.round(num(draft.protein)), carbs: Math.round(num(draft.carbs)),
      fats: Math.round(num(draft.fats)), fiber: 3, price: num(draft.price),
    });
    setLogOpen(false);
    void navigate({ to: "/home" });
  };

  return (
    <Sheet title="Log a meal" tone="green" onClose={() => setLogOpen(false)}>
      <div className="border-b-2 border-foreground p-4">
        <Segmented label="Logging method" options={TABS} value={tab} onChange={switchTab} activeTone="ink" />
      </div>

      {tab === "photo" ? (
        <Block tone="white">
          <Micro>Step 1 · Snap your plate</Micro>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            aria-label="Meal photo"
            onChange={(e) => {
              if (e.target.files?.length) analyze(() => SCAN_RESULT, 2000);
              e.target.value = "";
            }}
          />
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Btn tone="ink" disabled={busy} onClick={() => fileRef.current?.click()}>
              <Camera className="size-4" aria-hidden /> Take photo
            </Btn>
            <Btn tone="white" disabled={busy} onClick={() => analyze(() => SCAN_RESULT, 2000)}>
              Use sample plate
            </Btn>
          </div>
          <p className="mt-3 text-sm font-medium text-muted-foreground">Prototype: the scan is simulated and always detects the sample plate.</p>
        </Block>
      ) : (
        <Block tone="white">
          <label className="block">
            <span className="micro mb-1 block">Describe what you ate</span>
            <input
              className={INPUT}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. nasi ayam, 3 boiled eggs"
            />
          </label>
          {suggestions.length > 0 ? (
            <ul className="mt-2 border-2 border-foreground">
              {suggestions.map((f, i) => (
                <li key={f.name} className={i > 0 ? "border-t-2 border-foreground" : ""}>
                  <button type="button" className="flex w-full items-center justify-between gap-3 bg-card px-3 py-2 text-left text-sm font-bold" onClick={() => { setText(f.name); setDraft(toDraft(f)); }}>
                    <span className="min-w-0 truncate">{f.name}</span>
                    <span className="micro shrink-0">{f.protein} g</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <Btn tone="ink" className="mt-3 w-full" disabled={busy || text.trim().length < 2} onClick={() => analyze(() => estimateFromText(text, foods), 700)}>
            Estimate macros
          </Btn>
        </Block>
      )}

      {busy ? (
        <div role="status" className="flex flex-col items-center gap-3 border-b-2 border-foreground bg-alert px-4 py-10">
          <Loader className="size-8 animate-spin" aria-hidden />
          <p className="text-xl font-bold uppercase">{tab === "photo" ? "Analyzing photo" : "Estimating macros"}</p>
          <Micro>Detecting food · reading portions</Micro>
        </div>
      ) : null}

      {draft ? (
        <>
          <Block tone="green">
            <Micro>{tab === "photo" ? "Detected food" : "Estimated meal"} · edit anything</Micro>
            <label className="mt-2 block">
              <span className="sr-only">Meal name</span>
              <input className={INPUT} value={draft.name} onChange={set("name")} />
            </label>
          </Block>
          <Block tone="cream">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Calories" suffix="kcal" inputMode="numeric" value={draft.kcal} onChange={set("kcal")} />
              <Field label="Protein" suffix="g" inputMode="numeric" value={draft.protein} onChange={set("protein")} />
              <Field label="Carbs" suffix="g" inputMode="numeric" value={draft.carbs} onChange={set("carbs")} />
              <Field label="Fats" suffix="g" inputMode="numeric" value={draft.fats} onChange={set("fats")} />
              <Field label="Price" suffix="RM" inputMode="decimal" value={draft.price} onChange={set("price")} className="col-span-2" />
            </div>
            <div className="mt-4">
              <Micro className="mb-1">Meal</Micro>
              <Segmented label="Meal type" options={TYPES} value={type} onChange={setType} />
            </div>
            <Btn tone="green" className="mt-4 w-full" disabled={!draft.name.trim()} onClick={save}>
              Save meal
            </Btn>
          </Block>
        </>
      ) : null}
    </Sheet>
  );
}
