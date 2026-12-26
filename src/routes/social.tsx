import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/app/AppShell";
import { Banner, Bar, Block, Btn, initials, Micro, Num, PageHeader, SearchBar, Segmented } from "@/components/app/ui";
import { STUDENTS } from "@/lib/mock-data";
import { mergeSearch, pageHead, pickSearch } from "@/lib/search";
import { myScore, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/social")({
  validateSearch: (s: Record<string, unknown>) => pickSearch(s, ["tab", "q"] as const),
  head: () => pageHead("Streaks & leaderboard", "Streaks, freezes, the campus leaderboard and your USM peers."),
  component: () => (
    <AppShell>
      <Social />
    </AppShell>
  ),
});

const BOARDS = [
  { value: "friends", label: "Friends" },
  { value: "global", label: "Campus global" },
] as const;

function Social() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state, today, applyFreeze, toggleFriend } = useStore();
  const set = (patch: { tab?: string; q?: string }) =>
    void navigate({ to: ".", search: (prev) => mergeSearch(prev, patch), replace: true, resetScroll: false });

  const board = search.tab === "global" ? "global" : "friends";
  const me = { id: "me", name: state.profile.name, username: "you", school: "", score: myScore(state), streak: state.proteinStreak, badge: "100G CLUB" };
  const rows = [...(board === "global" ? STUDENTS : STUDENTS.filter((s) => state.friends.includes(s.id))), me].sort((a, b) => b.score - a.score);

  const q = (search.q ?? "").trim().toLowerCase();
  const peers = STUDENTS.filter((s) => !q || s.name.toLowerCase().includes(q) || s.username.toLowerCase().includes(q));
  const protectedToday = state.protectedDate === today;
  const challengeDays = Math.min(7, 5 + (state.celebratedDate === today ? 1 : 0));

  return (
    <>
      <PageHeader title="Streaks & peers" kicker="Social" tone="orange" />

      <div className="grid grid-cols-2 border-b-2 border-foreground">
        <div className="border-r-2 border-foreground bg-streak p-4">
          <Micro>Workout streak</Micro>
          <Num className="text-6xl">{state.workoutStreak}</Num>
          <Micro>Days</Micro>
        </div>
        <div className="bg-primary p-4">
          <Micro>Protein goal streak</Micro>
          <Num className="text-6xl">{state.proteinStreak}</Num>
          <Micro>Days</Micro>
        </div>
      </div>

      <Block tone="white">
        <Micro className="text-muted-foreground">Active streak challenges</Micro>
        <div className="mt-3 space-y-4">
          <div>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate font-bold">7-Day High-Protein Challenge</p>
              <span className="micro shrink-0">{challengeDays}/7 days</span>
            </div>
            <Bar label="7-Day High-Protein Challenge" value={challengeDays} max={7} tone="green" />
          </div>
          <div>
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate font-bold">Under-Budget Week</p>
              <span className="micro shrink-0">4/7 days</span>
            </div>
            <Bar label="Under-Budget Week" value={4} max={7} tone="blue" />
          </div>
        </div>
      </Block>

      {protectedToday ? (
        <Banner tone="ink">
          <span className="text-alert">Streak protected.</span> Your missed day is covered. {state.freezes} {state.freezes === 1 ? "freeze" : "freezes"} left.
        </Banner>
      ) : null}
      <Block tone="blue">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Micro>Streak protection</Micro>
            <Num className="text-5xl">{state.freezes}</Num> <span className="micro">freezes remaining</span>
          </div>
          <Btn tone="yellow" disabled={state.freezes === 0 || protectedToday} onClick={applyFreeze}>
            {protectedToday ? "Applied" : "Apply freeze"}
          </Btn>
        </div>
        <p className="mt-2 text-sm font-medium">A freeze covers one missed day so your streaks keep counting.</p>
      </Block>

      <section className="border-b-2 border-foreground">
        <div className="space-y-3 border-b-2 border-foreground p-4">
          <Micro>Peer leaderboard</Micro>
          <Segmented label="Leaderboard" options={BOARDS} value={board} onChange={(v) => set({ tab: v === "friends" ? "" : v })} />
        </div>
        <ol>
          {rows.map((r, i) => (
            <li
              key={r.id}
              className={cn(
                "grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3",
                i > 0 && "border-t-2 border-foreground",
                r.id === "me" ? "bg-alert" : "bg-card",
              )}
            >
              <Num className="w-6 text-lg">{i + 1}</Num>
              <span className="grid size-10 place-items-center border-2 border-foreground bg-background text-sm font-bold">{initials(r.name)}</span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{r.id === "me" ? `${r.name} (you)` : r.name}</span>
                <span className="micro">
                  {r.badge} · {r.streak}-day streak
                </span>
              </span>
              <span className="text-right">
                <Num className="block text-xl">{r.score}</Num>
                <span className="micro">score</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="space-y-3 border-b-2 border-foreground p-4">
          <Micro>Campus peers · {state.friends.length} friends</Micro>
          <SearchBar value={search.q ?? ""} onChange={(v) => set({ q: v })} placeholder="Search USM students" />
        </div>
        {peers.length === 0 ? (
          <p className="bg-card p-4 text-sm font-medium">No student matches that name or username.</p>
        ) : (
          <ul>
            {peers.map((s, i) => {
              const added = state.friends.includes(s.id);
              return (
                <li key={s.id} className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3", i > 0 && "border-t-2 border-foreground")}>
                  <span className="grid size-10 place-items-center border-2 border-foreground bg-background text-sm font-bold">{initials(s.name)}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{s.name}</span>
                    <span className="micro block truncate text-muted-foreground">
                      @{s.username} · {s.school}
                    </span>
                  </span>
                  <Btn
                    tone={added ? "green" : "white"}
                    aria-pressed={added}
                    aria-label={`${added ? "Remove" : "Add"} ${s.name}`}
                    className="min-h-9 px-3 py-1"
                    onClick={() => toggleFriend(s.id)}
                  >
                    {added ? "Added" : "Add"}
                  </Btn>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
