import { slugify } from "@/lib/utils";

/**
 * Makes a slug from `name` that no other document in `Model` uses yet:
 * "chicken-tikka", then "chicken-tikka-2", "chicken-tikka-3", ...
 * `excludeId` lets a document keep its own slug when it is edited.
 */
export async function uniqueSlug(Model, name, excludeId) {
  const base = slugify(name) || "item";
  let slug = base;
  let counter = 2;
  while (await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}
