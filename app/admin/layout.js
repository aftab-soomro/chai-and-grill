import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";

export const metadata = {
  title: { default: "Admin", template: "%s · Admin · Chai & Grill" },
};

// Every /admin page goes through this layout, so this ONE check protects them all:
// logged-out users are sent to /login, logged-in non-admins to /forbidden.
// (The /api/admin/* routes run their own requireAdmin() check and answer 401/403.)
export default async function AdminLayout({ children }) {
  const admin = await requireAdmin({ redirectTo: "/admin" });

  return (
    <main id="main" className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Kitchen &amp; admin</p>
          <p className="mt-1 text-sm text-chai-600">Signed in as {admin.name}</p>
        </div>
      </div>
      <AdminNav />
      <div className="mt-6">{children}</div>
    </main>
  );
}
