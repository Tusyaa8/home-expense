import { getDashboardSummary, normalizeMonthParams } from "@/lib/dashboard-data";
import { DashboardShell } from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    year?: string | string[];
    month?: string | string[];
  }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { year, month } = normalizeMonthParams(params.year, params.month);
  const summary = await getDashboardSummary(year, month);

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  return <DashboardShell summary={summary} todayIso={todayIso} />;
}
