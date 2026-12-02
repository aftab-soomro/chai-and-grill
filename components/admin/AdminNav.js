"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ColumnsIcon, GridIcon, SlidersIcon, TagIcon, UsersIcon, CupIcon } from "@/components/icons";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: GridIcon },
  { href: "/admin/orders", label: "Orders board", icon: ColumnsIcon },
  { href: "/admin/menu", label: "Menu items", icon: CupIcon },
  { href: "/admin/categories", label: "Categories", icon: TagIcon },
  { href: "/admin/settings", label: "Settings", icon: SlidersIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="-mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-chai-100">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition ${
                  active ? "bg-chai-900 text-cream-50" : "text-chai-700 hover:bg-cream-100"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
