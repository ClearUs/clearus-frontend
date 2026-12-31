/** Dates, sizes and names from the API, written the way the screens show them. */

const DAY_MS = 86_400_000;

type Moment = string | null | undefined;

/** "8 Oct" */
export const shortDay = (at: Moment) => (at ? new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
/** "8 Oct 2026" */
export const longDay = (at: Moment) => (at ? new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
/** "14:05" */
export const clock = (at: Moment) => (at ? new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '');
/** "2:05 PM" */
export const clock12 = (at: Moment) => (at ? new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '');
/** "8 Oct 2026, 14:05" */
export const stamp = (at: Moment) => (at ? `${longDay(at)}, ${clock(at)}` : '');

const midnight = (at: Date) => new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime();
/** Calendar days between then and now: 0 today, 1 yesterday. */
export const daysAgo = (at: string, now = new Date()) => Math.round((midnight(now) - midnight(new Date(at))) / DAY_MS);
export const isToday = (at: string) => daysAgo(at) === 0;

/** "10 min ago", "3 hours ago", "Yesterday", "4 days ago", then the date. */
export function ago(at: Moment, now = new Date()): string {
  if (!at) return '';
  const minutes = Math.floor((now.getTime() - new Date(at).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const days = daysAgo(at, now);
  if (days === 0) return minutes < 120 ? '1 hour ago' : `${Math.floor(minutes / 60)} hours ago`;
  if (days === 1) return 'Yesterday';
  return days < 7 ? `${days} days ago` : shortDay(at);
}

/** "25 min", "3 hours", "2 days" */
export function duration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '–';
  const say = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${Math.max(1, minutes)} min`;
  const hours = Math.round(minutes / 60);
  return hours < 48 ? say(hours, 'hour') : say(Math.round(hours / 24), 'day');
}

/** "PDF" from a file name. */
export const fileType = (name: string) => (name.split('.').pop() ?? '').toUpperCase().replace('JPEG', 'JPG');

/** "PDF, JPG or PNG" */
export const either = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}`);

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const fullName = (person: { first_name?: string | null; last_name?: string | null; email?: string | null }) =>
  [person.first_name, person.last_name].filter(Boolean).join(' ') || person.email || '';
