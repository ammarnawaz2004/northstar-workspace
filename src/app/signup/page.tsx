import { redirect } from "next/navigation";
import { auth } from "../../../auth";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  if ((await auth())?.user?.id) redirect("/dashboard");
  return (
    <section className="auth-layout auth-main">
      <div className="auth-aside auth-story">
        <p className="eyebrow">YOUR REQUESTS, IN ONE PLACE</p>
        <h1>Get help.<br/><span>Stay in the loop.</span></h1>
        <p>Create a member account to submit requests and follow every update through resolution.</p>
        <div className="auth-highlights"><span>New accounts are always members</span><span>Members can only see their own requests</span><span>Admin access is granted separately</span></div>
      </div>
      <div className="panel auth-card auth-panel">
        <p className="eyebrow">GET STARTED</p>
        <h2>Create your account</h2>
        <p className="auth-copy">A few details and you’re ready to open your first request.</p>
        <SignupForm/>
      </div>
    </section>
  );
}
