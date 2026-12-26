import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { BTN, Micro, Num, TONE } from "@/components/app/ui";
import { pageHead } from "@/lib/search";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => pageHead("Welcome", "Hit your protein goal on a student budget. Built for Universiti Sains Malaysia."),
  component: Welcome,
});

function Welcome() {
  const { hydrated, state } = useStore();
  const navigate = useNavigate();
  useEffect(() => {
    if (hydrated && state.user) void navigate({ to: "/home" });
  }, [hydrated, state.user, navigate]);

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <section className="flex flex-[5] flex-col justify-between border-b-2 border-foreground bg-primary p-5">
        <Micro>Universiti Sains Malaysia · SDG 3</Micro>
        <div>
          <h1 className="text-6xl font-bold uppercase leading-[0.9] tracking-tighter">
            Nutri
            <br />
            Pro
            <br />
            Track
          </h1>
          <p className="mt-3 max-w-[18rem] text-base font-medium">Hit your protein goal on a student budget. Track it with your coursemates.</p>
        </div>
      </section>
      <section className="grid flex-[2] grid-cols-2 border-b-2 border-foreground bg-streak">
        <div className="flex flex-col justify-center border-r-2 border-foreground p-5">
          <Num className="text-5xl">12</Num>
          <Micro className="mt-1">Day streaks to beat</Micro>
        </div>
        <div className="flex flex-col justify-center p-5">
          <Num className="text-5xl">0.16</Num>
          <Micro className="mt-1">RM per gram of protein</Micro>
        </div>
      </section>
      <section className="flex flex-[2] flex-col justify-center gap-3 bg-foreground p-5">
        <Link to="/signup" className={cn(BTN, TONE.yellow, "w-full border-background")}>
          Get started
        </Link>
        <Link to="/login" className={cn(BTN, TONE.ink, "w-full border-background")}>
          Log in
        </Link>
      </section>
    </main>
  );
}
