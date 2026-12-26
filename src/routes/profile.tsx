import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/app/AppShell";
import { ActivityGoalFields, BaselineGrid, fromProfileDraft, MetricFields, toProfileDraft } from "@/components/app/profile-parts";
import { Banner, Block, Btn, BTN, Micro, PageHeader, TONE } from "@/components/app/ui";
import { baseline, rm } from "@/lib/nutrition";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Profile", "Your body metrics, fitness goal and daily targets."),
  component: () => (
    <AppShell>
      <Profile />
    </AppShell>
  ),
});

const LINKS = [
  { to: "/budget", label: "Budget optimizer", note: "Match your protein goal to your wallet" },
  { to: "/value", label: "Cost per gram of protein", note: "Campus meals ranked by value" },
  { to: "/weekly", label: "Weekly report", note: "7-day intake and coach feedback" },
  { to: "/history", label: "Meal history", note: "Past days, search and filters" },
  { to: "/onboarding", label: "Goal setup wizard", note: "Redo the step-by-step setup" },
] as const;

function Profile() {
  const { state, saveProfile, logout } = useStore();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => toProfileDraft(state.profile));
  const [saved, setSaved] = useState(false);
  const preview = fromProfileDraft(draft, state.profile);

  return (
    <>
      <PageHeader title={state.profile.name} kicker={state.user ?? "Profile"} tone="green" />
      {saved ? (
        <Banner tone="ink" onClose={() => setSaved(false)}>
          <span className="text-alert">Saved.</span> Your daily targets are updated across the app.
        </Banner>
      ) : null}
      <Block tone="white">
        <Micro className="mb-3 text-muted-foreground">Profile metrics</Micro>
        <MetricFields draft={draft} onChange={(d) => { setDraft(d); setSaved(false); }} />
        <div className="mt-4">
          <ActivityGoalFields draft={draft} onChange={(d) => { setDraft(d); setSaved(false); }} />
        </div>
        <Btn
          tone="green"
          className="mt-4 w-full"
          onClick={() => {
            saveProfile(preview);
            setDraft(toProfileDraft(preview));
            setSaved(true);
          }}
        >
          Save profile
        </Btn>
      </Block>

      <div className="border-b-2 border-foreground px-4 py-2">
        <Micro>Baseline daily requirements</Micro>
      </div>
      <BaselineGrid t={baseline(preview)} />
      <Block tone="yellow">
        <Micro>Daily food budget</Micro>
        <p className="text-2xl font-bold tabular-nums">{rm(state.profile.budget)}</p>
        {state.proteinOverride !== null ? (
          <p className="mt-1 text-sm font-medium">Protein target adjusted to {state.proteinOverride} g to fit this budget. Saving your profile restores the baseline.</p>
        ) : null}
      </Block>

      <ul className="border-b-2 border-foreground">
        {LINKS.map((l, i) => (
          <li key={l.to} className={i > 0 ? "border-t-2 border-foreground" : ""}>
            <Link to={l.to} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3">
              <span className="min-w-0">
                <span className="block truncate font-bold uppercase">{l.label}</span>
                <span className="block truncate text-sm font-medium text-muted-foreground">{l.note}</span>
              </span>
              <ChevronRight className="size-5 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Block tone="blue">
        <Micro>Campus food vendor</Micro>
        <p className="mt-1 text-sm font-medium">Run a stall? Add dishes, edit prices and update macro estimates. Changes show up in Dining straight away.</p>
        <Link to="/vendor" className={cn(BTN, TONE.yellow, "mt-3 w-full")}>
          Switch to vendor mode
        </Link>
      </Block>
      <div className="p-4">
        <Btn
          tone="ink"
          className="w-full"
          onClick={() => {
            logout();
            void navigate({ to: "/" });
          }}
        >
          Log out
        </Btn>
      </div>
    </>
  );
}
