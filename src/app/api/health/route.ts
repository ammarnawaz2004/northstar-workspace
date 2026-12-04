export function GET() { return Response.json({ status: "ok", service: "northstar-workspace" }, { headers: { "Cache-Control": "no-store" } }); }
