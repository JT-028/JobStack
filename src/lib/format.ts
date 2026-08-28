import { differenceInCalendarDays, format } from "date-fns";

export function formatSalaryRange(
  min: number | null | undefined,
  max: number | null | undefined,
  currency = "AUD",
) {
  if (min == null && max == null) return "—";
  const fmt = (cents: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(cents / 100);

  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (min != null) return `${fmt(min)}+`;
  return `Up to ${fmt(max!)}`;
}

export function dollarsToCents(value: number | null | undefined) {
  if (value == null || Number.isNaN(value)) return null;
  return Math.round(value * 100);
}

export function centsToDollars(value: number | null | undefined) {
  if (value == null) return null;
  return value / 100;
}

export function daysElapsed(from: Date | string | null | undefined) {
  if (!from) return null;
  return differenceInCalendarDays(new Date(), new Date(from));
}

export function formatLocalDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return format(new Date(value), "d MMM yyyy");
}

export function toDateInputValue(value: Date | string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
