import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";

import { DEMO, useStore } from "@/lib/store";

import { Btn, Field, INPUT, Micro } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLogin = mode === "login";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = isLogin ? login(email, password) : signup(name, email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    void navigate({ to: isLogin ? "/home" : "/onboarding" });
  };

  return (
    <main className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
      <header className={`border-b-2 border-foreground p-5 ${isLogin ? "bg-campus text-campus-foreground" : "bg-streak"}`}>
        <Link to="/" aria-label="Back" className="grid size-10 place-items-center border-2 border-foreground bg-card text-foreground">
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <Micro className="mt-6">NutriPro Track</Micro>
        <h1 className="text-5xl font-bold uppercase leading-none tracking-tighter">{isLogin ? "Log in" : "Sign up"}</h1>
      </header>
      {error ? (
        <div role="alert" className="border-b-2 border-foreground bg-destructive px-5 py-3 text-sm font-bold text-destructive-foreground">
          {error}
        </div>
      ) : null}
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col gap-4 p-5">
        {isLogin ? null : <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
        <Field
          label="USM email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@student.usm.my"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="block">
          <span className="micro mb-1 block">Password</span>
          <span className="relative block">
            <input
              className={`${INPUT} pr-12`}
              type={show ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="absolute right-0 top-0 grid h-full w-12 place-items-center border-l-2 border-foreground"
            >
              {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </span>
        </label>
        <Btn type="submit" tone="green" className="w-full">
          {isLogin ? "Log in" : "Create account"}
        </Btn>
        {isLogin ? (
          <div className="border-2 border-foreground bg-alert p-3">
            <Micro>Demo account</Micro>
            <p className="mt-1 text-sm font-medium">
              {DEMO.email} · {DEMO.password}
            </p>
            <Btn tone="ink" className="mt-2 w-full" onClick={() => { setEmail(DEMO.email); setPassword(DEMO.password); setError(null); }}>
              Fill demo details
            </Btn>
          </div>
        ) : null}
        <p className="mt-auto text-center text-sm font-medium">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link to={isLogin ? "/signup" : "/login"} className="font-bold underline underline-offset-4">
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
      </form>
    </main>
  );
}
