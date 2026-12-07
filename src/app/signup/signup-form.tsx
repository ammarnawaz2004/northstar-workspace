"use client";

import { useState } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { registerMember } from "@/lib/actions";

export function SignupForm() {
  const [state, action, pending] = useActionState(registerMember, {});
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  return (
    <form action={action} className="auth-form">
      <label htmlFor="signup-name">Full name</label>
      <input id="signup-name" name="name" autoComplete="name" minLength={2} maxLength={60} placeholder="Your name" required aria-invalid={Boolean(state.fieldErrors?.name)} aria-describedby={state.fieldErrors?.name ? "signup-name-error" : undefined}/>
      {state.fieldErrors?.name && <span className="field-error" id="signup-name-error" role="alert">{state.fieldErrors.name}</span>}
      <label htmlFor="signup-email">Email address</label>
      <input id="signup-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required aria-invalid={Boolean(state.fieldErrors?.email)} aria-describedby={state.fieldErrors?.email ? "signup-email-error" : undefined}/>
      {state.fieldErrors?.email && <span className="field-error" id="signup-email-error" role="alert">{state.fieldErrors.email}</span>}
      <div className="password-label-row"><label htmlFor="signup-password">Password</label><span>12+ characters</span></div>
      <div className="password-field">
        <input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={12} maxLength={128} placeholder="Create a strong passphrase" required value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(state.fieldErrors?.password)} aria-describedby="password-hint signup-password-error"/>
        <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
      </div>
      <span className="field-hint" id="password-hint">{password.length >= 12 ? "Good length — a memorable passphrase works well." : `${Math.max(12 - password.length, 0)} more characters needed. A passphrase is fine.`}</span>
      {state.fieldErrors?.password && <span className="field-error" id="signup-password-error" role="alert">{state.fieldErrors.password}</span>}
      <label htmlFor="signup-confirm-password">Confirm password</label>
      <input id="signup-confirm-password" name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" required aria-invalid={Boolean(state.fieldErrors?.confirmPassword)} aria-describedby={state.fieldErrors?.confirmPassword ? "signup-confirm-error" : undefined}/>
      {state.fieldErrors?.confirmPassword && <span className="field-error" id="signup-confirm-error" role="alert">{state.fieldErrors.confirmPassword}</span>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-wide" type="submit" disabled={pending}>{pending ? "Creating your account…" : "Create member account"}<span aria-hidden="true">→</span></button>
      <p className="auth-legal">By creating an account, you agree to keep your password private and submit only information you’re allowed to share.</p>
      <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
    </form>
  );
}
