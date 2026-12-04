import type { Metadata } from "next";
import Link from "next/link";
import "./styles.css";
export const metadata: Metadata = { title: "Northstar | Customer workspace", description: "A secure customer support workspace built with Next.js." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><header><Link className="brand" href="/">NORTHSTAR</Link><nav><Link href="/dashboard">Workspace</Link><Link href="/login">Sign in</Link></nav></header><main>{children}</main><footer>Private by design · Every change leaves an audit trail</footer></body></html>; }
