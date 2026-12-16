import Link from "next/link";
import { ResetPasswordForm } from "../forgot-password/reset-forms";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return <section className="auth-layout auth-main"><div className="auth-aside auth-story"><p className="eyebrow">SECURE YOUR ACCOUNT</p><h1>Choose a new<br/><span>passphrase.</span></h1><p>Your password must contain at least 12 characters. Once changed, existing signed-in sessions are invalidated.</p></div><div className="panel auth-card auth-panel"><p className="eyebrow">NEW PASSWORD</p><h2>Update your password</h2><p className="auth-copy">Choose a long, unique passphrase you haven’t used elsewhere.</p>{token ? <ResetPasswordForm token={token}/> : <p className="form-error" role="alert">This reset link is missing or invalid. <Link href="/forgot-password">Request a new one.</Link></p>}</div></section>;
}
