// Each client works in a fixed UTC offset (India has no daylight saving).
export const localDate = (ms, off) => new Date(ms + off * 60_000).toISOString().slice(0, 10);
export const localTime = (ms, off) => new Date(ms + off * 60_000).toISOString().slice(11, 16);
export const localWeekday = (ms, off) => new Date(ms + off * 60_000).getUTCDay();
export const dayOf = (date) => new Date(date + 'T00:00:00Z').getUTCDay();
export const slotMs = (date, time, off) => Date.parse(`${date}T${time}:00Z`) - off * 60_000;
export const addDays = (date, n) => new Date(Date.parse(date + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
export const niceDate = (date) => new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
