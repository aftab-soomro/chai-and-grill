import MenuManager from "@/components/admin/MenuManager";
import { getCategories, getMenuItems } from "@/lib/menu";

export const metadata = { title: "Menu items" };

export default async function AdminMenuPage() {
  const [items, categories] = await Promise.all([getMenuItems(), getCategories()]);
  return <MenuManager initialItems={items} categories={categories} />;
}
