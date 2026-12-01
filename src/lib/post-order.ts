// Newest first. Posts sharing a date are ordered by `sameDayOrder` (higher was published later,
// default 0), then by id, so "latest" never depends on load order.
// Keep in step with `newestFirst` in scripts/migrate-markdown-post.mjs.
type Ordered = { id: string; data: { date: string; sameDayOrder?: number } };
export const byNewest = (a: Ordered, b: Ordered) =>
  b.data.date.localeCompare(a.data.date) || (b.data.sameDayOrder ?? 0) - (a.data.sameDayOrder ?? 0) || a.id.localeCompare(b.id);
