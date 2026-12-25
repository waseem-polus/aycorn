import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
  differenceInYears,
} from "date-fns";

/** "just now", "5m ago", "2d ago", "1mo ago": short enough to never need a second line. */
export const formatCompactDistance = (date: Date) => {
  const now = new Date();
  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = differenceInHours(now, date);
  if (hours < 24) return `${hours}h ago`;
  const days = differenceInDays(now, date);
  if (days < 30) return `${days}d ago`;
  const months = Math.max(1, differenceInMonths(now, date));
  if (months < 12) return `${months}mo ago`;
  return `${differenceInYears(now, date)}y ago`;
};
