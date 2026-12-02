import { getUsersWithOrderCounts } from "@/lib/admin";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const users = await getUsersWithOrderCounts();
  const customers = users.filter((user) => user.role === "customer").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-chai-950">Users</h1>
        <p className="mt-1 text-sm text-chai-600">
          {users.length} accounts · {customers} customers · sorted by number of orders
        </p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-chai-100 bg-cream-50 text-xs tracking-wide text-chai-500 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3 font-semibold">Name</th>
              <th scope="col" className="px-3 py-3 font-semibold">Contact</th>
              <th scope="col" className="px-3 py-3 font-semibold">Role</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Orders</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Total spent</th>
              <th scope="col" className="px-6 py-3 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chai-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-cream-50">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-grill-100 font-bold text-grill-800">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="font-semibold text-chai-900">{user.name}</span>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <p>{user.email}</p>
                  <p className="text-xs text-chai-500">{user.phone}</p>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      user.role === "admin" ? "bg-chai-900 text-cream-50" : "bg-cream-200 text-chai-800"
                    }`}
                  >
                    {user.role === "admin" ? "Admin" : "Customer"}
                  </span>
                </td>
                <td className="px-3 py-3 text-right font-bold">{user.orderCount}</td>
                <td className="px-3 py-3 text-right">{formatPrice(user.totalSpent)}</td>
                <td className="px-6 py-3 text-chai-600">
                  {formatDate(user.createdAt)}
                  {user.lastOrderAt && <p className="text-xs text-chai-500">Last order {formatDate(user.lastOrderAt)}</p>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
