import {
  Snowflake,
  Sparkles,
  Truck,
  PaintRoller,
  Droplets,
  Zap,
  Bookmark,
} from "lucide-react";
import type { Category, Listing } from "../shared";

export const serviceIcons = {
  "AC maintenance": Snowflake,
  Cleaning: Sparkles,
  Moving: Truck,
  Painting: PaintRoller,
  Plumbing: Droplets,
  Electrical: Zap,
};
export function ServiceMark({ category }: { category: Category }) {
  const Icon = serviceIcons[category];
  return (
    <span aria-hidden="true" className="serviceMark" data-service={category}>
      <Icon size={24} />
    </span>
  );
}

export function SaveButton({
  item,
  saved,
  toggle,
  expanded = false,
}: {
  item: Listing;
  saved: boolean;
  toggle: () => void;
  expanded?: boolean;
}) {
  const label = saved ? "Unsave" : "Save";
  return (
    <button
      type="button"
      className={expanded ? "secondary save" : "iconButton save"}
      aria-label={label + " " + item.title}
      title={saved ? "Remove from saved" : "Save request"}
      aria-pressed={saved}
      onClick={toggle}
    >
      <Bookmark fill={saved ? "currentColor" : "none"} size={19} />
      {expanded && (saved ? "Saved" : "Save")}
    </button>
  );
}

const whole = new Intl.NumberFormat("en-AE");
const fractional = new Intl.NumberFormat("en-AE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export function money(value: string | number) {
  const amount = Number(value);
  return (
    "AED " + (Number.isInteger(amount) ? whole : fractional).format(amount)
  );
}
export function relativeTime(iso: string, now: number) {
  const minutes = Math.floor((now - Date.parse(iso)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + " min ago";
  if (minutes < 1440) return Math.floor(minutes / 60) + " hr ago";
  const days = Math.floor(minutes / 1440);
  if (days < 7) return days + (days === 1 ? " day ago" : " days ago");
  return postedDate(iso);
}
export function postedDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dubai",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
export function quoteLabel(n: number) {
  return n + (n === 1 ? " quote" : " quotes");
}
