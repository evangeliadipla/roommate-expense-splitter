import { redirect } from "next/navigation";
import { getCurrentUserHousehold } from "@/lib/queries/households";
import AppShell from "@/components/shared/AppShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const household = await getCurrentUserHousehold();

  if (!household) {
    redirect("/onboarding");
  }

  return <AppShell>{children}</AppShell>;
}
