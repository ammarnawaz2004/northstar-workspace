import type { Metadata } from "next";
import "./styles.css";
import { SiteHeader } from "./site-header";
export const metadata: Metadata = { title: "Northstar | Customer workspace", description: "A secure customer support workspace built with Next.js." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SiteHeader/><main className="app-main">{children}</main><footer className="site-footer"><span>Northstar Workspace · Private by design · Every change leaves an audit trail</span></footer></body></html>; }
