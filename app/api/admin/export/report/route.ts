import { jsonError } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";
import { salesReport, startOfIstDay } from "@/lib/reports";

export async function GET(req: Request) {
  const u = await getSessionUser();
  if (u?.role !== "ADMIN") return jsonError("Forbidden", 403);
  const sp = new URL(req.url).searchParams;
  const days = Math.min(365, Math.max(1, Number(sp.get("days")) || 30));
  const by = sp.get("by") ?? "day";
  const r = await salesReport(startOfIstDay(days - 1), new Date());
  const rows =
    by === "category"
      ? [["Category", "Units", "Revenue"], ...r.byCategory.map((c) => [c.name, c.units, c.revenue])]
      : by === "product"
        ? [["Product", "Category", "Units", "Revenue"], ...r.byProduct.map((p) => [p.name, p.category, p.units, p.revenue])]
        : [["Date", "Orders", "Revenue"], ...r.byDay.map((d) => [d.day, d.orders, d.revenue])];
  return csvResponse(`kesar-sales-by-${by}-${days}d.csv`, toCsv(rows));
}
