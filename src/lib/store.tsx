import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  DEFAULT_FRIENDS,
  DISHES,
  isoDate,
  seedMeals,
  type Dish,
  type Meal,
} from "./mock-data";
import { baseline, type Activity, type Goal, type Targets } from "./nutrition";

export interface Profile {
  name: string;
  age: number;
  weight: number;
  height: number;
  activity: Activity;
  goal: Goal;
  budget: number; // RM per day
}

interface Account {
  name: string;
  email: string;
  password: string;
}

export interface AppState {
  user: string | null; // signed-in email
  accounts: Account[];
  profile: Profile;
  proteinOverride: number | null;
  meals: Meal[];
  friends: string[];
  workoutStreak: number;
  proteinStreak: number;
  freezes: number;
  protectedDate: string | null;
  celebratedDate: string | null;
  dishes: Dish[];
}

export const DEMO = { email: "aiman@student.usm.my", password: "protein123" };
const USM_EMAIL = /^[^\s@]+@(student\.)?usm\.my$/i;
export const isUsmEmail = (v: string) => USM_EMAIL.test(v.trim());

/** Built-in sample accounts. The test account is exempt from the USM email rule. */
const BUILT_IN: Account[] = [
  { name: "Aiman Hakimi", ...DEMO },
  { name: "admin", email: "admin@email.com", password: "12345" },
];

const BASE: AppState = {
  user: null,
  accounts: BUILT_IN,
  profile: { name: "Aiman Hakimi", age: 21, weight: 68, height: 172, activity: "moderate", goal: "maintain", budget: 15 },
  proteinOverride: null,
  meals: [],
  friends: DEFAULT_FRIENDS,
  workoutStreak: 12,
  proteinStreak: 8,
  freezes: 2,
  protectedDate: null,
  celebratedDate: null,
  dishes: DISHES,
};

export function targetsFor(s: Pick<AppState, "profile" | "proteinOverride">): Targets {
  const t = baseline(s.profile);
  return s.proteinOverride === null ? t : { ...t, protein: s.proteinOverride };
}

export function totals(meals: readonly Meal[]) {
  return meals.reduce(
    (t, m) => ({
      kcal: t.kcal + m.kcal,
      protein: t.protein + m.protein,
      carbs: t.carbs + m.carbs,
      fats: t.fats + m.fats,
      fiber: t.fiber + m.fiber,
      price: t.price + m.price,
    }),
    { kcal: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, price: 0 },
  );
}

type Result = { ok: true } | { ok: false; error: string };
export type NewMeal = Omit<Meal, "id" | "date">;

interface Store {
  state: AppState;
  hydrated: boolean;
  today: string;
  targets: Targets;
  todayMeals: Meal[];
  login: (email: string, password: string) => Result;
  signup: (name: string, email: string, password: string) => Result;
  logout: () => void;
  saveProfile: (p: Profile) => void;
  setBudget: (rm: number) => void;
  setProteinOverride: (g: number | null) => void;
  addMeal: (m: NewMeal) => void;
  removeMeal: (id: string) => void;
  toggleFriend: (id: string) => void;
  applyFreeze: () => void;
  updateDish: (id: string, patch: Partial<Dish>) => void;
  addDish: (d: Omit<Dish, "id" | "soldOut">) => void;
  removeDish: (id: string) => void;
  logOpen: boolean;
  setLogOpen: (open: boolean) => void;
  dishId: string | null;
  setDishId: (id: string | null) => void;
}

const Ctx = createContext<Store | null>(null);
const KEY = "nutripro-track-v2";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(BASE);
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState("");
  const [logOpen, setLogOpen] = useState(false);
  const [dishId, setDishId] = useState<string | null>(null);

  // Saved state lives in the browser, so it is read after the first render.
  useEffect(() => {
    const now = isoDate(new Date());
    let next: AppState = { ...BASE, meals: seedMeals(now) };
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) next = { ...BASE, ...(JSON.parse(raw) as Partial<AppState>) };
      // Built-in accounts stay available even when older saved state lacks them.
      const saved = next.accounts.filter((a) => !BUILT_IN.some((b) => b.email === a.email));
      next = { ...next, accounts: [...BUILT_IN, ...saved] };
    } catch {
      // Unreadable saved state: start from the demo data.
    }
    setToday(now);
    setState(next);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the session still works in memory.
    }
  }, [state, hydrated]);

  const login = useCallback(
    (email: string, password: string): Result => {
      const e = email.trim().toLowerCase();
      const acc = state.accounts.find((a) => a.email === e);
      if (!acc && !isUsmEmail(e)) return { ok: false, error: "Use your USM email (@student.usm.my or @usm.my)." };
      if (!acc || acc.password !== password) return { ok: false, error: "Invalid credentials. Check your email and password." };
      setState((s) => ({ ...s, user: e, profile: { ...s.profile, name: acc.name } }));
      return { ok: true };
    },
    [state.accounts],
  );

  const signup = useCallback(
    (name: string, email: string, password: string): Result => {
      const e = email.trim().toLowerCase();
      if (!name.trim()) return { ok: false, error: "Enter your name." };
      if (!isUsmEmail(e)) return { ok: false, error: "Use your USM email (@student.usm.my or @usm.my)." };
      if (password.length < 6) return { ok: false, error: "Password needs at least 6 characters." };
      if (state.accounts.some((a) => a.email === e)) return { ok: false, error: "That email already has an account. Log in instead." };
      setState((s) => ({
        ...s,
        user: e,
        accounts: [...s.accounts, { name: name.trim(), email: e, password }],
        profile: { ...s.profile, name: name.trim() },
      }));
      return { ok: true };
    },
    [state.accounts],
  );

  const targets = useMemo(() => targetsFor(state), [state]);
  const todayMeals = useMemo(() => state.meals.filter((m) => m.date === today), [state.meals, today]);

  const value: Store = {
    state,
    hydrated,
    today,
    targets,
    todayMeals,
    login,
    signup,
    logout: () => setState((s) => ({ ...s, user: null })),
    saveProfile: (p) => setState((s) => ({ ...s, profile: p, proteinOverride: null })),
    setBudget: (budget) => setState((s) => ({ ...s, profile: { ...s.profile, budget } })),
    setProteinOverride: (g) => setState((s) => ({ ...s, proteinOverride: g })),
    addMeal: (m) =>
      setState((s) => {
        const meal: Meal = { ...m, id: `m-${Date.now()}-${s.meals.length}`, date: today };
        const goal = targetsFor(s).protein;
        const before = totals(s.meals.filter((x) => x.date === today)).protein;
        const hit = before < goal && before + meal.protein >= goal && s.celebratedDate !== today;
        return {
          ...s,
          meals: [...s.meals, meal],
          ...(hit ? { celebratedDate: today, proteinStreak: s.proteinStreak + 1 } : {}),
        };
      }),
    removeMeal: (id) => setState((s) => ({ ...s, meals: s.meals.filter((m) => m.id !== id) })),
    toggleFriend: (id) =>
      setState((s) => ({
        ...s,
        friends: s.friends.includes(id) ? s.friends.filter((f) => f !== id) : [...s.friends, id],
      })),
    applyFreeze: () =>
      setState((s) =>
        s.freezes > 0 && s.protectedDate !== today ? { ...s, freezes: s.freezes - 1, protectedDate: today } : s,
      ),
    updateDish: (id, patch) =>
      setState((s) => ({ ...s, dishes: s.dishes.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
    addDish: (d) =>
      setState((s) => ({ ...s, dishes: [...s.dishes, { ...d, id: `v-${Date.now()}`, soldOut: false }] })),
    removeDish: (id) => setState((s) => ({ ...s, dishes: s.dishes.filter((d) => d.id !== id) })),
    logOpen,
    setLogOpen,
    dishId,
    setDishId,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

/** The signed-in student's leaderboard consistency score. */
export const myScore = (s: AppState) => Math.min(99, 62 + s.proteinStreak * 2 + s.workoutStreak);
