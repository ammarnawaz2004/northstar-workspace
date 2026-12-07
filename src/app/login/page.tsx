import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if ((await auth())?.user?.id) redirect("/dashboard");
  return (
    <section className="auth-layout auth-main">
      <div className="auth-aside auth-story">
        <p className="eyebrow">A CLEARER WAY TO GET HELP</p>
        <h1>Every request.<br/><span>One trusted place.</span></h1>
        <p>Sign in to follow your requests, updates, and resolution history.</p>
        <div className="auth-highlights"><span>Members see their own requests</span><span>Support admins manage the queue</span><span>Every status update is traceable</span></div>
      </div>
      <div className="panel auth-card auth-panel">
        <p className="eyebrow">WELCOME BACK</p>
        <h2>Sign in to Northstar</h2>
        <p className="auth-copy">Use the account associated with your workspace.</p>
        <LoginForm/>
        <p className="auth-switch">New to Northstar? <a href="/signup">Create a member account</a></p>
      </div>
    </section>
  );
}
