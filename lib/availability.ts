/**
 * Availability line formatting (pure).
 *
 * The admin defines weekly working windows in one IANA timezone. For a visitor
 * we take the real next seven days, build each window in the source zone
 * (DST-correct), convert it into the visitor's zone, split it at their local
 * midnight, merge touching intervals and group days that share the same
 * intervals. Nothing here touches the network, React or the database.
 */

export interface AvailabilitySettings {
  enabled: boolean;
  /** IANA zone the windows are defined in. */
  timezone: string;
  /** ISO weekdays, 1 = Monday … 7 = Sunday. */
  weekdays: number[];
  /** "HH:MM" (00:00–23:59). */
  start_time: string;
  /** "HH:MM" or "24:00". */
  end_time: string;
  prefix: string;
  suffix: string;
  fallback_timezone: string;
  fallback_label: string;
}

export const DEFAULT_AVAILABILITY: AvailabilitySettings = {
  enabled: true,
  timezone: "Asia/Dhaka",
  weekdays: [1, 2, 3, 4, 5],
  start_time: "08:00",
  end_time: "24:00",
  prefix: "Usually available",
  suffix: "your time",
  fallback_timezone: "America/New_York",
  fallback_label: "US Eastern",
};

/** Monday-first short labels; index 0 is ISO weekday 1. */
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MINUTES_PER_DAY = 1440;
const MAX_SPLIT_SEGMENTS = 12;

interface ClockParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(zone: string): Intl.DateTimeFormat {
  let formatter = formatterCache.get(zone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    formatterCache.set(zone, formatter);
  }
  return formatter;
}

/** True when `zone` is a timezone Intl understands. */
export function isValidTimeZone(zone: string): boolean {
  if (!zone) return false;
  try {
    formatterFor(zone);
    return true;
  } catch {
    return false;
  }
}

function safeZone(zone: string, fallback: string): string {
  if (isValidTimeZone(zone)) return zone;
  if (isValidTimeZone(fallback)) return fallback;
  return "UTC";
}

function clockAt(instant: number, zone: string): ClockParts {
  const parts: Record<string, string> = {};
  for (const part of formatterFor(zone).formatToParts(new Date(instant))) {
    if (part.type !== "literal") parts[part.type] = part.value;
  }
  // Some ICU builds report midnight as hour 24 on the same calendar day.
  const hour = Number(parts.hour) % 24;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour,
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

/** Zone offset (ms) at an instant, derived from Intl's wall clock reading. */
function offsetAt(instant: number, zone: string): number {
  const parts = clockAt(instant, zone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/** A wall-clock date and time in `zone` as an absolute instant. */
function zonedToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  zone: string,
): number {
  const naive = Date.UTC(year, month - 1, day, hour, minute);
  // Two passes settle the offset across DST boundaries.
  const first = naive - offsetAt(naive, zone);
  return naive - offsetAt(first, zone);
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  days: number,
): { year: number; month: number; day: number } {
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

function isoWeekday(year: number, month: number, day: number): number {
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

/** "08:00" / "24:00" → minutes since midnight, or null when malformed. */
function parseClock(value: string): number | null {
  const match = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(value.trim());
  if (match) return Number(match[1]) * 60 + Number(match[2]);
  return value.trim() === "24:00" ? MINUTES_PER_DAY : null;
}

function normalizeWeekdays(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<number>();
  for (const item of value) {
    const day = Number(item);
    if (Number.isInteger(day) && day >= 1 && day <= 7) seen.add(day);
  }
  return [...seen].sort((a, b) => a - b);
}

export interface AvailabilityDay {
  /** ISO weekday in the target zone, 1 = Monday. */
  weekday: number;
  /** [startMinutes, endMinutes] within that target day; 1440 = midnight. */
  intervals: Array<[number, number]>;
}

/** The next seven days' intervals, expressed in `targetZone`, Mon→Sun order. */
export function availabilityDays(
  settings: AvailabilitySettings,
  targetZone: string,
  now: Date = new Date(),
): AvailabilityDay[] {
  const sourceZone = safeZone(settings.timezone, "UTC");
  const target = safeZone(targetZone, sourceZone);
  const weekdays = normalizeWeekdays(settings.weekdays);
  const start = parseClock(settings.start_time);
  const end = parseClock(settings.end_time);
  if (weekdays.length === 0 || start === null || end === null || end <= start) {
    return [];
  }

  const nowMs = now.getTime();
  const today = clockAt(nowMs, sourceZone);
  const byDay = new Map<number, Array<[number, number]>>();
  const seenTargetDate = new Set<string>();

  // Walk enough upcoming source days that each visitor weekday gets its next
  // future occurrence, converted with that date's own offset (not today's).
  for (let offset = 0; offset < 14; offset += 1) {
    const date = addCalendarDays(today.year, today.month, today.day, offset);
    const sourceWeekday = isoWeekday(date.year, date.month, date.day);
    if (!weekdays.includes(sourceWeekday)) continue;

    const startInstant = zonedToUtc(
      date.year,
      date.month,
      date.day,
      Math.floor(start / 60),
      start % 60,
      sourceZone,
    );
    let endInstant: number;
    if (end >= MINUTES_PER_DAY) {
      const next = addCalendarDays(date.year, date.month, date.day, 1);
      endInstant = zonedToUtc(next.year, next.month, next.day, 0, 0, sourceZone);
    } else {
      endInstant = zonedToUtc(
        date.year,
        date.month,
        date.day,
        Math.floor(end / 60),
        end % 60,
        sourceZone,
      );
    }
    if (endInstant <= startInstant || endInstant <= nowMs) continue;

    let cursor = startInstant;
    let guard = 0;
    while (cursor < endInstant && guard < MAX_SPLIT_SEGMENTS) {
      guard += 1;
      const local = clockAt(cursor, target);
      const dateKey = `${local.year}-${local.month}-${local.day}`;
      const weekday = isoWeekday(local.year, local.month, local.day);
      const nextDate = addCalendarDays(local.year, local.month, local.day, 1);
      const nextMidnight = zonedToUtc(
        nextDate.year,
        nextDate.month,
        nextDate.day,
        0,
        0,
        target,
      );
      const segmentEnd = Math.min(endInstant, nextMidnight);
      if (segmentEnd <= cursor) break;

      // Skip a target-day segment that has already ended (e.g. last night).
      // Later segments for the same weekday are kept only if they fall on
      // that first upcoming date, so EST and EDT hours are never mixed.
      if (segmentEnd > nowMs) {
        const weekKey = `wd-${weekday}`;
        const existing = [...seenTargetDate].find((key) =>
          key.startsWith(`${weekKey}:`),
        );
        const thisKey = `${weekKey}:${dateKey}`;
        if (!existing || existing === thisKey) {
          const startMinutes = local.hour * 60 + local.minute;
          const endMinutes =
            segmentEnd === nextMidnight
              ? MINUTES_PER_DAY
              : (() => {
                  const at = clockAt(segmentEnd, target);
                  return at.hour * 60 + at.minute;
                })();
          if (startMinutes < endMinutes) {
            const intervals = byDay.get(weekday) ?? [];
            intervals.push([startMinutes, endMinutes]);
            byDay.set(weekday, intervals);
            seenTargetDate.add(thisKey);
          }
        }
      }

      cursor = segmentEnd;
    }
  }

  const days: AvailabilityDay[] = [];
  for (let weekday = 1; weekday <= 7; weekday += 1) {
    const intervals = byDay.get(weekday);
    if (!intervals || intervals.length === 0) continue;
    days.push({ weekday, intervals: mergeIntervals(intervals) });
  }
  return days;
}

function mergeIntervals(
  intervals: Array<[number, number]>,
): Array<[number, number]> {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const interval of sorted) {
    const last = merged[merged.length - 1];
    if (last && interval[0] <= last[1]) {
      last[1] = Math.max(last[1], interval[1]);
    } else {
      merged.push([interval[0], interval[1]]);
    }
  }
  return merged;
}

function sameIntervals(
  a: Array<[number, number]>,
  b: Array<[number, number]>,
): boolean {
  return (
    a.length === b.length &&
    a.every((interval, index) => interval[0] === b[index][0] && interval[1] === b[index][1])
  );
}

/** Minutes since midnight → "9 PM" / "1:30 PM". A midnight end is "midnight", never "11:59 PM". */
function formatClock(minutes: number, role: "start" | "end" = "start"): string {
  if (role === "end" && (minutes >= MINUTES_PER_DAY || minutes === 0)) {
    return "midnight";
  }
  const total = minutes >= MINUTES_PER_DAY ? 0 : minutes;
  const hour24 = Math.floor(total / 60);
  const minute = total % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return minute === 0
    ? `${hour12} ${period}`
    : `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function groupDays(days: AvailabilityDay[]) {
  const groups: Array<{
    from: number;
    to: number;
    intervals: Array<[number, number]>;
  }> = [];
  for (const day of days) {
    const last = groups[groups.length - 1];
    if (
      last &&
      last.to === day.weekday - 1 &&
      sameIntervals(last.intervals, day.intervals)
    ) {
      last.to = day.weekday;
    } else {
      groups.push({
        from: day.weekday,
        to: day.weekday,
        intervals: day.intervals,
      });
    }
  }
  return groups;
}

function formatRange(start: number, end: number): string {
  return `${formatClock(start, "start")}–${formatClock(end, "end")}`;
}

function isMonFri(settings: AvailabilitySettings): boolean {
  const days = normalizeWeekdays(settings.weekdays);
  return days.length === 5 && days.every((day, index) => day === index + 1);
}

/**
 * Collapse an overnight wrap (evening-to-midnight + midnight-to-morning)
 * into one "9 PM–1 PM" style range. Single intervals are left as-is.
 * Returns null when the day cannot be simplified.
 */
function collapseIntervals(
  intervals: Array<[number, number]>,
): Array<[number, number]> | null {
  if (intervals.length === 1) return intervals;
  if (intervals.length === 2) {
    const morning = intervals.find(([start]) => start === 0);
    const evening = intervals.find(
      ([start, end]) => start >= 12 * 60 && end >= MINUTES_PER_DAY,
    );
    if (morning && evening) return [[evening[0], morning[1]]];
  }
  return null;
}

function formatGroupedDays(days: AvailabilityDay[]): string {
  return groupDays(days)
    .map((group) => {
      const dayLabel =
        group.from === group.to
          ? WEEKDAY_LABELS[group.from - 1]
          : `${WEEKDAY_LABELS[group.from - 1]}–${WEEKDAY_LABELS[group.to - 1]}`;
      const times = group.intervals
        .map(([start, end]) => formatRange(start, end))
        .join(" & ");
      return `${dayLabel} ${times}`;
    })
    .join(", ");
}

function shortSchedule(
  settings: AvailabilitySettings,
  days: AvailabilityDay[],
): string | null {
  if (days.length === 0) return null;

  const eveningStarts = new Set<number>();
  const morningEnds = new Set<number>();
  let hasZeroStart = false;
  for (const day of days) {
    for (const [start, end] of day.intervals) {
      if (start === 0) hasZeroStart = true;
      if (start >= 12 * 60) eveningStarts.add(start);
      if (end > 0 && end <= 16 * 60) morningEnds.add(end);
    }
  }

  if (
    isMonFri(settings) &&
    hasZeroStart &&
    eveningStarts.size === 1 &&
    morningEnds.size === 1
  ) {
    const start = [...eveningStarts][0];
    const end = [...morningEnds][0];
    return `weekdays ${formatRange(start, end)}`;
  }

  if (
    isMonFri(settings) &&
    days.every((day) => sameIntervals(day.intervals, days[0].intervals)) &&
    days[0].intervals.length === 1
  ) {
    const [start, end] = days[0].intervals[0];
    return `weekdays ${formatRange(start, end)}`;
  }

  // DST-switch weeks produce two wrap ranges an hour apart. Collapse each
  // overnight window and group the days so the line stays short.
  const collapsed: AvailabilityDay[] = [];
  let allCollapsed = true;
  for (const day of days) {
    const intervals = collapseIntervals(day.intervals);
    if (!intervals) {
      allCollapsed = false;
      break;
    }
    collapsed.push({ weekday: day.weekday, intervals });
  }
  if (allCollapsed && collapsed.length > 0) {
    return formatGroupedDays(collapsed);
  }

  return formatGroupedDays(days);
}

/**
 * A short weekly schedule, e.g. "weekdays 9 PM–1 PM your time".
 * Null when the windows cannot be built.
 */
export function formatAvailability(
  settings: AvailabilitySettings,
  targetZone: string,
  label: string,
  now: Date = new Date(),
): string | null {
  const days = availabilityDays(settings, targetZone, now);
  const body = shortSchedule(settings, days);
  if (!body) return null;
  const suffix = label.trim();
  return suffix ? `${body} ${suffix}` : body;
}

export type AvailabilityStatus =
  | { kind: "now" }
  | {
      kind: "back";
      sameDay: boolean;
      weekday: number;
      minutes: number;
    };

/** Whether Md is in a working window right now, or when the next window starts. */
export function availabilityStatus(
  settings: AvailabilitySettings,
  targetZone: string,
  now: Date = new Date(),
): AvailabilityStatus | null {
  const sourceZone = safeZone(settings.timezone, "UTC");
  const target = safeZone(targetZone, sourceZone);
  const weekdays = normalizeWeekdays(settings.weekdays);
  const start = parseClock(settings.start_time);
  const end = parseClock(settings.end_time);
  if (weekdays.length === 0 || start === null || end === null || end <= start) {
    return null;
  }

  const nowMs = now.getTime();
  const sourceNow = clockAt(nowMs, sourceZone);
  const sourceMinutes = sourceNow.hour * 60 + sourceNow.minute;
  const sourceWeekday = isoWeekday(sourceNow.year, sourceNow.month, sourceNow.day);
  if (
    weekdays.includes(sourceWeekday) &&
    sourceMinutes >= start &&
    sourceMinutes < end
  ) {
    return { kind: "now" };
  }

  for (let step = 0; step < 8; step += 1) {
    const date = addCalendarDays(
      sourceNow.year,
      sourceNow.month,
      sourceNow.day,
      step,
    );
    const weekday = isoWeekday(date.year, date.month, date.day);
    if (!weekdays.includes(weekday)) continue;

    const startInstant = zonedToUtc(
      date.year,
      date.month,
      date.day,
      Math.floor(start / 60),
      start % 60,
      sourceZone,
    );
    let endInstant: number;
    if (end >= MINUTES_PER_DAY) {
      const next = addCalendarDays(date.year, date.month, date.day, 1);
      endInstant = zonedToUtc(next.year, next.month, next.day, 0, 0, sourceZone);
    } else {
      endInstant = zonedToUtc(
        date.year,
        date.month,
        date.day,
        Math.floor(end / 60),
        end % 60,
        sourceZone,
      );
    }
    if (endInstant <= nowMs) continue;
    if (startInstant <= nowMs) return { kind: "now" };

    const local = clockAt(startInstant, target);
    const nowLocal = clockAt(nowMs, target);
    const sameDay =
      local.year === nowLocal.year &&
      local.month === nowLocal.month &&
      local.day === nowLocal.day;
    return {
      kind: "back",
      sameDay,
      weekday: isoWeekday(local.year, local.month, local.day),
      minutes: local.hour * 60 + local.minute,
    };
  }

  return null;
}

export function formatAvailabilityStatus(status: AvailabilityStatus): string {
  if (status.kind === "now") return "Available now";
  const clock = formatClock(status.minutes, "start");
  if (status.sameDay) return `Back at ${clock}`;
  return `Back ${WEEKDAY_LABELS[status.weekday - 1]} ${clock}`;
}

/** Full visitor-facing line: "Available now · weekdays 9 PM–1 PM your time". */
export function formatAvailabilityLine(
  settings: AvailabilitySettings,
  targetZone: string,
  label: string,
  now: Date = new Date(),
): string | null {
  const schedule = formatAvailability(settings, targetZone, label, now);
  const status = availabilityStatus(settings, targetZone, now);
  const state = status ? formatAvailabilityStatus(status) : null;
  if (state && schedule) return `${state} · ${schedule}`;
  return state ?? schedule;
}
