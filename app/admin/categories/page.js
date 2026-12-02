import CategoryManager from "@/components/admin/CategoryManager";
import { getCategoriesWithCounts } from "@/lib/admin";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesWithCounts();
  return <CategoryManager initialCategories={categories} />;
}
