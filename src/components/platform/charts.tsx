import { formatDay } from "@/components/platform/shared";
import { ColumnChart } from "@/components/ui";
import { formatNaira } from "@/lib/billing";
import { plural } from "@/lib/exam";
import type { Money, Week } from "@/lib/types";

const TICKS = 3;

/** The next step up that reads well on an axis: 1, 2, 5, 10, 20, 50 and so on. */
function roundStep(size: number): number {
  const power = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, size))));
  return ([1, 2, 5].find((factor) => factor * power >= size) ?? 10) * power;
}
const axisFor = (values: number[]) => {
  const step = roundStep(Math.max(...values) / TICKS);
  return { max: step * TICKS, ticks: Array.from({ length: TICKS + 1 }, (_, tick) => tick * step) };
};

export function WeekChart({ height = 150, weeks }: { height?: number; weeks: Week[] }) {
  return (
    <ColumnChart
      caption="Exams finished in each of the last eight weeks"
      data={weeks.map((week) => ({ key: week.from, label: formatDay(week.from), value: week.finished, tip: plural(week.finished, "exam"), detail: `in the week from ${formatDay(week.from)}` }))}
      height={height}
      {...axisFor(weeks.map((week) => week.finished))}
    />
  );
}

const NAIRA = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const monthName = (value: string, month: "short" | "long") => new Date(value).toLocaleDateString("en-GB", { month, timeZone: "Africa/Lagos", ...(month === "long" ? { year: "numeric" } : {}) });

export function MoneyChart({ months }: { months: Money["months"] }) {
  return (
    <ColumnChart
      caption="Money received in each of the last twelve months"
      data={months.map((month) => ({ key: month.from, label: monthName(month.from, "short"), value: month.received / 100, tip: formatNaira(month.received), detail: `${plural(month.invoices, "payment")} in ${monthName(month.from, "long")}` }))}
      format={(value) => value ? `₦${NAIRA.format(value).toLowerCase()}` : "0"}
      height={180}
      {...axisFor(months.map((month) => month.received / 100))}
    />
  );
}
