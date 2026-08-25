import { redirect } from "next/navigation";
import { verifyAndCreateManageToken } from "@/lib/alerts";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token;
  if (!token) return <main className="shell"><div className="panel"><h1>Verification link missing</h1><p>Request a new alert from the flight search page.</p></div></main>;
  const manageToken = await verifyAndCreateManageToken(token);
  if (!manageToken) return <main className="shell"><div className="panel"><h1>Verification link expired</h1><p>Please create the alert again to receive a fresh link.</p></div></main>;
  redirect(`/manage?token=${encodeURIComponent(manageToken)}`);
}
