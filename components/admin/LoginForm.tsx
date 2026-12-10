"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

export function LoginForm({ next, audience = "blog" }: { next: string; audience?: "blog" | "store" }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form className={audience === "store" ? "store-admin-login-card" : "auth-card"} action={formAction}>
      <h1>{audience === "store" ? "Store admin sign in" : "Blog admin sign in"}</h1>
      <p className="meta">{audience === "store" ? "Sign in to manage store products and orders." : "Sign in to manage blog posts and enquiries."}</p>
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
