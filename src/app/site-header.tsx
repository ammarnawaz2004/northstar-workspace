import Link from "next/link";
import { auth, signOut } from "../../auth";

export async function SiteHeader() {
  const session = await auth();

  async function logOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Northstar home">
          <span className="brand-mark" aria-hidden="true">N</span>
          <span>NORTHSTAR</span>
        </Link>
        <nav aria-label="Main navigation">
          {session?.user?.id ? (
            <>
              <Link href="/dashboard">Workspace</Link>
              <span className="nav-user">{session.user.name}</span>
              <form action={logOut} className="nav-form">
                <button className="nav-action" type="submit">Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login">Sign in</Link>
              <Link className="nav-cta" href="/signup">Create account <span aria-hidden="true">↗</span></Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
