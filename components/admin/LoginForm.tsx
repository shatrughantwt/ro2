"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form className="auth-card" action={formAction}>
      <h1>Admin login</h1>
      <p className="meta">Sign in to write blog posts and manage store orders.</p>
      <input type="hidden" name="next" value={next} />
      <label className="l">
        Email
        <input className="field" type="email" name="email" required autoComplete="email" />
      </label>
      <label className="l">
        Password
        <input className="field" type="password" name="password" required autoComplete="current-password" />
      </label>
      {state.error ? (
        <p className="err" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
