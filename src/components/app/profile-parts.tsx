import type { Activity, Goal, Targets } from "@/lib/nutrition";
import type { Profile } from "@/lib/store";

import { Field, Micro, Num, Segmented } from "./ui";

export const ACTIVITIES: readonly { value: Activity; label: string }[] = [
  { value: "sedentary", label: "Sedentary" },
  { value: "moderate", label: "Moderate" },
  { value: "active", label: "Active" },
  { value: "athlete", label: "Athlete" },
];
export const GOALS: readonly { value: Goal; label: string }[] = [
  { value: "cut", label: "Cut" },
  { value: "maintain", label: "Maintain" },
  { value: "bulk", label: "Bulk" },
];

export interface ProfileDraft {
  name: string;
  age: string;
  weight: string;
  height: string;
  activity: Activity;
  goal: Goal;
}

export const toProfileDraft = (p: Profile): ProfileDraft => ({
  name: p.name, age: String(p.age), weight: String(p.weight), height: String(p.height), activity: p.activity, goal: p.goal,
});

const clamp = (v: string, min: number, max: number, fallback: number) => {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export const fromProfileDraft = (d: ProfileDraft, prev: Profile): Profile => ({
  ...prev,
  name: d.name.trim() || prev.name,
  age: Math.round(clamp(d.age, 16, 60, prev.age)),
  weight: clamp(d.weight, 35, 180, prev.weight),
  height: clamp(d.height, 130, 220, prev.height),
  activity: d.activity,
  goal: d.goal,
});

export function MetricFields({ draft, onChange, withName = true }: { draft: ProfileDraft; onChange: (d: ProfileDraft) => void; withName?: boolean }) {
  const set = (k: "name" | "age" | "weight" | "height") => (e: { target: { value: string } }) => onChange({ ...draft, [k]: e.target.value });
  return (
    <div className="grid grid-cols-3 gap-3">
      {withName ? <Field label="Name" value={draft.name} onChange={set("name")} className="col-span-3" autoComplete="name" /> : null}
      <Field label="Age" inputMode="numeric" value={draft.age} onChange={set("age")} />
      <Field label="Weight" suffix="kg" inputMode="decimal" value={draft.weight} onChange={set("weight")} />
      <Field label="Height" suffix="cm" inputMode="decimal" value={draft.height} onChange={set("height")} />
    </div>
  );
}

export function ActivityGoalFields({ draft, onChange }: { draft: ProfileDraft; onChange: (d: ProfileDraft) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <Micro className="mb-1">Activity level</Micro>
        <Segmented label="Activity level" options={ACTIVITIES} value={draft.activity} onChange={(activity) => onChange({ ...draft, activity })} activeTone="orange" />
      </div>
      <div>
        <Micro className="mb-1">Fitness goal</Micro>
        <Segmented label="Fitness goal" options={GOALS} value={draft.goal} onChange={(goal) => onChange({ ...draft, goal })} activeTone="green" />
      </div>
    </div>
  );
}

/** UC2002: baseline daily requirements as a 2x2 grid of colour blocks. */
export function BaselineGrid({ t }: { t: Targets }) {
  return (
    <div className="grid grid-cols-2">
      <div className="border-b-2 border-r-2 border-foreground bg-foreground p-4 text-background">
        <Micro>Calories</Micro>
        <Num className="text-4xl">{t.kcal}</Num> <span className="micro">kcal</span>
      </div>
      <div className="border-b-2 border-foreground bg-primary p-4">
        <Micro>Protein</Micro>
        <Num className="text-4xl">{t.protein}</Num> <span className="micro">g</span>
      </div>
      <div className="border-b-2 border-r-2 border-foreground bg-streak p-4">
        <Micro>Fiber</Micro>
        <Num className="text-4xl">{t.fiber}</Num> <span className="micro">g</span>
      </div>
      <div className="border-b-2 border-foreground bg-campus p-4 text-campus-foreground">
        <Micro>Vitamins & minerals</Micro>
        <dl className="mt-1 text-sm font-bold tabular-nums">
          <div className="flex justify-between"><dt>Vitamin C</dt><dd>{t.vitaminC} mg</dd></div>
          <div className="flex justify-between"><dt>Iron</dt><dd>{t.iron} mg</dd></div>
          <div className="flex justify-between"><dt>Calcium</dt><dd>{t.calcium} mg</dd></div>
        </dl>
      </div>
    </div>
  );
}
