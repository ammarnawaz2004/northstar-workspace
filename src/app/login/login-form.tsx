"use client";

import { useActionState } from "react";
import { loginUser } from "@/lib/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginUser, {});
  return (
    <form action={action} className="auth-form">
      <label htmlFor="login-email">Email address</label>
      <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required aria-invalid={Boolean(state.fieldErrors?.email)} aria-describedby={state.fieldErrors?.email ? "login-email-error" : undefined}/>
      {state.fieldErrors?.email && <span className="field-error" id="login-email-error" role="alert">{state.fieldErrors.email}</span>}
      <label htmlFor="login-password">Password</label>
      <input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Your password" required aria-invalid={Boolean(state.fieldErrors?.password)} aria-describedby={state.fieldErrors?.password ? "login-password-error" : undefined}/>
      {state.fieldErrors?.password && <span className="field-error" id="login-password-error" role="alert">{state.fieldErrors.password}</span>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-wide" type="submit" disabled={pending}>{pending ? "Signing you in…" : "Continue to workspace"}<span aria-hidden="true">→</span></button>
    </form>
  );
}
