import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, HardDrive } from "lucide-react";
import { useState } from "react";

import { DEMO } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  component: StartPage,
});

function StartPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="flex flex-col justify-between gap-10 p-8 lg:p-12 bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-white grid place-items-center">
            <HardDrive className="size-5 text-primary" aria-hidden />
          </div>
          <div className="text-white font-bold text-lg">AssetFlow</div>
        </div>
        <div className="space-y-5">
          <h1 className="text-3xl lg:text-4xl font-bold text-white leading-tight">
            Know what you own, and who has it.
          </h1>
          <p className="text-sidebar-foreground/80 max-w-md leading-relaxed">
            Track laptops, printers, routers and everything else an IT team hands out, from the day
            it is bought to the day it comes back.
          </p>
        </div>
        <p className="text-xs text-sidebar-foreground/70 max-w-md">
          Based on a system built by interns at the Airports Authority of India. Not an official AAI
          product, and not connected to any AAI system.
        </p>
      </div>
      <div className="flex items-center justify-center p-8">
        {DEMO ? <DemoStart /> : <SignIn />}
      </div>
    </div>
  );
}

function DemoStart() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const open = async (role: "admin" | "regular") => {
    if (await login(role, "demo")) navigate({ to: "/dashboard" });
  };

  return (
    <div className="w-full max-w-sm space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Try the demo</h2>
        <p className="text-sm text-muted-foreground mt-1">
          No account needed. All people and devices are made up.
        </p>
      </div>
      <div className="space-y-3">
        <button
          onClick={() => open("admin")}
          className="w-full rounded-md bg-primary text-primary-foreground p-4 text-left hover:bg-primary/90 transition-colors flex items-center justify-between gap-3"
        >
          <span>
            <span className="block font-semibold">Open as administrator</span>
            <span className="block text-sm opacity-90">Add, assign and take back equipment</span>
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden />
        </button>
        <button
          onClick={() => open("regular")}
          className="w-full rounded-md border bg-card p-4 text-left hover:bg-accent transition-colors flex items-center justify-between gap-3"
        >
          <span>
            <span className="block font-semibold">Open as regular user</span>
            <span className="block text-sm text-muted-foreground">
              Look things up, change nothing
            </span>
          </span>
          <ArrowRight className="size-5 shrink-0" aria-hidden />
        </button>
      </div>
      <a
        href="https://github.com/Ganath-Avinash/AssetFlow"
        className="inline-block text-sm text-primary hover:underline"
      >
        See the code on GitHub
      </a>
    </div>
  );
}

function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (await login(username, password)) navigate({ to: "/dashboard" });
    else setError("Invalid username or password.");
  };
  const field =
    "mt-1.5 w-full h-10 px-3 rounded-md border bg-background focus:border-ring outline-none text-sm";

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-5">
      <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
      {error && (
        <div
          role="alert"
          className="p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium"
        >
          {error}
        </div>
      )}
      <label className="block text-xs font-medium">
        Username
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
          className={field}
        />
      </label>
      <label className="block text-xs font-medium">
        Password
        <span className="relative block">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className={`${field} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-4 text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </label>
      <button
        type="submit"
        className="w-full h-10 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90"
      >
        Sign in
      </button>
    </form>
  );
}
