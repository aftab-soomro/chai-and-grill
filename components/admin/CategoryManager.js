"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/fetcher";
import { CheckIcon, EditIcon, PlusIcon, Spinner, TagIcon, TrashIcon, XIcon } from "@/components/icons";

const byOrder = (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

export default function CategoryManager({ initialCategories }) {
  const toast = useToast();
  const [categories, setCategories] = useState(initialCategories);
  const [newName, setNewName] = useState("");
  const [newOrder, setNewOrder] = useState(String((initialCategories.at(-1)?.sortOrder ?? 0) + 1));
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: "", sortOrder: "" });
  const [savingId, setSavingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function create(event) {
    event.preventDefault();
    if (newName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }
    setCreating(true);
    try {
      const data = await api("/api/admin/categories", {
        method: "POST",
        body: { name: newName.trim(), sortOrder: Number(newOrder) || 0 },
      });
      setCategories((list) => [...list, data.category].sort(byOrder));
      toast.success(`Category “${data.category.name}” created`);
      setNewName("");
      setNewOrder(String((Number(newOrder) || 0) + 1));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCreating(false);
    }
  }

  function startEdit(category) {
    setEditingId(category.id);
    setDraft({ name: category.name, sortOrder: String(category.sortOrder) });
  }

  async function saveEdit(category) {
    setSavingId(category.id);
    try {
      const data = await api(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        body: { name: draft.name.trim(), sortOrder: Number(draft.sortOrder) || 0 },
      });
      setCategories((list) => list.map((entry) => (entry.id === category.id ? data.category : entry)).sort(byOrder));
      toast.success("Category updated");
      setEditingId(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingId(null);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api(`/api/admin/categories/${toDelete.id}`, { method: "DELETE" });
      setCategories((list) => list.filter((entry) => entry.id !== toDelete.id));
      toast.success(`Category “${toDelete.name}” deleted`);
      setToDelete(null);
    } catch (error) {
      toast.error(error.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-chai-950">Categories</h1>
        <p className="mt-1 text-sm text-chai-600">The menu tabs, in the order customers see them.</p>
      </div>

      <form onSubmit={create} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="new-category" className="label">New category name</label>
          <input id="new-category" className="input" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={40} placeholder="e.g. Desserts" />
        </div>
        <div className="sm:w-32">
          <label htmlFor="new-order" className="label">Tab order</label>
          <input id="new-order" className="input" value={newOrder} onChange={(e) => setNewOrder(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={creating}>
          {creating ? <Spinner /> : <PlusIcon className="h-4 w-4" />} Add category
        </button>
      </form>

      {categories.length === 0 ? (
        <EmptyState icon={TagIcon} title="No categories yet" text="Create your first category above." />
      ) : (
        <ul className="card divide-y divide-chai-100">
          {categories.map((category) => {
            const editing = editingId === category.id;
            const saving = savingId === category.id;
            return (
              <li key={category.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                {editing ? (
                  <>
                    <label htmlFor={`name-${category.id}`} className="sr-only">Category name</label>
                    <input
                      id={`name-${category.id}`}
                      className="input min-w-40 flex-1"
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      maxLength={40}
                    />
                    <label htmlFor={`order-${category.id}`} className="sr-only">Tab order</label>
                    <input
                      id={`order-${category.id}`}
                      className="input w-20"
                      value={draft.sortOrder}
                      onChange={(e) => setDraft((d) => ({ ...d, sortOrder: e.target.value.replace(/\D/g, "").slice(0, 3) }))}
                      inputMode="numeric"
                    />
                    <button type="button" onClick={() => saveEdit(category)} disabled={saving} className="btn btn-primary btn-sm">
                      {saving ? <Spinner /> : <CheckIcon className="h-4 w-4" />} Save
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} disabled={saving} className="btn btn-ghost btn-sm">
                      <XIcon className="h-4 w-4" /> Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream-200 text-sm font-bold text-chai-700" title="Tab order">
                      {category.sortOrder}
                    </span>
                    <div className="min-w-40 flex-1">
                      <p className="font-bold text-chai-900">{category.name}</p>
                      <p className="text-xs text-chai-500">/{category.slug} · {category.itemCount} item{category.itemCount === 1 ? "" : "s"}</p>
                    </div>
                    <button type="button" onClick={() => startEdit(category)} className="btn btn-ghost btn-sm">
                      <EditIcon className="h-4 w-4" /> Edit<span className="sr-only"> {category.name}</span>
                    </button>
                    <button type="button" onClick={() => setToDelete(category)} className="btn btn-ghost btn-sm text-red-700">
                      <TrashIcon className="h-4 w-4" /> Delete<span className="sr-only"> {category.name}</span>
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.name ?? ""}”?`}
        message={
          toDelete?.itemCount
            ? `This category still has ${toDelete.itemCount} item(s). Move or delete them first — the server will refuse otherwise.`
            : "This category is empty and will be removed from the menu tabs."
        }
        confirmLabel="Delete category"
        cancelLabel="Keep it"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
