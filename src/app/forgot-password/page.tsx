import Link from "next/link";
import { ForgotPasswordForm } from "./reset-forms";

export default function ForgotPasswordPage() {
  return <section className="auth-layout auth-main"><div className="auth-aside auth-story"><p className="eyebrow">ACCOUNT RECOVERY</p><h1>A fresh start.<br/><span>On your terms.</span></h1><p>Use a one-time link to choose a new password. Reset links expire after 30 minutes.</p><div className="auth-highlights"><span>One-use reset links</span><span>Passwords stay securely hashed</span><span>Other signed-in sessions are revoked</span></div></div><div className="panel auth-card auth-panel"><p className="eyebrow">CAN’T SIGN IN?</p><h2>Reset your password</h2><p className="auth-copy">Enter the email on your account. In this local demo, the reset link appears here.</p><ForgotPasswordForm/><p className="auth-switch"><Link href="/login">Back to sign in</Link></p></div></section>;
}
