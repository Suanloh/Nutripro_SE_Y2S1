import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ActivityGoalFields, BaselineGrid, fromProfileDraft, MetricFields, toProfileDraft } from "@/components/app/profile-parts";
import { Block, Btn, Micro, Num } from "@/components/app/ui";
import { Slider } from "@/components/ui/slider";
import { baseline, rm } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/onboarding")({
  head: () => pageHead("Set your goals", "Set your body metrics, fitness goal and daily food budget."),
  component: Onboarding,
});

const STEPS = ["Body metrics", "Activity & goal", "Food budget", "Your daily baseline"];
const STEP_TONE = ["bg-primary", "bg-streak", "bg-campus text-campus-foreground", "bg-foreground text-background"];

function Onboarding() {
  const { hydrated, state, saveProfile } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(() => toProfileDraft(state.profile));
  const [budget, setBudget] = useState(state.profile.budget);

  useEffect(() => {
    if (hydrated && !state.user) void navigate({ to: "/" });
  }, [hydrated, state.user, navigate]);
  useEffect(() => {
    if (hydrated) {
      setDraft(toProfileDraft(state.profile));
      setBudget(state.profile.budget);
    }
    // Load the saved profile once, when it becomes available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const profile = { ...fromProfileDraft(draft, state.profile), budget };
  const last = step === STEPS.length - 1;

  return (
    <main className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className={`border-b-2 border-foreground p-5 ${STEP_TONE[step] ?? ""}`}>
        <Micro>
          Step {step + 1} of {STEPS.length}
        </Micro>
        <h1 className="mt-1 text-4xl font-bold uppercase leading-none tracking-tighter">{STEPS[step]}</h1>
        <div className="mt-4 flex gap-1" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s} className={`h-3 flex-1 border-2 border-foreground ${i <= step ? "bg-alert" : "bg-card"}`} />
          ))}
        </div>
      </header>

      {step === 0 ? (
        <Block tone="white">
          <MetricFields draft={draft} onChange={setDraft} withName={false} />
          <p className="mt-3 text-sm font-medium text-muted-foreground">Used only to work out your daily targets.</p>
        </Block>
      ) : null}
      {step === 1 ? (
        <Block tone="white">
          <ActivityGoalFields draft={draft} onChange={setDraft} />
        </Block>
      ) : null}
      {step === 2 ? (
        <Block tone="white">
          <Micro>Daily food budget</Micro>
          <Num className="text-6xl">{rm(budget)}</Num>
          <Slider className="mt-5" min={8} max={40} step={1} value={[budget]} onValueChange={(v) => setBudget(v[0] ?? budget)} aria-label="Daily food budget" />
          <div className="micro mt-2 flex justify-between">
            <span>RM 8</span>
            <span>{rm(budget * 7)} / week</span>
            <span>RM 40</span>
          </div>
        </Block>
      ) : null}
      {last ? (
        <>
          <BaselineGrid t={baseline(profile)} />
          <Block tone="yellow">
            <p className="text-sm font-bold">
              Goal: {profile.goal.toUpperCase()} · Budget {rm(budget)} a day. You can change any of this in Profile.
            </p>
          </Block>
        </>
      ) : null}

      <div className="mt-auto grid grid-cols-2 gap-3 p-5">
        <Btn tone="white" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
          Back
        </Btn>
        {last ? (
          <Btn
            tone="green"
            onClick={() => {
              saveProfile(profile);
              void navigate({ to: "/home" });
            }}
          >
            Start tracking
          </Btn>
        ) : (
          <Btn tone="ink" onClick={() => setStep((s) => s + 1)}>
            Next
          </Btn>
        )}
      </div>
    </main>
  );
}
