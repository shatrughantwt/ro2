"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "@/lib/actions/auth";

const initialState: LoginState = {};

export function LoginForm({ next, audience = "blog" }: { next: string; audience?: "blog" | "store" | "admin" }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className={audience === "store" ? "store-admin-login-card" : "auth-card"} action={formAction}>
      <h1>{audience === "store" ? "Store admin sign in" : audience === "admin" ? "Admin workspace" : "Blog admin sign in"}</h1>
      <p className="meta">{audience === "store" ? "Sign in to manage store products and orders." : audience === "admin" ? "Sign in to manage Shape Squad gym, blog, and shop." : "Sign in to manage blog posts and enquiries."}</p>
      <input type="hidden" name="next" value={next} />
      <label className="l">
        Email
        <input className="field" type="email" name="email" required autoComplete="email" />
      </label>
      <label className="l">
        Password
        <span className="password-input-wrap">
          <input className="field" type={showPassword ? "text" : "password"} name="password" required autoComplete="current-password" />
          <button
            className="password-visibility-toggle"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {showPassword ? (
                <>
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.5 4.5 9.5 6.3a1.4 1.4 0 0 1 0 1.4 15 15 0 0 1-3.1 3.7" />
                  <path d="M6.2 6.2a15 15 0 0 0-3.7 5.1 1.4 1.4 0 0 0 0 1.4C3.5 14.5 6.8 19 12 19a10 10 0 0 0 3-.5" />
                </>
              ) : (
                <>
                  <path d="M2.5 12s3.4-7 9.5-7 9.5 7 9.5 7-3.4 7-9.5 7-9.5-7-9.5-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </>
              )}
            </svg>
          </button>
        </span>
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
