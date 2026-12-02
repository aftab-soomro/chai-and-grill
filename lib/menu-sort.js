// Pure sorting helper (no database imports), so client components can use it too.

/** Menu order: category sortOrder, then available items first, then A–Z. */
export function sortMenuItems(items) {
  return [...items].sort(
    (a, b) =>
      (a.category?.sortOrder ?? 999) - (b.category?.sortOrder ?? 999) ||
      Number(b.isAvailable) - Number(a.isAvailable) ||
      a.name.localeCompare(b.name)
  );
}
