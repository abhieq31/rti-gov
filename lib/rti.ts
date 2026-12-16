/** Statutory clocks and demo dates for the unofficial RTI concept. Pure functions, no browser APIs. */

export const DEMO_EMAIL = 'aarav.demo@example.in';
export const DEMO_SECURITY = 'RTI26';
export const DEMO_PAYMENT_ID = 'RTIDEMO240822118';
export const DEMO_REQUEST_ID = 'RTI/MORLY/2026/804271';
export const DEMO_APPEAL_ID = 'RTI/MORLY/A/2026/804271';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const monthIndex: Record<string, number> = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
  may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, sept: 8, september: 8,
  oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
};

/** Calendar date in India, so server and browser agree on the sample clock. */
export function indiaToday(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const pick = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  return new Date(pick('year'), pick('month') - 1, pick('day'));
}

export function startOfDay(date: Date): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setHours(0, 0, 0, 0);
  return next;
}

export function addDays(date: Date, days: number): Date {
  const next = startOfDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Short date that parseDue accepts, for example "21 Sep 2026". */
export function formatDue(date: Date): string {
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Ordinary reply is 30 calendar days. Life-or-liberty is shown as the date 48 hours later. */
export function statutoryDue(filed: Date, lifeOrLiberty: boolean): Date {
  return addDays(filed, lifeOrLiberty ? 2 : 30);
}

export function appealDecisionDue(filed: Date): Date {
  return addDays(filed, 45);
}

export function parseDue(value: string): number {
  const cleaned = value.replace(/^Closed\s+/i, '').trim();
  const match = cleaned.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\,?\s+(\d{4})$/);
  if (match) {
    const month = monthIndex[match[2].toLowerCase()];
    if (month != null) return new Date(Number(match[3]), month, Number(match[1])).setHours(0, 0, 0, 0);
  }
  const native = Date.parse(cleaned);
  return Number.isNaN(native) ? Number.NaN : native;
}

/** Whole days until the due date. Negative when the date has passed. Null when closed or unreadable. */
export function daysRemaining(due: string, today = indiaToday()): number | null {
  if (/^Closed\s+/i.test(due)) return null;
  const dueTimestamp = parseDue(due);
  if (Number.isNaN(dueTimestamp)) return null;
  return Math.ceil((dueTimestamp - startOfDay(today).getTime()) / 86_400_000);
}

export function suggestAuthorityCode(request: string): string | undefined {
  const text = request.toLowerCase();
  if (/rail|station|train|platform/.test(text)) return 'MORLY';
  if (/epf|epfo|provident|pension/.test(text)) return 'EPFO';
  if (/national highway|nh-|nhai/.test(text)) return 'NHAI';
  if (/service rule|government employee|rti polic|dopt/.test(text)) return 'DOPT';
  if (/post office|speed post|postal/.test(text)) return 'DOP';
  if (/income tax|pan|cbdt/.test(text)) return 'CBDT';
  if (/hospital|health|vaccine/.test(text)) return 'MOHFW';
  if (/pmay|housing|urban/.test(text)) return 'MOHUA';
  return undefined;
}

export type DemoTimeline = {
  requestFiled: string;
  requestDue: string;
  closedDue: string;
  otherAppealDue: string;
  primaryAppealFiled: string;
  primaryAppealDue: string;
};

/** Sample cases stay inside an open statutory window on the day the page is opened. */
export function demoTimeline(today = indiaToday()): DemoTimeline {
  const filed = addDays(today, -8);
  const appealFiled = addDays(today, -3);
  return {
    requestFiled: formatDue(filed),
    requestDue: formatDue(addDays(filed, 30)),
    closedDue: `Closed ${formatDue(addDays(today, -40))}`,
    otherAppealDue: formatDue(addDays(today, 12)),
    primaryAppealFiled: formatDue(appealFiled),
    primaryAppealDue: formatDue(addDays(appealFiled, 45)),
  };
}
