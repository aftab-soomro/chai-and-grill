"use client";

import { useEffect, useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FoodImage from "@/components/FoodImage";
import Modal from "@/components/Modal";
import MenuItemForm from "@/components/admin/MenuItemForm";
import Switch from "@/components/admin/Switch";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { sortMenuItems } from "@/lib/menu-sort";
import { formatPrice } from "@/lib/utils";
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";

// Inline stock editor: empty = unlimited. Saves on blur or Enter.
function StockEditor({ item, disabled, onSave }) {
  const original = item.stock === null ? "" : String(item.stock);
  const [value, setValue] = useState(original);

  useEffect(() => {
    setValue(original);
  }, [original]);

  function save() {
    const next = value === "" ? null : Number(value);
    if (next !== item.stock) onSave(next);
  }

  return (
    <div>
      <label htmlFor={`stock-${item.id}`} className="sr-only">Stock for {item.name} (empty means unlimited)</label>
      <input
        id={`stock-${item.id}`}
        value={value}
        onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 6))}
        onBlur={save}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        inputMode="numeric"
        placeholder="∞"
        disabled={disabled}
        className={`input w-20 px-2 py-1.5 text-center ${item.stock === 0 ? "border-red-300 bg-red-50" : ""}`}
      />
    </div>
  );
}

export default function MenuManager({ initialItems, categories }) {
  const toast = useToast();
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new item, item = edit
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState({});

  const visible = items.filter(
    (item) =>
      (!categoryFilter || item.category?.id === categoryFilter) &&
      (!search.trim() || item.name.toLowerCase().includes(search.trim().toLowerCase()))
  );

  async function patch(item, changes, message) {
    setBusy((current) => ({ ...current, [item.id]: true }));
    try {
      const data = await api(`/api/admin/menu/${item.id}`, { method: "PATCH", body: changes });
      setItems((list) => list.map((entry) => (entry.id === item.id ? data.item : entry)));
      toast.success(message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy((current) => {
        const copy = { ...current };
        delete copy[item.id];
        return copy;
      });
    }
  }

  function handleSaved(saved, isEdit) {
    setItems((list) => sortMenuItems(isEdit ? list.map((entry) => (entry.id === saved.id ? saved : entry)) : [...list, saved]));
    toast.success(isEdit ? `${saved.name} updated` : `${saved.name} added to the menu`);
    setEditing(null);
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api(`/api/admin/menu/${toDelete.id}`, { method: "DELETE" });
      setItems((list) => list.filter((entry) => entry.id !== toDelete.id));
      toast.success(`${toDelete.name} deleted`);
      setToDelete(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-chai-950">Menu items</h1>
          <p className="mt-1 text-sm text-chai-600">{items.length} items · changes go live on the menu instantly</p>
        </div>
        <button type="button" onClick={() => setEditing({})} className="btn btn-primary" disabled={categories.length === 0}>
          <PlusIcon className="h-4 w-4" /> Add item
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="admin-menu-search" className="sr-only">Search items</label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-chai-400" />
          <input id="admin-menu-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items…" className="input pl-10" />
        </div>
        <label htmlFor="admin-menu-category" className="sr-only">Filter by category</label>
        <select id="admin-menu-category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input sm:w-56">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <EmptyState icon={SearchIcon} title="No items found" text={items.length ? "Try a different search or category." : "Add your first menu item."} />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="border-b border-chai-100 bg-cream-50 text-xs tracking-wide text-chai-500 uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Item</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Price</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Stock</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Available</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Deal</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Popular</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chai-100">
                {visible.map((item) => {
                  const rowBusy = Boolean(busy[item.id]);
                  return (
                    <tr key={item.id} className={item.isAvailable ? "" : "bg-cream-50/70"}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`relative h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-200 ${item.isAvailable ? "" : "grayscale"}`}>
                            <FoodImage src={item.image} alt={item.name} sizes="56px" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-chai-900">{item.name}</p>
                            <p className="text-xs text-chai-500">{item.category?.name ?? "No category"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold">
                        {item.variants.length > 0 ? (
                          <>
                            <span className="text-xs font-medium text-chai-500">From </span>
                            {formatPrice(item.price)}
                            <span className="block text-xs font-medium text-chai-500">{item.variants.length} sizes</span>
                          </>
                        ) : (
                          formatPrice(item.price)
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <StockEditor
                          item={item}
                          disabled={rowBusy}
                          onSave={(stock) => patch(item, { stock }, stock === null ? `${item.name}: unlimited stock` : `${item.name}: stock set to ${stock}`)}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Switch
                          checked={item.isAvailable}
                          disabled={rowBusy}
                          label={`${item.name} available`}
                          onChange={(value) => patch(item, { isAvailable: value }, `${item.name} is now ${value ? "available" : "unavailable"}`)}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Switch
                          checked={item.isDeal}
                          disabled={rowBusy}
                          onColor="bg-grill-600"
                          label={`${item.name} is a deal`}
                          onChange={(value) => patch(item, { isDeal: value }, `${item.name} ${value ? "marked as a deal" : "is no longer a deal"}`)}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Switch
                          checked={item.isPopular}
                          disabled={rowBusy}
                          onColor="bg-grill-600"
                          label={`${item.name} is popular`}
                          onChange={(value) => patch(item, { isPopular: value }, `${item.name} ${value ? "marked as popular" : "removed from popular"}`)}
                        />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" onClick={() => setEditing(item)} className="btn btn-ghost btn-sm" disabled={rowBusy}>
                            <EditIcon className="h-4 w-4" /> Edit<span className="sr-only"> {item.name}</span>
                          </button>
                          <button type="button" onClick={() => setToDelete(item)} className="btn btn-ghost btn-sm text-red-700" disabled={rowBusy}>
                            <TrashIcon className="h-4 w-4" /> Delete<span className="sr-only"> {item.name}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={editing !== null} title={editing?.id ? `Edit ${editing.name}` : "Add a menu item"} onClose={() => setEditing(null)} wide>
        {editing !== null && (
          <MenuItemForm
            key={editing.id || "new"}
            item={editing.id ? editing : null}
            categories={categories}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${toDelete?.name ?? ""}?`}
        message="It will disappear from the menu and from customers' carts. Past orders keep their record. This can't be undone."
        confirmLabel="Delete item"
        cancelLabel="Keep it"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
