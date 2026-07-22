import type { RecurrenceFrequency } from '../types';

export function nextDate(date: string, frequency: RecurrenceFrequency): string {
  const d = new Date(date);
  if (frequency === 'daily') d.setDate(d.getDate() + 1);
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  if (frequency === 'monthly') d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

// Given a template's nextDueDate, returns all occurrence dates that are
// due as of "now" (inclusive), plus the new nextDueDate to store after
// generating them. Caps at 366 occurrences as a safety guard against
// runaway loops if a template's dates are somehow malformed.
export function computeDueOccurrences(
  nextDueDate: string,
  frequency: RecurrenceFrequency,
  endDate: string | undefined,
  now: Date
): { occurrences: string[]; newNextDueDate: string } {
  const occurrences: string[] = [];
  let current = nextDueDate;
  let guard = 0;

  while (new Date(current) <= now && guard < 366) {
    if (endDate && new Date(current) > new Date(endDate)) break;
    occurrences.push(current);
    current = nextDate(current, frequency);
    guard++;
  }

  return { occurrences, newNextDueDate: current };
}
